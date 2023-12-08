import { slog } from "../slog";
import { ButtonSound } from "../buttonSound";

// Event for a user sending a new message in a channel.
export type SendMessageEvent = {
  // parent: string;
  msg: string;
};

// Event for a user sending a new reaction update
export type SendReactionEvent = {
  path: string;
  op: string;
  reaction: string;
};

// Event for a user reacting to a post.
export type UpdateReactionEvent = {
  reactions: Map<string, string[]>;
  currUser: string;
};

// Event to display a new user's reply.
export type DisplayNewReplyEvent = {
  reply: Post;
};

// Event for when the user clicks the "reply icon" of a post,
// which means that we want to select that post.
export type SelectPostEvent = {
  reply: Post;
};


export type UpdateMessageSectionWhenSelectPostEvent = {
  usernameOfPostToReplyTo: string;
};

declare global {
  // Map containing the events that will be sent between view and main.
  interface DocumentEventMap {
    sendMessageEvent: CustomEvent<SendMessageEvent>;
    updateReactionEvent: CustomEvent<UpdateReactionEvent>;
    sendReactionEvent: CustomEvent<SendReactionEvent>;
    displayNewReplyEvent: CustomEvent<DisplayNewReplyEvent>;
    updateMessageSectionWhenSelectPostEvent: CustomEvent<UpdateMessageSectionWhenSelectPostEvent>;
  }
}

/**
 * A custom type that represents a post or reply in a channel.
 */
export type Post = {
  path: string;
  msgContent: string;
  user: string;
  time: number;
  parent: string;
  children: Post[];
  level: number;
  reactions: Map<string, string[]>;
};

/* A web component to display a single reaction */
class ReactionComponent extends HTMLElement {
  // Represents whether a reaction has been clicked by the current user.
  private isClicked: boolean = false;
  // The HTML element of this reaction component's button
  private reactButton!: HTMLButtonElement;
  // The HTML element of this reaction's count
  private reactCount!: HTMLElement;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    // Construct the reaction button
    const reactionButton = document.createElement("button");
    reactionButton.className = "reactionIconWithCountSectionClass";

    // Style the reaction button
    reactionButton.style.borderRadius = "5px";
    reactionButton.style.marginLeft = "10px";
    reactionButton.style.marginRight = "10px";
    reactionButton.style.width = "75px";
    reactionButton.style.display = "flex";
    reactionButton.style.justifyContent = "space-between";
    this.reactButton = reactionButton;

    // Construct and add the reaction count element to the button
    const reactionCount = document.createElement("section");
    reactionCount.className = "reaction-count-section";
    reactionCount.textContent = "0";
    this.reactCount = reactionCount;
    this.reactButton.appendChild(this.reactCount);

    // Add the reaction elements to the reaction container
    const reactionContainer = document.createElement("section");
    reactionContainer.append(reactionButton);

    // Append to the shadow root
    if (this.shadowRoot) {
      this.shadowRoot.append(reactionContainer);
    } else {
      console.log("ReactionComponent: Could not create shadow root!");
      throw new Error(`ReactionComponent could not be created!`);
    }
  }

  /**
   * Updates the current reaction component to display the current reaction counts.
   * Also displays whether the current user has reacted.
   * @param usersArray the array of users who reacted to this reaction.
   * @param currUserReacting whether or not the current user is reacting to this reaction.
   */
  updateReaction(
    usersArray: string[],
    currUserReacting: boolean,
  ) {
    slog.info("ReactionComponent: updateReaction() beginning");

    // Get the current displayed number of reactions
    let oldReactCountText = this.reactCount.textContent;
    if (!oldReactCountText) {
      console.log("ReactionComponent: updateReaction() could not find reactCount's text");
      throw new Error(`Could not find the reaction's count!`);
    }

    // Update the displayed count
    this.reactCount.textContent = usersArray.length.toString();

    // Shade in the reaction if the current user is reacting
    if (currUserReacting) {
      this.isClicked = true;
      this.reactButton.style.backgroundColor = "#b80";
    } else {
      this.isClicked = false;
      this.reactButton.style.backgroundColor = "#fa0";
    }
  }

 

  /**
   * Returns whether the current reaction has already been reacted to by
   * the current user.
   * @returns a boolean indicating if the user has reacted already.
   */
  getIsClicked(): boolean {
    return this.isClicked;
  }

  /**
   * Gets this reaction component's associated button element.
   * @returns the HTMLButtonElement for this reaction component.
   */
  getReactButton(): HTMLButtonElement {
    return this.reactButton;
  }

