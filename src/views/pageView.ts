import { slog } from "../slog";
import { ButtonSound } from "../buttonSound";

export type RefreshWorkspacesAndChannelsEvent = {};

declare global {
    // Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
        refreshWorkspacesAndChannelsEvent: CustomEvent<RefreshWorkspacesAndChannelsEvent>;
    }
}

export class PageView {
    constructor() {
        // Get the buttons.
        const refreshButton = document.getElementById("refreshWorkspacesAndChannels");
        const boldButton = document.getElementById("input-box-bold-button");
        const italicButton = document.getElementById("input-box-italic-button");
        const linkButton = document.getElementById("input-box-link-button");
        const smileButton = document.getElementById("input-box-smile-button");
        const frownButton = document.getElementById("input-box-frown-button");
        const likeButton = document.getElementById("input-box-like-button");
        const celebrateButton = document.getElementById("input-box-celebrate-button");

        // Confirm their types.
        if (!(refreshButton instanceof HTMLButtonElement)) {
            slog.info("refreshButton is not a button");
            throw new Error("refreshButton is not an HTMLButtonElement");
        }

        if (!(boldButton instanceof HTMLButtonElement)) {
            slog.info("boldButton is not a button");
            throw new Error("boldButton is not an HTMLButtonElement");
        }

        if (!(italicButton instanceof HTMLButtonElement)) {
            slog.info("italicButton is not a button");
            throw new Error("italicButton is not an HTMLButtonElement");
        }

        if (!(linkButton instanceof HTMLButtonElement)) {
            slog.info("linkButton is not a button");
            throw new Error("linkButton is not an HTMLButtonElement");
        }

        if (!(smileButton instanceof HTMLButtonElement)) {
            slog.info("smileButton is not a button");
            throw new Error("smileButton is not an HTMLButtonElement");
        }

        if (!(frownButton instanceof HTMLButtonElement)) {
            slog.info("frownButton is not a button");
            throw new Error("frownButton is not an HTMLButtonElement");
        }

        if (!(likeButton instanceof HTMLButtonElement)) {
            slog.info("likeButton is not a button");
            throw new Error("likeButton is not an HTMLButtonElement");
        }

        if (!(celebrateButton instanceof HTMLButtonElement)) {
            slog.info("celebrateButton is not a button");
            throw new Error("celebrateButton is not an HTMLButtonElement");
        }

        refreshButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: refreshButtonListener beginning");

            // Send an event to main to refresh the workspaces and channels
            const newRefreshEvent = new CustomEvent("refreshWorkspacesAndChannelsEvent", {detail: {}});
            document.dispatchEvent(newRefreshEvent);
        });

        // Handle clicks on input box toolbar.
        boldButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: boldButtonListener beginning");

            this.applyFormatting("bold");
        });

        italicButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: italicButtonListener beginning");

            this.applyFormatting("italic");
        });

        linkButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: linkButtonListener beginning");

            this.insertLink();
        });

        smileButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: smileButtonListener beginning");

            this.insertEmoji("smile");
        });

        frownButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: frownButtonListener beginning");

            this.insertEmoji("frown");
        });

        likeButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: likeButtonListener beginning");

            this.insertEmoji("like");
        });

        celebrateButton.addEventListener("click", async (event: MouseEvent) => {
            event.preventDefault();
            slog.info("pageView: celebrateButtonListener beginning");

            this.insertEmoji("celebrate");
        });

        // Handles "Enter" key presses when the input box is in focus.
        const inputBox = document.getElementById("message");

        if (!(inputBox instanceof HTMLTextAreaElement)) {
            slog.info("inputBox is not a textarea element");
            throw new Error("inputBox is not an HTMLTextAreaElement");
        }

        inputBox.addEventListener("keydown", async (event: KeyboardEvent) => {
            // "Shift" + "Enter" keys are pressed.
            if (event.key === "Enter" && event.shiftKey) {
                event.preventDefault();

                // Add a new line character.
                inputBox.value += "\\n";
            }

            // "Enter" key is pressed without the "Shift" key.
            if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();

                // Submit the post.
                const submitButton = document.getElementById("send-button");

                if (!(submitButton instanceof HTMLButtonElement)) {
                    slog.info("submitButton is not a button element");
                    throw new Error("submitButton is not an HTMLButtonElement");
                }

                submitButton.click();

                // Clear the message input box.
                inputBox.value = "";
            }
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

    // Function to apply bold or italic text formatting
    applyFormatting(style: string) {
        style = style.replace(/bold|italic/g, match => {
            switch (match) {
                case "bold":
                    return "**";
                case "italic":
                    return "*";
                default:
                    return match;
            }
        });
    
        let textElem = document.getElementById("message");
    
        if (!(textElem instanceof HTMLTextAreaElement)) {
            slog.info("textElem is not a TextArea element");
            throw new Error(`pageView: Could not find the message input`);
        }
    
        const text = textElem.value;
        let start = 0;
        let end = 0;

        if (text) {
            const selectionStart = textElem.selectionStart;
            const selectionEnd = textElem.selectionEnd;

            if (selectionStart != null && selectionEnd != null) {
                start = selectionStart;
                end = selectionEnd;
            }
        }

        const selectedText = text.substring(start, end);
        const newText = `${style}${selectedText}${style}`;
        const updatedText = text.substring(0, start) + newText + text.substring(end);
        textElem.value = updatedText;

        let cursorPosition = start;
        if (start === end) {
            // Set the cursor position between the opening and closing tags
            cursorPosition += style.length;
        } else {
            // Set the cursor position after the closing tag
            cursorPosition += newText.length;
        }

        textElem.setSelectionRange(cursorPosition, cursorPosition);
        textElem.focus();
    }

    // Function to insert a link
    insertLink() {
        let textElem = document.getElementById("message");

        if (!(textElem instanceof HTMLTextAreaElement)) {
            slog.info("textElem is not a TextArea element");
            throw new Error(`pageView: Could not find the message input`);
        }
    
        const text = textElem.value;
        let start = 0;
        let end = 0;

        if (text) {
            const selectionStart = textElem.selectionStart;
            const selectionEnd = textElem.selectionEnd;

            if (selectionStart != null && selectionEnd != null) {
                start = selectionStart;
                end = selectionEnd;
            }
        }

        let url = prompt('Enter URL:');

        if (url) {
            if (!url.startsWith("https://")) {
                url = "https://" + url;
            }
            
            const selectedText = text.substring(start, end);
            const newText = `[${selectedText}](${url})`;
            const updatedText = text.substring(0, start) + newText + text.substring(end);
            textElem.value = updatedText;

            let cursorPosition = start;
            if (start === end) {
                cursorPosition += 1;
            } else {
                cursorPosition += newText.length;
            }

            textElem.setSelectionRange(cursorPosition, cursorPosition);
            textElem.focus(); 
        } else {
            console.log("insertLink: no URL was provided");
            throw new Error(`URL is empty`);
        }
    }

    // Function to insert an emoji
    insertEmoji(style: string) {
        let textElem = document.getElementById("message");

        if (!(textElem instanceof HTMLTextAreaElement)) {
            slog.info("textElem is not a TextArea element");
            throw new Error(`pageView: Could not find the message input`);
        }
    
        const text = textElem.value;
        let start = 0;
        let end = 0;

        if (text) {
            const selectionStart = textElem.selectionStart;
            const selectionEnd = textElem.selectionEnd;

            if (selectionStart != null && selectionEnd != null) {
                start = selectionStart;
                end = selectionEnd;
            }
        }

        // const selectedText = text.substring(start, end);
        const newText = `:${style}:`;
        const updatedText = text.substring(0, start) + newText + text.substring(end);
        textElem.value = updatedText;
        const cursorPosition = start + newText.length;
        textElem.setSelectionRange(cursorPosition, cursorPosition);
        textElem.focus();
    }

    /**
     * Displays the given error message to the user.
     * @param error A string representing the error message.
     */
    displayError(error: string): void {
        slog.info("pageView: displayError() beginning");

        const errorModal = document.getElementById("error-modal");
        const errorMsg = document.getElementById("error-modal-message");
        const closeButton = document.getElementById("error-modal-close-button");
    
        // Confirm the error modal elements are the expected types.
        if (!(errorModal instanceof HTMLDialogElement)) {
            console.log("errorModal is not a dialog box:", errorModal);
            return;
        }
    
        if (!(errorMsg instanceof HTMLParagraphElement)) {
            console.log("errorMsg is not a paragraph element:", errorMsg);
            return;
        }
    
        if (!(closeButton instanceof HTMLButtonElement)) {
            console.log("closeButton is not a button:", closeButton);
            return;
        }
    
        errorMsg.textContent = error;
    
        errorModal.showModal();
    
        // Handle clicks on "close" button
        closeButton.addEventListener("click", async () => {
            slog.info("closeButtonListener: beginning");
            errorModal.close();
        });

        const buttonSound = new ButtonSound();
        buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/1616.mp3");
    }
}