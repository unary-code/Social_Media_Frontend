import { slog } from "../slog";

// Event for attempting to create a workspace.
export type CreateChannelEvent = {
    channelName: string;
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
    constructor() {
        // // Get the add channel button and input
        // let createChannelButton = document.getElementById("createChannelButton");
        // let createChannelTextInput = document.getElementById("newChannel");

        // // Confirm their HTML types
        // if (!(createChannelButton instanceof HTMLButtonElement)) {
        //     console.log(
        //         "createChannelButton is not a button element!",
        //         createChannelButton,
        //     );
        //     return;
        // }
        // if (!(createChannelTextInput instanceof HTMLInputElement)) {
        //     console.log(
        //         "createChannelTextInput is not an input element!",
        //         createChannelTextInput,
        //     );
        //     return;
        // }
        // let createChannelName = <HTMLInputElement>createChannelTextInput;

        // // Handle clicks on the create channel button
        // createChannelButton.addEventListener("click", async (event: MouseEvent) => {
        //     // Prevent default
        //     event.preventDefault();

        //     let newChannelName = createChannelName.value
        //     // Send event to main to create a new channel in the database
        //     slog.info("ChannelView: createChannelButtonListener: creating new channel");
        //     const newCreateChannelEvent = new CustomEvent("createChannelEvent", {
        //         detail: { channelName: newChannelName },
        //     });
        //     document.dispatchEvent(newCreateChannelEvent);
        // });
    }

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

        // Create a button for the user to create a channel
        const chanLabel = document.createElement("label");
        const chanInput = document.createElement("input");
        const chanButton = document.createElement("button");

        // Add appropriate properties to these HTML elements
        chanLabel.textContent = "Create Channel:";
        chanInput.id = "newChannel";
        chanInput.name = "newChannel";
        chanButton.id = "createChannelButton";
        chanButton.textContent = "+";

        // Handle clicks on the create channel button
        chanButton.addEventListener("click", async (event: MouseEvent) => {
            // Prevent default
            event.preventDefault();

            let newChannelName = chanInput.value
            // Send event to main to create a new channel in the database
            slog.info("ChannelView: createChannelButtonListener: creating new channel");
            const newCreateChannelEvent = new CustomEvent("createChannelEvent", {
                detail: { channelName: newChannelName },
            });
            document.dispatchEvent(newCreateChannelEvent);
        });

        // Add to the bottom of the channels list
        channelsList.appendChild(chanLabel);
        channelsList.appendChild(chanInput);
        channelsList.appendChild(chanButton);
    }

    addNewChannel(currWorkspace: Workspace, newChannelName: string): void {
        slog.info("channelView: addNewChannel() beginning");

        // Create a new workspace object and add it to the current workspaces
        let newChannel: Channel = {name: newChannelName, posts: []}
        currWorkspace.channels.push(newChannel);

        // Get the channel list
        const channelsList = document.getElementById("sidebar-channels-list");

        if (!(channelsList instanceof HTMLElement)) {
            console.log("channelsList is not an HTMLElement:", channelsList);
            return;
        }

        const listItem = document.createElement("ul");
        // Create a button for the channel
        const chanButton = document.createElement("button");
        chanButton.textContent = newChannelName;
        chanButton.className = "channel-list-button";

        // Add a listener for the button created
        chanButton.addEventListener("click", (async) => {
            // Send a getPosts event to main, which display the channel's posts
            const newPostsEvent = new CustomEvent("getPostsEvent", {
                detail: {
                    workspace: currWorkspace.name,
                    channel: newChannelName,
                },
            });
            document.dispatchEvent(newPostsEvent);
        });

        // Add the new channel to the list of channels
        listItem.appendChild(chanButton);
        channelsList.appendChild(listItem);
    }
}