/**
 * Gets this reaction component's associated react count.
 * @returns the HTMLElement containing the text for the number of reactions.
 */
  getReactCount(): HTMLElement {
    return this.reactCount
  }
}

class ReactionsDisplay extends HTMLElement {
  // The set of reactions currently used.
  private reactionNames: Set<string> = new Set<string>();
  // A list of the currently supported reactions.
  private supportedReactions: string[] = ["smile", "frown", "like", "celebrate"];
  // The map of reaction names to their associated icons.
  private reactionNameToIconMap: Map<string, string> = new Map<string, string>([
    ["smile", "lucide:smile"],
    ["frown", "lucide:frown"],
    ["like", "lucide:thumbs-up"],
    ["celebrate", "lucide:party-popper"],
  ]);

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  /**
   * Initializes and displays each of the supported reactions for a post. 
   * @param reactionMap a map of reaction names to the array of users who reacted with them.
   * @param loggedInUser the name of the current logged in user.
   */
  initEachReaction(
    reactionMap: Map<string, string[]>,
    loggedInUser: string,
  ) {
    slog.info("ReactionsDisplay: initEachReaction beginning");
    // Create a reaction component for each supported reaction
    for (let reaction of this.supportedReactions) {
      // Get the users who reacted to this post
      const users = reactionMap.get(reaction);
      // Get the icon representing the reaction
      const curIcon = this.reactionNameToIconMap.get(reaction);

      // IMPORTANT: Add the reaction name ("smile") to the reactionNames
      this.reactionNames.add(reaction);

      // Creates a new reaction component.
      const newReactionComponent = document.createElement(
        "reaction-component",
      ) as ReactionComponent;
      newReactionComponent.id = reaction + "-reaction-component";

      // Update the reaction component's reaction count
      let newReactCount = newReactionComponent.getReactCount();
      if (users) {
        newReactCount.textContent = users.length.toString();
      } else {
        console.log("ReactionsDisplay: initEachReaction() could not find users array");
        throw new Error(`Could not find the users who reacted!`);
      }

      // Add properties to the new reaction's button
      let newReactButton = newReactionComponent.getReactButton();
      newReactButton.id = reaction + "-button";
      // Change color based on if the current user reacted already
      if (users.includes(loggedInUser)) {
        newReactButton.style.backgroundColor = "#b80";
      } else {
        newReactButton.style.backgroundColor = "#fa0";
      }

      // Add the icon to the button
      if (curIcon) {
        let newIcon = document.createElement("iconify-icon");
        newIcon.setAttribute("icon", curIcon);
        newIcon.ariaLabel = reaction;
        newReactButton.prepend(newIcon);
      } else {
        console.log("ReactionsDisplay: initEachReaction() could not find the reaction icon");
        throw new Error(`Could not find the reaction icon!`);
      }

      // Update the reaction component's display
      newReactionComponent.updateReaction(
        users,
        users.includes(loggedInUser)
      )

      // Add the new reaction to this reaction display
      if (this.shadowRoot) {
        this.shadowRoot.appendChild(newReactionComponent);
      }
    }
  }

  /**
   * Updates the current reactions according to new SSEs.
   * @param newReactions the updated map of reactions to their users, provided by the SSE.
   * @param currUser the current logged in user.
   */
  updateReactionsDisplay(
    newReactions: Map<string, string[]>,
    currUser: string,
  ) {
    // Update each support reaction's display
    for (let reaction of this.supportedReactions) {
      // Get the users who have reacted
      let users = newReactions.get(reaction);
      if (users && this.shadowRoot) {
        // Get the reaction component associated with the reaction
        const curReactionComponent = this.shadowRoot.getElementById(reaction + "-reaction-component");
        if (!(curReactionComponent instanceof ReactionComponent)) {
          console.log(
            "curReactionComponent is NOT a ReactionComponent element, curReactionComponent is ",
            curReactionComponent,
          );
        throw new Error(`Could not update reactions!`);
        }

        // Update the appropriate reaction component
        curReactionComponent.updateReaction(
          users,
          users.includes(currUser)
        );
      } else {
        // Could not find the array of users who reacted
        console.log("ReactionsDisplay: updateReactionsDisplay() could not find reactions/users");
        throw new Error(`Could not update reactions!`);
      }
    }
  }

