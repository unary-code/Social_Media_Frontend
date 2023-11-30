import { slog } from "../slog";

export type RefreshWorkspacesAndChannelsEvent = {};

declare global {
// Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
        refreshWorkspacesAndChannelsEvent: CustomEvent<RefreshWorkspacesAndChannelsEvent>;
    }
}

export class PageView {
    constructor() {
        // console.log("IN constructor of VIEW");
        // const tmpl = document.querySelector("#main-page-template");
        // if (!(tmpl instanceof HTMLTemplateElement)) {
        //     console.log("!(tmpl is instanceof HTMLTemplateElement)");
        //     console.log("tmpl=", tmpl);
        //     console.log("typeof(tmpl)=", typeof tmpl);
        //     // handle error...
        // } else {
        //     // Clone template for use (pass true for deep clone)
        //     const clone = tmpl.content.cloneNode(true);
        //     console.log("BEFORE appending clone to document.body");
        
        //     document.body.append(clone);
        
        //     const newChannelInput = document.querySelector("#newChannel");
        //     const createChannelButton = document.querySelector(
        //         "#createChannelButton",
        //     );
        //     console.log("newChannelInput=", newChannelInput);
        //     console.log("createChannelButton=", createChannelButton);
        
        //     // Confirm the new channel elements are the expected types.
        //     if (!(newChannelInput instanceof HTMLInputElement)) {
        //         console.log("newChannelInput is not an input:", newChannelInput);
        //     }
        
        //     if (!(createChannelButton instanceof HTMLButtonElement)) {
        //         console.log(
        //         "Create Channel Button is not a button:",
        //         createChannelButton,
        //         );
        //     }
        // }

        // Get the refresh button
        const refreshButton = document.getElementById("refreshWorkspacesAndChannels");

        // Confirm its type
        if (!(refreshButton instanceof HTMLButtonElement)) {
            console.log(
                "WorkspacesDropdown is not a select element!",
                refreshButton,
            );
            return;
        }

        refreshButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: refreshButtonListener beginning");

            // Send an event to main to refresh the workspaces and channels
            const newRefreshEvent = new CustomEvent("refreshWorkspacesAndChannelsEvent", {detail: {}});
            document.dispatchEvent(newRefreshEvent);
        });




        // Added a "click" listener to the stop reply X <iconify> icon.
        const stopReplyButton = document.getElementById("stop-reply-icon");
        if (!(stopReplyButton instanceof HTMLElement)) {
            console.log(
                "stopReplyButton is not a element!",
                stopReplyButton,
            );
            return;
        }

        stopReplyButton.addEventListener("click", async (event: MouseEvent) => {
            
            slog.info("pageView: stopReplyButtonListener beginning");

            // Send an event to main to refresh the workspaces and channels
            const newRefreshEvent = new CustomEvent("stopReplyEvent", {detail: {}});
            document.dispatchEvent(newRefreshEvent);
        });


    }



    /**
     * Displays the given error message to the user.
     * @param error A string representing the error message.
     */
    displayError(error: string): void {
        slog.info("pageView: displayError() beginning");
        console.log(error);
    }
}