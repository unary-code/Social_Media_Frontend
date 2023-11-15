import { slog } from "../slog";

export class PageView {
    constructor() {
        console.log("IN constructor of VIEW");
        const tmpl = document.querySelector("#main-page-template");
        if (!(tmpl instanceof HTMLTemplateElement)) {
            console.log("!(tmpl is instanceof HTMLTemplateElement)");
            console.log("tmpl=", tmpl);
            console.log("typeof(tmpl)=", typeof tmpl);
            // handle error...
        } else {
            // Clone template for use (pass true for deep clone)
            const clone = tmpl.content.cloneNode(true);
            console.log("BEFORE appending clone to document.body");
        
            document.body.append(clone);
        
            const newChannelInput = document.querySelector("#newChannel");
            const createChannelButton = document.querySelector(
                "#createChannelButton",
            );
            console.log("newChannelInput=", newChannelInput);
            console.log("createChannelButton=", createChannelButton);
        
            // Confirm the new channel elements are the expected types.
            if (!(newChannelInput instanceof HTMLInputElement)) {
                console.log("newChannelInput is not an input:", newChannelInput);
                return;
            }
        
            if (!(createChannelButton instanceof HTMLButtonElement)) {
                console.log(
                "Create Channel Button is not a button:",
                createChannelButton,
                );
                return;
            }
        }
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