  /**
   * Gets the current reaction display's supported reactions
   * @returns a set of the currently supported reactions
   */
  getReactionNames(): Set<string> {
    return this.reactionNames;
  }
}
customElements.define("reactions-display", ReactionsDisplay);

/**
 * A web component to display one post.
 */
export class PostComponent extends HTMLElement {
  // Represents the post's HTML component
  private postElem!: HTMLElement;
  // Represents this post's reaction display
  private reactionDisplay!: ReactionsDisplay;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    // Get the post list and template for a post component
    let postTemplate = document.querySelector("#post-template");
    if (!(postTemplate instanceof HTMLTemplateElement)) {
      console.log("postTemplate is not a template:", postTemplate);
      throw new Error(`PostComponent: could not find a post's template!`);
    }
    // Create and add a new post from the template
    const clonedPost = postTemplate.content.cloneNode(true);
    const newPost = document.createElement("section");
    newPost.append(clonedPost);

    // Style the new post
    this.postElem = newPost;
    this.postElem.style.backgroundColor = "#a0998f";
    this.postElem.style.width = "100%";
    this.postElem.style.paddingBottom = "100px";
    this.postElem.style.borderRadius = "25px";
    this.postElem.style.padding = "20px";

    const postSectionEle = this.postElem.querySelector(".post");
    if (!(postSectionEle instanceof HTMLElement)) {
      console.log("postSectionEle is not a HTML element:", postSectionEle);
      return;
    }
    postSectionEle.style.width = "100%";

    // Style the post header.
    const postHeader = this.postElem.querySelector("#post-header");
    if (!(postHeader instanceof HTMLElement)) {
      slog.info("postHeader is not an HTML element");
      throw new Error(`Could not create a new post!`);
    }
    postHeader.style.display = "flex";
    postHeader.style.flexDirection = "row";

    // Get the reply icon inside the component
    const replyToPostIconContainerEle = this.postElem.querySelector(
      ".replyToPostIconContainer",
    );
    if (!(replyToPostIconContainerEle instanceof HTMLElement)) {
      console.log(
        "replyToPostIconContainerEle is not a HTML element:",
        replyToPostIconContainerEle,
      );
      throw new Error(`Could not create a new post!`);
    }

    // Style the reply icon
    replyToPostIconContainerEle.style.textAlign = "right";

    // Create the reactions display component
    const msgReactions = document.createElement("reactions-display");
    if (!(msgReactions instanceof ReactionsDisplay)) {
      console.log("PostComponent: msgReactions is not a ReactionsDisplay");
      throw new Error(`Could not create a new post!`);
    }
    // Style the reactions display component
    msgReactions.style.display = "flex";
    msgReactions.style.flexDirection = "row";
    msgReactions.style.alignItems = "center";

    this.reactionDisplay = msgReactions;

    // Add the reactions to the post card
    let cardSection = this.postElem.querySelector("#post-card");
    if (!(cardSection instanceof HTMLElement)) {
      console.log("cardSection is not an HTML element:", cardSection);
      throw new Error(`Could not create a new post!`);
    }
    cardSection.append(msgReactions);

    // Append the component to the shadow root.
    if (this.shadowRoot) {
      this.shadowRoot.append(newPost);
    } else {
      console.log("PostComponent: Could not create shadow root!");
      throw new Error(`Could not create a new post!`);
    }
  }

  connectedCallback(): void {
    // Handle new reactions and update this reaction counter
    this.postElem.addEventListener("updateReactionEvent", ((
      evt: CustomEvent<UpdateReactionEvent>,
    ) => {
      this.reactionDisplay.updateReactionsDisplay(
        evt.detail.reactions,
        evt.detail.currUser,
      );
    }) as EventListener);
  }

  /**
   * Gets the current post's HTML representation.
   * @returns the HTMLElement that contains this post's information
   */
  getPostElem(): HTMLElement {
    return this.postElem;
  }
}

customElements.define("reaction-component", ReactionComponent);
customElements.define("post-component", PostComponent);



export class PostView {
  // The post that the next message will reply to. Empty implies a top-level post.
  private postToReplyToPath: string = "";

