import { slog } from "../slog";

/**
 * A custom type that represents a post or reply in a channel.
 */
export type Post = {
    name: string;
    msgContent: string;
    user: string;
    time: number;
    parent: string;
    children: Post[];
    level: number;
    reactions: Map<string, string[]>;
};

declare global {
    // Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
    }
}

export class PostView {
    constructor() {}
    /**
     * Updates the UI with up-to-date posts and replies.
     * @param allMessages Array of Post objects, containing the active posts and
     *                      their replies.
     */

    updatePosts(allMessages: Post[]): void {
        slog.info("postView: postsUpdate() beginning");

        // Get the section with all posts
        const postList = document.getElementById("comment-container");

        if (!(postList instanceof HTMLElement)) {
            console.log("postList is not an HTMLElement:", postList);
            return;
        }

        // Clear the post list
        postList.innerHTML = "";

        // Display each post
        slog.info("postView: postsUpdate(): Starting displayPost()");
        for (let post of allMessages) {
            displayPost(post, postList);
        }
    }
}

/**
 * Displays the given post in the given postList.
 * @param post A specific Post object to display its message and contents.
 * @param postList An HTML element representing the list that the post 
 *                 will be displayed within.
 */
function displayPost(post: Post, postList: HTMLElement): void {
    // Create the post HTML elements
    const posts = document.createElement("section");
    posts.className = "post";
    posts.id = "post";
    const cardSection = document.createElement("section");
    cardSection.className = "card";
  
    // Create the section with post's user and time stamp.
    const msgUser = document.createElement("section");
    msgUser.className = "message-text";
    msgUser.id = "message";
    const date = new Date(post.time).toString();
    msgUser.textContent = post.user + "-" + date;
  
    // Create the section with the post's message.
    const newMessage = document.createElement("section");
    newMessage.className = "message-text";
    newMessage.id = "message";
    newMessage.textContent = post.msgContent;
  
    // Create the section for the post's reactions.
    const msgReactions = document.createElement("section");
    msgReactions.className = "message-reactions";
  
    // Create the smile reaction
    let smileIcon = document.createElement("section");
    smileIcon.innerHTML = `<button class="smile-button"><iconify-icon icon="lucide:smile" aria-label="smile"></iconify-icon></button>`;
    let smileCount = document.createElement("section");
    let smileArray = post.reactions.get("smile");
    if (smileArray) {
      smileCount.textContent = smileArray.length.toString();
    }
  
    // Create the frown reaction
    let frownIcon = document.createElement("section");
    frownIcon.innerHTML = `<button class="frown-button"><iconify-icon icon="lucide:frown" aria-label="frown"></iconify-icon></button>`;
    let frownCount = document.createElement("section");
    let frownArray = post.reactions.get("frown");
    if (frownArray) {
      frownCount.textContent = frownArray.length.toString();
    }
  
    // Create the like reaction
    let likeIcon = document.createElement("section");
    likeIcon.innerHTML = `<button class="like-button"><iconify-icon icon="lucide:thumbs-up" aria-label="like"></iconify-icon></button>`;
    let likeCount = document.createElement("section");
    let likeArray = post.reactions.get("like");
    if (likeArray) {
      likeCount.textContent = likeArray.length.toString();
    }
  
    // Create the celebrate reaction
    let celebrateIcon = document.createElement("section");
    celebrateIcon.innerHTML = `<button class="celebrate-button"><iconify-icon icon="lucide:party-popper" aria-label="celebrate"></iconify-icon></button>`;
    let celebrateCount = document.createElement("section");
    let celebrateArray = post.reactions.get("celebrate");
    if (celebrateArray) {
      celebrateCount.textContent = celebrateArray.length.toString();
    }
  
    // Add all reactions to the post
    msgReactions.appendChild(smileIcon);
    msgReactions.appendChild(smileCount);
    msgReactions.appendChild(frownIcon);
    msgReactions.appendChild(frownCount);
    msgReactions.appendChild(likeIcon);
    msgReactions.appendChild(likeCount);
    msgReactions.appendChild(celebrateIcon);
    msgReactions.appendChild(celebrateCount);
  
    // Indent the message.
    posts.style.paddingLeft = post.level * 50 + "px";
  
    // Create the final post
    cardSection.appendChild(msgUser);
    cardSection.appendChild(newMessage);
    cardSection.appendChild(msgReactions);
    posts.appendChild(cardSection);
    postList.appendChild(posts);
  
    // Recursively display all of the post's replies
    for (let reply of post.children) {
        displayPost(reply, postList);
    }
}