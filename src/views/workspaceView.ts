import { slog } from "../slog";
import { ButtonSound } from "../buttonSound";

// Event for attempting to create a workspace.
export type CreateWorkspaceEvent = {
  workspaceName: string;
};

// Event for attempting to delete a workspace.
export type DeleteWorkspaceEvent = {
  workspaceName: string;
};

// Event for updating the channels for the given workspace.
export type UpdateChannelsEvent = {
  currWorkspace: Workspace;
};

// Event for clearing the displayed channel name.
export type ClearChannelBannerEvent = {};

// Event for clearing the displayed posts
export type ClearPostsEvent = {};

// Interface to represent channels of workspaces.
export interface Channel {
  name: string;
  posts: Post[];
}

// Interface to represent posts of channels.
export interface Post {
  name: string;
  msgContent: string;
  user: string;
  time: number;
  parent: string;
  children: Post[];
  level: number;
  reactions: Map<string, string[]>;
}

// A custom type that represents a workspace in the app.
export type Workspace = {
  name: string;
  channels: Channel[];
};

declare global {
  // Map containing the events that will be sent between view and main.
  interface DocumentEventMap {
    createWorkspaceEvent: CustomEvent<CreateWorkspaceEvent>;
    updateChannelsEvent: CustomEvent<UpdateChannelsEvent>;
    clearPostsEvent: CustomEvent<ClearPostsEvent>;
    deleteWorkspaceEvent: CustomEvent<DeleteWorkspaceEvent>;
  }
}

export class WorkspaceView {
  // List of the currently loaded workspaces
  private currWorkspaces: Workspace[] = [];
  // The currently selected workspace
  private selectedWorkspace: Workspace = { name: "", channels: [] };

  // The workspace settings modal HTML element
  // This modal allows the person to delete or create workspaces
  private workspacesModal!: HTMLDialogElement;

  constructor() {
    
    const workspacesModalElem = document.getElementById(
      "workspaces-modal",
    );

    // Confirm that the workspaces settings modal <dialog> element exists.
    if (!(workspacesModalElem instanceof HTMLDialogElement)) {
      console.log(workspacesModalElem);
      console.log(
        "workspacesModal is not a dialog box:",
        workspacesModalElem,
      );
      return;
    }

    this.workspacesModal = workspacesModalElem;

    const workspacesSettingsCloseModalButton = document.getElementById(
      "workspace-close-button",
    );

    // Confirm that the workspaces settings modal <dialog> element exists.
    if (!(workspacesSettingsCloseModalButton instanceof HTMLButtonElement)) {
      console.log(
        "workspacesSettingsCloseModalButton is not a button element:",
        workspacesSettingsCloseModalButton,
      );
      return;
    }

    // Handle clicks on "logout" button
    workspacesSettingsCloseModalButton.addEventListener("click", async () => {
      slog.info("workspacesSettingsCloseModalButtonListener: beginning");

      this.workspacesModal.close();
    });

    // Get the add workspace button and input

    let createWorkspaceButton = document.getElementById(
      "create-workspace-button",
    );
    let createWorkspaceTextInput = document.getElementById(
      "new-workspace-input",
    );

    // Confirm their HTML types
    if (!(createWorkspaceButton instanceof HTMLButtonElement)) {
      console.log(
        "createWorkspaceButton is not a button element",
        createWorkspaceButton,
      );
      return;
    }

    if (!(createWorkspaceTextInput instanceof HTMLInputElement)) {
      console.log(
        "createWorkspaceTextInput is not an input element",
        createWorkspaceTextInput,
      );
      return;
    }
    
    const createWorkspaceName = createWorkspaceTextInput;

    // Handle clicks on the create workspace button
    createWorkspaceButton.addEventListener(
      "click",
      async (event: MouseEvent) => {
        // Prevent default
        event.preventDefault();

        // Send event to main to create a new workspace in the database
        slog.info(
          "WorkspaceView: createWorkspaceButtonListener: creating new workspace",
        );
        const newCreateWorkspaceEvent = new CustomEvent(
          "createWorkspaceEvent",
          {
            detail: { workspaceName: createWorkspaceName.value },
          },
        );
        document.dispatchEvent(newCreateWorkspaceEvent);

        const buttonSound = new ButtonSound();
        buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/1735.mp3");

        createWorkspaceName.value = "";
      },
    );
  }

