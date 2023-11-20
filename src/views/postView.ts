import { slog } from "../slog";

// Event for a user sending a new message in a channel.
export type SendMessageEvent = {
  parent: string,
  msg: string
};

// Event for a user reacting to a post.
export type ReactionEvent = {
  postPath: string;
  reactions: Map<string, string[]>;
};

// Event for a user reacting to a post.
export type DisplayNewPostEvent = {
  path: string;
  msg: string;
  parentPath: string;
  
};

declare global {
    // Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
      sendMessageEvent: CustomEvent<SendMessageEvent>;
      reactionEvent: CustomEvent<ReactionEvent>;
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
class ReactionDisplay extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    console.log("Reaction added to the DOM");

    //this.addEventListener("click", () => this.updateReactionCount());
  }

  disconnectedCallback(): void {
    console.log("Reaction removed from the DOM");
  }

  displayReaction(post: Post, icon: string, label: string): void {
    if (this.shadowRoot) {
      const reactionButton = document.createElement("button");
      reactionButton.className = "reaction-button";
      reactionButton.id = label + "-button";
      reactionButton.style.marginTop = "5px";
      reactionButton.style.marginBottom = "5px";
      reactionButton.style.marginLeft = "10px";
      reactionButton.style.marginRight = "10px";
      reactionButton.style.color = "#0e4574";
      reactionButton.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon>`;

      const reactionCount = document.createElement("section");
      reactionCount.id = label + "-count";
      reactionCount.style.marginLeft = "21px";
      reactionCount.style.color = "#0e4574";
      const reactionArray = post.reactions.get(label);
      if (reactionArray) {
        reactionCount.textContent = reactionArray.length.toString();
      }

      const reactionContainer = document.createElement("section");
      reactionContainer.appendChild(reactionButton);
      reactionContainer.appendChild(reactionCount);

      this.shadowRoot.appendChild(reactionContainer);
    } else {
      throw new Error("shadowRoot does not exist");
    }
  }

  updateReactionCount(post: Post, label: string): void {
    if (this.shadowRoot) {
      const reactionCount = document.getElementById(label + "-count");
      if (reactionCount) {
        reactionCount.textContent = (parseInt(reactionCount.innerHTML) + 1).toString();
      }
    } else {
      throw new Error("shadowRoot does not exist");
    }
  }
}

/* A web component to display one post */
class PostDisplay extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    console.log("Post added to the DOM");
  }

  disconnectedCallback(): void {
    console.log("Post removed from the DOM");
  }

  /**
   * Displays the given post in the given postList.
   * 
   * @param post      A specific Post object to display its message and contents.
   * @param postList  An HTML element representing the list that the post will be
   *                  displayed within.
   */
  displayAllPosts(post: Post, postList: HTMLElement): void {
    if (this.shadowRoot) {
      // Create the post HTML elements.
      const posts = document.createElement("section");
      posts.className = "post";
      posts.id = "post";
      const cardSection = document.createElement("section");
      cardSection.className = "card";
    
      // Create the section with post's user and time stamp.
      const msgInfo = document.createElement("section");
      msgInfo.className = "message-info";
      msgInfo.id = "message";
      const date = new Date(post.time).toString();
      msgInfo.textContent = post.user + " - " + date;
    
      // Create the section with the post's message.
      const newMessage = document.createElement("section");
      newMessage.className = "message-text";
      newMessage.id = "message";
      newMessage.innerHTML = this.renderMarkdown(post.msgContent);
    
      // Create the section for the post's reactions.
      const msgReactions = document.createElement("reaction-display");
      msgReactions.style.display = "flex";
      msgReactions.style.flexDirection = "row";
      msgReactions.style.alignItems = "center";
      if (!(msgReactions instanceof ReactionDisplay)) {
        console.log("No reaction-display element");
      } else {
        msgReactions.displayReaction(post, "lucide:smile", "smile");
        msgReactions.displayReaction(post, "lucide:frown", "frown");
        msgReactions.displayReaction(post, "lucide:thumbs-up", "like");
        msgReactions.displayReaction(post, "lucide:party-popper", "celebrate");
      }
    
      // Indent the message.
      posts.style.paddingLeft = post.level * 50 + "px";
    
      // Create the final post.
      cardSection.appendChild(msgInfo);
      cardSection.appendChild(newMessage);
      cardSection.appendChild(msgReactions);
      posts.appendChild(cardSection);
      postList.appendChild(posts);
    
      // Recursively display all of the post's replies.
      for (let reply of post.children) {
          this.displayAllPosts(reply, postList);
      }
    } else {
      throw new Error("shadowRoot does not exist");
    }
  }

  renderMarkdown(text: string): string {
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
}

customElements.define("reaction-display", ReactionDisplay);
customElements.define("post-display", PostDisplay);

export class PostView {
  // All of the current channel's *toplevel* posts, which are not replies
  private currPosts: Post[] = [];

  constructor() {
    // let smileButton = document.getElementById("smile-button");
    // let frownButton = document.getElementById("frown-button");
    // let likeButton = document.getElementById("like-button");
    // let celebrateButton = document.getElementById("celebrate-button");

    // // Confirm the reaction buttons are the expected types.
    // if (!(smileButton instanceof HTMLButtonElement)) {
    //   console.log("smileButton is not a button:", smileButton);
    //   return;
    // }

    // if (!(frownButton instanceof HTMLButtonElement)) {
    //   console.log("frownButton is not a button:", frownButton);
    //   return;
    // }

    // if (!(likeButton instanceof HTMLButtonElement)) {
    //   console.log("likeButton is not a button:", likeButton);
    //   return;
    // }

    // if (!(celebrateButton instanceof HTMLButtonElement)) {
    //   console.log("celebrateButton is not a button:", celebrateButton);
    //   return;
    // }

    // // Handle clicks on reaction buttons.
    // smileButton.addEventListener("click", async (event: MouseEvent) => {
    //   // TODO: check whether the user has clicked on a reaction they have already reacted with.
      
    //   // Has not reacted:
    //   // (1) the user's username must be added to the reactions object in the appropriate array.
    //   // (2) update the reaction number by sending a PATCH request with the username.

    //   // Has already reacted:
    //   // (1) the user's username must be removed from the appropriate array in the reactions object. 
    // });

    // Repeat the above for the remaining three reaction buttons.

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

    // // Handle message sends
    // msgSend.addEventListener("click", async(event: MouseEvent) => {
    //   event.preventDefault();
    //   let msgContent = msgInput.value;

    //   // Send a sendMessageEvent to main to create a post
    //   const newMessageEvent = new CustomEvent("sendMessageEvent", {
    //     detail: {
    //       parent: "",
    //       msg: msgContent
    //     }
    //   });
    //   document.dispatchEvent(newMessageEvent);
    // });
  }

  /**
   * Updates the UI with up-to-date posts and replies.
   * 
   * @param allMessages Array of Post objects, containing the active posts and
   *                    their replies.
   */
  updatePosts(allMessages: Post[]): void {
      slog.info("postView: postsUpdate() beginning");

      // Update the current posts
      this.currPosts = allMessages;

      // Get the section with all posts.
      const postList = document.getElementById("comment-container");

      if (!(postList instanceof HTMLElement)) {
          console.log("postList is not an HTMLElement:", postList);
          return;
      }

      // Clear the post list.
      postList.innerHTML = "";

      // Display each post
      slog.info("postView: postsUpdate(): Starting displayAllPosts()");
      for (let post of allMessages) {
        const msgPost = document.createElement("post-display");
        if (!(msgPost instanceof PostDisplay)) {
          console.log("No post-display element");
        } else {
          msgPost.displayAllPosts(post, postList);
        }
      }
  }


  displayNewPost(): void {

  }

  /**
  * Clears the UI of its existing posts and replies.
  */
  clearPosts(): void {
    slog.info("workspaceView: clearPosts() beginning");

    // Get the section with all posts.
    const postList = document.getElementById("comment-container");

    if (!(postList instanceof HTMLElement)) {
      console.log("postList is not an HTMLElement:", postList);
      return;
    }

    // Clear the post list.
    this.currPosts = [];
    postList.innerHTML = "";
  }

  

  /**
   * Getter method for the current posts.
   */
  getCurrentPosts(): Post[] {
    return this.currPosts;
  }
}
