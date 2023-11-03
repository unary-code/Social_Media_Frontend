import { slog } from "./slog";
import { View, LoginEvent } from "./view";
import { Model } from "./model";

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
 * Initial entry to point of the application.
 */
function main(): void {
  slog.info("Using database", [
    "database",
    `${process.env.DATABASE_HOST}${process.env.DATABASE_PATH}`,
  ]);
  
  const model = new Model(process.env.DATABASE_HOST);
  const view = new View();

  loginEventListen(model, view);
  // workspaceEventListen(model, view);
}

function loginEventListen(model: Model, view: View): void {
    // Handle events from view
    document.addEventListener(
      "loginEvent",
      function (evt: CustomEvent<LoginEvent>) {
        console.log("loginEvent", evt);

        
        model.loginNewUser(evt.detail.username, process.env.AUTH_PATH)
        .then(() => {
          view.loginUpdate();
        })
        
      }
    );
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();
});
