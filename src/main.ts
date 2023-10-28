import { slog } from "./slog";

/**
 * Declare names and types of environment variables.
 */
declare const process: {
  env: {
    DATABASE_HOST: string;
    DATABASE_PATH: string;
    AUTH_PATH: string;
  };
};

/**
 * Inital entry to point of the application.
 */
function main(): void {
  slog.info("Using database", [
    "database",
    `${process.env.DATABASE_HOST}${process.env.DATABASE_PATH}`,
  ]);
}

// Maybe move this stuff into View()?
function login(): void {
    // Login button
    const loginButton = document.querySelector("#Login");
    const userInput = document.querySelector("#Username");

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
      var newUser = userInput.value
      
    });
    
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();
  login();
});
