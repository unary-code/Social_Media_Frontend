import { slog } from "../slog";

// Event for a user sending a new message in a channel.
export type SendMessageEvent = {
  parent: string,
  msg: string
};

// Event for a user sending a new reaction update
export type SendReactionEvent = {
  path: string,
  op: string,
  reaction: string
}

// Event for a user reacting to a post.
export type UpdateReactionEvent = {
  reactions: Map<string, string[]>;
};

// Event to display a new user's top-level post.
export type DisplayNewPostEvent = {
  path: string;
  msg: string;
  parentPath: string;
  time: number;
  user: string;
};

// Event to display a new user's reply.
export type DisplayNewReplyEvent = {
  path: string;
  msg: string;
  parentPath: string;
  time: number;
  user: string;
};

// Event to update the PostView's "Reply to" post.
export type UpdateReplyToEvent = {
  postPath: string,
  usernameOfParentPost: string
}

declare global {
    // Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
      sendMessageEvent: CustomEvent<SendMessageEvent>;
      updateReactionEvent: CustomEvent<UpdateReactionEvent>;
      sendReactionEvent: CustomEvent<SendReactionEvent>;
      displayNewPostEvent: CustomEvent<DisplayNewPostEvent>;
      displayNewReplyEvent: CustomEvent<DisplayNewReplyEvent>;
      updateReplyToEvent: CustomEvent<UpdateReplyToEvent>;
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
  constructor() {
    super();
    // this.shadow = this.attachShadow({ mode: "open" });
    this.attachShadow({ mode: "open" });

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
  
  /*
  setIcons(reactionMap: Map<string, string[]>, icon: string, label: string, post: HTMLElement): void {
    this.reactButton.id = label + "-button";
    this.reactButton.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon><section id=${label + "-count"} class="reaction-count-section" style="color: #0e4574; background-color: #0ff">-1</section>`;

    const reactionMapAsMap = new Map<string, string[]>(Object.entries(reactionMap));

    const reactionCountSection = this.reactContainer.querySelector("section.reaction-count-section");
    if (!(reactionCountSection instanceof HTMLElement)) {
      console.log("reactionCountSection is not a section:", reactionCountSection);
      return;
    }

    const reactionArray = reactionMapAsMap.get(label);
    console.log("reactionArray=", reactionArray);
  
    if (reactionArray) {
      reactionCountSection.textContent = reactionArray.length.toString();
      reactionCountSection.innerHTML = reactionArray.length.toString();
    }

    this.reactButton.addEventListener("click", () => {
      console.log("reactionToggle change EVENT");
      let operation: string;

      // Check whether the user already reacted or not
      if (this.reacted) {
        operation = "ArrayRemove";
      } else {
        operation = "ArrayAdd";
      }
      this.reacted = !this.reacted;

      // Send an event to main to request a PATCH for this reaction
      const newReactionEvent = new CustomEvent("sendReactionEvent", {
        detail: {
          path: post.id,
          op: operation,
          reaction: label
        },
      });
      document.dispatchEvent(newReactionEvent);
    })
  }

  */
 

  /**
   * Creates and displays the given reaction for a post.
   * 
   * @param reactionMap 
   * @param icon 
   * @param label 
   * @param post 
   */
  // displayReaction is NOT CALLED ANYMORE.
  displayReaction(reactionMap: Map<string, string[]>, icon: string, label: string, post: HTMLElement): void {
    if (this.shadowRoot) {
      console.log("RUN OF displayReaction (this.shadowRoot) is true")

      const reactionIconWithCountSection = document.createElement("button");
      // reactionIconWithCountSection.style.color = "#0e4574";
      reactionIconWithCountSection.classList.add("reactionIconWithCountSectionClass");
      reactionIconWithCountSection.style.color = "#ff0";
      reactionIconWithCountSection.style.backgroundColor = "#a0f";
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
      reactionIconWithCountSection.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon><section id=${label + "-count"} class="reaction-count-section" style="color: #0e4574; background-color: #0ff">-1</section>`;

      /*
      const reactionCount = document.createElement("section");
      reactionCount.id = label + "-count";
      reactionCount.style.marginLeft = "21px";
      reactionCount.style.color = "#0e4574";
      */

      console.log("reactionMap=", reactionMap);
      console.log("typeof(reactionMap)=", typeof(reactionMap));
      console.log("label=", label);
      console.log("typeof(label)=", typeof(label));

      // const reactionMapAsMap = (reactionMap as Map<string, string[]>);
      const reactionMapAsMap = new Map<string, string[]>(Object.entries(reactionMap));
      console.log("reactionMapAsMap=", reactionMapAsMap);
      console.log("typeof(reactionMapAsMap)=", typeof(reactionMapAsMap));

      // const reactionArray = reactionMapAsMap.get(label);
      // if (reactionArray) {
      //   reactionCount.textContent = reactionArray.length.toString();
      // }

      const reactionContainer = document.createElement("section");

      /*
      reactionContainer.appendChild(reactionToggle);
      reactionContainer.appendChild(reactionCount);
      */
      reactionContainer.appendChild(reactionIconWithCountSection);

      
      this.shadowRoot.appendChild(reactionContainer);

      const reactionCountSection = reactionContainer.querySelector("section.reaction-count-section");
      if (!(reactionCountSection instanceof HTMLElement)) {
        console.log("reactionCountSection is not a section:", reactionCountSection);
        return;
      }

      const reactionArray = reactionMapAsMap.get(label);
      console.log("reactionArray=", reactionArray);
     
      if (reactionArray) {
        console.log("reactionArray.length=", reactionArray.length);
        console.log("reactionCountSection.textContent=", reactionCountSection.textContent);
        console.log("reactionCountSection.innerHTML=", reactionCountSection.innerHTML);
        reactionCountSection.textContent = reactionArray.length.toString();
        reactionCountSection.innerHTML = reactionArray.length.toString();
        console.log("reactionCountSection.textContent=", reactionCountSection.textContent);
        console.log("reactionCountSection.innerHTML=", reactionCountSection.innerHTML);
      }

      // Handle clicks on reactions
      
      // reactionToggle.addEventListener("change", () => {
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
    } else {
      throw new Error("shadowRoot does not exist");
    }
  }

  updateDisplayWithUsers(icon: string, label: string, usersArray: string[], post: HTMLElement) {
    console.log("RUN updateDisplayWithUsers");
    console.log("post.id=", post.id);
    if (this.shadowRoot) {
      // ASSUME THE label is "lucide:smile", not "smile" .

      // Literally, this only needs to use the usersArray.length,
      // but does not need to use any other info from usersArray.

      // creates a <button><iconify-icon><section></button> element.

      const reactionIconWithCountButton = document.createElement("button");
      // reactionIconWithCountButton.style.color = "#0e4574";
      reactionIconWithCountButton.classList.add("reactionIconWithCountSectionClass");
      reactionIconWithCountButton.style.color = "#ff0";
      reactionIconWithCountButton.style.backgroundColor = "#a0f";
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
      reactionIconWithCountButton.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon><section id=${label + "-count"} class="reaction-count-section" style="color: #0e4574; background-color: #0ff">-1</section>`;

      // Add a event listener to listen for when the person
      // clicks on the button for this reaction.
      // XYZ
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


      /*
      const reactionCount = document.createElement("section");
      reactionCount.id = label + "-count";
      reactionCount.style.marginLeft = "21px";
      reactionCount.style.color = "#0e4574";
      */

      // const reactionArray = reactionMapAsMap.get(label);
      // if (reactionArray) {
      //   reactionCount.textContent = reactionArray.length.toString();
      // }

      const reactionContainer = document.createElement("section");

      /*
      reactionContainer.appendChild(reactionToggle);
      reactionContainer.appendChild(reactionCount);
      */
      reactionContainer.appendChild(reactionIconWithCountButton);




      
      this.shadowRoot.appendChild(reactionContainer);

      const reactionCountSection = reactionContainer.querySelector("section.reaction-count-section");
      if (!(reactionCountSection instanceof HTMLElement)) {
        console.log("reactionCountSection is not a section:", reactionCountSection);
        return;
      }

      // const reactionArray = reactionMapAsMap.get(label);
      // console.log("reactionArray=", reactionArray);
      
      if (usersArray) {
        console.log("reactionArray.length=", usersArray.length);
        console.log("reactionCountSection.textContent=", reactionCountSection.textContent);
        console.log("reactionCountSection.innerHTML=", reactionCountSection.innerHTML);
        reactionCountSection.textContent = usersArray.length.toString();
        reactionCountSection.innerHTML = usersArray.length.toString();
        console.log("reactionCountSection.textContent=", reactionCountSection.textContent);
        console.log("reactionCountSection.innerHTML=", reactionCountSection.innerHTML);
      }

    }
  }


  /*
  // used to take post: Post as a argument
  updateReactionCount(label: string): void {
    this.reactButton.textContent = (parseInt(this.reactButton.innerHTML) + 1).toString();
  }
  */
  
  updateReactionDisplay(label: string, usersArray: string[]) {
    if (this.shadowRoot) {
      const reactButton = this.shadowRoot.getElementById(label + "-button");
      if (!(reactButton instanceof HTMLButtonElement)) {
        console.log("reactButton is NOT a Button element, reactButton is ", reactButton);
        return;
      }

      reactButton.textContent = (usersArray.length).toString();
    }
  }
}

class ReactionsDisplay extends HTMLElement {
  private reactionNames: Set<string>;
  private reactionNameToIconMap: Map<string, string>;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.reactionNames = new Set<string>();
    this.reactionNameToIconMap = new Map<string,string>([["smile", "lucide:smile"], ["frown", "lucide:frown"], ["like", "lucide:thumbs-up"], ["celebrate", "lucide:party-popper"]]);

  }

  updateDisplayWithReactionMap(reactionMap: Map<string, string[]>, postElement: HTMLElement) {
    if (this.shadowRoot) {

      // I want to change reactionMap from a key of "smile"
      // to a key of the exact iconify icon string "lucide:smile"

      // Iterate over the map of reactions to arrays of usernames that
      // have made that reaction.
      reactionMap.forEach((value: string[], key: string) => {
        // IMPORTANT: Add the reaction name ("smile") to the reactionNames
        this.reactionNames.add(key);

        const curIcon = this.reactionNameToIconMap.get(key);

        if (curIcon !== undefined) {
          // Creates a <reaction-component> element.



          const newReactionComponent = document.createElement("reaction-component") as ReactionComponent;
          newReactionComponent.id = key + "-reaction-component";

          // key is 'label' . id is label + "-button"

          newReactionComponent.updateDisplayWithUsers(curIcon, key, value, postElement);
          if (this.shadowRoot) {
            this.shadowRoot.appendChild(newReactionComponent);
          }
        } else {
          // curIcon is undefined

        }

      });

    }
  }

  displayAllReactions() {
    

  }

  updateReactionsDisplay(newReactions: Map<string, string[]>) {
    newReactions.forEach((value: string[], key: string) => {
      // IMPORTANT: Add the reaction name ("smile") to the reactionNames
      this.reactionNames.add(key);

      const curIcon = this.reactionNameToIconMap.get(key);

      if (curIcon !== undefined) {
        // Find the appropriate <reaction-component> element, which corresponds with
        // the reaction of name "key".
        if (this.shadowRoot) {
          const curReactionComponent:ReactionComponent = this.shadowRoot.getElementById(key + "-reaction-component") as ReactionComponent;
          if (!(curReactionComponent instanceof ReactionComponent)) {
            console.log("curReactionComponent is NOT a ReactionComponent element, curReactionComponent is ", curReactionComponent);
            return;
          }
          curReactionComponent.updateReactionDisplay(key, value);
        }

      }
    });
  }
}
customElements.define("reactions-display", ReactionsDisplay);


