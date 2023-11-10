import { slog } from "./slog";

// View events
export type LoginEvent = {
  username: string;
};

export type CreateWorkspaceOrChannelEvent = {
  path: string;
};

export type GetWorkspacesAndChannelsEvent = {};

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
  interface DocumentEventMap {
    loginEvent: CustomEvent<LoginEvent>;
    createWorkspaceOrChannelEvent: CustomEvent<CreateWorkspaceOrChannelEvent>;
    getWorkspacesAndChannelsEvent: CustomEvent<GetWorkspacesAndChannelsEvent>;
    getPostsEvent: CustomEvent<GetPostsEvent>;
  }
}

export class View {
  private currWorkspaces: Workspace[] = [];
  private currChannels: Channel[] = [];
  private selectedWorkspace = <Workspace>{};
  private selectedChannel = <Channel>{};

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

      // Login modal dialog.
      const loginModal = document.getElementById("loginModal");
      const username = document.getElementById("Username");
      const loginButton = document.getElementById("Login");

      // Confirm the login elements are the expected types.
      if (!(loginModal instanceof HTMLDialogElement)) {
        console.log(loginModal);
        console.log("loginModal is not a dialog box:", loginModal);
        return;
      }

      if (!(username instanceof HTMLInputElement)) {
        console.log("Username is not an input:", username);
        return;
      }

      if (!(loginButton instanceof HTMLButtonElement)) {
        console.log("loginButton is not a button:", loginButton);
        return;
      }

      // Prevent interaction with the rest of the website.
      loginModal.showModal();

      console.log("BEFORE addEventListener on loginButton");

      // Handle clicks on "login" button
      loginButton.addEventListener("click", async (event: MouseEvent) => {
        // Prevent the default form submission behavior.
        event.preventDefault();

        // TODO: validate the user input?
        slog.info("loginButtonListener: beginning");
        var newUser = username.value;

        // Send a login event to main, which will call login for OwlDB.
        slog.info("loginButtonListener: creating and sending loginEvent");
        const newLoginEvent = new CustomEvent("loginEvent", {
          detail: { username: newUser },
        });
        document.dispatchEvent(newLoginEvent);
      });

      // Get the workspace dropdown list
      let workspacesDropdownElem = document.getElementById("workspaces-dropdown");

      if (!(workspacesDropdownElem instanceof HTMLSelectElement)) {
        console.log("WorkspacesDropdown is not a select element!", workspacesDropdownElem);
        return;
      }

      let workspacesDropdown = <HTMLSelectElement>(workspacesDropdownElem);

      // Handle changes on the workspace dropdown list
      workspacesDropdown.addEventListener("change", async () => {
        console.log("workspacesDropdownListener beginning");
        let selectedWorkspace = workspacesDropdown.options[workspacesDropdown.selectedIndex];
        console.log("selectedworkspace text: ", selectedWorkspace.text);
        // Find the workspace object.
        for (let workspace of this.currWorkspaces) {
          if (workspace.name == selectedWorkspace.text) {
            console.log("Found the selected workspace:", selectedWorkspace.text);
            // Update selected workspace
            this.selectedWorkspace = workspace;
            // Update displayed channels after selecting a workspace.
            slog.info("workspacesDropdownListener: updating channels");
            this.channelsUpdate();
            break;
          }
        }
      });
      
      if (!(workspacesDropdownElem instanceof HTMLSelectElement)) {
        console.log("WorkspacesDropdown is not a select element!", workspacesDropdownElem);
        return;
      }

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

      /*
        // Handle clicks on "create channel" button
        createChannelButton.addEventListener("click", async (event: MouseEvent) => {
          event.preventDefault();

          // TODO: validate the value of "nameOfNewChannelToCreate"
          // (the value of the new channel that the user wants to create) ?
          slog.info("createChannel ButtonListener: beginning");
          var nameOfNewChannelToCreate = newChannelInput.value;
          slog.info("nameOfNewChannelToCreate=" + nameOfNewChannelToCreate);
          slog.info("createChannelButton Listener: creating and sending createChannelEvent");
          // Send a login event to main.ts, which will call login for OwlDB.
          
          
          const newCreateChannelEvent = new CustomEvent("createChannelEvent", {
            detail: { nameOfChannelToCreate: nameOfNewChannelToCreate },
          });
          document.dispatchEvent(newCreateChannelEvent);

          
        });
        // AFTER the addEventListener
        */

      // const sidebarChannelsListEle = document.querySelector(
      //   "#sidebar-channels-list",
      // );

      // // Try to find the current workspace in workspaceNames
      // var selectedWorkspaceObjectsList = this.currWorkspaces.filter(
      //   (currWorkspaceObject) => {
      //     return currWorkspaceObject.Name === this.selectedWorkspaceName;
      //   },
      // );

      // We expect selectedWorkspaceObjectsList to be of length 1,
      // NOT of length 0 and NOT of length 2 or more.
      // In addition, we also expect selectedWorkspaceObjectsList to NOT be null.

      // console.log("BEFORE IF selectedWorkspaceObjectsList.length == 1");
      // console.log("selectedWorkspaceObjectsList:", selectedWorkspaceObjectsList);

      // if (selectedWorkspaceObjectsList.length == 1) {
      //   console.log("selectedWorkspaceObjectsList.length == 1");
      //   const selectedWorkspaceObject = selectedWorkspaceObjectsList[0];
      //   const selectedWorkspaceObjectChannelNames =
      //     selectedWorkspaceObject.Channels;

