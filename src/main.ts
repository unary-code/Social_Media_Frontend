import { slog } from "./slog";
import { View, LoginEvent, CreateWorkspaceEvent } from "./view";
import { Model } from "./model";
import TokenSchema from "../schemas/token.json";
// import { Token } from "../types/token";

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
  let auth_token: string;

  slog.info("Using database", [
    "database",
    `${process.env.DATABASE_HOST}${process.env.DATABASE_PATH}`,
  ]);

  // Instantiate a view and model, using the given database host in .env
  const model = new Model(process.env.DATABASE_HOST);
  const view = new View();

  // JSON validator
  const Ajv = require("ajv");
  const ajv = new Ajv();

  // Add a listener for LoginEvents
  document.addEventListener(
    "loginEvent",
    function (evt: CustomEvent<LoginEvent>) {
      console.log("loginEvent", evt);
      model
        .loginNewUser(evt.detail.username, process.env.AUTH_PATH)
        .then((response: any) => {
          // Validate response as a token string
          const valid = ajv.validate(TokenSchema, response);
          // Failed to validate
          if (!valid) {
            slog.info("LoginEvent: Failed to validate response.");
            console.log(ajv.errors);
            throw new Error(
              "Internal Server Error: could not validate JSON object",
            );
          }
          // Update the user's authentication token
          if (response.token != undefined) {
            auth_token = response.token;
          } else {
            slog.info("LoginEvent: response token is undefined.");
            throw new Error("model database returned empty JSON object");
          }
          console.log(auth_token);
          // Update the UI
          view.loginUpdate();
        })
        .catch((error) => {
          console.log(error);
          // Some type of error handling in the future
          // view.displayError(error);
        });
    },
  );

  // Add a listener for CreateWorkspaceEvent
  // document.addEventListener(
  //   "loginEvent",
  //   function (evt: CustomEvent<CreateWorkspaceEvent>) {
  //     console.log("loginEvent", evt);
  //     model
  //       .loginNewUser(evt.detail.username, process.env.AUTH_PATH)
  //       .then((response: any) => {
  //         // Validate response as a token string
  //         const valid = ajv.validate(TokenSchema, response);
  //         // Failed to validate
  //         if (!valid) {
  //           slog.info("LoginEvent: Failed to validate response.");
  //           console.log(ajv.errors);
  //           throw new Error(
  //             "Internal Server Error: could not validate JSON object",
  //           );
  //         }
  //         // Update the user's authentication token
  //         if (response.token != undefined) {
  //           auth_token = response.token;
  //         } else {
  //           slog.info("LoginEvent: response token is undefined.");
  //           throw new Error("model database returned empty JSON object");
  //         }
  //         console.log(auth_token);
  //         // Update the UI
  //         view.loginUpdate();
  //       })
  //       .catch((error) => {
  //         console.log(error);
  //         // Some type of error handling in the future
  //         // view.displayError(error);
  //       });
  //   },
  // );

  slog.info("main(): finished added listeners");
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();
});
