import { slog } from "../slog";
import { ButtonSound } from "../buttonSound";

// Event for a user sending a new message in a channel.
export type SendMessageEvent = {
  msg: string;
};

export type RefreshWorkspacesAndChannelsEvent = {};

export type UpdatePostViewWhenUnselectPostEvent = {};

declare global {
  // Map containing the events that will be sent between view and main.
  interface DocumentEventMap {
    sendMessageEvent: CustomEvent<SendMessageEvent>;
    refreshWorkspacesAndChannelsEvent: CustomEvent<RefreshWorkspacesAndChannelsEvent>;
    updatePostViewWhenUnselectPostEvent: CustomEvent<UpdatePostViewWhenUnselectPostEvent>;
  }
}

/* A web component to display the message section */
class MessageSection extends HTMLElement {
  private curMsgSection: HTMLElement|null;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    const msgSectionTemplate = document.querySelector("#original-msg-section-template");
    if (!(msgSectionTemplate instanceof HTMLTemplateElement)) {
      console.log("msgSectionTemplate is not a template:", msgSectionTemplate);
      throw new Error(`PostComponent: could not find a post's template!`);
    }
    
    const msgSectionNode = msgSectionTemplate.content.cloneNode(true);
    if (this.shadowRoot) {
      this.shadowRoot.append(msgSectionNode);
    } else {
      console.log("MessageSection: Could not create shadow root!");
      throw new Error(`MessageSection could not be created!`);
    }

