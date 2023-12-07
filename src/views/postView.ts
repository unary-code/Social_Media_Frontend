import { slog } from "../slog";
import { ButtonSound } from "../buttonSound";

// Event for a user sending a new message in a channel.
export type SendMessageEvent = {
  parent: string;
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
  updateReactionsIsByLoggedInUser: boolean;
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

declare global {
  // Map containing the events that will be sent between view and main.
  interface DocumentEventMap {
    sendMessageEvent: CustomEvent<SendMessageEvent>;
    updateReactionEvent: CustomEvent<UpdateReactionEvent>;
    sendReactionEvent: CustomEvent<SendReactionEvent>;
    displayNewReplyEvent: CustomEvent<DisplayNewReplyEvent>;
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
    console.log("NEW REACTION BUTTON AND ITS REACT COUNT: ", this.reactButton);
    console.log("ITS REACT COUNT: ", this.reactCount);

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

    // Find if the number of reactions increased or decreased
    let reactionAdded = false;
    if (usersArray.length > parseInt(oldReactCountText)) {
      reactionAdded = true;
    }
    // Update the displayed count
    console.log("CURRENT TEXT CONTENT: ", this.reactCount.textContent);
    console.log("NEW USERS ARRAY: ", usersArray);
    this.reactCount.textContent = usersArray.length.toString();

    if (currUserReacting) {
      // Then we can change the background color, one direction or the other direction.
      if (reactionAdded) {
        this.isClicked = true;
        this.reactButton.style.backgroundColor = "#b80";
      } else {
        this.isClicked = false;
        this.reactButton.style.backgroundColor = "#fa0";
      }
    }
  }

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
   * Instantiates and displays the reactions for a post. 
   * @param reactionMap a map of reaction names to the array of users who reacted with them.
   * @param loggedInUser the name of the current logged in user.
   */
  updateDisplayWithReactionMap(
    reactionMap: Map<string, string[]>,
    loggedInUser: string,
  ) {
    slog.info("ReactionsDisplay: updateDisplayWithReactionMap beginning");
    // Create a reaction component for each supported reaction
    const allReactions = ["smile", "frown", "like", "celebrate"];
    for (let reaction of allReactions) {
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
        console.log("ReactionsDisplay: updateDisplayWithReactionMap() could not find users array");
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
        console.log("ReactionsDisplay: updateDisplayWithReactionMap() could not find the reaction icon");
        throw new Error(`Could not find the reaction icon!`);
      }

      newReactionComponent.updateReaction(
        users,
        false
      )

      // Add the new reaction to this reaction display
      if (this.shadowRoot) {
        this.shadowRoot.appendChild(newReactionComponent);
      }
    }
  }

  updateReactionsDisplay(
    newReactions: Map<string, string[]>,
    updateReactionsIsByLoggedInUser: boolean,
  ) {
    newReactions.forEach((value: string[], key: string) => {
      this.reactionNames.add(key);
      const curIcon = this.reactionNameToIconMap.get(key);

      if (curIcon !== undefined) {
        // Find the appropriate <reaction-component> element, which corresponds with
        // the reaction of name "key".
        if (this.shadowRoot) {
          const curReactionComponent: ReactionComponent =
            this.shadowRoot.getElementById(
              key + "-reaction-component",
            ) as ReactionComponent;

          if (!(curReactionComponent instanceof ReactionComponent)) {
            console.log(
              "curReactionComponent is NOT a ReactionComponent element, curReactionComponent is ",
              curReactionComponent,
            );
            throw new Error(`updateReactionsDisplay: could not find the reaction component!`);
          }

          // Update the appropriate reaction component
          curReactionComponent.updateReaction(
            value,
            updateReactionsIsByLoggedInUser
          );
        }
      }
    });
  }

  // reactionNames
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

    // Get the reply icon inside the component
    const replyToPostIconContainerEle = this.postElem.querySelector(
      ".replyToPostIconContainer",
    );
    if (!(replyToPostIconContainerEle instanceof HTMLElement)) {
      console.log(
        "replyToPostIconContainerEle is not a HTML element:",
        replyToPostIconContainerEle,
      );
      return;
    }

    // Style the reply icon
    replyToPostIconContainerEle.style.textAlign = "right";
    
    // Create the section for the post's reactions and style it.
    const msgReactions = document.createElement("reaction-component");
    msgReactions.style.display = "flex";
    msgReactions.style.flexDirection = "row";
    msgReactions.style.alignItems = "center";
    if (!(msgReactions instanceof ReactionComponent)) {
      console.log("No reaction-component element");
    }

    // Append the component to the shadow root.
    if (this.shadowRoot) {
      this.shadowRoot.append(newPost);
    } else {
      console.log("PostComponent: Could not create shadow root!");
      throw new Error(`PostComponent could not be created!`);
    }
  }

  connectedCallback(): void {
    // Handle new reactions and update this reaction counter
    this.postElem.addEventListener("updateReactionEvent", ((
      evt: CustomEvent<UpdateReactionEvent>,
    ) => {
      slog.info("PostComponent connectedCallback(): UpdateReactionEvent Listener beginning");

      const reactionsDisplayEle = this.postElem.querySelector(
        "reactions-display",
      ) as ReactionsDisplay;
      reactionsDisplayEle.updateReactionsDisplay(
        evt.detail.reactions,
        evt.detail.updateReactionsIsByLoggedInUser,
      );
    }) as EventListener);
  }

