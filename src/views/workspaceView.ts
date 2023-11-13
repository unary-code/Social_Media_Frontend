import { slog } from "../slog";

// Event for attempting to create a workspace.
export type CreateWorkspaceEvent = {
    path: string;
};

// Event for updating the channels for the given workspace.
export type UpdateChannelsEvent = {
    channels: Channel[];
};

// Interface to represent channels of workspaces.
interface Channel {
    name: string;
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
    // A specific workspace, representing the current workspace the user is in.
    private selectedWorkspace = <Workspace>{};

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
                    slog.info("workspaceView: workspacesDropdownListener: updating channels and posts");
                    const newChannelsUpdateEvent = new CustomEvent("updateChannelsEvent", {
                        detail: { channels: workspace.channels},
                    });
                    document.dispatchEvent(newChannelsUpdateEvent);

                    // Clear the currently displayed posts
                    clearPosts();
                    break;
                }
            }
        });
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
