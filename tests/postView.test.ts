import { test, expect, jest, beforeAll} from "@jest/globals";
import {
    PostView, Post, PostComponent, ReactionsDisplay, ReactionComponent
  } from "../src/views/postView";
// import { ButtonSound } from "../src/buttonSound";

beforeAll(() => {
    // Create a Mock DOM
    document.body.innerHTML = `
    <section class="container" id="container">
            <section class="channel-banner" id="channel-banner"></section>
            <ol class="comment-container" id="comment-container"></ol>
          </section>
    <template id="post-template">
    <section class="post" , id="post-card">
      <section id="post-header">
        <section class="message" , id="message-info">User - Time</section>
        <section class="replyToPostIconContainer">
          <iconify-icon icon="fa-solid:reply" aria-label="reply"></iconify-icon>
        </section>
      </section>
      <section class="message" , id="message-content"></section>
    </section>
  </template>`;

    // <ol class="comment-container" id="comment-container"></ol>

    // Mock the <ol> list container of all posts.
    /*
    let commentContainerList = document.createElement("ol");
    commentContainerList.setAttribute("id", "comment-container");

    document.body.appendChild(commentContainerList);
    */

});


test("1. click on reply icon of a post", async () => {
    const handler = jest.fn<EventListener>();
    document.addEventListener("sendReactionEvent", handler);


    const postView = new PostView();

    // Create a post in the channel, that is not a reply to any post.

    // loggedInUser is "Zach" means that:
    // "Zach" is the user who is logged in currently to the webpage,
    // "Zach" is not necessarily the user who created the new post,
    // but could be maybe.
    const loggedInUser = "Zach";


    // Convert reactions object to a Map.
    let msgReactions = new Map<string, string[]>();

    // Pre-process undefined reactions to empty arrays.
    let allReactions = ["smile", "frown", "like", "celebrate"];
    for (let reaction of allReactions) {
        if (!msgReactions.has(reaction)) {
        msgReactions.set(reaction, []);
        }
    }


    let postPath = "/v1/testDB/animals/channels/cats/posts/tabbyPost";

    // Create a new post
    let newPost: Post = {
        path: postPath,
        msgContent: "my cat is a tabby and is very cute sometimes",
        user: "Zach",
        time: Date.now(),
        parent: "",
        children: [],
        level: 0,
        reactions: msgReactions,
    };

    postView.appendNewPost(newPost, undefined, loggedInUser);

    const containerObj = document.querySelector(".comment-container");
    console.log("containerObj.tagName=", containerObj?.tagName);

    // Simulate the user clicking on a reaction (emoji) button.
    // const postComponentLI = containerObj?.querySelector("#" + postPath) as HTMLLIElement;
    const postComponentLI = containerObj?.firstElementChild as HTMLLIElement;
    console.log("postComponentLI.tagName=", containerObj?.firstElementChild?.tagName);

    // console.log()
    // const postComponent = postComponentLI.querySelector("post-component") as PostComponent;

    const postComponentTag = postComponentLI.firstElementChild?.tagName;
    console.log("postComponentTag=", postComponentTag);

    const postComponent = postComponentLI.firstElementChild as PostComponent;

    const postReactionsDisplay = postComponent.getPostElem().querySelector("reactions-display") as ReactionsDisplay;
    const celebrateReactionComponent = postReactionsDisplay.shadowRoot?.querySelector("reaction-component#" + "celebrate" + "-reaction-component") as ReactionComponent;

    celebrateReactionComponent.click();
    

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));

    expect(handler).toHaveBeenCalledTimes(1); 
});

  