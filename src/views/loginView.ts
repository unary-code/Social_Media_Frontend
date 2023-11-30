import { slog } from "../slog";

// Event for login requests. Contains the input's string as username.
export type LoginEvent = {
    username: string;
};

// Event for logout requests.
export type LogoutEvent = {
};

export type GetWorkspacesAndChannelsEvent = {};

declare global {
// Map containing the events that will be sent between view and main.
    interface DocumentEventMap {
        loginEvent: CustomEvent<LoginEvent>;
        logoutEvent: CustomEvent<LogoutEvent>;
        getWorkspacesAndChannelsEvent: CustomEvent<GetWorkspacesAndChannelsEvent>;
    }
}

export class LoginView {
    // The current user's name
    private username: string = "";

    constructor() {
        // Get the login modal dialog.
        const loginModal = document.getElementById("login-modal");
        const username = document.getElementById("Username");
        const loginButton = document.getElementById("Login");

        const workspacesSettingsModal = document.getElementById("workspacesSettingsModal");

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

        // Confirm that the workspaces settings modal <dialog> element exists.
        if (!(workspacesSettingsModal instanceof HTMLDialogElement)) {
            console.log(workspacesSettingsModal);
            console.log("workspacesSettingsModal is not a dialog box:", workspacesSettingsModal);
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

            slog.info("loginButtonListener: beginning");
            // Check that a non-empty username was inputted.
            if (username.value === "") {
                let errorMsg = document.getElementById("error-message");
                if (errorMsg) {
                    errorMsg.textContent = "Please enter a username!";
                    errorMsg.style.color = "red";
                }
                return;
            }

            this.username = username.value;

            // Send a login event to main, which will call login for OwlDB.
            slog.info("loginButtonListener: creating and sending loginEvent");
            const newLoginEvent = new CustomEvent("loginEvent", {
                detail: { username: username.value },
            });
            document.dispatchEvent(newLoginEvent);
        });

        // Get the logout button.
        const logoutButton = document.getElementById("logout-button");

        // Confirm the logout element is the expected type.
        if (!(logoutButton instanceof HTMLButtonElement)) {
            console.log("logoutButton is not a button:", logoutButton);
            return;
        }

        const workspacesSettingsButton = document.getElementById("workspaces-settings-button");

        // Confirm the workspaces Settings button is the expected type.
        if (!(workspacesSettingsButton instanceof HTMLButtonElement)) {
            console.log("workspacesSettingsButton is not a button:", workspacesSettingsButton);
            return;
        }

        // Handle clicks on "logout" button
        logoutButton.addEventListener("click", async () => {
            slog.info("logoutButtonListener: beginning");

            // Send a logout event to main, which will alert OwlDB.
            slog.info("logoutButtonListener: creating and sending logoutEvent");
            const newLogoutEvent = new CustomEvent("logoutEvent", {});
            document.dispatchEvent(newLogoutEvent);

            // The modal dialog to log in should reappear.
            const username = document.getElementById("Username");
            const displayedUsername = document.getElementById("displayed-username");
            const errorMsg = document.getElementById("error-message");

            // Confirm the logout elements are the expected types.
            if (!(username instanceof HTMLInputElement)) {
                console.log("Username is not an input:", username);
                return;
            }

            if (!(displayedUsername instanceof HTMLElement)) {
                console.log("displayedUsername is not an HTMLElement:", displayedUsername);
                return;
            }

            if (!(errorMsg instanceof HTMLElement)) {
                console.log("displayedUsername is not an HTMLElement:", errorMsg);
                return;
            }

            username.value = "";
            errorMsg.textContent = "";
            loginModal.showModal();
            logoutButton.setAttribute("hidden", "hidden");
            displayedUsername.textContent = "";
            slog.info("SET THE 'WORKSPACES' BUTTON TO HIDDEN");
            workspacesSettingsButton.setAttribute("hidden", "hidden");
            
        });

        workspacesSettingsButton.addEventListener("click", async () => {
            slog.info("workspacesSettingsButtonListener: beginning");

            workspacesSettingsModal.showModal();

            // Add the "click" event for the create Workspaces form in the modal.

            // Get the add workspace button and input
            let createWorkspaceButton = document.getElementById("create-workspace-button");
            let createWorkspaceTextInput = document.getElementById("new-workspace-input");

            // Confirm their HTML types
            if (!(createWorkspaceButton instanceof HTMLButtonElement)) {
                console.log(
                    "createWorkspaceButton is not a button element!",
                    createWorkspaceButton,
                );
                return;
            }
            if (!(createWorkspaceTextInput instanceof HTMLInputElement)) {
                console.log(
                    "createChannelTextInput is not an input element!",
                    createWorkspaceTextInput,
                );
                return;
            }
            let createWorkspaceName = <HTMLInputElement>createWorkspaceTextInput;

            
            /*
            // Handle clicks on the create workspace button
            createWorkspaceButton.addEventListener("click", async (event: MouseEvent) => {
                // Prevent default
                event.preventDefault();

                // Send event to main to create a new workspace in the database
                slog.info("WorkspaceView: createWorkspaceButtonListener: creating new workspace");
                const newCreateWorkspaceEvent = new CustomEvent("createWorkspaceEvent", {
                    detail: { workspaceName: createWorkspaceName.value },
                });
                document.dispatchEvent(newCreateWorkspaceEvent);
            });
            */

            // AFTER addEventListener

        });

        

    }

    /**
     * Updates the UI after a login has successfully occurred.
     * Hides the log in modal, and allows the user to access other parts of the app.
     */
    updateLogin(): void {
        // Get all workspaces and channels and update UI
        slog.info("loginView: updateLogin() is getting all available workspaces");
        const newGetWorkspacesAndChannelsEvent = new CustomEvent(
            "getWorkspacesAndChannelsEvent",
            {},
        );
        document.dispatchEvent(newGetWorkspacesAndChannelsEvent);

        const loginModal = document.getElementById("login-modal");

        // Confirm the login modal dialog is the expected type.
        if (!(loginModal instanceof HTMLDialogElement)) {
            console.log("loginModal is not a dialog box:", loginModal);
            return;
        }

        // Close the modal.
        loginModal.close();

        const displayedUsername = document.getElementById("displayed-username");

        // Confirm the logout button is the expected type.
        if (!(displayedUsername instanceof HTMLElement)) {
            console.log("displayedUsername is not an HTMLElement:", displayedUsername);
            return;
        }

        const logoutButton = document.getElementById("logout-button");

        // Confirm the logout button is the expected type.
        if (!(logoutButton instanceof HTMLButtonElement)) {
            console.log("logoutButton is not a button:", logoutButton);
            return;
        }

        // Display the currently logged-in user name and logout button.
        displayedUsername.textContent = this.username;
        displayedUsername.style.marginRight = "10px";
        logoutButton.removeAttribute("hidden");
        logoutButton.innerHTML = `<iconify-icon icon="majesticons:logout-line" aria-label="logout"></iconify-icon> Logout`;
    
    
        const workspacesSettingsButton = document.getElementById("workspaces-settings-button");

        // Confirm the workspaces Settings button is the expected type.
        if (!(workspacesSettingsButton instanceof HTMLButtonElement)) {
            console.log("workspacesSettingsButton is not a button:", workspacesSettingsButton);
            return;
        }

        slog.info("REMOVED HIDDEN FROM THE 'WORKSPACES' BUTTON");
        workspacesSettingsButton.removeAttribute("hidden");
    }

    /**
     * Gets the current user's name.
     */
    getUsername(): string {
        return this.username;
    }
}