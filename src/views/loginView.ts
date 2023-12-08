import { slog } from "../slog";

// Event for login requests. Contains the input's string as username.
export type LoginEvent = {
  username: string;
};

// Event for logout requests.
export type LogoutEvent = {};

export type GetWorkspacesAndChannelsEvent = {};

declare global {
  // Map containing the events that will be sent between view and main.
  interface DocumentEventMap {
    loginEvent: CustomEvent<LoginEvent>;
    logoutEvent: CustomEvent<LogoutEvent>;
    getWorkspacesAndChannelsEvent: CustomEvent<GetWorkspacesAndChannelsEvent>;
  }
}

// The view that manages login.
export class LoginView {
  // The current user's name
  private username: string = "";
  // The current user's auth token
  private authToken: string = "";

  constructor() {
    // Get the login modal dialog.
    const loginModal = document.getElementById("login-modal");
    const username = document.getElementById("Username");
    const loginButton = document.getElementById("Login");
    const workspacesModal = document.getElementById(
      "workspaces-modal",
    );

    // Confirm the login elements are the expected types.
    if (!(loginModal instanceof HTMLDialogElement)) {
      console.log("loginModal is not a dialog box:", loginModal);
      return;
    }

    loginModal.addEventListener("cancel", (event) => {
      event.preventDefault();
    });

    if (!(username instanceof HTMLInputElement)) {
      console.log("Username is not an input:", username);
      return;
    }

    if (!(loginButton instanceof HTMLButtonElement)) {
      console.log("loginButton is not a button:", loginButton);
      return;
    }

    if (!(workspacesModal instanceof HTMLDialogElement)) {
      console.log(
        "workspacesModal is not a dialog box:",
        workspacesModal,
      );
      return;
    }

    // Prevent interaction with the rest of the website.
    loginModal.showModal();

    // Handle clicks on login button.
    loginButton.addEventListener("click", async (event: MouseEvent) => {
      // Prevent the default form submission behavior.
      event.preventDefault();

      slog.info("loginButtonListener: beginning");
      // Check that a non-empty username was inputted.
      if (username.value === "") {
        const errorMsg = document.getElementById("error-message");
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

    // Get the elements that should appear once a user is logged in.
    const logoutButton = document.getElementById("logout-button");
    const workspacesSettingsButton = document.getElementById(
      "workspaces-settings-button",
    );

    // Confirm the elements are the expected types.
    if (!(logoutButton instanceof HTMLButtonElement)) {
      console.log("logoutButton is not a button:", logoutButton);
      return;
    }

    if (!(workspacesSettingsButton instanceof HTMLButtonElement)) {
      console.log(
        "workspacesSettingsButton is not a button:",
        workspacesSettingsButton,
      );
      return;
    }

    // Handle clicks on "logout" button.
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
        console.log(
          "displayedUsername is not an HTMLElement:",
          displayedUsername,
        );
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
      workspacesSettingsButton.setAttribute("hidden", "hidden");
      this.username = "";
      this.authToken = "";
    });

    // Handle clicks on the workspaces button.
    workspacesSettingsButton.addEventListener("click", async () => {
      slog.info("workspacesSettingsButtonListener: beginning");
      workspacesModal.showModal();
    });
  }

  /**
   * Updates the UI after a login has successfully occurred.
   * Hides the log in modal, and allows the user to access other parts of the app.
   * 
   * @param token           the authentication token received after a successful login
   * @param escapedUsername the escaped username to be displayed
   */
  updateLogin(token: string, escapedUsername: string): void {
    // Get all workspaces and channels and update UI
    slog.info("loginView: updateLogin() is getting all available workspaces");
    this.authToken = token;

    const newGetWorkspacesAndChannelsEvent = new CustomEvent(
      "getWorkspacesAndChannelsEvent",
      {},
    );
    document.dispatchEvent(newGetWorkspacesAndChannelsEvent);

    // Get the login elements.
    const loginModal = document.getElementById("login-modal");
    const displayedUsername = document.getElementById("displayed-username");

    // Confirm the elements are the expected types.
    if (!(loginModal instanceof HTMLDialogElement)) {
      console.log("loginModal is not a dialog box:", loginModal);
      return;
    }

    // Close the modal.
    loginModal.close();

    if (!(displayedUsername instanceof HTMLElement)) {
      console.log(
        "displayedUsername is not an HTMLElement:",
        displayedUsername,
      );
      return;
    }

    const logoutButton = document.getElementById("logout-button");

    // Confirm the logout button is the expected type.
    if (!(logoutButton instanceof HTMLButtonElement)) {
      console.log("logoutButton is not a button:", logoutButton);
      return;
    }

    // Display the currently logged-in user name and logout button.
    displayedUsername.textContent = escapedUsername;
    logoutButton.removeAttribute("hidden");
    logoutButton.innerHTML = `<iconify-icon icon="majesticons:logout-line" aria-label="logout"></iconify-icon> Logout`;

    const workspacesSettingsButton = document.getElementById(
      "workspaces-settings-button",
    );

    // Confirm the workspaces Settings button is the expected type.
    if (!(workspacesSettingsButton instanceof HTMLButtonElement)) {
      console.log(
        "workspacesSettingsButton is not a button:",
        workspacesSettingsButton,
      );
      return;
    }

    workspacesSettingsButton.removeAttribute("hidden");

    // Find the Audio Settings Button
    const audioSettingsButton = document.getElementById("audio-settings-button");

    // Confirm the audio Settings Button is the expected type.
    if (!(audioSettingsButton instanceof HTMLButtonElement)) {
      console.log("audioSettingsButton is not a button:", logoutButton);
      return;
    }

    // Display the audio settings button.
    audioSettingsButton.removeAttribute("hidden");
  }

  /**
   * Gets the current user's name.
   */
  getUsername(): string {
    return this.username;
  }

  /**
   * Gets the current user's auth token
   * @returns a string representing the auth token
   */
  getAuthToken(): string {
    return this.authToken;
  }
}
