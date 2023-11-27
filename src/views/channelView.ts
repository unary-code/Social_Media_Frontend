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

// /* A web component to display one channel */
// class ChannelDisplay extends HTMLElement {
//     constructor() {
//         super();
//         this.attachShadow({ mode: "open" });
//     }

//     displayChannel(reactionMap: Map<string, string[]>, icon: string, label: string, post: HTMLLIElement): void {
//       if (this.shadowRoot) {
//         const reactionToggle = document.createElement("input");
//         reactionToggle.type = "checkbox";
//         reactionToggle.className = "reaction-button";
//         reactionToggle.id = label + "-button";
//         reactionToggle.style.marginTop = "5px";
//         reactionToggle.style.marginBottom = "5px";
//         reactionToggle.style.marginLeft = "10px";
//         reactionToggle.style.marginRight = "10px";
//         reactionToggle.style.color = "#0e4574";
//         reactionToggle.innerHTML = `<iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon>`;
  
//         const reactionCount = document.createElement("section");
//         reactionCount.id = label + "-count";
//         reactionCount.style.marginLeft = "21px";
//         reactionCount.style.color = "#0e4574";
//         const reactionArray = reactionMap.get(label);
//         if (reactionArray) {
//           reactionCount.textContent = reactionArray.length.toString();
//         }
  
//         const reactionContainer = document.createElement("section");
//         reactionContainer.appendChild(reactionToggle);
//         reactionContainer.appendChild(reactionCount);
//         this.shadowRoot.appendChild(reactionContainer);
  
//         // Handle clicks on reactions
//         reactionToggle.addEventListener("change", () => {
//           let operation: string;
//           // User reacted
//           if (reactionToggle.checked) {
//             operation = "ArrayAdd"
//           } else {
//             // User unreacted
//             operation = "ArrayRemove"
//           }
  
//           // Send an event to main to request a PATCH for this reaction
//           const newReactionEvent = new CustomEvent("sendReactionEvent", {
//             detail: {
//               path: post.id,
//               op: operation,
//               reaction: label
//             },
//           });
//           document.dispatchEvent(newReactionEvent);
//         });
//       } else {
//         throw new Error("shadowRoot does not exist");
//       }
//     }
// }

// customElements.define("channel-display", ChannelDisplay);

export class ChannelView {
    // HTML List of channels
    private channelsList!: HTMLElement;
    // Current channel
    private currChannel: Channel = {name: "", posts: []};
    // Current channel name displayed above the posts.
    private channelBanner!: HTMLElement;

    constructor() {
        // Get the channel list
        const channelsListElem = document.getElementById("sidebar-channels-list");

        if (!(channelsListElem instanceof HTMLElement)) {
            console.log("channelsList is not an HTMLElement:", channelsListElem);
            return;
        }

        this.channelsList = channelsListElem;

        const channelBannerElem = document.getElementById("channel-banner");

        if (!(channelBannerElem instanceof HTMLElement)) {
            console.log("channelBannerElem is not an HTMLElement:", channelBannerElem);
            return;
        }

        this.channelBanner = channelBannerElem;
    }

    /**
     * Updates the UI with the channels associated with a selected workspace.
     *
     * @param selectedWorkspace a Workspace object representing the
     *                          currently selected workspaces
     */
    updateChannels(selectedWorkspace: Workspace) {
        slog.info("channelView: updateChannels() beginning");

        // Clear the existing content in the channel list.
        this.channelBanner.textContent = "";
        this.clearChannels();

        // Retreive the channels associated with the selected workspace.
        const wsChannels = selectedWorkspace.channels;
        console.log("workspace channels:", wsChannels);

        // Create and append list items for each channel.
        wsChannels.forEach((channel) => {
            this.addNewChannel(selectedWorkspace, channel, false);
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
        this.channelsList.appendChild(chanLabel);
        this.channelsList.appendChild(chanInput);
        this.channelsList.appendChild(chanButton);
    }

    /**
     * Adds the given channel to the UI's displayed list of channels.
     * The channel then acts as a button to allow the user to select the channel.
     * 
     * @param selectedWorkspace the workspace that the channel belongs to
     * @param newChannel the channel to be added to the UI
     * @param addChannelToWorkspace a boolean indicating if the given channel should be added to
     *                              the given workspace's list of channels
     */
    addNewChannel(selectedWorkspace: Workspace, newChannel: Channel, addChannelToWorkspace: boolean): void {
        // Check if we should add the channel to the given workspace's channels
        if (addChannelToWorkspace) {
            selectedWorkspace.channels.push(newChannel);
        }

        const listItem = document.createElement("ul");
        // Create a button for the channel
        const chanButton = document.createElement("button");
        chanButton.textContent = newChannel.name;
        chanButton.className = "channel-list-button";

        // Add a listener for the button created
        chanButton.addEventListener("click", (async) => {
            // New selected channel
            this.currChannel = {name: newChannel.name, posts: newChannel.posts};

            // Display the channel's name on the main page.
            this.channelBanner.textContent = newChannel.name;
            this.channelBanner.style.fontSize = "20px";
            this.channelBanner.style.fontWeight = "bold";

            // Send a getPosts event to main, which display the channel's posts
            const newPostsEvent = new CustomEvent("getPostsEvent", {
                detail: {
                    workspace: selectedWorkspace.name,
                    channel: newChannel.name,
                },
            });
            document.dispatchEvent(newPostsEvent);
        });

        // Add the new channel to the list of channels
        listItem.appendChild(chanButton);
        this.channelsList.appendChild(listItem);
    }

    /**
     * Clears the UI's list of channels.
     */
    clearChannels(): void {
        this.channelBanner.textContent = "";
        this.channelsList.innerHTML = "";
        this.currChannel = {name: "", posts: []};
    }

    /**
     * Returns the currently selected channel
     */
    getCurrentChannel(): Channel {
        return this.currChannel;
    }
}