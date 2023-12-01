import { slog } from "../slog";
import { ButtonSound } from "../buttonSound";

// Event for attempting to create a channel.
export type CreateChannelEvent = {
    channelName: string;
};

// Event for requesting an updated list of posts from the specified workspace and channel.
export type GetPostsEvent = {
    workspace: string;
    channel: string;
    // oldChannel: string;
};

// Event for attempting to delete a channel.
export type DeleteChannelEvent = {
    channelName: string;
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
        deleteChannelEvent: CustomEvent<DeleteChannelEvent>;
    }
}

/* A web component to display one channel */
class ChannelComponent extends HTMLElement {
    private shadow: ShadowRoot;
    private listItem!: HTMLUListElement;
    private chanButton!: HTMLButtonElement;
    private chanDeleteButton!: HTMLButtonElement;

    constructor() {
        super();
        this.shadow = this.attachShadow({ mode: "open" });

        this.listItem = document.createElement("ul");

        // Create a button for the channel.
        this.chanButton = document.createElement("button");
        this.chanButton.id = "channel-list-button";

        // Create a button to delete the channel.
        console.log("RIGHT BEFORE I CREATE A chanDeleteButton");
        this.chanDeleteButton = document.createElement("button");
        this.chanDeleteButton.id = "channel-list-delete-button";
        this.chanDeleteButton.innerHTML = `<iconify-icon icon="icon-park-outline:big-x" aria-label="close"></iconify-icon>`;

        this.chanDeleteButton.addEventListener("click", async (event: MouseEvent) => {
            let existingChannelName = this.chanButton.textContent;
            // Send event to main to delete an existing channel from the database
            slog.info("ChannelComponent: deleteChannelButtonListener: deleting an existing channel");
            const newDeleteChannelEvent = new CustomEvent("deleteChannelEvent", {
                detail: { channelName: existingChannelName },
            });
            document.dispatchEvent(newDeleteChannelEvent);

            const buttonSound = new ButtonSound();
            buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/2897.mp3");
        });

        this.listItem.appendChild(this.chanButton);
        this.listItem.appendChild(this.chanDeleteButton);
        this.shadow.append(this.listItem);
    }

    // connectedCallback(): void {
    //     // Add a listener for the button created.
    //     this.chanButton.addEventListener("click", () => {
    //         // // Display the channel's name on the main page.
    //         // this.channelBanner.textContent = newChannel.name;
    //         // this.channelBanner.style.fontSize = "20px";
    //         // this.channelBanner.style.fontWeight = "bold";

    //         // Send a getPosts event to main, which displays the channel's posts.
    //         const newPostsEvent = new CustomEvent("getPostsEvent", {
    //             detail: {},
    //         });
    //         document.dispatchEvent(newPostsEvent);
    //     });
    // }

    /**
     * Sets the name of the channel button.
     * 
     * @param channelName the name of the new channel
     */
    set buttonName(channelName: string) {
        this.chanButton.textContent = channelName;
    }

    // /**
    //  * Sets the name of the currently selected channel.
    //  * 
    //  * @param channelName the name of the selected channel
    //  */
    // set currChannelName(channelName: string) {
    //     this.currChannel.name = channelName;
    // }

    // /**
    //  * Sets the posts of the currently selected channel.
    //  * 
    //  * @param channelPosts the posts of the selected channel
    //  */
    // set currChannelPosts(channelPosts: Post[]) {
    //     this.currChannel.posts = channelPosts;
    // }
}