  private postToReplyToId: string = "";

  // The info text above the sending message UI which indicates the reply target.
  private replyToInfo!: HTMLParagraphElement;
  // The icon to the right of the "Reply to user" information. When it is clicked,
  // the page will stop replying to the selected post.
  private closeReplyIcon!: HTMLElement;

  // The list of all posts displayed
  private postList!: HTMLOListElement;
  // The list of current top-level posts displayed
  private posts: Post[] = [];

  /* 
  The Map of undisplayed replies waiting for their parents.
  Keys are parents and their values are the replies dependent on them
  */
  private pendingReplies: Map<string, Post[]> = new Map<string, Post[]>();

  // A boolean indicating if a reply post is selected.
  private aPostIsSelected: boolean = false;

  constructor() {
    console.log("RUN constructor of PostView");

    /*
    const originalMsgSection = document.getElementById("original-msg-inputs-plus-reply-section");

    if (!(originalMsgSection instanceof HTMLElement)) {
      return;
    }

    // I changed the code from document.getElementById("message")
    // to originalMsgSection.querySelector("#message") .

    // Get the input message and button
    const msgInput = originalMsgSection.querySelector("#message");
    const msgSend = originalMsgSection.querySelector("#send-button");

    // Check their types
    if (!(msgInput instanceof HTMLTextAreaElement)) {
      slog.info("msgInput is not a textarea element");
      throw new Error(`postView: Could not find the message input!`);
    }

    if (!(msgSend instanceof HTMLButtonElement)) {
      slog.info("msgSend is not an button element");
      throw new Error(`postView: Could not find the message send button!`);
    }

    // Get the replying to info container
    const replyToInfo = originalMsgSection.querySelector("#reply-to-info");
    if (!(replyToInfo instanceof HTMLParagraphElement)) {
      console.log("replyToInfo is not a Paragraph element:", replyToInfo);
      throw new Error(`postView: Could not find the reply to info text!`);
    }
    
    this.replyToInfo = replyToInfo;
    this.replyToInfo.style.display = "inline";
    */

    /*
    // Get the replying to info container
    const closeReplyIconEle = originalMsgSection.querySelector("#stop-reply-icon");
    if (!(closeReplyIconEle instanceof HTMLElement)) {
      console.log("closeReplyIconEle is not a element:", closeReplyIconEle);
      throw new Error(
        `postView: Could not find the button that closes a reply!`,
      );
    }
    this.closeReplyIcon = closeReplyIconEle;
    
    this.closeReplyIcon.addEventListener("click", () => {
      this.updateWhenUnselectPost();
    });
    */

    // Get the section with all posts.
    const postList = document.getElementById("comment-container");
    if (!(postList instanceof HTMLOListElement)) {
      console.log("postList is not an HTMLOListElement:", postList);
      throw new Error(`postView: Could not find the list of all posts!`);
    }
    this.postList = postList;

    console.log("this.postList=", this.postList);
    // this.addClickListenerForMsgSendButton(msgSend, msgInput);
    
  }

  getPostToReplyToPath(): string {
    return this.postToReplyToPath;
  }

  addClickListenerForMsgSendButton(msgSend: HTMLButtonElement, msgInput: HTMLTextAreaElement) {
    // Handle message sends
    //
  }

  /**
   * Updates the UI when a post is no longer being replied to.
   * Unhighlights the reply target and updates the "Reply to" text.
   */
  updateWhenUnselectPost(): void {
    slog.info("postView: updateWhenUnselectPost() beginning");
    const selectedPostLIEle = document.getElementById(this.postToReplyToId);
    if (!(selectedPostLIEle instanceof HTMLLIElement)) {
      console.log(
        "selectedPostLIEle is not a HTMLLIElement:",
        selectedPostLIEle,
      );
    } else {
      const selectedPostComponent =
        selectedPostLIEle.firstElementChild as PostComponent;
      if (
        selectedPostComponent == null ||
        selectedPostComponent == undefined ||
        !(selectedPostComponent instanceof PostComponent)
      ) {
        console.log(
          "selectedPostComponent is not a PostComponent:",
          selectedPostComponent,
        );
      } else {
        selectedPostComponent.getPostElem().style.backgroundColor = "#a0998f";
        selectedPostComponent.getPostElem().style.border = "";
      }
    }

    this.postToReplyToPath = "";
    this.postToReplyToId = "";

    /*
    this.replyToInfo.innerHTML = `REPLY TO`;
    this.replyToInfo.style.visibility = "hidden";

    this.closeReplyIcon.style.visibility = "hidden";
    */

    this.aPostIsSelected = false;
  }