/**
 * A web component to display one post.
 */
export class PostComponent extends HTMLElement {
  // Private variable to represent this component's shadow root
  private shadow: ShadowRoot;
  // Represents the post's HTML component
  private postElem!: HTMLElement;
  // Represents the post's reply HTML element
  private replyElem!: HTMLElement;
  // Represents this post's immediate replies
  private replies: PostComponent[] = [];
  // Represents the user who posted this post
  private usernameOfPost: string = "";
  // Represents this post component's path
  private path: string = "";

  constructor() {
    super();
    this.shadow = this.attachShadow({mode: "open"});

    console.log("RUN OF CONSTRUCTOR (PostComponent)");

    // Get the post list and template for a post component
    let postTemplate = document.querySelector("#post-template");

    if (!(postTemplate instanceof HTMLTemplateElement)) {
      console.log("postTemplate is not a template:", postTemplate);
      return;
    }

    // Create and add a new post from the template
    const clonedPost = postTemplate.content.cloneNode(true);
    const newPost = document.createElement("section");
    newPost.append(clonedPost);

    const replyToPostIconContainerEle = newPost.querySelector(".replyToPostIconContainer");
    if (!(replyToPostIconContainerEle instanceof HTMLElement)) {
      console.log("replyToPostIconContainerEle is not a HTML element:", replyToPostIconContainerEle);
      return;
    }
    this.replyElem = replyToPostIconContainerEle;
    replyToPostIconContainerEle.style.backgroundColor = "#00f";
    /*
    replyToPostIconContainerEle.style.justifyItems = "end";
    replyToPostIconContainerEle.style.justifyContent = "end";
    */
    replyToPostIconContainerEle.style.textAlign = "right";

    // replyToPostIconContainerEle.setAttribute("hidden", "hidden");
    replyToPostIconContainerEle.style.visibility = "hidden";

  /*
  newPost.addEventListener("click", function (event: MouseEvent) {
    this.style.backgroundColor = "#fff";

    // I need to change the display from "hidden" to "", for the box
    // that says "Reply to user".
    const replyToInfoDiv = document.getElementById("reply-to-info-div");
    if (!(replyToInfoDiv instanceof HTMLDivElement)) {
      console.log("replyToInfoDiv is not a Div element:", replyToInfoDiv);
      return;
    }
    replyToInfoDiv.innerHTML = `Reply to ` + newPost;
    replyToInfoDiv.style.visibility = "visible";

  });
  */

    this.postElem = newPost;
    this.postElem.style.backgroundColor = '#141';
    this.postElem.style.width = '100%';
    this.postElem.style.paddingBottom = '100px';
    this.postElem.style.paddingRight = '100px';
    // this.postElem.style.marginRight = '50px';

    // Create the section for the post's reactions.
    const msgReactions = document.createElement("reaction-component");
    msgReactions.style.display = "flex";
    msgReactions.style.flexDirection = "row";
    msgReactions.style.alignItems = "center";
    if (!(msgReactions instanceof ReactionComponent)) {
      console.log("No reaction-component element");
    }

    this.shadow.append(newPost);
  }

