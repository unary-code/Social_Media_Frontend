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
  userWhoClicked: string;
};

// Event to display a new user's reply.
export type DisplayNewReplyEvent = {
  reply: Post;
};

// Event to store a pending reply waiting for its parent
export type PendingReplyEvent = {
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
    pendingReplyEvent: CustomEvent<PendingReplyEvent>;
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

/* A web component to display one post reaction */
class ReactionComponent extends HTMLElement {
  private isClicked: boolean;
  // private clickedBy: string | null;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.isClicked = false;
    // this.clickedBy = null;

    // const reactionIconWithCountSection = document.createElement("button");
    // this.reactButton = reactionIconWithCountSection;
    // // reactionIconWithCountSection.style.color = "#0e4574";
    // reactionIconWithCountSection.classList.add("reactionIconWithCountSectionClass");
    // reactionIconWithCountSection.style.color = "#ff0";
    // reactionIconWithCountSection.style.backgroundColor = "#a0f";
    // reactionIconWithCountSection.style.borderRadius = "5px";
    // reactionIconWithCountSection.style.marginLeft = "10px";
    // reactionIconWithCountSection.style.marginRight = "10px";

    // // reactionIconWithCountSection.style.paddingRight = "30px";
    // reactionIconWithCountSection.style.width = "75px";
    // reactionIconWithCountSection.style.display = "flex";
    // reactionIconWithCountSection.style.justifyContent = "space-between";

    // this.reactContainer = document.createElement("section");
    // this.reactContainer.appendChild(reactionIconWithCountSection);

    // this.shadow.appendChild(this.reactContainer);
  }

  // setIcons(reactionMap: Map<string, string[]>, icon: string, label: string, post: HTMLElement): void {
  //   this.reactButton.id = label + "-button";
  //   this.reactButton.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon><section id=${label + "-count"} class="reaction-count-section" style="color: #0e4574; background-color: #0ff">-1</section>`;

  //   const reactionCountSection = this.reactContainer.querySelector("section.reaction-count-section");
  //   if (!(reactionCountSection instanceof HTMLElement)) {
  //     console.log("reactionCountSection is not a section:", reactionCountSection);
  //     return;
  //   }

  //   if (reactionArray) {
  //     reactionCountSection.textContent = reactionArray.length.toString();
  //     reactionCountSection.innerHTML = reactionArray.length.toString();
  //   }

  //   this.reactButton.addEventListener("click", () => {
  //     console.log("reactionToggle change EVENT");
  //     let operation: string;

  //     // Check whether the user already reacted or not
  //     if (this.reacted) {
  //       operation = "ArrayRemove";
  //     } else {
  //       operation = "ArrayAdd";
  //     }
  //     this.reacted = !this.reacted;

  //     // Send an event to main to request a PATCH for this reaction
  //     const newReactionEvent = new CustomEvent("sendReactionEvent", {
  //       detail: {
  //         path: post.id,
  //         op: operation,
  //         reaction: label
  //       },
  //     });
  //     document.dispatchEvent(newReactionEvent);
  //   })
  // }

  /**
   * Creates and displays the given reaction for a post.
   *
   * @param reactionMap
   * @param icon
   * @param label
   * @param post
   */
  // displayReaction is NOT CALLED ANYMORE.
  displayReaction(
    reactionMap: Map<string, string[]>,
    icon: string,
    label: string,
    post: HTMLElement,
  ): void {
    if (this.shadowRoot) {
      console.log("RUN OF displayReaction (this.shadowRoot) is true");

      const reactionIconWithCountSection = document.createElement("button");
      // reactionIconWithCountSection.style.color = "#0e4574";
      reactionIconWithCountSection.classList.add(
        "reactionIconWithCountSectionClass",
      );
      // reactionIconWithCountSection.style.color = "#ff0";
      // reactionIconWithCountSection.style.backgroundColor = "#a0f";
      reactionIconWithCountSection.style.backgroundColor = "#fa0";
      reactionIconWithCountSection.style.borderRadius = "5px";
      reactionIconWithCountSection.style.marginLeft = "10px";
      reactionIconWithCountSection.style.marginRight = "10px";

      // reactionIconWithCountSection.style.paddingRight = "30px";
      reactionIconWithCountSection.style.width = "75px";
      reactionIconWithCountSection.style.display = "flex";
      reactionIconWithCountSection.style.justifyContent = "space-between";

      reactionIconWithCountSection.id = label + "-button";

      // visibility: hidden
      // Got rid of "marginLeft: 21px;" for <section id=${label + "-count"}> element.
      reactionIconWithCountSection.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon><section id=${
        label + "-count"
      } class="reaction-count-section" style="color: #0e4574; background-color: #0ff">-1</section>`;

      /*
      const reactionCount = document.createElement("section");
      reactionCount.id = label + "-count";
      reactionCount.style.marginLeft = "21px";
      reactionCount.style.color = "#0e4574";
      */

      console.log("reactionMap=", reactionMap);
      console.log("typeof(reactionMap)=", typeof reactionMap);
      console.log("label=", label);
      console.log("typeof(label)=", typeof label);

      const reactionArray = reactionMap.get(label);

      const reactionContainer = document.createElement("section");

      /*
      reactionContainer.appendChild(reactionToggle);
      reactionContainer.appendChild(reactionCount);
      */
      reactionContainer.appendChild(reactionIconWithCountSection);

      this.shadowRoot.appendChild(reactionContainer);

      const reactionCountSection = reactionContainer.querySelector(
        "section.reaction-count-section",
      );
      if (!(reactionCountSection instanceof HTMLElement)) {
        console.log(
          "reactionCountSection is not a section:",
          reactionCountSection,
        );
        return;
      }

      if (reactionArray) {
        console.log("reactionArray.length=", reactionArray.length);
        console.log(
          "reactionCountSection.textContent=",
          reactionCountSection.textContent,
        );
        console.log(
          "reactionCountSection.innerHTML=",
          reactionCountSection.innerHTML,
        );
        reactionCountSection.textContent = reactionArray.length.toString();
        reactionCountSection.innerHTML = reactionArray.length.toString();
        console.log(
          "reactionCountSection.textContent=",
          reactionCountSection.textContent,
        );
        console.log(
          "reactionCountSection.innerHTML=",
          reactionCountSection.innerHTML,
        );
      }

      // Handle clicks on reactions

      // reactionToggle.addEventListener("change", () => {

      /*
      reactionIconWithCountSection.addEventListener("click", () => {
        console.log("reactionToggle change EVENT");
        let operation: string;

        // NEED TO FIND A WAY TO DETERMINE IF THE USER HAS ALREADY CLICKED
        // ON THE "SMILE" ICON OR NOT.
        operation = "ArrayAdd";
        

        // Send an event to main to request a PATCH for this reaction
        const newReactionEvent = new CustomEvent("sendReactionEvent", {
          detail: {
            path: post.id,
            op: operation,
            reaction: label
          },
        });
        document.dispatchEvent(newReactionEvent);
      });
      */
    } else {
      throw new Error("shadowRoot does not exist");
    }
  }

  updateDisplayWithUsers(
    icon: string,
    label: string,
    usersArray: string[],
    post: HTMLElement,
    loggedInUser: string,
  ) {
    console.log("RUN updateDisplayWithUsers");
    console.log("post.id=", post.id);
    if (this.shadowRoot) {
      // ASSUME THE label is "lucide:smile", not "smile" .

      // Literally, this only needs to use the usersArray.length,
      // but does not need to use any other info from usersArray.

      // creates a <button><iconify-icon><section></button> element.

      let reactionHasBeenMadeByLoggedInUser = false;
      for (let i = 0; i < usersArray.length; i++) {
        if (usersArray[i] === loggedInUser) {
          reactionHasBeenMadeByLoggedInUser = true;
          break;
        }
      }

      const reactionIconWithCountButton = document.createElement("button");
      // reactionIconWithCountButton.style.color = "#0e4574";
      reactionIconWithCountButton.classList.add(
        "reactionIconWithCountSectionClass",
      );
      // reactionIconWithCountButton.style.color = "#ff0";
      // reactionIconWithCountButton.style.backgroundColor = "#a0f";

      if (reactionHasBeenMadeByLoggedInUser) {
        reactionIconWithCountButton.style.backgroundColor = "#b80";
      } else {
        reactionIconWithCountButton.style.backgroundColor = "#fa0";
      }

      reactionIconWithCountButton.style.borderRadius = "5px";
      reactionIconWithCountButton.style.marginLeft = "10px";
      reactionIconWithCountButton.style.marginRight = "10px";

      // reactionIconWithCountButton.style.paddingRight = "30px";
      reactionIconWithCountButton.style.width = "75px";
      reactionIconWithCountButton.style.display = "flex";
      reactionIconWithCountButton.style.justifyContent = "space-between";

      reactionIconWithCountButton.id = label + "-button";

      // visibility: hidden
      // Got rid of "marginLeft: 21px;" for <section id=${label + "-count"}> element.
      reactionIconWithCountButton.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon><section id=${
        label + "-count"
      } class="reaction-count-section">-1</section>`;

      // Add a event listener to listen for when the person
      // clicks on the button for this reaction.
      // XYZ

      /*
      reactionIconWithCountButton.addEventListener("click", async (event: MouseEvent) => {
        console.log("CLICK ON reactionIconWithCountButton");
        let operation: string;

        // NEED TO FIND A WAY TO DETERMINE IF THE USER HAS ALREADY CLICKED
        // ON THE "SMILE" ICON OR NOT.

        operation = "ArrayAdd";

        // Send an event to main to request a PATCH for this reaction
        const newReactionEvent = new CustomEvent("sendReactionEvent", {
          detail: {
            path: post.id,
            op: operation,
            reaction: label
          },
        });
        document.dispatchEvent(newReactionEvent);
      });
      */

      /*
      const reactionCount = document.createElement("section");
      reactionCount.id = label + "-count";
      reactionCount.style.marginLeft = "21px";
      reactionCount.style.color = "#0e4574";
      */

      const reactionContainer = document.createElement("section");

      /*
      reactionContainer.appendChild(reactionToggle);
      reactionContainer.appendChild(reactionCount);
      */
      reactionContainer.appendChild(reactionIconWithCountButton);

      this.shadowRoot.appendChild(reactionContainer);

      const reactionCountSection = reactionContainer.querySelector(
        "section.reaction-count-section",
      );
      if (!(reactionCountSection instanceof HTMLElement)) {
        console.log(
          "reactionCountSection is not a section:",
          reactionCountSection,
        );
        return;
      }

      if (usersArray) {
        console.log("reactionArray.length=", usersArray.length);
        console.log(
          "reactionCountSection.textContent=",
          reactionCountSection.textContent,
        );
        console.log(
          "reactionCountSection.innerHTML=",
          reactionCountSection.innerHTML,
        );
        reactionCountSection.textContent = usersArray.length.toString();
        reactionCountSection.innerHTML = usersArray.length.toString();
        console.log(
          "reactionCountSection.textContent=",
          reactionCountSection.textContent,
        );
        console.log(
          "reactionCountSection.innerHTML=",
          reactionCountSection.innerHTML,
        );
      }
    }
  }

  /*
  // used to take post: Post as a argument
  updateReactionCount(label: string): void {
    this.reactButton.textContent = (parseInt(this.reactButton.innerHTML) + 1).toString();
  }
  */

  updateReactionDisplay(
    label: string,
    usersArray: string[],
    updateReactionsIsByLoggedInUser: boolean,
    isInitialization: boolean,
    userWhoClicked: string,
  ) {
    console.log(
      "RUN updateReactionDisplay: label=",
      label,
      " usersArray=",
      usersArray,
    );
    if (this.shadowRoot) {
      const reactCount = this.shadowRoot.getElementById(label + "-count");
      if (!(reactCount instanceof HTMLElement)) {
        console.log(
          "reactCount is NOT a Button element, reactCount is ",
          reactCount,
        );
        return;
      }

      let reactCountDidIncrease = false;
      let reactCountDidDecrease = false;

      let oldReactCountText = reactCount.textContent
        ? reactCount.textContent
        : "0";

      let oldReactCountInt = parseInt(oldReactCountText);
      if (usersArray.length > oldReactCountInt) {
        reactCountDidIncrease = true;
      }
      if (usersArray.length < oldReactCountInt) {
        reactCountDidDecrease = true;
      }

      reactCount.textContent = usersArray.length.toString();

      if (!isInitialization && updateReactionsIsByLoggedInUser) {
        // Then we can change the background color, one direction or the other direction.
        const reactButton = this.shadowRoot.getElementById(label + "-button");
        if (!(reactButton instanceof HTMLButtonElement)) {
          console.log(
            "reactButton is NOT a Button element, reactButton is ",
            reactButton,
          );
          return;
        }

        if (reactCountDidIncrease && !reactCountDidDecrease) {
          this.isClicked = true;
          // this.clickedBy = userWhoClicked;
          reactButton.style.backgroundColor = "#b80";
        } else if (reactCountDidDecrease && !reactCountDidIncrease) {
          this.isClicked = false;
          // this.clickedBy = null;
          reactButton.style.backgroundColor = "#fa0";
        }
      } // END OF if (!isInitialization && updateReactionsIsByLoggedInUser)
    }
  }

  getIsClicked(): boolean {
    return this.isClicked;
  }
}

