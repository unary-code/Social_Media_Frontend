// Event for attempting to create a workspace.
export type CreateChannelEvent = {
    path: string;
};

interface Post {}

// A custom type that represents a channel in a workspace.
export type Channel = {
    name: string;
    posts: Post[];
};

declare global {
    // Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
        createChannelEvent: CustomEvent<CreateChannelEvent>;
    }
}

