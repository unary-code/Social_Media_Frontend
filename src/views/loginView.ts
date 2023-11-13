import { slog } from "../slog";

// Event for log in requests. Contains the input's string as username.
export type LoginEvent = {
    username: string;
  };

// Event for requesting an updated list of workspaces and channels.
export type GetWorkspacesAndChannelsEvent = {};

declare global {
// Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
        loginEvent: CustomEvent<LoginEvent>;
        getWorkspacesAndChannelsEvent: CustomEvent<GetWorkspacesAndChannelsEvent>;
    }
}

export class LoginView {
    constructor() {
        // Get the login modal dialog.
        const loginModal = document.getElementById("loginModal");
        const username = document.getElementById("Username");
        const loginButton = document.getElementById("Login");

        // Confirm the login elements are the expected types.
        if (!(loginModal instanceof HTMLDialogElement)) {
            console.log(loginModal);
            console.log("loginModal is not a dialog box:", loginModal);
            return;
        }

        if (!(username instanceof HTMLInputElement)) {
            console.log("Username is not an input:", username);
            return;
        }

        if (!(loginButton instanceof HTMLButtonElement)) {
            console.log("loginButton is not a button:", loginButton);
            return;
        }

        // Prevent interaction with the rest of the website.
        loginModal.showModal();
        slog.info("Showing the login modal. User should not be able to" +
                    "interact with anything else on the page.");

        // Handle clicks on "login" button
        loginButton.addEventListener("click", async (event: MouseEvent) => {
            // Prevent the default form submission behavior.
            event.preventDefault();

            // TODO: validate the user input
            slog.info("loginButtonListener: beginning");
            var newUser = username.value;

            // Send a login event to main, which will call login for OwlDB.
            slog.info("loginButtonListener: creating and sending loginEvent");
            const newLoginEvent = new CustomEvent("loginEvent", {
                detail: { username: newUser },
            });
            document.dispatchEvent(newLoginEvent);
        });
    }

    /**
     * Updates the UI after a login has successfully occurred.
     * Hides the log in modal, and allows the user to access other parts of the app.
     */
    loginUpdate(): void {
        // Get all workspaces and channels and update UI
        slog.info("loginView: loginUpdate() is getting all available workspaces");
        const newGetWorkspacesAndChannelsEvent = new CustomEvent(
            "getWorkspacesAndChannelsEvent",
            {},
        );
        document.dispatchEvent(newGetWorkspacesAndChannelsEvent);

        const loginModal = document.getElementById("loginModal");

        // Confirm the login modal dialog is the expected type.
        if (!(loginModal instanceof HTMLDialogElement)) {
            console.log("loginModal is not a dialog box:", loginModal);
            return;
        }

        // Close the modal.
        loginModal.close();
    }
}