customElements.define("channel-component", ChannelComponent);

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


         // Create a button for the user to create a channel
         const chanLabel = document.createElement("label");
         const chanInput = document.createElement("input");
         const chanButton = document.createElement("button");
 
         // Add appropriate properties to these HTML elements
         chanLabel.textContent = "Create Channel:";
         chanLabel.id = "labelElementForCreateChannel";
 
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

            const buttonSound = new ButtonSound();
            buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/1735.mp3");
         }); 

        // Add to the bottom of the channels list

        // YOU MUST ADD THE chanLabel <label> ELEMENT BEFORE YOU CALL addNewChannel
        this.channelsList.appendChild(chanLabel);
        this.channelsList.appendChild(chanInput);
        this.channelsList.appendChild(chanButton);

        // Create and append list items for each channel.
        wsChannels.forEach((channel) => {
            this.addNewChannel(selectedWorkspace, channel, false);
        });

       // END OF updateChannels
    }

    /**
     * Adds the given channel to the UI's displayed list of channels.
     * The channel then acts as a button to allow the user to select the channel.
     * 
     * @param selectedWorkspace     the workspace that the channel belongs to
     * @param newChannel            the channel to be added to the UI
     * @param addChannelToWorkspace a boolean indicating if the given channel should be added to
     *                              the given workspace's list of channels
     */
    addNewChannel(selectedWorkspace: Workspace, newChannel: Channel, addChannelToWorkspace: boolean): void {
        // Check if we should add the channel to the given workspace's channels
        if (addChannelToWorkspace) {
            selectedWorkspace.channels.push(newChannel);
        }

        const wsChannel = document.createElement("channel-component");

        if (!(wsChannel instanceof ChannelComponent)) {
            slog.info("Could not create a channel-component");
            throw new Error(`Could not create a ChannelComponent`);
        }

        wsChannel.id = "channel-component-" + encodeURIComponent(newChannel.name);

        wsChannel.buttonName = newChannel.name;

        const chanShadow = wsChannel.shadowRoot;

        if (!(chanShadow instanceof ShadowRoot)) {
            slog.info("wsChannels does not have a shadow root");
            throw new Error(`wsChannels does not have a shadow root`);
        }
        
        const button = chanShadow.getElementById("channel-list-button");
        console.log("button", button);

        if (!(button instanceof HTMLButtonElement)) {
            slog.info("button is not an HTML Button element");
            throw new Error(`button is not an HTML Button element`);
        }

        // Add a listener for the button created.
        button.addEventListener("click", () => {

            

            // if (!(this.currChannel.name === newChannel.name)) {
                // Need to de-select any post from the old channel this.currChannel.name .
            // }

            // const oldChannelName = this.currChannel.name;

            // New selected channel
            this.currChannel = {name: newChannel.name, posts: newChannel.posts};

            // Display the channel's name on the main page.
            this.channelBanner.textContent = newChannel.name;
            this.channelBanner.style.fontSize = "20px";
            this.channelBanner.style.fontWeight = "bold";

            // Send a getPosts event to main, which displays the channel's posts.
            const newPostsEvent = new CustomEvent("getPostsEvent", {
                detail: {},
                // detail: {oldChannel: oldChannelName}
            });

            document.dispatchEvent(newPostsEvent);
        });

        // Add the new channel to the list of channels.
        // this.channelsList.appendChild(wsChannel);

        const labelForCreateChannel = this.channelsList.querySelector("#labelElementForCreateChannel");
        if (labelForCreateChannel==undefined || labelForCreateChannel==null || !(labelForCreateChannel instanceof HTMLLabelElement)) {
            console.log("labelForCreateChannel is undefined or null or not a HTMLLabelElement:", labelForCreateChannel);
        } else {
            this.channelsList.insertBefore(wsChannel, labelForCreateChannel);
        }
    }


    /**
     * Adds the given channel to the UI's displayed list of channels.
     * The channel then acts as a button to allow the user to select the channel.
     * 
     * @param selectedWorkspace     the workspace that the channel belongs to
     * @param newChannel            the channel to be added to the UI
     * @param addChannelToWorkspace a boolean indicating if the given channel should be added to
     *                              the given workspace's list of channels
     */
    deleteExistingChannel(selectedWorkspace: Workspace, channelToDelete: Channel, deleteChannelFromWorkspace: boolean): void {
        console.log("RUN deleteExistingChannel");

        // Check if we should add the channel to the given workspace's channels
        if (deleteChannelFromWorkspace) {
            for (let i=0; i<selectedWorkspace.channels.length; i++) {
                if (selectedWorkspace.channels[i].name === channelToDelete.name) {
                    selectedWorkspace.channels.splice(i, 1);
                }
            }
            
        }

        const idOfChannelToDelete = "channel-component-" + encodeURIComponent(channelToDelete.name);
        const channelComponentEle = this.channelsList.querySelector("#" + idOfChannelToDelete) as ChannelComponent;
        if (!(channelComponentEle instanceof ChannelComponent)) {
            console.log("channelComponentEle is not a ChannelComponent:", channelComponentEle);
        } else {
            console.log("Calling remove() on channelComponentEle");
            channelComponentEle.remove();
        }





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