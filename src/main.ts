import { slog } from "./slog";
import {
  View,
  LoginEvent,
  GetWorkspacesAndChannelsEvent,
  GetPostsEvent,
  CreateWorkspaceOrChannelEvent,
  Workspace,
  Channel,
  Post,
} from "./view";
import { Model } from "./model";
import TokenSchema from "../schemas/token.json";
import PostSchema from "../schemas/post.json";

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
  let allWorkspaces: Workspace[] = [];
  let allMessages: Post[] = [];

  // WE NEED TO DO A GET REQUEST to get ALL THE WORKSPACES IN THE ENTIRE DATABASE,
  // then update the variable workspaceNames to be this.

  // let workspaceNames: Workspace[] = [
  //   {
  //     Name: "COMP 318", Channels: [{Name: "Project 1", Posts: []}, {Name: "Project 2", Posts: []}, {Name: "Tutorials", Posts: []}]
  //   },
  //   {
  //     Name: "stat", Channels: [{Name: "Lasso Regression", Posts: []}, {Name: "Ridge Regression", Posts: []}, {Name: "Polynomial Regression", Posts: []}]
  //   }
  // ];

  slog.info("Using database", [
    "database",
    `${process.env.DATABASE_HOST}${process.env.DATABASE_PATH}`,
  ]);

  // console.log("Workspace names:");
  // console.log(workspaceNames);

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
              `Internal Server Error: Could not validate user token`,
            );
          }
          // Update the user's authentication token
          if (response.token != undefined) {
            auth_token = response.token;
          } else {
            slog.info("LoginEvent: response token is undefined.");
            throw new Error(`Internal Server Error: Could not log in`);
          }
          console.log("Got auth token: " + auth_token);

          // Update the UI
          view.loginUpdate();
        })
        .catch((error: Error) => {
          console.log(error.message);
          view.displayError(error.message);
        });
    },
  );

  // Add a listener for GetWorkspaceAndChannelsEvents
  document.addEventListener(
    "getWorkspacesAndChannelsEvent",
    function (evt: CustomEvent<GetWorkspacesAndChannelsEvent>) {
      console.log("getWorkspacesAndChannelsEvent", evt);
      // Query all workspaces in database
      let wsPath = process.env.DATABASE_PATH + "/";
      console.log("PATH THAT IS BEING FETCHED:");
      console.log(process.env.DATABASE_HOST + wsPath);
      model
        .getCol(wsPath, auth_token)
        .then((result: any) => {
          for (let workspace of result) {
            // ------------------ Need to validate in the future!!! -----------------------
            // Create a new workspace object
            const workspaceName = workspace.path.slice(1);
            console.log("getCol: returned workspace names:");
            console.log(workspaceName);
            const newWorkspace = <Workspace>{
              Name: workspaceName,
              Channels: [],
            };

            // Get the workspace's channels
            let chanPath =
              process.env.DATABASE_PATH + "/" + workspaceName + "/channels/";
            model
              .getCol(chanPath, auth_token)
              .then((result: any) => {
                for (let channel of result) {
                  // ------------------ Need to validate in the future!!! -----------------------
                  // Add channel to workspace
                  const splitPath = channel.path.split("/");
                  const channelName = splitPath[splitPath.length - 1];
                  console.log("getCol: returned workspace channel names:");
                  console.log(channelName);
                  const newChannel = <Channel>{
                    Name: channelName,
                    Posts: [],
                  };
                  newWorkspace.Channels.push(newChannel);
                }
              })
              .catch((error: Error) => {
                console.log(error.message);
                view.displayError(error.message);
              });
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

  // Add a listener for GetPostsEvents
  document.addEventListener(
    "getPostsEvent",
    function (evt: CustomEvent<GetPostsEvent>) {
      console.log("getPostsEvent", evt);
      let path = process.env.DATABASE_PATH + evt.detail.channelPath;
      let queriedDocs = model.getCol(path, auth_token);

      // JSON validator
      const Ajv = require("ajv");
      const ajv = new Ajv();

      queriedDocs.then((result: any) => {
        for (let doc of result) {
          // Validate the document from the query
          const valid = ajv.validate(PostSchema, doc);
          if (!valid) {
            console.log(ajv.errors);
            throw new Error(
              `Internal Server Error: Could not validate document`,
            );
          }

          let splitPath = doc.doc.path.split("/");
          let postId = splitPath[splitPath.length - 1];
          let emptyMessages: Post[] = [];
          let msg: Post = {
            Name: postId,
            MsgContent: doc.doc.msg,
            User: doc.metadata.createdBy,
            Time: doc.metadata.createdAt,
            Parent: doc.doc.parent,
            Children: emptyMessages,
            Reactions: new Map<string, string[]>(),
          };
          allMessages.push(msg);
        }

        // Sort all messages in the channel by time.
        allMessages.sort((x, y) => x.Time - y.Time);

        // Store the messages hierarchy.
        let sortedMessages: Post[] = [];

        // Create a mapping of post IDs to their corresponding parents.
        let parentMap = new Map<string, string>();

        for (let msg of allMessages) {
          let parent = msg.Parent;
          parentMap.set(msg.Name, parent);
          if (parent == "") {
            sortedMessages.push(msg);
          } else {
            // Construct the full path to the message.
            let path = [];
            let name = parent;
            while (name != "") {
              path.unshift(name);
              let val = parentMap.get(name);
              if (val != undefined) {
                name = val;
              }
            }

            // Find the message's parent in the hierarchy.
            let post = msg;
            let list = sortedMessages;
            for (let elem of path) {
              for (let postElem of list) {
                if (postElem.Name == elem) {
                  post = postElem;
                  list = post.Children;
                  break;
                }
              }
            }

            // Insert the message into the hierarchy.
            post.Children.push(msg);
          }
        }
        allMessages = sortedMessages;
        view.postsUpdate(allMessages);
      });

      queriedDocs.catch((error: Error) => {
        console.log(error);
      });
    },
  );

  // Add a listener for CreateWorkspaceOrChannelEvent
  document.addEventListener(
    "createWorkspaceOrChannelEvent",
    function (evt: CustomEvent<CreateWorkspaceOrChannelEvent>) {
      console.log("createWorkspaceOrChannelEvent", evt);
      // Call PUT on model to create a workspace
      let path = process.env.DATABASE_PATH + evt.detail.path;
      model
        .putDoc(path, auth_token)
        .then((responseCode: number) => {
          // A new workspace/channel was successfully created
          if (responseCode == 201) {
            // Get an updated list of workspaces and update the UI
            const newGetWorkspacesEvent = new CustomEvent(
              "getWorkspacesEvent",
              {},
            );
            document.dispatchEvent(newGetWorkspacesEvent);
          } else if (responseCode == 200) {
            // The workspace/channel already existed
            throw new Error(`Workspace already exists.`);
          } else {
            // Another error occurred from the database
            throw new Error(
              `Internal Server Error: Workspace could not be created.`,
            );
          }
        })
        .catch((error: Error) => {
          console.log(error.message);
          view.displayError(error.message);
        });
    },
  );

  slog.info("main(): finished added listeners");
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();
});