      //   // Loop through the workspace's channels and add them to the HTML
      //   for (let i = 0; i < selectedWorkspaceObjectChannelNames.length; i++) {
      //     const currentChannelObject = selectedWorkspaceObjectChannelNames[i];
      //     const currentChannelName = currentChannelObject.Name;
      //     const listItemEle = document.createElement("li");
      //     const listItemDivEle = document.createElement("div");
      //     listItemDivEle.innerHTML = currentChannelName;
      //     listItemDivEle.classList.add("sidebar-channel-div");
      //     if (currentChannelName === this.selectedChannelName) {
      //       listItemDivEle.classList.add("selected-channel");
      //     }

          // Now, add a event listener to listen for the user's click
          // on this <div> element.

          // listItemDivEle.addEventListener(
          //   "click",
          //   // is the parameter of the function that is called when you click on a element,
          //   // a "Event" object or "MouseEvent" object or a object of some other class ?
          //   (evt: Event) => {
          //     console.log("clicked on <div> element. evt=", evt);
          //     console.log(
          //       "this.selectedChannelName=",
          //       this.selectedChannelName,
          //     );
          //     if (evt.target != null) {
          //       const targetEle = evt.target as HTMLInputElement;
          //       if (targetEle.innerHTML != null) {
          //         if (targetEle.innerHTML === this.selectedChannelName) {
          //           /*
          //               This means that the user clicked on the same channel
          //               that was already selected,
          //               so we should not update any variables and we should not update
          //               the display of the page.
          //               */
          //         } else {
          //           /*
          //               We need to remove the "selected-channel" class
          //               from the <div> element whose innerHTML matches
          //               the old value of this.selectedChannelName.

          //               We also need to add the "selected-channel" class
          //               to the targetEle <div> element that the user has
          //               just clicked on.
          //               */

          //           /*
          //               QUESTION FOR A TA: What is the best way to search
          //               for the <div> element whose innerHTML is equal to
          //               this.selectedChannelName ?
          //               */

          //           const channelsArrayAtCurrentTime =
          //             document.querySelectorAll(".sidebar-channel-div");
          //           for (
          //             let indOfChannel = 0;
          //             indOfChannel < channelsArrayAtCurrentTime.length;
          //             indOfChannel++
          //           ) {
          //             // if (channelsArrayAtCurrentTime[indOfChannel].innerHTML === this.selectedChannelName) {
          //             channelsArrayAtCurrentTime[indOfChannel].classList.remove(
          //               "selected-channel",
          //             );
          //             // }
          //           }

          //           targetEle.classList.add("selected-channel");

          //           this.selectedChannelName = targetEle.innerHTML;
          //         }
          //       }
          //     }
          //   },
          // );

        //   // Now, add this <div> element to the <li> element
        //   listItemEle.append(listItemDivEle);

        //   // Now, add this <li> element to the <ul> element
        //   sidebarChannelsListEle?.append(listItemEle);
        }

        // this.updateChannels(selectedWorkspaceObjectsList[0]);
      }
    

  // ------------------ Need to add these update functions!!! -----------------------

  /**
   * Updates the UI after a login has successfully occurred.
   * Hides the log in modal, and allows the user to access other parts of the app.
   */
  loginUpdate(): void {
    slog.info("loginUpdate() beginning");

    // Get all workspaces and channels and update UI
    slog.info("loginUpdate(): getting all available workspaces");
    const newGetWorkspacesAndChannelsEvent = new CustomEvent(
      "getWorkspacesAndChannelsEvent",
      {},
    );
    document.dispatchEvent(newGetWorkspacesAndChannelsEvent);

    const loginModal = document.getElementById("loginModal");

    // Confirm the login modal dialog is the expected type.
    if (!(loginModal instanceof HTMLDialogElement)) {
      console.log(loginModal);
      console.log("loginModal is not a dialog box:", loginModal);
      return;
    }

    // Close the modal.
    loginModal.close();
  }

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
      console.log("WorkspacesDropdown is not a select element!", workspacesDropdownElem);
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
      if (workspace.name == this.selectedWorkspace.name) {
        // Update the current list of channels
        this.currChannels = workspace.channels;
      }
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
      chanButton.addEventListener("click", async => {
        console.log("CREATING A LISTENER FOR CHANNEL BUTTON");
        // Send a getPosts event to main, which display the channel's posts
        const newPostsEvent = new CustomEvent("getPostsEvent", {
          detail: { workspace: this.selectedWorkspace.name,
            channel: channel.name },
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
   * Displays the given error message to the user.
   * @param error A string representing the error message.
   */
  displayError(error: string): void {
    slog.info("displayError() beginning");
  }
}

function displayPost(post: Post, postList: HTMLElement): void {
  console.log("Creating each post");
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

  // Create the section with the post's message
  const newMessage = document.createElement("section");
  newMessage.className = "message-text";
  newMessage.id = "message";
  newMessage.textContent = post.msgContent;

  // Indent the message.
  console.log("post level:", post.level);
  posts.style.paddingLeft = (post.level * 50) + "px";

  cardSection.appendChild(msgUser);
  cardSection.appendChild(newMessage);
  posts.appendChild(cardSection);
  postList.appendChild(posts);
  console.log("done adding a post");
  console.log("post's children: ", post.children);
  for (let reply of post.children) {
    console.log("calling displaypost on replies");
    displayPost(reply, postList);
  }
}