  getPostElem() {
    return this.postElem;
  }

  getPath() {
    return this.path;
  }

  connectedCallback(): void {
    console.log("RUN OF CONNECTEDCALLBACK (PostComponent)");
    // Get the reply icon for this post.
    let replyToPostIconContainer = this.replyElem;
    
    // Add effects when the user's mouse hovers over it.
    this.postElem.addEventListener("mouseenter", function (event: MouseEvent) {
      console.log("MOUSEENTER ON postElem element.");
      this.style.backgroundColor = "#d0c9bf";
      // replyToPostIconContainerEle.removeAttribute("hidden");
      replyToPostIconContainer.style.visibility = "visible";
    });

    this.postElem.addEventListener("mouseleave", function (event: MouseEvent) {
      console.log("MOUSELEAVE OUT OF postElem element.");
      this.style.backgroundColor = "#a0998f";
      // replyToPostIconContainerEle.setAttribute("hidden", "hidden");
      replyToPostIconContainer.style.visibility = "hidden";
    });

    // Handle new reactions and update this reaction counter
    this.postElem.addEventListener(
      "updateReactionEvent", 
      ((evt: CustomEvent<UpdateReactionEvent>) => {
        console.log("UPDATE REACTION EVENT");
        slog.info("postView: UpdateReactionEvent Listener beginning");
        // this.setReactions(evt.detail.reactions, false);
        
        const reactionsDisplayEle = this.postElem.querySelector("reactions-display") as ReactionsDisplay;
        reactionsDisplayEle.updateReactionsDisplay(evt.detail.reactions);
      }) as EventListener
    );
  } // END of connectedCallback() method.