class ReactionsDisplay extends HTMLElement {
  private reactionNames: Set<string>;
  private reactionNameToIconMap: Map<string, string>;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.reactionNames = new Set<string>();
    this.reactionNameToIconMap = new Map<string, string>([
      ["smile", "lucide:smile"],
      ["frown", "lucide:frown"],
      ["like", "lucide:thumbs-up"],
      ["celebrate", "lucide:party-popper"],
    ]);
  }

  updateDisplayWithReactionMap(
    reactionMap: Map<string, string[]>,
    postElement: HTMLElement,
    loggedInUser: string,
  ) {
    console.log("RUN updateDisplayWithReactionMap");
    console.log("reactionMap=", reactionMap);
    if (this.shadowRoot) {
      console.log("OUTER if (this.shadowRoot) is TRUE");
      console.log("reactionMap=", reactionMap);

      // I want to change reactionMap from a key of "smile"
      // to a key of the exact iconify icon string "lucide:smile"

      // Iterate over the map of reactions to arrays of usernames that
      // have made that reaction.

      console.log("REACTIONMAP BEFORE ITERATION:", reactionMap);
      const reactionMapAsMap = new Map<string, string[]>(reactionMap);
      const allReactions = ["smile", "frown", "like", "celebrate"];
      for (let reaction of allReactions) {
        const value = reactionMapAsMap.get(reaction);

        // IMPORTANT: Add the reaction name ("smile") to the reactionNames
        this.reactionNames.add(reaction);

        const curIcon = this.reactionNameToIconMap.get(reaction);
        if (curIcon && value) {
          // Creates a <reaction-component> element.
          const newReactionComponent = document.createElement(
            "reaction-component",
          ) as ReactionComponent;
          newReactionComponent.id = reaction + "-reaction-component";

          // reaction is 'label' . id is label + "-button"
          newReactionComponent.updateDisplayWithUsers(
            curIcon,
            reaction,
            value,
            postElement,
            loggedInUser,
          );
          newReactionComponent.updateReactionDisplay(
            reaction,
            value,
            false,
            true,
            loggedInUser,
          );

          if (this.shadowRoot) {
            console.log(
              "if (this.shadowRoot) is TRUE, so appending newReactionComponent to ReactionsDisplay's shadowRoot",
            );
            this.shadowRoot.appendChild(newReactionComponent);
          }
        }
      }
    }
  }

  updateReactionsDisplay(
    newReactions: Map<string, string[]>,
    updateReactionsIsByLoggedInUser: boolean,
    userWhoClicked: string,
  ) {
    console.log("newReactions=", newReactions);
    const newReactionsAsMap = new Map<string, string[]>(
      Object.entries(newReactions),
    );

    newReactionsAsMap.forEach((value: string[], key: string) => {
      // IMPORTANT: Add the reaction name ("smile") to the reactionNames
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
            return;
          }
          curReactionComponent.updateReactionDisplay(
            key,
            value,
            updateReactionsIsByLoggedInUser,
            false,
            userWhoClicked,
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
  // Represents the post's reply HTML element
  // private replyElem!: HTMLElement;

  // private isSelected: boolean;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    // this.isSelected = false;

    /*
    // Get the post list and template for a post component
    let postTemplate = document.querySelector("#post-template");
    if (!(postTemplate instanceof HTMLTemplateElement)) {
      console.log("postTemplate is not a template:", postTemplate);
      return;
    }
    // Create and add a new post from the template
    const clonedPost = postTemplate.content.cloneNode(true);
    */
    const newPost = document.createElement("section");
    // newPost.append(clonedPost);
    newPost.innerHTML = `<section class="post", id="post-card">
    <section class="messagePlusReplyIconContainer" style="display: flex; justify-items: space-between; justify-content: space-between; width: 100%">
      <section class="message", id="message-info">
        User - Time
      </section>
      <section class="replyToPostIconContainer"><iconify-icon icon="fa-solid:reply" aria-label="close" style="font-size: 40px;"></iconify-icon>
      </section>
    </section>
    <section class="message", id="message-content"></section>
  </section>`;

    // Style the new post
    this.postElem = newPost;
    // this.postElem.style.backgroundColor = '#141';
    this.postElem.style.backgroundColor = "#a0998f";
    this.postElem.style.width = "100%";
    this.postElem.style.paddingBottom = "100px";
    // this.postElem.style.paddingRight = '100px';
    this.postElem.style.borderRadius = "25px";
    this.postElem.style.padding = "20px";

    const postSectionEle = this.postElem.querySelector(".post");
    if (!(postSectionEle instanceof HTMLElement)) {
      console.log("postSectionEle is not a HTML element:", postSectionEle);
      return;
    }

    postSectionEle.style.width = "100%";

    // Get the reply icon inside the component
    // const replyToPostIconContainerEle = newPost.querySelector(".replyToPostIconContainer");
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
    // replyToPostIconContainerEle.style.backgroundColor = "#00f";
    replyToPostIconContainerEle.style.textAlign = "right";
    // replyToPostIconContainerEle.style.width = "100%";

    // replyToPostIconContainerEle.style.visibility = "hidden";

    /*
    replyToPostIconContainerEle.style.justifyItems = "end";
    replyToPostIconContainerEle.style.justifyContent = "end";
    */

    // replyToPostIconContainerEle.setAttribute("hidden", "hidden");
    // this.postElem.style.marginRight = '50px';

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
    }
  }

  connectedCallback(): void {
    // Get the reply icon for this post.
    // let replyToPostIconContainer = this.replyElem;

    // I moved this.postElem event listeners for "mouseenter" and "mouseleave" from
    // here to a method of PostComponent.

    // Handle new reactions and update this reaction counter
    this.postElem.addEventListener("updateReactionEvent", ((
      evt: CustomEvent<UpdateReactionEvent>,
    ) => {
      console.log("UPDATE REACTION EVENT");
      slog.info("postView: UpdateReactionEvent Listener beginning");
      // this.setReactions(evt.detail.reactions, false);

      console.log("evt.detail.reactions=", evt.detail.reactions);

      console.log("typeof(evt.detail.reactions)=", typeof evt.detail.reactions);

      const reactionsDisplayEle = this.postElem.querySelector(
        "reactions-display",
      ) as ReactionsDisplay;
      reactionsDisplayEle.updateReactionsDisplay(
        evt.detail.reactions,
        evt.detail.updateReactionsIsByLoggedInUser,
        evt.detail.userWhoClicked,
      );
    }) as EventListener);
  } // END of connectedCallback() method.

  /**
   * Sets the message's reactions.
   * @param reactionMap a map of reactions to their reacting users.
   */
  setReactions(
    reactionMap: Map<string, string[]>,
    appendReactionsToDOM: boolean,
    loggedInUser: string,
  ) {
    console.log("RUN setReactions");
    console.log("reactionMap=", reactionMap);

    // Create the section for the post's reactions.
    const msgReactions = document.createElement(
      "reactions-display",
    ) as ReactionsDisplay;
    msgReactions.style.display = "flex";
    msgReactions.style.flexDirection = "row";
    msgReactions.style.alignItems = "center";
    // if (!(msgReactions instanceof ReactionComponent)) {
    if (!(msgReactions instanceof ReactionsDisplay)) {
      console.log("No reactions-display element");
    } else {
      msgReactions.updateDisplayWithReactionMap(
        reactionMap,
        this.postElem,
        loggedInUser,
      );
      // msgReactions.updateReactionsDisplay(reactionMap, true);
      /*
      msgReactions.displayReaction(reactionMap, "lucide:smile", "smile", this.postElem);
      msgReactions.displayReaction(reactionMap, "lucide:frown", "frown", this.postElem);
      msgReactions.displayReaction(reactionMap, "lucide:thumbs-up", "like", this.postElem);
      msgReactions.displayReaction(reactionMap, "lucide:party-popper", "celebrate", this.postElem);
      */
    }

    // Add the reactions to the card
    let cardSection = this.postElem.querySelector("#post-card");

    if (!(cardSection instanceof HTMLElement)) {
      console.log("cardSection is not an HTML element:", cardSection);
      return;
    }

    /*
    const smileButton = cardSection.querySelector("button#lucide:smile-button");
    if (!(smileButton instanceof HTMLButtonElement)) {
      console.log("smileButton is not an HTML Button element:", smileButton);
      return;
    }
    smileButton.
    */

    console.log("RIGHT BEFORE I append msgReactions to cardSection");
    console.log("appendReactionsToDOM=", appendReactionsToDOM);
    if (appendReactionsToDOM) {
      cardSection.append(msgReactions);
    }
  }

  getPostElem() {
    return this.postElem;
  }

  /*
    setIsSelected(newIsSelected: boolean) {
      this.isSelected = newIsSelected;
    }
    */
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

  private aPostIsSelected: boolean = false;

  constructor() {
    // Get the input message and button
    const msgInput = document.getElementById("message");
    const msgSend = document.getElementById("send-button");

    // Check their types
    if (!(msgInput instanceof HTMLTextAreaElement)) {
      slog.info("msgInput is not a textarea element");
      throw new Error(`postView: Could not find the message input`);
    }

    if (!(msgSend instanceof HTMLButtonElement)) {
      slog.info("msgSend is not an button element");
      throw new Error(`postView: Could not find the message send button`);
    }

    // Get the replying to info container
    const replyToInfo = document.getElementById("reply-to-info");
    if (!(replyToInfo instanceof HTMLParagraphElement)) {
      console.log("replyToInfoDiv is not a Paragraph element:", replyToInfo);
      throw new Error(`postView: Could not find the reply to info text`);
    }
    this.replyToInfo = replyToInfo;
    this.replyToInfo.style.display = "inline";

    // Get the replying to info container
    const closeReplyIconEle = document.getElementById("stop-reply-icon");
    if (!(closeReplyIconEle instanceof HTMLElement)) {
      console.log("closeReplyIconEle is not a element:", closeReplyIconEle);
      throw new Error(
        `postView: Could not find the button that closes a reply`,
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
      throw new Error(`postView: Could not find the list of all posts`);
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

      /*
      this.postToReplyToPath = "";
      this.postToReplyToId = "";
      this.aPostIsSelected = false;

      this.replyToInfo.textContent = "";
      */

      this.updateWhenUnselectPost();

      msgInput.value = "";
    });

    document.addEventListener(
      "pendingReplyEvent",
      (evt: CustomEvent<PendingReplyEvent>) => {
        // Add the reply and its parent to the pending map
        let parentsReplies = this.pendingReplies.get(evt.detail.reply.parent);
        if (parentsReplies == undefined) {
          this.pendingReplies.set(evt.detail.reply.parent, [evt.detail.reply]);
        } else {
          parentsReplies.push(evt.detail.reply);
        }
      },
    );
  }

  /*
  update both the visual display (the UI webpage)
  and the PostView object's data fields.
  */
  updateWhenUnselectPost() {
    console.log("this.postToReplyToId=", this.postToReplyToId);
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

    this.replyToInfo.innerHTML = `Reply to `;
    this.replyToInfo.style.visibility = "hidden";

    this.closeReplyIcon.style.visibility = "hidden";
    // this.closeReplyIcon.style.display = "none";

    // this.setAPostIsSelected(false);
    this.aPostIsSelected = false;
  }

  setAPostIsSelected(newAPostIsSelected: boolean) {
    this.aPostIsSelected = newAPostIsSelected;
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
      throw new Error(`displayNewPost(): Could not create a PostComponent`);
    }

    // Get the new post component's shadow root
    const postShadow = newPost.shadowRoot;
    if (!(postShadow instanceof ShadowRoot)) {
      slog.info("displayNewPost(): newPost does not have a shadow root");
      throw new Error(`displayNewPost(): newPost does not have a shadow root`);
    }

    /*
    Get the post's message content and user-time info containers.
    Input the message and meta info into the new post.
    */
    let msgContent = postShadow.querySelector("#message-content");
    let msgInfo = postShadow.querySelector("#message-info");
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
    const date = new Date(post.time).toString();
    msgInfo.textContent = post.user + " - " + date;

    // Get the reply icon element
    let replyIcon = postShadow.querySelector(".replyToPostIconContainer");
    if (!(replyIcon instanceof HTMLElement)) {
      console.log("replyIcon is not an HTML element:", replyIcon);
      throw new Error(`displayNewPost(): Could not find the post's reply icon`);
    }
    // The user is wants to reply to this post: update the displayed parent
    replyIcon.addEventListener("click", () => {
      if (!this.aPostIsSelected) {
        this.postToReplyToPath = post.path;
        this.postToReplyToId = post.path;

        this.replyToInfo.innerHTML = `Reply to ` + post.user;
        this.replyToInfo.style.visibility = "visible";

        this.closeReplyIcon.style.visibility = "visible";
        // this.closeReplyIcon.style.display = "";

        this.aPostIsSelected = true;

        // XYZ
        // newPost.setIsSelected(true);
        newPost.getPostElem().style.backgroundColor = "#d0c9bf";
        newPost.getPostElem().style.border = "5px solid #a33";

        // this. style.backgroundColor = "#d0c9bf";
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

    newPost.setReactions(post.reactions, true, loggedInUser);

    // Add effects when the user's mouse hovers over it.
    newPost
      .getPostElem()
      .addEventListener("mouseenter", (event: MouseEvent) => {
        if (!this.aPostIsSelected) {
          console.log("MOUSEENTER ON postElem element.");
          newPost.getPostElem().style.backgroundColor = "#d0c9bf";
        }
        // replyToPostIconContainerEle.removeAttribute("hidden");
        // replyToPostIconContainer.style.visibility = "visible";
      });

    newPost
      .getPostElem()
      .addEventListener("mouseleave", (event: MouseEvent) => {
        console.log("MOUSELEAVE OUT OF postElem element.");

        if (!this.aPostIsSelected) {
          newPost.getPostElem().style.backgroundColor = "#a0998f";
        }

        // replyToPostIconContainerEle.setAttribute("hidden", "hidden");
        // replyToPostIconContainer.style.visibility = "hidden";
      });

    // for each reaction button, I need to add a listener for when you click that reaction button.
    let cardSection = newPost.getPostElem().querySelector("#post-card");

    if (!(cardSection instanceof HTMLElement)) {
      console.log("cardSection is not an HTML element:", cardSection);
      return newPostListElem;
    }

    // const newPostReactionsDisplay = newPost.querySelector("reactions-display") as ReactionsDisplay;
    const newPostReactionsDisplay = cardSection.querySelector(
      "reactions-display",
    ) as ReactionsDisplay;
    if (!(newPostReactionsDisplay instanceof ReactionsDisplay)) {
      console.log(
        "newPostReactionsDisplay is NOT a instance of ReactionsDisplay. newPostReactionsDisplay is ",
        newPostReactionsDisplay,
      );
      return newPostListElem;
    }

    console.log("IN DISPLAYNEWPOST, post.path=", post.path);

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
          return;
        }
        // curReactionComponent.
        // Question: Should I CHANGE from curReactionComponent.addEventListener to reactionButton.addEventListener ???
        curReactionComponent.addEventListener(
          "click",
          async (event: MouseEvent) => {
            console.log("CLICK ON reactionIconWithCountButton");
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
            `appendNewPost(): Could not find the parent HTML element to append to`,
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
          `appendNewPost(): Could not find the previous HTML element to append to`,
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
   * Clears the UI of its existing posts and replies.
   */
  clearPosts(): void {
    slog.info("postView: clearPosts() beginning");

    // Clear the post list.
    this.postList.innerHTML = "";
    this.replyToInfo.textContent = "";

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
