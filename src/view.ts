import { slog } from "./slog";

// View events
export type LoginEvent = {
  username: string;
};

export type CreateWorkspaceEvent = {
  name: string;
};

export type GetWorkspacesEvent = {
};

declare global {
  interface DocumentEventMap {
    loginEvent: CustomEvent<LoginEvent>;
    createWorkspaceEvent: CustomEvent<CreateWorkspaceEvent>;
    getWorkspacesEvent: CustomEvent<GetWorkspacesEvent>;
  }
}

export class View {
    constructor() {
        console.log("RUN of View");

        
        console.log("IN constructor of VIEW");
        const tmpl = document.querySelector("#main-page-template");
        if (!(tmpl instanceof HTMLTemplateElement)) {
            console.log("!(tmpl is instanceof HTMLTemplateElement)");
            console.log("tmpl=", tmpl);
            console.log("typeof(tmpl)=", typeof(tmpl));
            // handle error...
        } else {
            console.log("tmpl is instanceof HTMLTemplateElement");
            // Clone template for use (pass true for deep clone)
            const clone = tmpl.content.cloneNode(true);

            document.body.append(clone);

            //
            // Login button
            const loginButton = document.querySelector("#Login");
            const userInput = document.querySelector("#Username");

            // console.log("loginButton=", loginButton)

            // Confirm the elements are the expected types
            if (!(loginButton instanceof HTMLButtonElement)) {
            console.log("Login is not a button:", loginButton)
            return;
            }

    // Confirm the elements are the expected types
    if (!(userInput instanceof HTMLInputElement)) {
      console.log("Username is not an input:", userInput);
      return;
    }

    // Handle clicks on "login" button
    loginButton.addEventListener("click", async (event: MouseEvent) => {
      event.preventDefault();

      // TODO: validate the user input?
      slog.info("loginButtonListener: beginning");
      var newUser = userInput.value;

      // Send a login event to main, which will call login for OwlDB.
      slog.info("loginButtonListener: creating and sending loginEvent");
      const newLoginEvent = new CustomEvent("loginEvent", {
        detail: { username: newUser },
      });
      document.dispatchEvent(newLoginEvent);

      // Send a get workspaces event to main to pull all available workspaces
      slog.info("loginButtonListener: getting all available workspaces");
      const newGetWorkspacesEvent = new CustomEvent("getWorkspacesEvent", {});
      document.dispatchEvent(newGetWorkspacesEvent);

      // TODO: Check to see if the username (newUser) exists in the database?
      // If the username does not exist, then we should display a message
      // on the website that says that the user does not exist.

            // TODO: If the username does exist, then we should update the website
            // to show the workspaces of the user.
            });
            // AFTER the addEventListener

            //
        }
    }

  loginUpdate(): void {
    // need to update the UI in this method
    slog.info("loginUpdate() beginning");
  }
}