  /**
   * Sets the displayed text content of the post.
   */
  set messageContent(msg: string) {
    // Input the message into the new post
    let msgContent = this.postElem.querySelector("#message-content");
    if (!(msgContent instanceof HTMLElement)) {
      console.log("msgInfo is not an HTML element:", msgContent);
      return;
    }
    msgContent.innerHTML = renderMarkdown(msg);
  }

  /**
   * Sets the message's displayed info as the given string.
   * @param info the username and time of the post
   */
  set messageInfo(info: string) {
    let msgInfo = this.postElem.querySelector("#message-info");
    if (!(msgInfo instanceof HTMLElement)) {
      console.log("msgInfo is not an HTML element:", msgInfo);
      return;
    }
    msgInfo.textContent = info;
  }

  /**
   * Sets the indentation of the post using its reply level.
   * 
   * @param level the reply level of the post, 
   *              where 0 is a top-level post, 1 is a reply to a top-level post, and so on...
   */
  set replyLevel(level: number) {
    // 'set' keyword means that 'replyLevel' is a field, not a function
    // you do 'component.replyLevel = 2;' instead of 'component.replyLevel(2);' .
    this.postElem.style.paddingLeft = level * 50 + "px";
  }

  /**
   * Sets this post component's username field to the user who created it.
   * @param username a string representing the name of the user who posted this post
   */
  setPostUser(username: string) {
    this.usernameOfPost = username;
  }