  /**
   * Displays a new post in the current channel.
   *
   * @param post the new post to be displayed
   * @param loggedInUser the current user
   * @returns the new PostComponent created to display the given post
   */
  displayNewPost(post: Post, loggedInUser: string): HTMLLIElement {
    slog.info("postView: displayNewPost() beginning");

    // Create the post component
    const newPost = document.createElement("post-component");
    if (!(newPost instanceof PostComponent)) {
      slog.info("Could not create a post-component");
      throw new Error(`displayNewPost(): Could not create a PostComponent!`);
    }

    // Get the new post component's shadow root
    const postShadow = newPost.shadowRoot;
    if (!(postShadow instanceof ShadowRoot)) {
      slog.info("displayNewPost(): newPost does not have a shadow root");
      throw new Error(`displayNewPost(): newPost does not have a shadow root!`);
    }

    /*
    Get the post's message content and user-time info containers.
    Input the message and meta info into the new post.
    */
    const msgContent = postShadow.getElementById("message-content");
    const msgInfo = postShadow.getElementById("message-info");

    if (!(msgContent instanceof HTMLElement)) {
      console.log("msgContent is not an HTML element:", msgContent);
      throw new Error(
        `Could not create a new post!`
      );
    }

    if (!(msgInfo instanceof HTMLElement)) {
      console.log("msgInfo is not an HTML element:", msgInfo);
      throw new Error(
        `Could not create a new post!`
      );
    }

    // Escape user input.
    const escapedMsgContent = escapeInput(post.msgContent);
    msgContent.innerHTML = this.renderMarkdown(escapedMsgContent);
    msgContent.style.marginTop = "5px";
    msgContent.style.marginBottom = "10px";
    const date = new Date(post.time).toString();
    msgInfo.textContent = post.user + " - " + date;

    // Get the reply icon element
    const replyButton = postShadow.querySelector(".replyToPostIconContainer");
    console.log("replyButton");
    if (!(replyButton instanceof HTMLElement)) {
      console.log("replyButton is not an HTML element:", replyButton);
      throw new Error(`displayNewPost(): Could not find the post's reply icon!`);
    }

    replyButton.style.marginLeft = "auto";

    // The user wants to reply to this post: update the displayed parent
    replyButton.addEventListener("click", () => {
      if (!this.aPostIsSelected) {
        this.postToReplyToPath = post.path;
        this.postToReplyToId = post.path;

        // Need to update the MessageSection element,
        // to say "Reply to Albert Einstein" (if the person has
        // just clicked the Reply Icon on an existing post by Albert Einstein).
        
        // ABC

        // I moved the sending of the event from here to after I create the <MessageComponent> element.
        // const newUpdateMessageSectionEvent = new CustomEvent("updateMessageSectionWhenSelectPostEvent", {detail: {usernameOfPostToReplyTo: post.user}});
        // document.dispatchEvent(newUpdateMessageSectionEvent);

        /*
        this.replyToInfo.innerHTML = `Reply to ` + post.user;
        this.replyToInfo.style.visibility = "visible";

        this.closeReplyIcon.style.visibility = "visible";
        */

        this.aPostIsSelected = true;

        newPost.getPostElem().style.backgroundColor = "#d0c9bf";
        newPost.getPostElem().style.border = "5px solid #a33";

        let position = this.findReplyPosition(Date.now(), post, post.children);
        let previousPost = position[0];
        if (previousPost) {
          /*
          let exampleHTML = document.createElement("section");
          exampleHTML.innerText = "example of where the message box will go for a reply";
          previousPost.after(exampleHTML);
          */

          // Check to see if the bottom sidebar has a <MessageSection> component,
          // or possibly the <ol> of posts has a <MessageSection> component.
          // If it does, then remove that <MessageSection> component.

          // I just need to create a new <MessageSection> component,
          // and I need to enclose that in a <li>,
          // and I need to insert that <li> right after "previousPost".

          const existingMessageSection = document.getElementById("unique-id-for-message-section");
          if (existingMessageSection!=null && (existingMessageSection instanceof HTMLElement)) {
            // So, if there already exists a <MessageSection> component in the DOM body
            // then delete this <MessageSection> component from the DOM body.

            // Assume that there does not exist more than one <MessageSection> component in the DOM body.
            // If there is two <MessageSection> components in the DOM body,
            // this code would only delete one <MessageSection> component,
            // when really we would want to delete ALL existing <MessageSection> components,
            // not just one.

            existingMessageSection.remove();
          }

          const newMessageSectionComponent = document.createElement("message-section");
          newMessageSectionComponent.id = "unique-id-for-message-section";

          const newLIElement = document.createElement("li");
          newLIElement.appendChild(newMessageSectionComponent);
          previousPost.after(newLIElement);

          const newUpdateMessageSectionEvent = new CustomEvent("updateMessageSectionWhenSelectPostEvent", {detail: {usernameOfPostToReplyTo: post.user}});
          document.dispatchEvent(newUpdateMessageSectionEvent);
  

          /*
          const msgInputsPlusReplySection = document.querySelector("#original-msg-inputs-plus-reply-section");
          if (!(msgInputsPlusReplySection instanceof HTMLElement)) {
            
          } else {
            console.log("msgInputsPlusReplySection instanceof HTMLElement");
            const clonedReplySection = msgInputsPlusReplySection.cloneNode(true);

            const orderedListEle = document.querySelector("#comment-container");
            if (!(orderedListEle instanceof HTMLOListElement)) {
              console.log("orderedListEle is NOT HTMLOListElement", orderedListEle);
        
            } else {
              const newLIElement = document.createElement("li");
              newLIElement.appendChild(clonedReplySection);
              previousPost.after(newLIElement);

              msgInputsPlusReplySection.innerHTML = ``;

              // Add all the event listeners to all the parts of the Message Section.


              // Because I inserted "newLIElement" right after the previousPost LI Element
              // inside the <ol>, orderedListEle (the <ol> element) should now
              // contain a #message and a #send-button element.

              const msgInput = orderedListEle.querySelector("#message") as HTMLTextAreaElement;
              const msgSend = orderedListEle.querySelector("#send-button") as HTMLButtonElement;
              if (msgInput != null && msgSend != null) {
                this.addClickListenerForMsgSendButton(msgSend, msgInput);
              }

              const stopReplyButton = orderedListEle.querySelector("#stop-reply-icon");
              if (!(stopReplyButton instanceof HTMLElement)) {
                console.log("stopReplyButton is not a element!", stopReplyButton);
                return;
              }

              stopReplyButton.addEventListener("click", async (event: MouseEvent) => {
                slog.info("pageView: stopReplyButtonListener beginning");

                // Send an event to main to refresh the workspaces and channels
                const newRefreshEvent = new CustomEvent("stopReplyEvent", { detail: {} });
                document.dispatchEvent(newRefreshEvent);
              });


            }
          } // END of else (orderedListEle instanceof HTMLOListElement)
          */

        }
      }
    });

    // Wrap the post component in a list element
    const newPostListElem = document.createElement("li");
    newPostListElem.className = "post-component-list-elem";
    newPostListElem.id = post.path;
    newPostListElem.style.marginRight = "100px";
    newPostListElem.style.marginBottom = "15px";
    newPostListElem.style.marginTop = "15px";

    newPostListElem.append(newPost);

    // Indent the message accordingly
    newPostListElem.style.paddingLeft = post.level * 50 + "px";

    newPostListElem.addEventListener("displayNewReplyEvent", ((
      evt: CustomEvent<DisplayNewReplyEvent>,
    ) => {
      slog.info("postView: DisplayNewReplyEvent listener beginning");
      // Create a new post to represent the incoming reply
      let newReply: Post = evt.detail.reply;
      newReply.level = post.level + 1;

      this.appendNewPost(newReply, post, loggedInUser);
    }) as EventListener);

    // Add effects when the user's mouse hovers over it.
    newPost
      .getPostElem()
      .addEventListener("mouseenter", () => {
        if (!this.aPostIsSelected) {
          newPost.getPostElem().style.backgroundColor = "#d0c9bf";
        }
      });

    newPost
      .getPostElem()
      .addEventListener("mouseleave", () => {
        if (!this.aPostIsSelected) {
          newPost.getPostElem().style.backgroundColor = "#a0998f";
        }
      });

    // Get the new post's reaction display
    const newPostReactionsDisplay = newPost.getPostElem().querySelector(
      "reactions-display",
    ) as ReactionsDisplay;
    if (!(newPostReactionsDisplay instanceof ReactionsDisplay)) {
      console.log(
        "newPostReactionsDisplay is NOT a instance of ReactionsDisplay. newPostReactionsDisplay is ",
        newPostReactionsDisplay,
      );
      throw new Error(`Could not create a new post!`);
    }

    // Initialize the post's reaction display
    newPostReactionsDisplay.initEachReaction(post.reactions, loggedInUser);

    // Add listeners to each reaction for the user to react
    const newPostReactionNames = newPostReactionsDisplay.getReactionNames();
    newPostReactionNames.forEach((label) => {
      if (newPostReactionsDisplay.shadowRoot) {
        // Get the reaction component associated with the reaction
        const curReactionComponent = newPostReactionsDisplay.shadowRoot.getElementById(label + "-reaction-component");
        if (!(curReactionComponent instanceof ReactionComponent)) {
          console.log(
            "curReactionComponent is NOT a ReactionComponent element, curReactionComponent is ",
            curReactionComponent,
          );
          throw new Error(`Could not create a new post!`);
        }

        curReactionComponent.addEventListener("click", async () => {
          let operation: string;

          // Check whether the user has already reacted.
          if (curReactionComponent.getIsClicked()) {
            operation = "ArrayRemove";
          } else {
            operation = "ArrayAdd";
          }

          // Send an event to main to request a PATCH for this reaction
          const newReactionEvent = new CustomEvent("sendReactionEvent", {
            detail: {
              path: post.path,
              op: operation,
              reaction: label,
            },
          });
          document.dispatchEvent(newReactionEvent);

          const buttonSound = new ButtonSound();
          buttonSound.playSound(
            "https://bigsoundbank.com/UPLOAD/mp3/2278.mp3",
          );
        });
      }
    });

    return newPostListElem;
  }

