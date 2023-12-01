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
    private selectedWorkspace: Workspace = {name: "", channels: []};
    // The workspace dropdown list HTML element
    // private workspacesDropdown!: HTMLSelectElement;

    // The workspace settings modal HTML element
    // This modal allows the person to delete or create workspaces
    private workspacesSettingsModal!: HTMLDialogElement;



    constructor() {

        /*
        // Get the workspace dropdown list
        let workspacesDropdownElem = document.getElementById(
            "workspaces-dropdown",
        );

        // Confirm its type
        if (!(workspacesDropdownElem instanceof HTMLSelectElement)) {
            console.log(
                "WorkspacesDropdown is not a select element!",
                workspacesDropdownElem,
            );
            return;
        }

        this.workspacesDropdown = <HTMLSelectElement>workspacesDropdownElem;

        // Handle changes on the workspace dropdown list
        this.workspacesDropdown.addEventListener("change", async () => {
            slog.info("workspaceView: workspacesDropdownListener beginning");
            let selectedWorkspace =
                this.workspacesDropdown.options[this.workspacesDropdown.selectedIndex];
            // Find the selected workspace object
            for (let workspace of this.currWorkspaces) {
                if (workspace.name == selectedWorkspace.text) {
                    console.log(
                        "Found the selected workspace:",
                        selectedWorkspace.text,
                    );

                    // Update selected workspace
                    this.selectedWorkspace = workspace;

                    // Update displayed channels after selecting a workspace.
                    slog.info("workspaceView: workspacesDropdownListener: updating channels and posts");
                    const newUpdateChannelsEvent = new CustomEvent("updateChannelsEvent", {
                        detail: { currWorkspace: workspace },
                    });
                    document.dispatchEvent(newUpdateChannelsEvent);

                    // Clear the currently displayed channel name and posts
                    const newClearChannelBannerEvent = new CustomEvent("clearChannelBannerEvent", {});
                    const newClearPostsEvent = new CustomEvent("clearPostsEvent", {});
                    document.dispatchEvent(newClearChannelBannerEvent);
                    document.dispatchEvent(newClearPostsEvent);
                    break;
                }
            }
        });
        */

        // START OF ZACH'S added CODE

        const workspacesSettingsModalElem = document.getElementById("workspacesSettingsModal");

        // Confirm that the workspaces settings modal <dialog> element exists.
        if (!(workspacesSettingsModalElem instanceof HTMLDialogElement)) {
            console.log(workspacesSettingsModalElem);
            console.log("workspacesSettingsModal is not a dialog box:", workspacesSettingsModalElem);
            return;
        }

        this.workspacesSettingsModal = workspacesSettingsModalElem;


        const workspacesSettingsCloseModalButton = document.getElementById("workspace-close-button");

        // Confirm that the workspaces settings modal <dialog> element exists.
        if (!(workspacesSettingsCloseModalButton instanceof HTMLButtonElement)) {
            console.log("workspacesSettingsCloseModalButton is not a button element:", workspacesSettingsCloseModalButton);
            return;
        }

        // Handle clicks on "logout" button
        workspacesSettingsCloseModalButton.addEventListener("click", async () => {
            slog.info("workspacesSettingsCloseModalButtonListener: beginning");

            this.workspacesSettingsModal.close();
        });

        // END OF ZACH'S added CODE

        // Get the add workspace button and input
        
        let createWorkspaceButton = document.getElementById("create-workspace-button");
        let createWorkspaceTextInput = document.getElementById("new-workspace-input");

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
        let createWorkspaceName = <HTMLInputElement>createWorkspaceTextInput;

        // Handle clicks on the create workspace button
        createWorkspaceButton.addEventListener("click", async (event: MouseEvent) => {
            // Prevent default
            event.preventDefault();

            // Send event to main to create a new workspace in the database
            slog.info("WorkspaceView: createWorkspaceButtonListener: creating new workspace");
            const newCreateWorkspaceEvent = new CustomEvent("createWorkspaceEvent", {
                detail: { workspaceName: createWorkspaceName.value },
            });
            document.dispatchEvent(newCreateWorkspaceEvent);

            const buttonSound = new ButtonSound();
            buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/1735.mp3");
        });
    }

    /**
     * Updates the UI with up-to-date workspaces and channels.
     *
     * @param allWorkspaces Array of Workspace objects, containing the active workspaces and
     *                      their channels.
     */
    updateWorkspaces(allWorkspaces: Workspace[]): void {
        slog.info("workspaceView: updateWorkspaces() beginning");

        // Empty out the workspace dropdown list
        this.currWorkspaces = [];
        this.selectedWorkspace = {name: "", channels: []};
        // this.workspacesDropdown.innerHTML = "";

        // Empty out the Workspaces Settings Modal
        // Specifically, remove all child HTML elements of the workspaces settings modal.
        // this.workspacesSettingsModal.innerHTML = "";
        const workspacesSettingsListOfWorkspacesElem = this.workspacesSettingsModal.querySelector("#workspacesSettingsListOfWorkspacesDiv");
        if (!(workspacesSettingsListOfWorkspacesElem instanceof HTMLDivElement)) {
            console.log(
                "workspacesSettingsListOfWorkspaces is not a Div element!",
                workspacesSettingsListOfWorkspacesElem,
            );
            return;
        }
        workspacesSettingsListOfWorkspacesElem.innerHTML = "";

        // Create and add a default option
        let defaultOption = document.createElement("option");
        defaultOption.text = "Select a Workspace";
        defaultOption.selected = true;
        defaultOption.disabled = true;
        defaultOption.hidden = true;
        // this.workspacesDropdown.add(defaultOption);

        // Update the workspace dropdown list UI
        allWorkspaces.forEach((workspace) => {
            this.addNewWorkspace(workspace);
            this.addNewWorkspaceToModal(workspace);
        })
    }

    /**
     * Adds a single, new workspace to the workspace dropdown list UI
     * @param newWorkspace the new workspace object, with all its relevant properties
     */
    addNewWorkspace(newWorkspace: Workspace): void {
        // Create a new workspace object and add it to the current workspaces
        this.currWorkspaces.push(newWorkspace);

        // Add the new workspace to the UI
        let newOption = document.createElement("option");
        newOption.text = newWorkspace.name;
        // this.workspacesDropdown.add(newOption);
    }

    /**
     * Deletes a single workspace from the this.currWorkspaces property,
     * and stops showing the workspace in the displayed page UI.
     * @param newWorkspace the new workspace object, with all its relevant properties
     */
    deleteWorkspace(nameOfWorkspaceToDelete: string): void {
        slog.info("workspaceView: deleteWorkspace() is deleting a workspace with the name '" + nameOfWorkspaceToDelete + "'.");

        // Delete any workspace object that has the right name from this.currWorkspaces
        for (let i = this.currWorkspaces.length-1; i >= 0; i--) {
            if (this.currWorkspaces[i].name === nameOfWorkspaceToDelete) {
                // Remove the current workspace (index i in the array)
                // from the this.currWorkspaces array.
                this.currWorkspaces.splice(i, 1);
            }
        }

        slog.info("this.currWorkspaces=" + this.currWorkspaces);
        for (let i=0; i<this.currWorkspaces.length; i++) {
            slog.info("this.currWorkspaces[i].name=" + this.currWorkspaces[i].name);
        }

        this.selectedWorkspace = {name: "", channels: []};
        this.updateWorkspaces(this.currWorkspaces);


    }

    /**
     * Adds a single, new workspace to the workspace settings Modal UI
     * @param newWorkspace the new workspace object, with all its relevant properties.
     * We should always call addNewWorkspace before addNewWorkspaceToModal,
     * because addNewWorkspaceToModal assumes that this.currWorkspaces already contains the
     * new workspace newWorkspace.
     */
    addNewWorkspaceToModal(newWorkspace: Workspace): void {
        // const workspacesSettingsModal = document.getElementById("workspacesSettingsModal");
        const newWorkspaceNameDiv = document.createElement("div");
        newWorkspaceNameDiv.classList.add("workspaceNameWithDeleteButtonContainer");

        // a ID can not have a whitespace or tab or other space character,
        // Therefore I am choosing to encode the name, AKA I am converting each whitespace in newWorkspace.name to %20F.
        const encodedNewWorkspaceName = encodeURIComponent(newWorkspace.name);

        newWorkspaceNameDiv.innerHTML = `<span class="workspaceNameAndOpenArrowContainer"><span>`+newWorkspace.name+`</span><span class="openAndOpenArrowContainer">Open<iconify-icon icon="emojione:right-arrow" aria-label="close" class="rightArrowIcon"></iconify-icon></span></span><button id="` + encodedNewWorkspaceName + `Button"><iconify-icon icon="lucide:x" aria-label="close"></iconify-icon></button>`;
        
        const workspaceNameAndOpenArrowContainerElem = newWorkspaceNameDiv.querySelector(".workspaceNameAndOpenArrowContainer");
        if (!(workspaceNameAndOpenArrowContainerElem instanceof HTMLSpanElement)) {
            console.log(
                "workspaceNameAndOpenArrowContainerElem is not a Span element!",
                workspaceNameAndOpenArrowContainerElem,
            );
            return;
        }
        

        const rightArrowIconElement = newWorkspaceNameDiv.querySelector(".openAndOpenArrowContainer");
            
        if (!(rightArrowIconElement instanceof HTMLElement)) {
            console.log(
                "rightArrowIconElement is not a element!",
                rightArrowIconElement,
            );
            return;
        }
        rightArrowIconElement.style.display = "none";
  
        // Changed event listener from newWorkspaceNameDiv to workspaceNameAndOpenArrowContainerElem
        workspaceNameAndOpenArrowContainerElem.addEventListener("mouseenter", function (event: MouseEvent) {
            /*
            if (event.target != null) {
                event.target.style.backgroundColor = "blue";
            }
            */

            // this.style.backgroundColor = "blue";
            // "#f8f8f8"
            this.style.backgroundColor = "#e0e0e0";

            const rightArrowIconElement = this.querySelector(".openAndOpenArrowContainer");
            
            if (!(rightArrowIconElement instanceof HTMLElement)) {
                console.log(
                    "rightArrowIconElement is not a element!",
                    rightArrowIconElement,
                );
                return;
            }

            console.log("rightArrowIconElement=", rightArrowIconElement.style.display);

            // "inline", "inline-block"
            // "initial"
            // ""
            // rightArrowIconElement.style.display = "inline";
            rightArrowIconElement.style.display = "";
            console.log("rightArrowIconElement=", rightArrowIconElement.style.display);

            // rightArrowIconElement.removeAttribute("hidden");

            // emojione:right-arrow
        });

        workspaceNameAndOpenArrowContainerElem.addEventListener("mouseleave", function (event: MouseEvent) {
            /*
            if (event.target != null) {
                event.target.style.backgroundColor = "blue";
            }
            */

            // this.style.backgroundColor = "red";
            this.style.backgroundColor = "transparent";

            const rightArrowIconElement = this.querySelector(".openAndOpenArrowContainer");
            if (!(rightArrowIconElement instanceof HTMLElement)) {
                console.log(
                    "rightArrowIconElement is not a element!",
                    rightArrowIconElement,
                );
                return;
            }

            rightArrowIconElement.style.display = "none";

            // rightArrowIconElement.setAttribute("hidden", "hidden");
        });


        workspaceNameAndOpenArrowContainerElem.addEventListener("click", async () => {
            slog.info("workspaceView: workspaceNameAndOpenArrowContainerElem Click Listener beginning");
            
            /*
            let selectedWorkspace =
                this.workspacesDropdown.options[this.workspacesDropdown.selectedIndex];
                */
            // Find the selected workspace object

             
                    console.log(
                        "Found the selected workspace:",
                        newWorkspace.name
                    );

                    // Update selected workspace
                    this.selectedWorkspace = newWorkspace;

                    // Update displayed channels after selecting a workspace.
                    slog.info("workspaceView: workspacesSettingsModal workspaceNameAndOpenArrowContainer Click listener : updating channels and posts");
                    
                    const workspaceNameInfo = document.getElementById("workspace-name-info");
                    if (!(workspaceNameInfo instanceof HTMLLabelElement)) {
                        console.log("workspaceNameInfo is not a Label element:", workspaceNameInfo);
                    } else {
                        workspaceNameInfo.innerText = newWorkspace.name;
                    }



                    const newUpdateChannelsEvent = new CustomEvent("updateChannelsEvent", {
                        detail: { currWorkspace: newWorkspace },
                    });
                    document.dispatchEvent(newUpdateChannelsEvent);

                    // Clear the currently displayed channel name and posts
                    const newClearChannelBannerEvent = new CustomEvent("clearChannelBannerEvent", {});
                    const newClearPostsEvent = new CustomEvent("clearPostsEvent", {});
                    document.dispatchEvent(newClearChannelBannerEvent);
                    document.dispatchEvent(newClearPostsEvent);
                    // break;
                
                    this.workspacesSettingsModal.close();
                    console.log("CALL ON close() for this.workspacesSettingsModal");
            
        });



        // const deleteCurrentWorkspaceButton = newWorkspaceNameDiv.querySelector(`#` + encodedNewWorkspaceName + `Button`);
        const deleteCurrentWorkspaceButton = newWorkspaceNameDiv.querySelector("button");
        if (!(deleteCurrentWorkspaceButton instanceof HTMLButtonElement)) {
            console.log(
                "deleteCurrentWorkspaceButton is not a Button element!",
                deleteCurrentWorkspaceButton,
            );
            return;
        }

        // Add a event listener, for when the person clicks on the X button
        // to delete the current workspace.
        deleteCurrentWorkspaceButton.addEventListener("click", async (event: MouseEvent) => {
            // Prevent default
            event.preventDefault();

            // Send event to main to create a new workspace in the database
            slog.info("WorkspaceView: deleteCurrentWorkspaceButtonListener: deleting the workspace that the user just chose to delete");
            
            // Update displayed channels after selecting a workspace.
            slog.info("workspaceView: deleteCurrentWorkspaceButtonListener: removing the display of channels and posts");
            const newUpdateChannelsEvent = new CustomEvent("updateChannelsEvent", {
                detail: { currWorkspace: {name: "", channels: []} },
            });
            document.dispatchEvent(newUpdateChannelsEvent);
            
            const newDeleteWorkspaceEvent = new CustomEvent("deleteWorkspaceEvent", {
                detail: { workspaceName: newWorkspace.name },
            });
            document.dispatchEvent(newDeleteWorkspaceEvent);

            const buttonSound = new ButtonSound();
            buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/2897.mp3");
        });


        const workspacesSettingsListOfWorkspacesElem = this.workspacesSettingsModal.querySelector("#workspacesSettingsListOfWorkspacesDiv");
        if (!(workspacesSettingsListOfWorkspacesElem instanceof HTMLDivElement)) {
            console.log(
                "workspacesSettingsListOfWorkspaces is not a Div element!",
                workspacesSettingsListOfWorkspacesElem,
            );
            return;
        }
        workspacesSettingsListOfWorkspacesElem.appendChild(newWorkspaceNameDiv);

    }

    /**
     * Getter method for the current user-selected workspace.
     * @returns The workspace object that is currently displayed.
     */
    getSelectedWorkspace(): Workspace {
        return this.selectedWorkspace;
    }
}