  /**
   * Sets up this post's ability to add new replies to itself.
   * 
   * @param children all current replies to this post.
   * @param level the current reply level of this post.
   */
  setReplyHandler(children: PostComponent[], level: number) {
    // Update the replies to this post
    this.replies = children;

    // Handle new replies to this post
    this.postElem.addEventListener(
      "displayNewReplyEvent",
      ((evt: CustomEvent<DisplayNewReplyEvent>) => {
        slog.info("postView: DisplayNewReplyEvent Listener beginning");
        // Create a new post to represent the incoming reply
        let newReply: Post = {
          path: evt.detail.path,
          msgContent: evt.detail.msg,
          user: evt.detail.user,
          time: evt.detail.time,
          parent: evt.detail.parentPath,
          children: [],
          level: level + 1,
          reactions: new Map<string, string[]>(),
        };

        // Get the very latest reply under this post
        let latestReply: PostComponent = this;
        while (latestReply.replies.length != 0) {
          latestReply = latestReply.replies[latestReply.replies.length - 1];
        }

        // Create the web component for the reply, 
        // and add it at the end of this post's reply chain
        let newReplyLIElem = displayNewPost(newReply);

        const latestReplyPath = latestReply.getPath();
        
        const latestReplyLIElem = document.querySelector("#" + latestReplyPath);
        if (!(latestReplyLIElem instanceof HTMLLIElement)) {
          console.log("latestReplyLIElem is not a instance of HTMLLIElement")
          return;
        }
        
        latestReplyLIElem.after(newReplyLIElem);

        const newPostComponent = newReplyLIElem.querySelector("post-component");
        if (!(newPostComponent instanceof PostComponent)) {
          console.log("newPostComponent is not a instance of PostComponent")
          return;
        }
        

        // Add the new reply to this post's children
        this.replies.push(newPostComponent);
      }) as EventListener
    );
  }

  /**
   * Sets the post's id to its respective path.
   * @param path string indicating the path to this post.
   */
  setPathId(path: string) {
    console.log("RUN setPathId on PostComponent object. path=", path);
    this.path = path;
    // Send an update to PostView that the user is trying to reply to this post
    this.replyElem.addEventListener("click", (evt: MouseEvent) => {
      console.log("RUN click on this.replyElem");
      evt.preventDefault();

      console.log("this.usernameOfPost=", this.usernameOfPost);
      
      let newUpdateReplyToEvent = new CustomEvent("updateReplyToEvent", {
        detail: {
          postPath: path,
          // usernameOfParentPost: usernameOfCurrentPostFromMsgInfo
          usernameOfParentPost: this.usernameOfPost
        }
      });
      document.dispatchEvent(newUpdateReplyToEvent);
    });
  }
  