  /**
   * Appends the given post to the HTML display at the correct position.
   * Accounts for both replies and top-level posts, and places the new post
   * in the appropriate time-sent order.
   * @param post the object containing the post data to add to the display
   * @param parent the parent of the post. Undefined if post is top-level.
   */
  appendNewPost(
    post: Post,
    parent: Post | undefined,
    loggedInUser: string,
  ): void {

    console.log("RUN appendNewPost");

    console.log("loggedInUser=", loggedInUser);
    console.log("post.user=", post.user);


    // The logged-in user is NOT the creator of the new post
    if (!(loggedInUser === post.user)) {
      
      // The logged-in user has already selected a post to reply to.
      if (this.aPostIsSelected) {
        const postContainerEle = document.getElementById("container");
        if (postContainerEle!=null && (postContainerEle instanceof HTMLElement)) {
          postContainerEle.scrollTop = postContainerEle.scrollTop + 160;
        }
      }
    }
    //

    const newPostLiElem = this.displayNewPost(post, loggedInUser);

    let lst = this.posts;
    if (parent) {
      lst = parent.children;
    }

    // Find the currect position to add the new post amongst its parent's replies
    let position = this.findReplyPosition(post.time, parent, lst);
    let previousPost = position[0];
    let postIdx = position[1];

    // Append the new post to the HTML display
    if (!previousPost) {
      this.postList.prepend(newPostLiElem);
    } else {
      previousPost.after(newPostLiElem);
    }

    // Add the new post to the list of replies/top-level posts
    lst.splice(postIdx, 0, post);

    // Notify that this post's pending replies can be displayed now
    let pendingReplies = this.pendingReplies.get(post.path);
    if (pendingReplies != undefined) {
      for (let reply of pendingReplies) {
        const newReplyEvent = new CustomEvent("displayNewReplyEvent", {
          detail: { reply: reply },
        });
        newPostLiElem.dispatchEvent(newReplyEvent);
      }
    }
  }