  /**
   * Updates the UI with up-to-date workspaces and channels.
   *
   * @param allWorkspaces Array of Workspace objects, containing the active workspaces and
   *                      their channels.
   */
  updateWorkspaces(allWorkspaces: Workspace[]): void {
    slog.info("workspaceView: updateWorkspaces() beginning");

    // Clear the workspace banner.
    const wsBanner = document.getElementById("workspace-name-info");

    if (!(wsBanner instanceof HTMLElement)) {
      slog.info("wsBanner is not an HTML element");
      throw new Error("wsBanner is not an HTMLElement");
    }

    wsBanner.textContent = "";

    // Empty out the workspace dropdown list
    this.currWorkspaces = [];
    this.selectedWorkspace = { name: "", channels: [] };

    // Empty out the Workspaces Settings Modal
    const workspacesSettingsListOfWorkspacesElem =
      this.workspacesModal.querySelector(
        "#workspaces-settings-list-of-workspaces-section",
      );
    if (!(workspacesSettingsListOfWorkspacesElem instanceof HTMLElement)) {
      console.log(
        "workspacesSettingsListOfWorkspaces is not an HTML element!",
        workspacesSettingsListOfWorkspacesElem,
      );
      return;
    }
    workspacesSettingsListOfWorkspacesElem.innerHTML = "";

    // Update the workspace modal list UI
    allWorkspaces.forEach((workspace) => {
      this.addNewWorkspaceToModal(workspace);
    });
  }

  /**
   * Deletes a single workspace from the this.currWorkspaces property,
   * and stops showing the workspace in the displayed page UI.
   * @param newWorkspace the new workspace object, with all its relevant properties
   */
  deleteWorkspace(nameOfWorkspaceToDelete: string): void {
    slog.info(
      "workspaceView: deleteWorkspace() is deleting a workspace with the name '" +
        nameOfWorkspaceToDelete +
        "'.",
    );

    // Delete any workspace object that has the right name from this.currWorkspaces
    for (let i = this.currWorkspaces.length - 1; i >= 0; i--) {
      if (this.currWorkspaces[i].name === nameOfWorkspaceToDelete) {
        // Remove the current workspace (index i in the array)
        // from the this.currWorkspaces array.
        this.currWorkspaces.splice(i, 1);
      }
    }

    slog.info("this.currWorkspaces=" + this.currWorkspaces);
    for (let i = 0; i < this.currWorkspaces.length; i++) {
      slog.info("this.currWorkspaces[i].name=" + this.currWorkspaces[i].name);
    }

    this.selectedWorkspace = { name: "", channels: [] };
    this.updateWorkspaces(this.currWorkspaces);
  }

