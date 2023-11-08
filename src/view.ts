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
  channelPath: string;
};

/**
 * A custom type that represents a workspace in the app.
 */
export type Workspace = {
  Name: string;
  Channels: Channel[];
};

/**
 * A custom type that represents a channel in a workspace.
 */
export type Channel = {
  Name: string;
  Posts: Post[];
};

/**
 * A custom type that represents a post or reply in a channel.
 */
export type Post = {
  Name: string;
  MsgContent: string;
  User: string;
  Time: number;
  Parent: string;
  Children: Post[];
  Reactions: Map<string, string[]>;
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
  private selectedWorkspaceName: string = "";
  private selectedChannelName: string = "";

  /*
  constructor(workspaceNames: Workspace[], selectedWorkspaceName: string, selectedChannelName: string) {
      console.log("RUN of View");
      console.log("workspaceNames=", workspaceNames);

      this.selectedWorkspaceName = selectedWorkspaceName;
      this.selectedChannelName = selectedChannelName;
      this.currWorkspaces = workspaceNames;
      */
  constructor() {
    console.log("IN constructor of VIEW");
    const tmpl = document.querySelector("#main-page-template");
    if (!(tmpl instanceof HTMLTemplateElement)) {
      console.log("!(tmpl is instanceof HTMLTemplateElement)");
      console.log("tmpl=", tmpl);
      console.log("typeof(tmpl)=", typeof tmpl);
      // handle error...
    } else {
      console.log("tmpl is instanceof HTMLTemplateElement");
      // Clone template for use (pass true for deep clone)
      const clone = tmpl.content.cloneNode(true);
      console.log("BEFORE appending clone to document.body");

      document.body.append(clone);

      // Login button
      const loginModal = document.getElementById("loginModal");
      const userInput = document.getElementById("Username");
      const loginButton = document.getElementById("Login");

      console.log(
        "BEFORE checking if loginModal, userInput, and loginButton are the correct types of HTML Elements",
      );

      // Confirm the elements are the expected types
      if (!(loginModal instanceof HTMLDialogElement)) {
        console.log(loginModal);
        console.log("loginModal is not a dialog box:", loginModal);
        return;
      }

      if (!(userInput instanceof HTMLInputElement)) {
        console.log("Username is not an input:", userInput);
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
        var newUser = userInput.value;

        // Send a login event to main, which will call login for OwlDB.
        slog.info("loginButtonListener: creating and sending loginEvent");
        const newLoginEvent = new CustomEvent("loginEvent", {
          detail: { username: newUser },
        });
        document.dispatchEvent(newLoginEvent);

        // TODO: Check to see if the username (newUser) exists in the database?
        // If the username does not exist, then we should display a message
        // on the website that says that the user does not exist.

        // TODO: If the username does exist, then we should update the website
        // to show the workspaces of the user.

        // Close the modal.
        loginModal.close();
      });
      // AFTER the addEventListener

      const createChannelButton = document.querySelector(
        "#createChannelButton",
      );
      console.log("createChannelButton=", createChannelButton);
      if (!(createChannelButton instanceof HTMLButtonElement)) {
        console.log(
          "Create Channel Button is not a button:",
          createChannelButton,
        );
        return;
      }

      const newChannelInput = document.querySelector("#newChannel");
      console.log("newChannelInput=", newChannelInput);

      // Confirm that the newChannelInput is a HTML Input Element.
      if (!(newChannelInput instanceof HTMLInputElement)) {
        console.log("newChannelInput is not an input:", newChannelInput);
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

      const sidebarChannelsListEle = document.querySelector(
        "#sidebar-channels-list",
      );

      // Try to find the current workspace in workspaceNames
      var selectedWorkspaceObjectsList = this.currWorkspaces.filter(
        (currWorkspaceObject) => {
          return currWorkspaceObject.Name === this.selectedWorkspaceName;
        },
      );

      // We expect selectedWorkspaceObjectsList to be of length 1,
      // NOT of length 0 and NOT of length 2 or more.
      // In addition, we also expect selectedWorkspaceObjectsList to NOT be null.

      console.log("BEFORE IF selectedWorkspaceObjectsList.length == 1");

      if (selectedWorkspaceObjectsList.length == 1) {
        console.log("selectedWorkspaceObjectsList.length == 1");
        const selectedWorkspaceObject = selectedWorkspaceObjectsList[0];
        const selectedWorkspaceObjectChannelNames =
          selectedWorkspaceObject.Channels;

        // Loop through the workspace's channels and add them to the HTML
        for (let i = 0; i < selectedWorkspaceObjectChannelNames.length; i++) {
          const currentChannelObject = selectedWorkspaceObjectChannelNames[i];
          const currentChannelName = currentChannelObject.Name;
          const listItemEle = document.createElement("li");
          const listItemDivEle = document.createElement("div");
          listItemDivEle.innerHTML = currentChannelName;
          listItemDivEle.classList.add("sidebar-channel-div");
          if (currentChannelName === this.selectedChannelName) {
            listItemDivEle.classList.add("selected-channel");
          }

          // Now, add a event listener to listen for the user's click
          // on this <div> element.

          listItemDivEle.addEventListener(
            "click",
            // is the parameter of the function that is called when you click on a element,
            // a "Event" object or "MouseEvent" object or a object of some other class ?
            (evt: Event) => {
              console.log("clicked on <div> element. evt=", evt);
              console.log(
                "this.selectedChannelName=",
                this.selectedChannelName,
              );
              if (evt.target != null) {
                const targetEle = evt.target as HTMLInputElement;
                if (targetEle.innerHTML != null) {
                  if (targetEle.innerHTML === this.selectedChannelName) {
                    /*
                        This means that the user clicked on the same channel
                        that was already selected,
                        so we should not update any variables and we should not update
                        the display of the page.
                        */
                  } else {
                    /*
                        We need to remove the "selected-channel" class
                        from the <div> element whose innerHTML matches
                        the old value of this.selectedChannelName.

                        We also need to add the "selected-channel" class
                        to the targetEle <div> element that the user has
                        just clicked on.
                        */

                    /*
                        QUESTION FOR A TA: What is the best way to search
                        for the <div> element whose innerHTML is equal to
                        this.selectedChannelName ?
                        */

                    const channelsArrayAtCurrentTime =
                      document.querySelectorAll(".sidebar-channel-div");
                    for (
                      let indOfChannel = 0;
                      indOfChannel < channelsArrayAtCurrentTime.length;
                      indOfChannel++
                    ) {
                      // if (channelsArrayAtCurrentTime[indOfChannel].innerHTML === this.selectedChannelName) {
                      channelsArrayAtCurrentTime[indOfChannel].classList.remove(
                        "selected-channel",
                      );
                      // }
                    }

                    targetEle.classList.add("selected-channel");

                    this.selectedChannelName = targetEle.innerHTML;
                  }
                }
              }
            },
          );

          // Now, add this <div> element to the <li> element
          listItemEle.append(listItemDivEle);

          // Now, add this <li> element to the <ul> element
          sidebarChannelsListEle?.append(listItemEle);
        }
      }

      //
    }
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
  }

  /**
   * Updates the UI with up-to-date workspaces and channels.
   * @param allWorkspaces Array of Workspace objects, containing the active workspaces and
   *                      their channels.
   */
  workspacesUpdate(allWorkspaces: Workspace[]): void {
    slog.info("workspacesUpdate() beginning");
    this.currWorkspaces = allWorkspaces;

    // Get the workspace dropdown list
    let workspacesDropdown = <HTMLSelectElement>(
      document.getElementById("workspaces-dropdown")
    );

    // Empty out the dropdown list
    workspacesDropdown.innerHTML = "";

    // Find the current workspace
    for (let workspace of allWorkspaces) {
      // Update the workspace dropdown list UI
      let newOption = document.createElement("option");
      newOption.text = workspace.Name;
      workspacesDropdown.add(newOption);

      // Check if the iterated workspace is selected
      if (workspace.Name == this.selectedWorkspaceName) {
        // Update the current list of channels
        this.currChannels = workspace.Channels;
      }
    }
  }

  /**
   * Updates the UI with up-to-date posts and replies.
   * @param allMessages Array of Post objects, containing the active posts and
   *                      their replies.
   */
  postsUpdate(allMessages: Post[]): void {
    slog.info("postsUpdate() beginning");
  }

  /**
   * Displays the given error message to the user.
   * @param error A string representing the error message.
   */
  displayError(error: string): void {
    slog.info("displayError() beginning");
  }
}
