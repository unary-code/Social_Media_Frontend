import { slog } from "./slog";
import { View, 
  LoginEvent, CreateChannelEvent, CreateWorkspaceEvent, GetWorkspacesEvent,
  Workspace, Channel, Post} from "./view";
import { Model, WorkspaceDoc, ChannelDoc, PostDoc } from "./model";
import TokenSchema from "../schemas/token.json";

// export interface workspaceNameType {name: string, channels: {name: string}[]}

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

  let selectedWorkspaceName: string = "COMP 318";
  let selectedChannelName: string = "Project 1";
  let allWorkspaces: Workspace[] = [];

  // WE NEED TO DO A GET REQUEST to get ALL THE WORKSPACES IN THE ENTIRE DATABASE,
  // then update the variable workspaceNames to be this.
  
  let workspaceNames: Workspace[] = [
    {
      Name: "COMP 318", Channels: [{Name: "Project 1", Posts: []}, {Name: "Project 2", Posts: []}, {Name: "Tutorials", Posts: []}]
    },
    {
      Name: "stat", Channels: [{Name: "Lasso Regression", Posts: []}, {Name: "Ridge Regression", Posts: []}, {Name: "Polynomial Regression", Posts: []}]
    }
  ];

  slog.info("Using database", [
    "database",
    `${process.env.DATABASE_HOST}${process.env.DATABASE_PATH}`,
  ]);


  console.log("Workspace names:");
  console.log(workspaceNames);

  // Instantiate a view and model, using the given database host in .env
  const model = new Model(process.env.DATABASE_HOST);
  const view = new View(workspaceNames, selectedWorkspaceName, selectedChannelName);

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
              `internal server error: could not validate JSON object`
            );
          }
          // Update the user's authentication token
          if (response.token != undefined) {
            auth_token = response.token;
          } else {
            slog.info("LoginEvent: response token is undefined.");
            throw new Error(`model database returned empty JSON object`);
          }
          console.log(auth_token);
          // Update the UI
          view.loginUpdate();
        })
        .catch((error: Error) => {
          console.log(error.message);
          view.displayError(error.message);
        });
    },
  );

  // Add a listener for GetWorkspaceEvent
  document.addEventListener(
    "getWorkspacesEvent",
    function (evt: CustomEvent<GetWorkspacesEvent>) {
      console.log("getWorkspacesEvent", evt);
      // Query all workspaces in database
      let path = process.env.DATABASE_PATH + "/";
      model.getCol(path)
      .then((result: any) => {
        for (let workspace of result) {
          // ------------------ Need to validate in the future!!! -----------------------
          // Create a new workspace object
          const workspaceName = workspace.path.slice(1);
          const newWorkspace = <Workspace>({
            Name: workspaceName,
            Channels: []
          });

          // Get the workspace's channels
          path = path + workspaceName + "/channels/";
          model.getCol(path)
            .then((result: any) => {
              for (let channel of result) {
                // ------------------ Need to validate in the future!!! -----------------------
                // Add channel to workspace
                const channelName = channel.path.slice(1);
                const newChannel = <Channel>({
                  Name: channelName,
                  Posts: []
                });
                newWorkspace.Channels.push(newChannel);
              }
            })
          allWorkspaces.push(newWorkspace);
          view.workspacesUpdate(allWorkspaces);
        }
      })
      .catch((error: Error) => {
        console.log(error.message);
        view.displayError(error.message);
      });
    },
  );

  /*
  document.addEventListener(
    "createChannelEvent",
    function (evt: CustomEvent<CreateChannelEvent>) {
      console.log("createChannelEvent", evt);
      // const pathToPutNewChannel = `${process.env.DATABASE_HOST}$/{process.env.DATABASE_PATH}/${selectedWorkspaceName}/channels/${selectedChannelName}`;
      
      const partialPathToPutNewChannel = `${process.env.DATABASE_PATH}/${selectedWorkspaceName}/channels/${evt.detail.nameOfChannelToCreate}`;

      // I should eventually delete this print of the partialPathToPutNewChannel,
      // for security purposes.

      // Example value of partialPathToPutNewChannel is:
      // "v1/m3ssag1n8/COMP318/channels/Project1"
      console.log("partialPathToPostNewChannel=", partialPathToPutNewChannel);

      model
        // .createNewChannel(evt.detail.newChannelName, partialPathToPutNewChannel)
        .putDoc(partialPathToPutNewChannel)
        .then((response: any) => {
          console.log("response=", response)
          // Update the UI
          // view.updateDisplayToShowNewChannel();
        })
        .catch((error) => {
          console.log(error);
          // Some type of error handling in the future
          // view.displayError(error);
        });
    },
    );
    */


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
