import { slog } from "./slog";

/* View events */

// Event for log in requests. Contains the input's string as username.
// export type LoginEvent = {
//   username: string;
// };

// Event for attempting to create a workspace/channel.
// Contains the path with the user input's workspace/channel name.
export type CreateWorkspaceOrChannelEvent = {
  path: string;
};

// Event for requesting an updated list of workspaces and channels.
export type GetWorkspacesAndChannelsEvent = {};

// Event for requesting an updated list of posts from the specified workspace and channel.
export type GetPostsEvent = {
  workspace: string;
  channel: string;
};

/**
 * A custom type that represents a workspace in the app.
 */
export type Workspace = {
  name: string;
  channels: Channel[];
};

/**
 * A custom type that represents a channel in a workspace.
 */
export type Channel = {
  name: string;
  posts: Post[];
};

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
    //loginEvent: CustomEvent<LoginEvent>;
    createWorkspaceOrChannelEvent: CustomEvent<CreateWorkspaceOrChannelEvent>;
    getWorkspacesAndChannelsEvent: CustomEvent<GetWorkspacesAndChannelsEvent>;
    getPostsEvent: CustomEvent<GetPostsEvent>;
  }
}

/* A web component to display one post reaction */
class ReactionDisplay extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  // displayReaction(post: Post): void { 
  //   console.log(post);
  //   if (this.shadowRoot) {
  //     this.shadowRoot.innerHTML += `
  //       <section>
  //         <p>Activity: ${activity.activity}</p>
  //         <p>Type: ${activity.type}</p>
  //         <p>Participants: ${activity.participants}</p>
  //         <p>Price: ${activity.price}</p>
  //         <p>Link: ${activity.link}</p>
  //         <p>Key: ${activity.key}</p>
  //         <p>Accessibility: ${activity.accessibility}</p>
  //       </section>
  //     `;
  //   } else {
  //     throw new Error("shadowRoot does not exist");
  //   }
  // }
}

// /* A web component to display posts */
// class PostsDisplay extends HTMLElement {
//   constructor() {
//     super();
//     this.attachShadow({ mode: "open" });
//   }

//   connectedCallback(): void {
//     this.clear();
//   }

//   clear(): void {
//     if (this.shadowRoot) {
//       this.shadowRoot.innerHTML = "";
//     } else {
//       throw new Error("shadowRoot does not exist");
//     }
//   }

//   displayPost(post: Post): void {
//     console.log(post);
//     if (this.shadowRoot) {
//       this.shadowRoot.innerHTML += `
//         <section>
//           <p>Activity: ${activity.activity}</p>
//           <p>Type: ${activity.type}</p>
//           <p>Participants: ${activity.participants}</p>
//           <p>Price: ${activity.price}</p>
//           <p>Link: ${activity.link}</p>
//           <p>Key: ${activity.key}</p>
//           <p>Accessibility: ${activity.accessibility}</p>
//         </section>
//       `;
//     } else {
//       throw new Error("shadowRoot does not exist");
//     }
//   }
// }

customElements.define("reaction-display", ReactionDisplay);
// customElements.define("posts-display", PostsDisplay);

export class View {
  // List of the currently loaded workspaces.
  private currWorkspaces: Workspace[] = [];
  // A specific workspace, representing the current workspace the user is in.
  private selectedWorkspace = <Workspace>{};