  /**
   * Sets the message's reactions.
   * @param reactionMap a map of reactions to their reacting users.
   */
  setReactions(reactionMap: Map<string, string[]>, appendReactionsToDOM: boolean) {
    console.log("RUN setReactions");
    console.log("reactionMap=", reactionMap);

    // Create the section for the post's reactions.
    const msgReactions = document.createElement("reactions-display") as ReactionsDisplay;
    msgReactions.style.display = "flex";
    msgReactions.style.flexDirection = "row";
    msgReactions.style.alignItems = "center";
    // if (!(msgReactions instanceof ReactionComponent)) {
    if (!(msgReactions instanceof ReactionsDisplay)) {
      console.log("No reactions-display element");
    } else {
      msgReactions.updateDisplayWithReactionMap(reactionMap, this.postElem);
      /*
      msgReactions.displayReaction(reactionMap, "lucide:smile", "smile", this.postElem);
      msgReactions.displayReaction(reactionMap, "lucide:frown", "frown", this.postElem);
      msgReactions.displayReaction(reactionMap, "lucide:thumbs-up", "like", this.postElem);
      msgReactions.displayReaction(reactionMap, "lucide:party-popper", "celebrate", this.postElem);
      */
    }

    // Add the reactions to the card
    // let cardSection = this.postElem.querySelector("#post-card");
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

    if (appendReactionsToDOM) {
      cardSection.append(msgReactions);
    }
  }
}

customElements.define("reaction-component", ReactionComponent);
customElements.define("post-component", PostComponent);

export class PostView {
  // The post that the next message will reply to. Empty implies a top-level post.
  private postToReplyTo: string = "";

  constructor() {
    // Get the input message and button
    const msgInput = document.getElementById("message");
    const msgSend = document.getElementById("send-button");

    // Check their types
    if (!(msgInput instanceof HTMLInputElement)) {
      console.log("msgInput is not an input element:", msgInput);
      return;
    }

    if (!(msgSend instanceof HTMLButtonElement)) {
      console.log("msgSend is not an button element:", msgSend);
      return;
    }

    // const replyToInfoDiv = document.getElementById("reply-to-info-div");
    // if (!(replyToInfoDiv instanceof HTMLDivElement)) {
    //   console.log("replyToInfoDiv is not a Div element:", replyToInfoDiv);
    //   return;
    // }
    // replyToInfoDiv.style.visibility = "hidden";

    // Handles changes in reply target. The next message will reply to this.
    // MOVED THIS updateReplyToEvent LISTENER FROM postView.ts to main.ts
    /*
    document.addEventListener("updateReplyToEvent", (evt: CustomEvent<UpdateReplyToEvent>) => {
      this.postToReplyTo = evt.detail.postPath;

      // this.style.backgroundColor = "#fff";

      // I need to change the display from "hidden" to "", for the box
      // that says "Reply to user".
      const replyToInfoDiv = document.getElementById("reply-to-info-div");
      if (!(replyToInfoDiv instanceof HTMLDivElement)) {
        console.log("replyToInfoDiv is not a Div element:", replyToInfoDiv);
        return;
      }
      replyToInfoDiv.innerHTML = `Reply to ` + evt.detail.usernameOfParentPost;
      replyToInfoDiv.style.visibility = "visible";
  
    });
    */

    // Handle message sends
    msgSend.addEventListener("click", async(event: MouseEvent) => {
      event.preventDefault();
      let msgContent = msgInput.value;

      // Send a sendMessageEvent to main to create a post
      const newMessageEvent = new CustomEvent("sendMessageEvent", {
        detail: {
          parent: this.postToReplyTo,
          msg: msgContent
        }
      });
      document.dispatchEvent(newMessageEvent);

      msgInput.value = "";
    });

    
  }

  // /**
  //  * Updates the UI with up-to-date posts and replies.
  //  * 
  //  * @param allMessages Array of Post objects, containing the active posts and
  //  *                    their replies.
  //  */
  // updatePosts(allMessages: Post[]): void {
  //     slog.info("postView: updatePosts() beginning");

  //     // Get the section with all posts.
  //     const postList = document.getElementById("comment-container");

  //     if (!(postList instanceof HTMLElement)) {
  //         console.log("postList is not an HTMLElement:", postList);
  //         return;
  //     }

  //     // Clear the post list.
  //     postList.innerHTML = "";

  //     // Display each post
  //     slog.info("postView: postsUpdate(): Starting displayAllPosts()");
  //     for (let post of allMessages) {
  //       this.displayAllPosts(post);
  //     }
  // }