  /**
   * Finds the position of a new post. Accounts for replies and time positioning.
   * @param timeSent the time at which the new post is sent.
   * @param parent the parent of the new post, can be undefined if the post is top-level.
   * @param lst the list of posts residing at the same reply hierarchy as post.
   * @returns an array where the first element is the HTML representation of the post
   *          immediately preceeding the new reply. The second element is the index that
   *          the post should be inserted in the given lst.
   */
  findReplyPosition(timeSent: number, parent: Post | undefined, lst: Post[]): [HTMLLIElement | undefined, number] {
    slog.info("postView: findReplyPosition() beginning");

    let currIdx = 0;
    // Find the currect position to add the new post amongst its parent's replies
    while (currIdx < lst.length) {
      if (timeSent < lst[currIdx].time) {
        break;
      } else {
        currIdx++;
      }
    }

    // Post should be first
    if (currIdx == 0) {
      if (parent == undefined) {
        return [, currIdx];
      } else {
        // This post is the first reply of a post
        let parentElem = document.getElementById(parent.path);
        if (!(parentElem instanceof HTMLLIElement)) {
          console.log(
            "appendNewPost(): parentElem is not an HTMLLiElement: ",
            parentElem,
          );
          throw new Error(
            `Could not create a new post!`,
          );
        }
        return [parentElem, currIdx];
      }
    } else {
      // Find the post before the current post
      let previousPost = lst[currIdx - 1];
      // Get the lowest reply of the previous post
      while (previousPost.children.length > 0) {
        previousPost = previousPost.children[previousPost.children.length - 1];
      }

      // Append in the correct HTML position
      let previousHTMLLiElem = document.getElementById(previousPost.path);
      if (!(previousHTMLLiElem instanceof HTMLLIElement)) {
        console.log(
          "appendNewPost(): previousHTMLLiElem is not an HTMLLiElement: ",
          previousHTMLLiElem,
        );
        throw new Error(
          `Could not create a new post!`,
        );
      }
      return [previousHTMLLiElem, currIdx];
    }
  }