    const msgSectionEle = this.shadowRoot.querySelector("section.msg-inputs-plus-reply-section");
    if (!(msgSectionEle instanceof HTMLElement)) {
      this.curMsgSection = null;
    } else {
      this.curMsgSection = msgSectionEle;
    }
  } // END of MessageSection class' construtor

  connectedCallback(): void {
    this.addListenersForMessageSection();
  }

  addListenersForMessageSection() {
    if (this.curMsgSection == null) {
      return;
    }

    // Get the replying to info container

    // Originally it was document.getElementById("stop-reply-icon")
    const stopReplyButton = this.curMsgSection.querySelector("#stop-reply-icon");
    if (!(stopReplyButton instanceof HTMLElement)) {
      console.log("stopReplyButton is not a element!", stopReplyButton);
      return;
    }

    // Add a "click" listener to the stop reply X <iconify> icon.
    stopReplyButton.addEventListener("click", async (event: MouseEvent) => {
      slog.info("MessageSection class: stopReplyButtonListener beginning");

      // // this.remove();
      // this.updateWhenUnselectPost();

      // Changed from sending a stopReplyEvent to a UpdatePostViewWhenUnselectPostEvent

      // Send an event to main to refresh the workspaces and channels
      const newUpdatePostViewWhenUnselectPostEvent = new CustomEvent("updatePostViewWhenUnselectPostEvent", { detail: {} });
      document.dispatchEvent(newUpdatePostViewWhenUnselectPostEvent);
    });

    /*
    // Added a "click" listener to the stop reply X <iconify> icon.
    const stopReplyButton = document.getElementById("stop-reply-icon");
    if (!(stopReplyButton instanceof HTMLElement)) {
      console.log("stopReplyButton is not a element!", stopReplyButton);
      return;
    }

    stopReplyButton.addEventListener("click", async (event: MouseEvent) => {
      slog.info("pageView: stopReplyButtonListener beginning");

      // Send an event to main to refresh the workspaces and channels
      const newRefreshEvent = new CustomEvent("stopReplyEvent", { detail: {} });
      document.dispatchEvent(newRefreshEvent);
    });

    
    */

    // Get the buttons.
    const boldButton = this.curMsgSection.querySelector("#input-box-bold-button");
    const italicButton = this.curMsgSection.querySelector("#input-box-italic-button");
    const linkButton = this.curMsgSection.querySelector("#input-box-link-button");
    const smileButton = this.curMsgSection.querySelector("#input-box-smile-button");
    const frownButton = this.curMsgSection.querySelector("#input-box-frown-button");
    const likeButton = this.curMsgSection.querySelector("#input-box-like-button");
    const celebrateButton = this.curMsgSection.querySelector(
      "#input-box-celebrate-button",
    );

    // Confirm their types.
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
    const inputBox = this.curMsgSection.querySelector("#message");

    if (!(inputBox instanceof HTMLTextAreaElement)) {
      slog.info("inputBox is not a textarea element");
      throw new Error("inputBox is not an HTMLTextAreaElement");
    }

    inputBox.style.flexGrow = `1`;
    inputBox.style.marginRight = `5px`;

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
        if (this.curMsgSection) {
          const submitButton = this.curMsgSection.querySelector("#send-button");

          if (!(submitButton instanceof HTMLButtonElement)) {
            slog.info("submitButton is not a button element");
            throw new Error("submitButton is not an HTMLButtonElement");
          }

          submitButton.click();

          // Clear the message input box.
          inputBox.value = "";
        }
      }
    });

    const msgSend = this.curMsgSection.querySelector("#send-button");

    if (!(msgSend instanceof HTMLButtonElement)) {
      slog.info("msgSend is not a button element");
      throw new Error("msgSend is not an HTMLButtonElement");
    }

    const msgInput = this.curMsgSection.querySelector(".msg-input");

    if (!(msgInput instanceof HTMLTextAreaElement)) {
      slog.info("msgInput is not a TextArea element");
      throw new Error("msgInput is not a TextArea element");
    }

    msgSend.addEventListener("click", async (event: MouseEvent) => {
      event.preventDefault();
      let msgContent = msgInput.value;

      // Send a sendMessageEvent to main to create a post
      const newMessageEvent = new CustomEvent("sendMessageEvent", {
        detail: {
          msg: msgContent,
        },
      });
      document.dispatchEvent(newMessageEvent);

      const buttonSound = new ButtonSound();
      buttonSound.playSound("https://bigsoundbank.com/UPLOAD/mp3/1313.mp3");

      const newUnselectPostEvent = new CustomEvent("updatePostViewWhenUnselectPostEvent", { detail: {} });
      document.dispatchEvent(newUnselectPostEvent);

      msgInput.value = "";
    });
  }

  /**
   * Applies bold or italic text formatting.
   * 
   * @param style the string that represents whether the text should be formatted as bold or italic
   */
  applyFormatting(style: string) {
    if (this.curMsgSection == null) {
      return;
    }
    style = style.replace(/bold|italic/g, (match) => {
      switch (match) {
        case "bold":
          return "**";
        case "italic":
          return "*";
        default:
          return match;
      }
    });

    let textElem = this.curMsgSection.querySelector("#message");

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
    const updatedText =
      text.substring(0, start) + newText + text.substring(end);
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
  } // END of applyFormatting method.

  /**
   * Inserts a link.
   */
  insertLink() {
    if (this.curMsgSection == null) {
      return;
    }

    let textElem = this.curMsgSection.querySelector("#message");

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

    let url = prompt("Enter URL:");

    if (url) {
      // Escape user input.
      url = escapeInput(url);

      if (!url.startsWith("https://")) {
        url = "https://" + url;
      }

      const selectedText = text.substring(start, end);
      const newText = `[${selectedText}](${url})`;
      const updatedText =
        text.substring(0, start) + newText + text.substring(end);
      textElem.value = updatedText;

      let cursorPosition = start;
      if (start === end) {
        cursorPosition += 1;
      } else {
        cursorPosition += newText.length;
      }

      textElem.setSelectionRange(cursorPosition, cursorPosition);
      textElem.focus();
    } else if (url === null) {
      console.log("insertLink: cancel button was pressed");
    } else {
      console.log("insertLink: no URL was provided");
      this.displayError(`URL is empty`);
    }
  }

  // Function to insert an emoji
  /**
   * Inserts an emoji.
   * 
   * @param style the emoji name
   */
  insertEmoji(style: string) {
    if (this.curMsgSection == null) {
      return;
    }

    let textElem = this.curMsgSection.querySelector("#message");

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

    const newText = `:${style}:`;
    const updatedText =
      text.substring(0, start) + newText + text.substring(end);
    textElem.value = updatedText;
    const cursorPosition = start + newText.length;
    textElem.setSelectionRange(cursorPosition, cursorPosition);
    textElem.focus();
  } // END of insertEmoji method.

  /**
   * Displays the given error message to the user.
   * 
   * @param error a string representing the error message
   */
  displayError(error: string): void {
    displayError(error);
  }


  updateWhenSelectPost(usernameOfPostToReplyTo: string) {
    // Make the Message Component show the "Reply to" element,
    // add the replied-to username to the text of the "Reply to" element,
    // and make the X icon visible.
    if (this.curMsgSection == null) {
      return;
    }

    const replyToInfo = this.curMsgSection.querySelector("#reply-to-info");
    if (!(replyToInfo instanceof HTMLParagraphElement)) {
      return;
    }
    
    replyToInfo.innerHTML = `Reply to ` + usernameOfPostToReplyTo;
    replyToInfo.style.visibility = "visible";

    const stopReplyIcon = this.curMsgSection.querySelector("#stop-reply-icon");
    if (!(stopReplyIcon instanceof HTMLElement)) {
      return;
    }
    stopReplyIcon.style.visibility = "visible";

  } // END of updateWhenSelectPost method

  updateWhenUnselectPost() {
    // Make the Message Component HIDE the "Reply to" element,
    // and HIDE the X icon.
    if (this.curMsgSection == null) {
      return;
    }

    const replyToInfo = this.curMsgSection.querySelector("#reply-to-info");
    if (!(replyToInfo instanceof HTMLParagraphElement)) {
      return;
    }

    replyToInfo.innerHTML = `Reply to `;
    replyToInfo.style.visibility = "hidden";

    const stopReplyIcon = this.curMsgSection.querySelector("#stop-reply-icon");
    if (!(stopReplyIcon instanceof HTMLElement)) {
      return;
    }
    stopReplyIcon.style.visibility = "hidden";
  }
}