/**
 * Creates this post's reaction display.
 * @param reactionMap a map of reaction names to their respective reacting users.
 * @param loggedInUser the current logged in user.
 */
  setReactions(
    reactionMap: Map<string, string[]>,
    loggedInUser: string,
  ) {
    slog.info("PostComponent: setReactions beginning");

    // Create the reactions display component
    const msgReactions = document.createElement("reactions-display");
    if (!(msgReactions instanceof ReactionsDisplay)) {
      console.log("PostComponent: setReactions() msgReactions is not a ReactionsDisplay");
      throw new Error(`Could not create the reactions to a post!`);
    }
    // Style the reactions display component
    msgReactions.style.display = "flex";
    msgReactions.style.flexDirection = "row";
    msgReactions.style.alignItems = "center";

    // Update the reactions display with the post's current reaction map
    msgReactions.updateDisplayWithReactionMap(
      reactionMap,
      loggedInUser,
    );

    // Add the reactions to the card
    let cardSection = this.postElem.querySelector("#post-card");

    if (!(cardSection instanceof HTMLElement)) {
      console.log("cardSection is not an HTML element:", cardSection);
      throw new Error(`Post Component: could not find cardSection!`);
    }

    cardSection.append(msgReactions);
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
    // Get the input message and button
    const msgInput = document.getElementById("message");
    const msgSend = document.getElementById("send-button");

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
    const replyToInfo = document.getElementById("reply-to-info");
    if (!(replyToInfo instanceof HTMLParagraphElement)) {
      console.log("replyToInfoDiv is not a Paragraph element:", replyToInfo);
      throw new Error(`postView: Could not find the reply to info text!`);
    }
    this.replyToInfo = replyToInfo;
    this.replyToInfo.style.display = "inline";

    // Get the replying to info container
    const closeReplyIconEle = document.getElementById("stop-reply-icon");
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

    // Get the section with all posts.
    const postList = document.getElementById("comment-container");
    if (!(postList instanceof HTMLOListElement)) {
      console.log("postList is not an HTMLOListElement:", postList);
      throw new Error(`postView: Could not find the list of all posts!`);
    }
    this.postList = postList;

    // Handle message sends
    msgSend.addEventListener("click", async (event: MouseEvent) => {
      event.preventDefault();
      let msgContent = msgInput.value;

      // Send a sendMessageEvent to main to create a post
      const newMessageEvent = new CustomEvent("sendMessageEvent", {
        detail: {
          parent: this.postToReplyToPath,
          msg: msgContent,
        },
      });
      document.dispatchEvent(newMessageEvent);

      const buttonSound = new ButtonSound();
      buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/1313.mp3");

      this.updateWhenUnselectPost();

      msgInput.value = "";
    });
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

    this.replyToInfo.innerHTML = `REPLY TO`;
    this.replyToInfo.style.visibility = "hidden";

    this.closeReplyIcon.style.visibility = "hidden";

    this.aPostIsSelected = false;
  }

  /**
   * Displays a new post in the current channel.
   *
   * @param post the new post to be displayed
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

    // Create the post header.
    const postHeader = postShadow.getElementById("post-header");

    if (!(postHeader instanceof HTMLElement)) {
      slog.info("postHeader is not an HTML element");
      throw new Error(
        `displayNewPost(): Could not find the post's header`,
      );
    }

    postHeader.style.display = "flex";
    postHeader.style.flexDirection = "row";

    /*
    Get the post's message content and user-time info containers.
    Input the message and meta info into the new post.
    */
    const msgContent = postShadow.getElementById("message-content");
    const msgInfo = postShadow.getElementById("message-info");

    if (!(msgContent instanceof HTMLElement)) {
      console.log("msgContent is not an HTML element:", msgContent);
      throw new Error(
        `displayNewPost(): Could not find the post's message content`,
      );
    }

    if (!(msgInfo instanceof HTMLElement)) {
      console.log("msgInfo is not an HTML element:", msgInfo);
      throw new Error(
        `displayNewPost(): Could not find the post's message info`,
      );
    }

    msgContent.innerHTML = this.renderMarkdown(post.msgContent);
    msgContent.style.marginTop = "5px";
    msgContent.style.marginBottom = "10px";
    const date = new Date(post.time).toString();
    msgInfo.textContent = post.user + " - " + date;

    // Get the reply icon element
    const replyButton = postShadow.querySelector(".replyToPostIconContainer");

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

        this.replyToInfo.innerHTML = `Reply to ` + post.user;
        this.replyToInfo.style.visibility = "visible";

        this.closeReplyIcon.style.visibility = "visible";

        this.aPostIsSelected = true;

        newPost.getPostElem().style.backgroundColor = "#d0c9bf";
        newPost.getPostElem().style.border = "5px solid #a33";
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

      this.appendNewPost(newReply, post, post.children, loggedInUser);
    }) as EventListener);

    newPost.setReactions(post.reactions, loggedInUser);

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

    // Add a listener for when you click that reaction button.
    let cardSection = newPost.getPostElem().querySelector("#post-card");

    if (!(cardSection instanceof HTMLElement)) {
      console.log("cardSection is not an HTML element: ", cardSection);
      throw new Error(`displayNewPost(): could not find the post's card!`);
    }

    const newPostReactionsDisplay = cardSection.querySelector(
      "reactions-display",
    ) as ReactionsDisplay;
    if (!(newPostReactionsDisplay instanceof ReactionsDisplay)) {
      console.log(
        "newPostReactionsDisplay is NOT a instance of ReactionsDisplay. newPostReactionsDisplay is ",
        newPostReactionsDisplay,
      );
      throw new Error(`displayNewPost(): could not create a ReactionsDisplay!`);
    }

    const newPostReactionNames = newPostReactionsDisplay.getReactionNames();
    newPostReactionNames.forEach((label) => {
      console.log(label);
      if (newPostReactionsDisplay.shadowRoot) {
        const curReactionComponent: ReactionComponent =
          newPostReactionsDisplay.shadowRoot.getElementById(
            label + "-reaction-component",
          ) as ReactionComponent;
        if (!(curReactionComponent instanceof ReactionComponent)) {
          console.log(
            "curReactionComponent is NOT a ReactionComponent element, curReactionComponent is ",
            curReactionComponent,
          );
          throw new Error(`displayNewPost(): could not create a ReactionComponent!`);
        }

        curReactionComponent.addEventListener(
          "click",
          async () => {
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
          },
        );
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
   * @param lst the list of posts at the same reply level as post
   */
  appendNewPost(
    post: Post,
    parent: Post | undefined,
    lst: Post[] = this.posts,
    loggedInUser: string,
  ): void {
    const newPostLiElem = this.displayNewPost(post, loggedInUser);

    let currIdx = 0;
    // Find the currect position to add the new post amongst its parent's replies
    while (currIdx < lst.length) {
      if (post.time < lst[currIdx].time) {
        break;
      } else {
        currIdx++;
      }
    }

    // Post should be first
    if (currIdx == 0) {
      if (parent == undefined) {
        // Post is at the top of the page
        this.postList.prepend(newPostLiElem);
      } else {
        // This post is the first reply of a post
        let parentElem = document.getElementById(parent.path);
        if (!(parentElem instanceof HTMLLIElement)) {
          console.log(
            "appendNewPost(): parentElem is not an HTMLLiElement: ",
            parentElem,
          );
          throw new Error(
            `appendNewPost(): Could not find the parent HTML element to append to!`,
          );
        }
        parentElem.after(newPostLiElem);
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
          `appendNewPost(): Could not find the previous HTML element to append to!`,
        );
      }
      previousHTMLLiElem.after(newPostLiElem);
    }

    // Add the new post to the list of replies/top-level posts
    lst.splice(currIdx, 0, post);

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
    this.replyToInfo.textContent = "REPLY TO";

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

    console.log("AFTER replacing something with <a> elements, text=");
    console.log(text);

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
