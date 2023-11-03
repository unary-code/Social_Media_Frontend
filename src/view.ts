import { slog } from "./slog";

// View events
export type LoginEvent = {
    username: string;
};

declare global {
    interface DocumentEventMap {
      loginEvent: CustomEvent<LoginEvent>;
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
            console.log("Username is not an input:", userInput)
            return;
            }
            
            // Handle clicks on "login" button
            loginButton.addEventListener("click", (event: MouseEvent) => {
            // TODO: validate the user input?
            var newUser = userInput.value;

            // Send a login event to main.ts, which will call login for OwlDB.
            const newLoginEvent = new CustomEvent("loginEvent", {
                detail: { username: newUser },
            });
            document.dispatchEvent(newLoginEvent);
            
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
        slog.info("login success");

        // WE SHOULD UPDATE THE HTML DISPLAY
    }
}

// function login(): void {
//     // Login button
//     const loginButton = document.querySelector("#Login");
//     const userInput = document.querySelector("#Username");

//     // Confirm the elements are the expected types
//     if (!(loginButton instanceof HTMLButtonElement)) {
//     console.log("Login is not a button:", loginButton)
//     return;
//     }

//     // Confirm the elements are the expected types
//     if (!(userInput instanceof HTMLInputElement)) {
//     console.log("Username is not an input:", userInput)
//     return;
//     }
    
//     // Handle clicks on "login" button
//     loginButton.addEventListener("click", (event: MouseEvent) => {
//     // TODO: validate the user input?
//     var newUser = userInput.value;

//     // Send a login event to main.ts, which will call login for OwlDB.
//     const newLoginEvent = new CustomEvent("loginEvent", {
//         detail: { username: newUser },
//     });
//     document.dispatchEvent(newLoginEvent);
    
//     // TODO: Check to see if the username (newUser) exists in the database?
//     // If the username does not exist, then we should display a message
//     // on the website that says that the user does not exist.

//     // TODO: If the username does exist, then we should update the website
//     // to show the workspaces of the user.
//     });
    
// }