  constructor() {
    console.log("IN constructor of VIEW");
    const tmpl = document.querySelector("#main-page-template");
    if (!(tmpl instanceof HTMLTemplateElement)) {
      console.log("!(tmpl is instanceof HTMLTemplateElement)");
      console.log("tmpl=", tmpl);
      console.log("typeof(tmpl)=", typeof tmpl);
      // handle error...
    } else {
      // Clone template for use (pass true for deep clone)
      const clone = tmpl.content.cloneNode(true);
      console.log("BEFORE appending clone to document.body");

      document.body.append(clone);

      // // Login modal dialog.
      // const loginModal = document.getElementById("loginModal");
      // const username = document.getElementById("Username");
      // const loginButton = document.getElementById("Login");

      // // Confirm the login elements are the expected types.
      // if (!(loginModal instanceof HTMLDialogElement)) {
      //   console.log(loginModal);
      //   console.log("loginModal is not a dialog box:", loginModal);
      //   return;
      // }

      // if (!(username instanceof HTMLInputElement)) {
      //   console.log("Username is not an input:", username);
      //   return;
      // }

      // if (!(loginButton instanceof HTMLButtonElement)) {
      //   console.log("loginButton is not a button:", loginButton);
      //   return;
      // }

      // // Prevent interaction with the rest of the website.
      // loginModal.showModal();

      // console.log("BEFORE addEventListener on loginButton");

      // // Handle clicks on "login" button
      // loginButton.addEventListener("click", async (event: MouseEvent) => {
      //   // Prevent the default form submission behavior.
      //   event.preventDefault();

      //   // TODO: validate the user input?
      //   slog.info("loginButtonListener: beginning");
      //   var newUser = username.value;

      //   // Send a login event to main, which will call login for OwlDB.
      //   slog.info("loginButtonListener: creating and sending loginEvent");
      //   const newLoginEvent = new CustomEvent("loginEvent", {
      //     detail: { username: newUser },
      //   });
      //   document.dispatchEvent(newLoginEvent);
      // });

      // Get the workspace dropdown list
      let workspacesDropdownElem = document.getElementById(
        "workspaces-dropdown",
      );

      if (!(workspacesDropdownElem instanceof HTMLSelectElement)) {
        console.log(
          "WorkspacesDropdown is not a select element!",
          workspacesDropdownElem,
        );
        return;
      }

      let workspacesDropdown = <HTMLSelectElement>workspacesDropdownElem;

      // Handle changes on the workspace dropdown list
      workspacesDropdown.addEventListener("change", async () => {
        console.log("workspacesDropdownListener beginning");
        let selectedWorkspace =
          workspacesDropdown.options[workspacesDropdown.selectedIndex];
        console.log("selectedworkspace text: ", selectedWorkspace.text);
        // Find the workspace object.
        for (let workspace of this.currWorkspaces) {
          if (workspace.name == selectedWorkspace.text) {
            console.log(
              "Found the selected workspace:",
              selectedWorkspace.text,
            );
            // Update selected workspace
            this.selectedWorkspace = workspace;
            // Update displayed channels after selecting a workspace.
            slog.info("workspacesDropdownListener: updating channels");
            this.channelsUpdate();
            this.clearPosts();
            break;
          }
        }
      });

      const newChannelInput = document.querySelector("#newChannel");
      const createChannelButton = document.querySelector(
        "#createChannelButton",
      );
      console.log("newChannelInput=", newChannelInput);
      console.log("createChannelButton=", createChannelButton);

      // Confirm the new channel elements are the expected types.
      if (!(newChannelInput instanceof HTMLInputElement)) {
        console.log("newChannelInput is not an input:", newChannelInput);
        return;
      }

      if (!(createChannelButton instanceof HTMLButtonElement)) {
        console.log(
          "Create Channel Button is not a button:",
          createChannelButton,
        );
        return;
      }
    }
  }

  /**
   * Updates the UI after a login has successfully occurred.
   * Hides the log in modal, and allows the user to access other parts of the app.
   */
  // loginUpdate(): void {
  //   slog.info("loginUpdate() beginning");

  //   // Get all workspaces and channels and update UI
  //   slog.info("loginUpdate(): getting all available workspaces");
  //   const newGetWorkspacesAndChannelsEvent = new CustomEvent(
  //     "getWorkspacesAndChannelsEvent",
  //     {},
  //   );
  //   document.dispatchEvent(newGetWorkspacesAndChannelsEvent);

  //   const loginModal = document.getElementById("loginModal");

  //   // Confirm the login modal dialog is the expected type.
  //   if (!(loginModal instanceof HTMLDialogElement)) {
  //     console.log(loginModal);
  //     console.log("loginModal is not a dialog box:", loginModal);
  //     return;
  //   }

  //   // Close the modal.
  //   loginModal.close();
  // }

