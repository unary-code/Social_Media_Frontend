import { slog } from "./slog";
import { View, 
  LoginEvent, GetWorkspacesEvent, GetPostsEvent, CreateWorkspaceOrChannelEvent,
  Workspace, Channel, Post} from "./view";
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

  let selectedWorkspaceName: string = "COMP 318";
  let selectedChannelName: string = "Project 1";
  let allWorkspaces: Workspace[] = [];
  let allMessages: Post[] = [];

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
            throw new Error(`Internal Server Error: Could not validate user token`)
          }
          // Update the user's authentication token
          if (response.token != undefined) {
            auth_token = response.token;
          } else {
            slog.info("LoginEvent: response token is undefined.");
            throw new Error(`Internal Server Error: Could not log in`);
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

  // Add a listener for GetPostsEvents
  document.addEventListener(
    "getPostsEvent",
    function (evt: CustomEvent<GetPostsEvent>) {
      console.log("getPostsEvent", evt);
      let path = process.env.DATABASE_PATH + evt.detail.channelPath;
      let queriedDocs = model.getCol(path);

      // JSON validator
      const Ajv = require("ajv");
      const ajv = new Ajv();
      
      queriedDocs.then((result: any) => {
        for (let doc of result) {
          // Validate the document from the query
          const valid = ajv.validate(PostSchema, doc);
          if (!valid) {
            console.log(ajv.errors);
            throw new Error(`Internal Server Error: Could not validate document`);
          }
  
          let emptyMessages: Post[] = [];
          let msg: Post =
          {
            MsgContent: doc.doc.msg,
            User: doc.metadata.createdBy,
            Time: doc.metadata.createdAt,
            Parent: doc.doc.parent,
            Children: emptyMessages,
          };
          allMessages.push(msg);
        }
        
        // Sort all top-level posts by time.
        allMessages.sort((x, y) => x.Time - y.Time);
        
        // Sort all replies for each top-level post by time.
        let emptyChildren: Post[] = [];
        for (let post of allMessages) {
          let child = post.Children
          while (child != emptyChildren) {
            post.Children.sort((x, y) => x.Time - y.Time);
            child = child.Children;
          }
          

        }
        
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
      model.putDoc(path)
      .then((responseCode: number) => {
        // A new workspace/channel was successfully created
        if (responseCode == 201) {
          // Get an updated list of workspaces and update the UI
          const newGetWorkspacesEvent = new CustomEvent("getWorkspacesEvent", {});
          document.dispatchEvent(newGetWorkspacesEvent);
        } else if (responseCode == 200) { // The workspace/channel already existed
          throw new Error(`Workspace already exists.`);
        } else { // Another error occurred from the database
          throw new Error(`Internal Server Error: Workspace could not be created.`)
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

/**
 * Helper function that sorts messages in the same level based on posting time.
 */
function sortPosts(msgList: Post[]): void {
  // make a deep copy of msgList
  let emptyList: Post[] = [];

  // change msgList in while loop to the deep copy
  while (msgList != emptyList) {
    // do the actual sorting on the msgList
    for (let post of msgList) {
      sortPosts(post.Children);
    }
    
    // update the msgList
  };
}