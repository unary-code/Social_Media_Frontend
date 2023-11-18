import { slog } from "./slog";
import {
  PageView
} from "./views/pageView"
import { 
  LoginView, 
  LoginEvent, 
  GetWorkspacesAndChannelsEvent 
} from "./views/loginView";
import { 
  WorkspaceView, 
  Workspace, 
  CreateWorkspaceEvent,
  UpdateChannelsEvent
} from "./views/workspaceView";
import { 
  ChannelView, 
  Channel, 
  CreateChannelEvent,
  GetPostsEvent
} from "./views/channelView";
import {
  PostView,
  Post
} from "./views/postView"
import { Model } from "./model";
import TokenSchema from "../schemas/token.json";
//import PostSchema from "../schemas/post.json";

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

  // Instantiate a model, using the given database host in .env
  const model = new Model(process.env.DATABASE_HOST);

  // Instantiate various views for the different elements of the page
  const pageView = new PageView();
  const loginView = new LoginView();
  const workspaceView = new WorkspaceView();
  const channelView = new ChannelView();
  const postView = new PostView();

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
        .then((response) => {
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
          loginView.updateLogin();
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message);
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
        .then((result) => {
          getWorkspacesChannels(result, model, workspaceView, pageView, auth_token);
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message);
        });
    },
  );

  // Add a listener for WorkspaceUpdateChannelsEvents
  document.addEventListener(
    "updateChannelsEvent",
    function (evt: CustomEvent<UpdateChannelsEvent>) {
      console.log("updateChannelsEvent", evt);

      // Call the updateChannels function in channelView
      channelView.updateChannels(evt.detail.currWorkspace);
    },
  );

  // Add a listener for GetPostsEvents
  document.addEventListener(
    "getPostsEvent",
    function (evt: CustomEvent<GetPostsEvent>) {
      console.log("getPostsEvent", evt);
      let path =
        process.env.DATABASE_PATH +
        "/" +
        evt.detail.workspace +
        "/channels/" +
        evt.detail.channel +
        "/posts/";
      let queriedDocs = model.getCol(path, auth_token);

      // // JSON validator
      // const Ajv = require("ajv");
      // const ajv = new Ajv();

      queriedDocs
        .then((result) => {
          let allMessages: Post[] = [];
          for (let doc of result) {
            // // Validate the document from the query
            // const valid = ajv.validate(PostSchema, doc);
            // if (!valid) {
            //   console.log(ajv.errors);
            //   throw new Error(
            //     `Internal Server Error: Could not validate document`,
            //   );
            // }

            // Convert reactions object to a Map.
            let msgReactions = new Map<string, string[]>();
            if (doc.doc.reactions) {
              msgReactions = new Map(Object.entries(doc.doc.reactions));
            }

            // Pre-process undefined reactions to empty arrays.
            let allReactions = ["smile", "frown", "like", "celebrate"];
            let emptyArray: string[] = [];
            for (let reaction of allReactions) {
              if (!msgReactions.has(reaction)) {
                msgReactions.set(reaction, emptyArray);
              }
            }

            let emptyMessages: Post[] = [];
            let msg: Post = {
              name: doc.path,
              msgContent: doc.doc.msg,
              user: doc.meta.createdBy,
              time: doc.meta.createdAt,
              parent: doc.doc.parent,
              children: emptyMessages,
              level: 0,
              reactions: msgReactions,
            };
            allMessages.push(msg);
          }

          // Sort all messages in the channel by time.
          allMessages.sort((x, y) => x.time - y.time);

          // Store the messages hierarchy.
          let sortedMessages: Post[] = [];

          // Create a mapping of post IDs to their corresponding parents.
          let parentMap = new Map<string, string>();

          for (let msg of allMessages) {
            let parent = msg.parent;
            if (!parent) {
              parent = "";
            }
            parentMap.set(msg.name, parent);
            if (parent == "") {
              sortedMessages.push(msg);
            } else {
              // Construct the full path to the message.
              let fullPath: string[] = [];
              let name = parent;
              while (name != "") {
                fullPath.unshift(name);
                let val = parentMap.get(name);
                if (val != undefined) {
                  name = val;
                } else {
                  name = "";
                }
              }

              // Set the correct hierarchy level.
              msg.level = fullPath.length;

              // Find the message's parent in the hierarchy.
              let post = msg;
              let list = sortedMessages;
              for (let elem of fullPath) {
                for (let postElem of list) {
                  if (postElem.name == elem) {
                    post = postElem;
                    list = post.children;
                    break;
                  }
                }
              }

              // Insert the message into the hierarchy.
              post.children.push(msg);
            }
          }

          postView.updatePosts(sortedMessages);
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message)
        });
    },
  );

  // Add a listener for CreateChannelEvents
  document.addEventListener(
    "createChannelEvent",
    function (evt: CustomEvent<CreateChannelEvent>) {
      console.log("createChannelEvent", evt);

      // Create the appropriate path to the channel
      let currWorkspace = workspaceView.getSelectedWorkspace();
      if (currWorkspace.name == "") {
        pageView.displayError(`No workspace is selected. Please select a workspace before creating a channel`);
        return;
      }
      let path = process.env.DATABASE_PATH + "/" + currWorkspace.name + "/channels/" + evt.detail.channelName;

      // Call PUT on model to create a channel
      model
        .putDoc(path, auth_token)
        .then((responseCode: number) => {
          // A new workspace/channel was successfully created
          if (responseCode == 201) {
            slog.info("main(): CreateChannelListener: channel successfully created.");
          } else if (responseCode == 200) {
            // The workspace/channel already existed
            throw new Error(`Channel already exists.`);
          } else {
            // Another error occurred from the database
            throw new Error(
              `Internal Server Error: Channel could not be created.`,
            );
          }
        })
        .then(() => {
          // Call PUT on model to create the "posts" collection
          let colPath = path + "/posts/";
          model.putCol(colPath, auth_token)
            .then((responseCode: number) => {
              // A new collection was not successfully created
              if (responseCode == 201) {
                // Create a new Channel object
                let newChannel: Channel = {name: evt.detail.channelName, posts: []};
                channelView.addNewChannel(currWorkspace, newChannel, true);
              } else {
                throw new Error(`Internal Server Error: Collection "posts" could not be created for new channel.`);
              }
            })
            .catch((error: Error) => {
              console.log(error.message);
              pageView.displayError(error.message);
            });
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message);
        });
    },
  );

  // Add a listener for CreateWorkspaceEvents
  document.addEventListener(
    "createWorkspaceEvent",
    function (evt: CustomEvent<CreateWorkspaceEvent>) {
      console.log("createWorkspaceEvent", evt);

      // Create the appropriate path to the workspace
      let path = process.env.DATABASE_PATH + "/" + evt.detail.workspaceName;

      // Call PUT on model to create a channel
      model
        .putDoc(path, auth_token)
        .then((responseCode: number) => {
          // A new workspace/channel was successfully created
          if (responseCode == 201) {
            slog.info("main(): CreateWorkspaceListener: workspace successfully created.");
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
        .then(() => {
          // Call PUT on model to create the "channels" collection
          let colPath = path + "/channels/";
          model.putCol(colPath, auth_token)
            .then((responseCode: number) => {
              // A new collection was not successfully created
              if (responseCode == 201) {
                // Create a new workspace object
                let newWorkspace: Workspace = {name: evt.detail.workspaceName, channels: []};
                workspaceView.addNewWorkspace(newWorkspace);
              } else {
                throw new Error(`Internal Server Error: Collection "channels" could not be created for new workspace.`);
              }
            })
            .catch((error: Error) => {
              console.log(error.message);
              pageView.displayError(error.message);
            });
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message);
        });
    },
  );

  slog.info("main(): finished added listeners");
}

/**
 * Processes a queried workspace JSON array and creates a list of updated
 * workspaces and their channels.
 * @param result A JSON array of workspaces.
 * @param model The model that is being used to communicate with the database.
 * @param view The view that is being used to communicate with the UI.
 * @param auth_token A string representing the user's authentication token to access the database.
 * @returns A void promise.
 */
async function getWorkspacesChannels(
  result: any,
  model: Model,
  workspaceView: WorkspaceView,
  pageView: PageView,
  auth_token: string,
): Promise<void> {
  let allWorkspaces: Workspace[] = [];
  for (let workspace of result) {
    // ------------------ Need to validate in the future!!! -----------------------
    // Create a new workspace object
    const workspaceName = workspace.path.slice(1);
    console.log("getCol: returned workspace name:", workspaceName);
    const newWorkspace = <Workspace>{
      name: workspaceName,
      channels: [],
    };

    // Get the workspace's channels
    let chanPath =
      process.env.DATABASE_PATH + "/" + workspaceName + "/channels/";
    let promiseChans = model
      .getCol(chanPath, auth_token)
      .then((result) => {
        console.log("getCol result:", result);
        for (let channel of result) {
          // ------------------ Need to validate in the future!!! -----------------------
          // Add channel to workspace
          const splitPath = channel.path.split("/");
          const channelName = splitPath[splitPath.length - 1];
          console.log("getCol: returned workspace channel name:", channelName);
          const newChannel = <Channel>{
            name: channelName,
            posts: [],
          };
          newWorkspace.channels.push(newChannel);
        }
      })
      .catch((error: Error) => {
        console.log(error.message);
        pageView.displayError(error.message);
      });
      
    await promiseChans;
    allWorkspaces.push(newWorkspace);
    slog.info("main: getWorkspacesChannels(): updating workspaces.");
    workspaceView.updateWorkspaces(allWorkspaces);
  }
  return;
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();
});