  /**
   * Updates the UI with up-to-date workspaces and channels.
   *
   * @param allWorkspaces Array of Workspace objects, containing the active workspaces and
   *                      their channels.
   */
  workspacesUpdate(allWorkspaces: Workspace[]): void {
    slog.info("workspacesUpdate() beginning");
    this.currWorkspaces = allWorkspaces;

    // Get the workspace dropdown list
    let workspacesDropdownElem = document.getElementById("workspaces-dropdown");

    if (!(workspacesDropdownElem instanceof HTMLSelectElement)) {
      console.log(
        "WorkspacesDropdown is not a select element!",
        workspacesDropdownElem,
      );
      return;
    }

    // Empty out the dropdown list
    workspacesDropdownElem.innerHTML = "";

    // Create and add a default option
    let defaultOption = document.createElement("option");
    defaultOption.text = "Select a Workspace";
    defaultOption.selected = true;
    defaultOption.disabled = true;
    defaultOption.hidden = true;
    workspacesDropdownElem.add(defaultOption);

    // Find the current workspace
    for (let workspace of allWorkspaces) {
      // Update the workspace dropdown list UI
      let newOption = document.createElement("option");
      newOption.text = workspace.name;
      workspacesDropdownElem.add(newOption);

      // Check if the iterated workspace is selected
      // if (workspace.name == this.selectedWorkspace.name) {
      //   // Update the current list of channels
      //   this.currChannels = workspace.channels;
      // }
    }
  }

  /**
   * Updates the UI with the channels associated with a selected workspace.
   *
   * @param selectedWorkspace a Workspace object representing the
   *                          currently selected workspaces
   */
  channelsUpdate() {
    slog.info("channelsUpdate() beginning");
    const channelsList = document.getElementById("sidebar-channels-list");

    if (!(channelsList instanceof HTMLElement)) {
      console.log("channelsList is not an HTMLElement:", channelsList);
      return;
    }

    // Clear the existing content in the channel list.
    channelsList.innerHTML = "";

    // Retreive the channels associated with the selected workspace.
    const wsChannels = this.selectedWorkspace.channels;
    console.log("workspace channels:", wsChannels);

    // Create and append list items for each channel.
    wsChannels.forEach((channel) => {
      const listItem = document.createElement("ul");
      // Create buttons for each channel
      const chanButton = document.createElement("button");
      chanButton.textContent = channel.name;
      chanButton.className = "channel-list-button";
      // Add a listener for each button created
      chanButton.addEventListener("click", (async) => {
        console.log("CREATING A LISTENER FOR CHANNEL BUTTON");
        // Send a getPosts event to main, which display the channel's posts
        const newPostsEvent = new CustomEvent("getPostsEvent", {
          detail: {
            workspace: this.selectedWorkspace.name,
            channel: channel.name,
          },
        });
        document.dispatchEvent(newPostsEvent);
      });

      listItem.appendChild(chanButton);
      channelsList.appendChild(listItem);
    });
  }

  /**
   * Updates the UI with up-to-date posts and replies.
   * @param allMessages Array of Post objects, containing the active posts and
   *                      their replies.
   */
  postsUpdate(allMessages: Post[]): void {
    slog.info("postsUpdate() beginning");

    // Get the section with all posts
    const postList = document.getElementById("comment-container");

    if (!(postList instanceof HTMLElement)) {
      console.log("postList is not an HTMLElement:", postList);
      return;
    }

    // Clear the post list
    postList.innerHTML = "";

    // Display each post
    for (let post of allMessages) {
      displayPost(post, postList);
    }
  }

  /**
   * Clears the UI of its existing posts and replies.
   */
  clearPosts(): void {
    slog.info("clearPosts() beginning");

    // Get the section with all posts.
    const postList = document.getElementById("comment-container");

    if (!(postList instanceof HTMLElement)) {
      console.log("postList is not an HTMLElement:", postList);
      return;
    }

    // Clear the post list.
    postList.innerHTML = "";
  }

  /**
   * Displays the given error message to the user.
   * @param error A string representing the error message.
   */
  displayError(error: string): void {
    slog.info("displayError() beginning");
  }
}

/**
 * Displays the given post in the given postList.
 * @param post A specific Post object to display its message and contents.
 * @param postList An HTML element representing the list that the post 
 *                 will be displayed within.
 */
function displayPost(post: Post, postList: HTMLElement): void {
  console.log("Starting displayPost()");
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
