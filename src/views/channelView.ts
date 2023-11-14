import { slog } from "../slog";

// Event for attempting to create a workspace.
export type CreateChannelEvent = {
    path: string;
};

// Event for requesting an updated list of posts from the specified workspace and channel.
export type GetPostsEvent = {
    workspace: string;
    channel: string;
};

interface Workspace {
    name: string;
    channels: Channel[];
}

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

// A custom type that represents a channel in a workspace.
export type Channel = {
    name: string;
    posts: Post[];
};

declare global {
    // Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
        createChannelEvent: CustomEvent<CreateChannelEvent>;
        getPostsEvent: CustomEvent<GetPostsEvent>;
    }
}

export class ChannelView {
    constructor() {}

    /**
     * Updates the UI with the channels associated with a selected workspace.
     *
     * @param selectedWorkspace a Workspace object representing the
     *                          currently selected workspaces
     */
    updateChannels(selectedWorkspace: Workspace) {
        slog.info("channelView: updateChannels() beginning");

        // Get the channel list
        const channelsList = document.getElementById("sidebar-channels-list");

        if (!(channelsList instanceof HTMLElement)) {
            console.log("channelsList is not an HTMLElement:", channelsList);
            return;
        }

        // Clear the existing content in the channel list.
        channelsList.innerHTML = "";

        // Retreive the channels associated with the selected workspace.
        const wsChannels = selectedWorkspace.channels;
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
                // Send a getPosts event to main, which display the channel's posts
                const newPostsEvent = new CustomEvent("getPostsEvent", {
                    detail: {
                        workspace: selectedWorkspace.name,
                        channel: channel.name,
                    },
                });
                document.dispatchEvent(newPostsEvent);
            });

            listItem.appendChild(chanButton);
            channelsList.appendChild(listItem);
        });
    }
}