  // /**
  //  * Displays the given post in the given postList.
  //  * 
  //  * @param post      A specific Post object to display its message and contents.
  //  * @param postList  An HTML element representing the list that the post will be
  //  *                  displayed within.
  //  */
  // displayAllPosts(post: Post): PostComponent {
  //   slog.info("postView: displayAllPosts() beginning");

  //   let newPostComponent = displayNewPost(post);
    
  //   // console.log("ADD EVENT LISTENER TO NEWPOST");
  //   // // if (newPost.shadowRoot != null) {
  //   /*
  //   Look at the this.replyElem.addEventListener("click" inside the setPathId() method.

  //   newPostComponent.getPostElem().addEventListener("click", (event: MouseEvent) => {
  //      slog.info("postView: displayAllPosts: newPost click listener");
  //      console.log("post.user=", post.user);    
  
  //     //  this.postToReplyTo = post;
  //      // I need to change the display from "hidden" to "", for the box
  //   //   // that says "Reply to user".
  //      const replyToInfoDiv = document.getElementById("reply-to-info-div");
  //      if (!(replyToInfoDiv instanceof HTMLParagraphElement)) {
  //        console.log("replyToInfoDiv is not a Paragraph element:", replyToInfoDiv);
  //        return;
  //      }
  //      replyToInfoDiv.innerHTML = `Reply to ` + post.user;
  //      replyToInfoDiv.style.visibility = "visible";
  
  //   });
  //   */

  //   let children: PostComponent[] = [];

  //   // Recursively display all of the post's replies.
  //   for (let reply of post.children) {
  //     children.push(this.displayAllPosts(reply));
  //   }

  //   newPostComponent.setReplyHandler(children, post.level);
  //   return newPostComponent;
  // }

  /**
   * Displays the given post as a top-level post.
   * @param post the post to display
   */
  displayOnePost(post: Post): void {
    const newPostLiElem = displayNewPost(post);

    // Get the section with all posts.
    const postList = document.getElementById("comment-container");

    if (!(postList instanceof HTMLOListElement)) {
      console.log("postList is not an HTMLOListElement:", postList);
      return;
    }

    postList.append(newPostLiElem);
  }

  /**
  * Clears the UI of its existing posts and replies.
  */
  clearPosts(): void {
    slog.info("workspaceView: clearPosts() beginning");

    // Get the section with all posts.
    const postList = document.getElementById("comment-container");

    if (!(postList instanceof HTMLOListElement)) {
      console.log("postList is not an HTMLOListElement:", postList);
      return;
    }

    // Clear the post list.
    postList.innerHTML = "";
  }
}

/**
 * Displays a new post in the current channel.
 * 
 * @param post the new post to be displayed
 * @returns the new PostComponent created to display the given post
 */
function displayNewPost(post: Post): HTMLLIElement {
  console.log("RUN displayNewPost()");
  console.log()
  // Create the post component
  const newPost = document.createElement("post-component");
  
  if (!(newPost instanceof PostComponent)) {
    slog.info("Could not create a post-component");
    throw new Error(`Could not create a PostComponent`);
  }

  // Get the section with all posts.
  const postList = document.getElementById("comment-container");

  if (!(postList instanceof HTMLElement)) {
      console.log("postList is not an HTMLElement:", postList);
      throw new Error(`post list is not an HTML element`);
  }

  // Wrap the post component in a list element
  const newPostListElem = document.createElement("li");
  newPostListElem.className = "post-component-list-elem";
  newPostListElem.id = post.path;
  newPostListElem.append(newPost);

  // Set the post's attributes
  const date = new Date(post.time).toString();
  newPost.messageInfo = post.user + " - " + date;
  newPost.messageContent = post.msgContent;
  newPost.replyLevel = post.level;
  newPost.setPostUser(post.user);
  newPost.setPathId(post.path);
  newPost.setReactions(post.reactions, true);

  return newPostListElem;
}

/**
 * Takes the given string and properly formats it to have appropriate
 * bold and italic text. Also formats links and reactions.
 * @param text the string to render
 * @returns the formatted version of the text
 */
function renderMarkdown(text: string): string {
  if (text == undefined) {
    return "";
  }

  // Format bold text.
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // Format italic text.
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // Format links.
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');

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