  /**
   * Adds a pending reply to wait on its parent to be displayed.
   * @param reply The current reply's data to be shown in the future.
   */
  addPendingReply(reply: Post): void {
    // Add the reply and its parent to the pending map
    let parentsReplies = this.pendingReplies.get(reply.parent);
    if (parentsReplies == undefined) {
      this.pendingReplies.set(reply.parent, [reply]);
    } else {
      parentsReplies.push(reply);
    }
  }

  /**
   * Clears the UI of its existing posts and replies.
   */
  clearPosts(): void {
    slog.info("postView: clearPosts() beginning");

    // Clear the post list.
    this.postList.innerHTML = "";
    // this.replyToInfo.textContent = "REPLY TO";

    this.postToReplyToPath = "";
    this.postToReplyToId = "";

    this.aPostIsSelected = false;

    this.posts = [];
    this.pendingReplies = new Map<string, Post[]>();
  }

  /**
   * Takes the given string and properly formats it to have appropriate
   * bold and italic text. Also formats links and reactions.
   *
   * @param text  the string to render
   * @returns     the formatted version of the text
   */
  renderMarkdown(text: string): string {
    if (text == undefined) {
      return "";
    }

    // Format bold text.
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

    // Format italic text.
    text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    // Format line breaks.
    text = text.replace(/\n/g, "<br>");

    // Format links.
    text = text.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      `<a href='$2' target='_blank'>$1</a>`,
    );

    // Format reaction emojis.
    text = text.replace(/:(\w+):/g, (match, reactionName) => {
      switch (reactionName) {
        case "smile":
          return `<iconify-icon icon="lucide:smile" aria-label="smile"></iconify-icon>`;
        case "frown":
          return `<iconify-icon icon="lucide:frown" aria-label="frown"></iconify-icon>`;
        case "like":
          return `<iconify-icon icon="lucide:thumbs-up" aria-label="thumbs-up"></iconify-icon>`;
        case "celebrate":
          return `<iconify-icon icon="lucide:party-popper" aria-label="party-popper"></iconify-icon>`;
        default:
          // Keep original text for unsupported reactions.
          return match;
      }
    });

    return text;
  }
}

/**
 * 
 */
export function escapeInput(input: string): string {
  const sanitizeMap: { [key: string]: string } = {
    "&": '&amp;',
    "<": '&lt;',
    ">": '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    "/": '&#x2F;',
  };
  return input.replace(/[&<>"'/]/ig, (match) => (sanitizeMap[match]));
}