  /**
   * Adds a single, new workspace to the workspace settings Modal UI
   * 
   * @param newWorkspace the new workspace object, with all its relevant properties.
   * We should always call addNewWorkspace before addNewWorkspaceToModal,
   * because addNewWorkspaceToModal assumes that this.currWorkspaces already contains the
   * new workspace newWorkspace.
   */
  addNewWorkspaceToModal(newWorkspace: Workspace): void {
    this.currWorkspaces.push(newWorkspace);
    
    const newWorkspaceSection = document.createElement("section");
    newWorkspaceSection.classList.add("workspaceNameWithDeleteButtonContainer");

    // Escape user input.
    const escapedWorkspaceName = escapeInput(newWorkspace.name);
    console.log("original name:", newWorkspace.name);
    console.log("escapedWorkspaceName:", escapedWorkspaceName);

    newWorkspaceSection.innerHTML =
      `<section class="workspaceNameAndOpenArrowContainer" tabindex="0"><section>` +
      escapedWorkspaceName +
      `</section><section class="openAndOpenArrowContainer">Open<iconify-icon icon="emojione:right-arrow" aria-label="close" class="rightArrowIcon"></iconify-icon></section></section><button id="` +
      escapedWorkspaceName +
      `Button"><iconify-icon icon="lucide:x" aria-label="close"></iconify-icon></button>`;

    const workspaceNameAndOpenArrowContainerElem =
      newWorkspaceSection.querySelector(".workspaceNameAndOpenArrowContainer");
    if (!(workspaceNameAndOpenArrowContainerElem instanceof HTMLElement)) {
      console.log(
        "workspaceNameAndOpenArrowContainerElem is not a Section element!",
        workspaceNameAndOpenArrowContainerElem,
      );
      return;
    }

    const rightArrowIconElement = newWorkspaceSection.querySelector(
      ".openAndOpenArrowContainer",
    );

    if (!(rightArrowIconElement instanceof HTMLElement)) {
      console.log(
        "rightArrowIconElement is not a element!",
        rightArrowIconElement,
      );
      return;
    }
    rightArrowIconElement.style.display = "none";

    // Changed event listener from newWorkspaceSection to workspaceNameAndOpenArrowContainerElem
    workspaceNameAndOpenArrowContainerElem.addEventListener(
      "mouseenter",
      function (event: MouseEvent) {
        this.style.backgroundColor = "#e0e0e0";

        const rightArrowIconElement = this.querySelector(
          ".openAndOpenArrowContainer",
        );

        if (!(rightArrowIconElement instanceof HTMLElement)) {
          console.log(
            "rightArrowIconElement is not a element!",
            rightArrowIconElement,
          );
          return;
        }

        console.log(
          "rightArrowIconElement=",
          rightArrowIconElement.style.display,
        );

        rightArrowIconElement.style.display = "";
        console.log(
          "rightArrowIconElement=",
          rightArrowIconElement.style.display,
        );
      },
    );

    workspaceNameAndOpenArrowContainerElem.addEventListener(
      "mouseleave",
      function (event: MouseEvent) {
        this.style.backgroundColor = "transparent";

        const rightArrowIconElement = this.querySelector(
          ".openAndOpenArrowContainer",
        );
        if (!(rightArrowIconElement instanceof HTMLElement)) {
          console.log(
            "rightArrowIconElement is not a element!",
            rightArrowIconElement,
          );
          return;
        }

        rightArrowIconElement.style.display = "none";
      },
    );

    workspaceNameAndOpenArrowContainerElem.addEventListener(
      "click",
      async () => {
        slog.info(
          "workspaceView: workspaceNameAndOpenArrowContainerElem Click Listener beginning",
        );

        console.log("Found the selected workspace:", newWorkspace.name);

        // Update selected workspace
        this.selectedWorkspace = newWorkspace;

        // Update displayed channels after selecting a workspace.
        slog.info(
          "workspaceView: workspacesModal workspaceNameAndOpenArrowContainer Click listener : updating channels and posts",
        );

        const wsBanner = document.getElementById(
          "workspace-name-info",
        );
        if (!(wsBanner instanceof HTMLElement)) {
          console.log(
            "wsBanner is not an HTML element:",
            wsBanner,
          );
        } else {
          wsBanner.innerText = escapedWorkspaceName;
        }

        const newUpdateChannelsEvent = new CustomEvent("updateChannelsEvent", {
          detail: { currWorkspace: newWorkspace },
        });
        document.dispatchEvent(newUpdateChannelsEvent);

        // Clear the currently displayed channel name and posts
        const newClearChannelBannerEvent = new CustomEvent(
          "clearChannelBannerEvent",
          {},
        );
        const newClearPostsEvent = new CustomEvent("clearPostsEvent", {});
        document.dispatchEvent(newClearChannelBannerEvent);
        document.dispatchEvent(newClearPostsEvent);

        this.workspacesModal.close();
      },
    );

    // const deleteCurrentWorkspaceButton = newWorkspaceNameDiv.querySelector(`#` + encodedNewWorkspaceName + `Button`);
    const deleteCurrentWorkspaceButton =
      newWorkspaceSection.querySelector("button");
    if (!(deleteCurrentWorkspaceButton instanceof HTMLButtonElement)) {
      console.log(
        "deleteCurrentWorkspaceButton is not a Button element!",
        deleteCurrentWorkspaceButton,
      );
      return;
    }

    // Add a event listener, for when the person clicks on the X button
    // to delete the current workspace.
    deleteCurrentWorkspaceButton.addEventListener(
      "click",
      async (event: MouseEvent) => {
        // Prevent default
        event.preventDefault();

        // Send event to main to create a new workspace in the database
        slog.info(
          "WorkspaceView: deleteCurrentWorkspaceButtonListener: deleting the workspace that the user just chose to delete",
        );

        // Update displayed channels after selecting a workspace.
        slog.info(
          "workspaceView: deleteCurrentWorkspaceButtonListener: removing the display of channels and posts",
        );
        const newUpdateChannelsEvent = new CustomEvent("updateChannelsEvent", {
          detail: { currWorkspace: { name: "", channels: [] } },
        });
        document.dispatchEvent(newUpdateChannelsEvent);

        const newDeleteWorkspaceEvent = new CustomEvent(
          "deleteWorkspaceEvent",
          {
            detail: { workspaceName: newWorkspace.name },
          },
        );
        document.dispatchEvent(newDeleteWorkspaceEvent);

        const buttonSound = new ButtonSound();
        buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/2897.mp3");
      },
    );

    const workspacesSettingsListOfWorkspacesElem =
      this.workspacesModal.querySelector(
        "#workspaces-settings-list-of-workspaces-section",
      );
    if (!(workspacesSettingsListOfWorkspacesElem instanceof HTMLElement)) {
      console.log(
        "workspacesSettingsListOfWorkspaces is not an HTML element!",
        workspacesSettingsListOfWorkspacesElem,
      );
      return;
    }
    workspacesSettingsListOfWorkspacesElem.appendChild(newWorkspaceSection);
  }

  /**
   * Getter method for the current user-selected workspace.
   * @returns The workspace object that is currently displayed.
   */
  getSelectedWorkspace(): Workspace {
    return this.selectedWorkspace;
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