customElements.define("message-section", MessageSection);

// The view that manages the web page.
export class PageView {
  constructor() {
    const bottomSidebarEle = document.getElementById("bottom-sidebar");
    const refreshButton = document.getElementById(
      "refresh-button",
    );

    if (!(bottomSidebarEle instanceof HTMLElement)) {
      console.log("bottomSidebarEle is not an HTML element:", bottomSidebarEle);
      return;
    } else {
      const messageSectionOfPage = document.createElement("message-section");
      messageSectionOfPage.id = "unique-id-for-message-section";
      bottomSidebarEle.appendChild(messageSectionOfPage);
    }

    if (!(refreshButton instanceof HTMLButtonElement)) {
      slog.info("refreshButton is not a button");
      throw new Error("refreshButton is not an HTMLButtonElement");
    }

    // Handle clicks on the workspaces and channels refresh button.
    refreshButton.addEventListener("click", async (event: MouseEvent) => {
      event.preventDefault();
      slog.info("pageView: refreshButtonListener beginning");

      // Send an event to main to refresh the workspaces and channels
      const newRefreshEvent = new CustomEvent(
        "refreshWorkspacesAndChannelsEvent",
        { detail: {} },
      );
      document.dispatchEvent(newRefreshEvent);
    });
  } // END of constructor().

  updateMessageSectionWhenSelectPost(usernameOfPostToReplyTo: string) {
    const messageSectionComponent = document.querySelector("message-section");
    if (messageSectionComponent == null) {

    } else {
      (messageSectionComponent as MessageSection).updateWhenSelectPost(usernameOfPostToReplyTo);
    }
  }

  /**
   * Displays the given error message to the user.
   * 
   * @param error a string representing the error message
   */
  displayError(error: string): void {
    displayError(error);
  }
}

/**
 * Displays the given error message to the user.
 * 
 * @param error a string representing the error message
 */
function displayError(error: string): void {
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

/**
 * Escapes special characters in a string to prevent HTML injection.
 *
 * @param input the user input that may contain characters that need to be escaped
 * @returns     a string with special characters replaced by their HTML representation
 */
export function escapeInput(input: string): string {
  const sanitizeMap: { [key: string]: string } = {
    "&": '&amp;',
    "<": '&lt;',
    ">": '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    "/": '&#x2F;',
  };
  return input.replace(/[&<>"'/]/ig, (match) => (sanitizeMap[match]));
}
