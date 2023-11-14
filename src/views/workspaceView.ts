import { slog } from "../slog";

// Event for attempting to create a workspace.
export type CreateWorkspaceEvent = {
    path: string;
};

// Event for updating the channels for the given workspace.
export type UpdateChannelsEvent = {
    currWorkspace: Workspace;
};

// Interface to represent channels of workspaces.
interface Channel {
    name: string;
    posts: Post[];
}

// Interface to represent posts of channels.
interface Post {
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
    }
}

export class WorkspaceView {
    // List of the currently loaded workspaces.
    private currWorkspaces: Workspace[] = [];

    constructor() {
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
            slog.info("workspaceView: workspacesDropdownListener beginning");
            let selectedWorkspace =
                workspacesDropdown.options[workspacesDropdown.selectedIndex];
            // Find the selected workspace object
            for (let workspace of this.currWorkspaces) {
                if (workspace.name == selectedWorkspace.text) {
                    console.log(
                        "Found the selected workspace:",
                        selectedWorkspace.text,
                    );

                    // Update selected workspace
                    //this.selectedWorkspace = workspace;

                    // Update displayed channels after selecting a workspace.
                    slog.info("workspaceView: workspacesDropdownListener: updating channels and posts");
                    const newUpdateChannelsEvent = new CustomEvent("updateChannelsEvent", {
                        detail: { currWorkspace: workspace },
                    });
                    document.dispatchEvent(newUpdateChannelsEvent);

                    // Clear the currently displayed posts
                    clearPosts();
                    break;
                }
            }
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

        // Empty out the workspace dropdown list
        workspacesDropdownElem.innerHTML = "";

        // Create and add a default option
        let defaultOption = document.createElement("option");
        defaultOption.text = "Select a Workspace";
        defaultOption.selected = true;
        defaultOption.disabled = true;
        defaultOption.hidden = true;
        workspacesDropdownElem.add(defaultOption);

        // Update the workspace dropdown list UI
        for (let workspace of allWorkspaces) {
            let newOption = document.createElement("option");
            newOption.text = workspace.name;
            workspacesDropdownElem.add(newOption);
        }
    }
}

/**
* Clears the UI of its existing posts and replies.
*/
function clearPosts(): void {
    slog.info("workspaceView: clearPosts() beginning");

    // Get the section with all posts.
    const postList = document.getElementById("comment-container");

    if (!(postList instanceof HTMLElement)) {
      console.log("postList is not an HTMLElement:", postList);
      return;
    }

    // Clear the post list.
    postList.innerHTML = "";
}
