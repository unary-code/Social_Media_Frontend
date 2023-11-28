import { slog } from "./slog";
import {
  PageView,
} from "./views/pageView"
import { 
  LoginView, 
  LoginEvent, 
  LogoutEvent
} from "./views/loginView";
import { 
  WorkspaceView,
  Workspace,
  CreateWorkspaceEvent,
  UpdateChannelsEvent,
  ClearPostsEvent,
  DeleteWorkspaceEvent
} from "./views/workspaceView";
import { 
  ChannelView, 
  Channel, 
  CreateChannelEvent,
  GetPostsEvent
} from "./views/channelView";
import {
  PostView,
  Post,
  SendMessageEvent,
  SendReactionEvent
} from "./views/postView"
import { 
  Model,
  SSEDeleteEvent,
  SSEUpdateEvent
} from "./model";
import TokenSchema from "../schemas/token.json";
import PostSchema from "../schemas/post.json";
import WorkspaceChannelSchema from "../schemas/workspacechannel.json";
import PatchResponseSchema from "../schemas/patchResponse.json";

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
  let authToken: string;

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

  // Create a JSON schema validator.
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
          if (!valid) {
            slog.info("LoginEvent: Failed to validate response.");
            console.log(ajv.errors);
            throw new Error(
              `Internal Server Error: Could not validate user token`,
            );
          }

          // Update the user's authentication token
          if (response.token != undefined) {
            authToken = response.token;
          } else {
            slog.info("LoginEvent: response token is undefined.");
            throw new Error(`Internal Server Error: Could not log in`);
          }
          console.log("Got auth token: " + authToken);

          // Update the UI
          loginView.updateLogin();
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message);
        });
    },
  );

  // Add a listener for LogoutEvents
  document.addEventListener(
    "logoutEvent",
    function (evt: CustomEvent<LogoutEvent>) {
      console.log("logoutEvent", evt);
      model
        .logoutUser(process.env.AUTH_PATH, authToken)
        .then((response) => {
          // Check that the user's authentication token was destroyed.
          if (response === 204) {
            slog.info("LogoutEvent: user is successfully logged out.");
          } else if (response === 401) {
            slog.info("LogoutEvent: log out operation is unauthorized.");
            throw new Error(`Unauthorized: Could not log out`);
          } else {
            slog.info("LogoutEvent: response is undefined.");
            throw new Error(`Internal Server Error: Could not log out`);
          }
          console.log("Authorization token was destroyed");

          // Get the logout button.
          const logoutButton = document.getElementById("logout-button");

          // Confirm the logout element is the expected type.
          if (!(logoutButton instanceof HTMLButtonElement)) {
              console.log("logoutButton is not a button:", logoutButton);
              return;
          }
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message);
        });
    },
  );
  
  // Add a listeners for getting/refreshing workspace and channel events
  document.addEventListener("getWorkspacesAndChannelsEvent", getCurrentWorkspacesAndChannels);
  document.addEventListener("refreshWorkspacesAndChannelsEvent", getCurrentWorkspacesAndChannels);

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

      model
        .getCol(path, authToken)
        .then((result) => {
          let allMessages: Post[] = [];
          for (let doc of result) {
            // Validate the document from the query
            const valid = ajv.validate(PostSchema, doc);
            if (!valid) {
              slog.info("GetPostsEvent: Failed to validate response.");
              console.log(ajv.errors);
              throw new Error(
                `Internal Server Error: Could not validate document`,
              );
            }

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
              path: doc.path,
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
            parentMap.set(msg.path, parent);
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
                  if (postElem.path == elem) {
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
          // Update the UI with the queried posts
          postView.updatePosts(sortedMessages);
          // Subscribe to the channel to get live updates about posts
          //let path = process.env.DATABASE_PATH + "/" + evt.detail.workspace + "/channels/" + evt.detail.channel + "/posts/";
          model.subscribeCol(path, authToken)
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message)
        });
    },
  );

  // Add a listener for ClearPostsEvents
  document.addEventListener(
    "clearPostsEvent", 
    function (evt: CustomEvent<ClearPostsEvent>) {
      console.log("clearPostsEvent", evt);
      postView.clearPosts();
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
        .putDoc(path, authToken)
        .then((responseCode: number) => {
          // A new workspace/channel was successfully created
          if (responseCode == 201) {
            slog.info("main(): CreateChannelListener: channel successfully created.");
          } else if (responseCode == 200) {
            // The workspace/channel already existed
            throw new Error(`Channel already exists.`);
          } else {
            // Another error occurred from the database
            throw new Error (
              `Internal Server Error: Channel could not be created.`,
            );
          }
        })
        .then(() => {
          // Call PUT on model to create the "posts" collection
          let colPath = path + "/posts/";
          model
            .putCol(colPath, authToken)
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
        .putDoc(path, authToken)
        .then((responseCode: number) => {
          // A new workspace/channel was successfully created
          if (responseCode == 201) {
            slog.info("main(): CreateWorkspaceListener: workspace successfully created.");
          } else if (responseCode == 200) {
            // The workspace/channel already existed
            throw new Error(`Workspace already exists.`);
          } else if (responseCode == 401) {
            // 401 Unauthorized "Missing or invalid bearer token"
            // Source: from http://localhost:8318/swagger/#/Documents/putDocument
            throw new Error(`An issue with authorization occurred, so it was impossible to create the workspace`);
          } else if (responseCode == 404) {
            // 404 Containing Collection Not Found "Collection does not exist"
            // Source: from http://localhost:8318/swagger/#/Documents/putDocument
            throw new Error(`Path up to but not including the workspace name, did not exist, so it was impossible to create the workspace`);
          } else {
            // 400 Bad Request "string"
            // Another error occurred from the database
            throw new Error(
              `Internal Server Error: Workspace could not be created.`,
            );
          }
        })
        .then(() => {
          // Call PUT on model to create the "channels" collection
          let colPath = path + "/channels/";
          model
            .putCol(colPath, authToken)
            .then((responseCode: number) => {
              // A new collection was not successfully created
              if (responseCode == 201) {
                // Create a new workspace object
                let newWorkspace: Workspace = {name: evt.detail.workspaceName, channels: []};
                workspaceView.addNewWorkspace(newWorkspace);
                workspaceView.addNewWorkspaceToModal(newWorkspace);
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

  // START OF ZACH'S ADDED CODE FOR THE MAIN.TS FILE

  document.addEventListener(
    "deleteWorkspaceEvent",
    function (evt: CustomEvent<DeleteWorkspaceEvent>) {
      console.log("deleteWorkspaceEvent", evt);

      // Create the appropriate path to the workspace
      let path = process.env.DATABASE_PATH + "/" + evt.detail.workspaceName;

      // Call PUT on model to create a channel
      model
        .deleteDoc(path, authToken)
        .then((responseCode: number) => {
          // A new workspace/channel was successfully created
          if (responseCode == 204) {
            slog.info("main(): DeleteWorkspaceListener: workspace with the name " + evt.detail.workspaceName + " successfully deleted.");
          } else if (responseCode == 401) {
            // 401 Unauthorized "Missing or invalid bearer token"
            // Source: from http://localhost:8318/swagger/#/Documents/putDocument
            throw new Error(`An issue with authorization occurred, so it was impossible to delete the workspace with name ` + evt.detail.workspaceName + `.`);
          } else if (responseCode == 404) {
            // The workspace/channel did NOT already exist
            throw new Error(`Workspace with the name ` + evt.detail.workspaceName + ` did not exist when you made an attempt to delete it.`);
          } else {
            // 400 Bad Request "string"
            // Another error occurred from the database
            throw new Error(
              `Internal Server Error: Workspace could not be deleted.`,
            );
          }
        })
        .then(() => {
          // Need to update the workspaceView object's list of workspaces
          workspaceView.deleteWorkspace(evt.detail.workspaceName);

          
        })
        .catch((error: Error) => {
          console.log(error.message);
          pageView.displayError(error.message);
        });
    },
  );

  // Add listeners for SSE Events
  document.addEventListener("sseUpdateEvent", handleServerUpdateEvent);
  document.addEventListener("sseDeleteEvent", handleServerDeleteEvent);

  // Add a listener for this user's newly sent messages and reactions
  document.addEventListener("sendMessageEvent", sendNewMessage);
  document.addEventListener("sendReactionEvent", sendNewReaction);

  slog.info("main: finished added listeners");

  /**
   * Gets the current and updated workspaces and channels in the given database.
   * Also tells the View to update the displayed UI with the updated data.
   * @param evt the custom event that needs the updated data
  */
  function getCurrentWorkspacesAndChannels(evt: CustomEvent): void {
    slog.info("main: getCurrentWorkspacesAndChannels beginning");
    // Query all workspaces in database
    let wsPath = process.env.DATABASE_PATH + "/";
    console.log("Path that is being fetched: ", process.env.DATABASE_HOST + wsPath);
    model
      .getCol(wsPath, authToken)
      .then(async (result) => {
        let allWorkspaces: Workspace[] = [];
        for (let workspace of result) {
          // Validate the workspace from the query
          const valid = ajv.validate(WorkspaceChannelSchema, workspace);
          if (!valid) {
            slog.info("getCurrentWorkspacesAndChannels: Failed to validate response.");
            console.log(ajv.errors);
            throw new Error(
              `Internal Server Error: Could not validate workspace`,
            );
          }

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
            .getCol(chanPath, authToken)
            .then((result) => {
              console.log("getCol result:", result);
              for (let channel of result) {
                // Validate the channel from the query
                const valid = ajv.validate(WorkspaceChannelSchema, channel);
                if (!valid) {
                  slog.info("getCurrentWorkspacesAndChannels: Failed to validate response.");
                  console.log(ajv.errors);
                  throw new Error(
                    `Internal Server Error: Could not validate channel`,
                  );
                }
                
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
          slog.info("main: getCurrentWorkspacesAndChannels(): updating workspaces and clearing channels/posts.");
          workspaceView.updateWorkspaces(allWorkspaces);
          channelView.clearChannels();
          postView.clearPosts();
        }
      })
      .catch((error: Error) => {
        console.log(error.message);
        pageView.displayError(error.message);
      });
  }

  /**
   * Handles SSE Update Events from the database. Processes the type of update,
   * and calls the appropriate update to the View.
   * 
   * @param evt the custom event for SSE updates
   */
  function handleServerUpdateEvent(evt: CustomEvent<SSEUpdateEvent>): void {
    console.log("\n\n\nHANDLE SERVER UPDATE EVENT");
    slog.info("main: handleServerUpdateEvent beginning");
    // .doc.reactions

    // evt.detail.JSONdata has the "doc", "meta", "path" fields.
    let data = evt.detail.JSONdata;

    // Validate the event data's JSON object.
    const valid = ajv.validate(PostSchema, data);
    if (!valid) {
      slog.info("handleServerUpdateEvent: Failed to validate response.");
      console.log(ajv.errors);
      throw new Error(
        `Internal Server Error: Could not validate event data`,
      );
    }

    let postPath: string = data.path;
    let postParent: string;
    // Check if the post has the parent attribute
    if (data.doc.hasOwnProperty('parent')) {
      postParent = data.doc.parent; // The post is a reply
    } else {
      postParent = "";
    }

    // Check if the updated post already exists
    let updatedPost = document.getElementById(postPath);

    if (!(updatedPost instanceof HTMLLIElement)) {
      console.log("updatedPost does not exist yet");
      /* 
      Post doesn't exist yet, the update was for a new post.
      If there is no parent, create a new top-level post. 
      */
      if (postParent == "") {
        console.log(`postParent == ""`);
        let newPost: Post = {
          path: data.path,
          msgContent: data.doc.msg,
          user: data.meta.createdBy,
          time: data.meta.createdAt,
          parent: "",
          children: [],
          level: 0,
          reactions: new Map<string, string[]>(),
        };

        console.log('BEFORE Call displayOnePost(newPost) on postView; newPost.msgContent=', newPost.msgContent);
        postView.displayOnePost(newPost);
      } else {
        console.log("updatedPost DOES already exist");

        // The post is a reply, so send an event to its parent.
        let parent = document.getElementById(postParent);
        if (!(parent instanceof HTMLLIElement)) {
          console.log("Parent of updated post is not an HTMLLIElement: ", parent);
          return;
        }

        // Create and dispatch an event.
        const newReplyEvent = new CustomEvent("displayNewReplyEvent", {
          detail: {
            path: postPath,
            msg: data.doc.msg,
            parentPost: postParent,
            time: data.meta.createdAt,
            user: data.meta.createdBy
          },
        });

        console.log('BEFORE Call parent.dispatchEvent(newReplyEvent) where newReplyEvent is a displayNewReplyEvent');
        parent.dispatchEvent(newReplyEvent);
      }
    } else {

      
      // Post already exists, the update was for a reaction
      const newReactionEvent = new CustomEvent("updateReactionEvent", {
        detail: {
          reactions: data.doc.reactions
        },
      });

      console.log('BEFORE Call updatedPost.dispatchEvent(newReactionEvent) where newReactionEvent is a updateReactionEvent');
      updatedPost.dispatchEvent(newReactionEvent);
    }
  }

  function handleServerDeleteEvent(evt: CustomEvent<SSEDeleteEvent>): void {
    // As of now, posts cannot be deleted. Thus, this should never happen.
    console.log("handling server delete event:", evt.detail.JSONpath);
  }

  /**
   * Creates a new post message in the database, and updates the view.
   * 
   * @param evt the custom event containing data to POST the user's sent message
   */
  function sendNewMessage(evt: CustomEvent<SendMessageEvent>): void {
    // Create the path to the post
    let workspaceName = workspaceView.getSelectedWorkspace().name;
    let channelName = channelView.getCurrentChannel().name;
    let path = process.env.DATABASE_PATH + "/" + workspaceName + "/channels/" + channelName + "/posts/";

    // Request model to send a new post to the database
    model
      .postDoc(path, authToken, evt.detail.msg, evt.detail.parent)
      .catch((error: Error) => {
        console.log(error.message);
        pageView.displayError(error.message);
      });
  }

  /**
   * Sends the user's reaction. Modifies the reacted post.
   * 
   * @param evt the custom event containing data to PATCH the user's reaction
   */
  function sendNewReaction(evt: CustomEvent<SendReactionEvent>): void {
    let docPath = process.env.DATABASE_PATH + evt.detail.path;
    // The website logged
    // JSONpath:  /doc/reactions/smile
    let jsonPath = "/reactions/" + evt.detail.reaction;
    let username = loginView.getUsername();
    console.log("operation: ", evt.detail.op);
    console.log("jsonPath: ", jsonPath);
    console.log("username: ", username);

    // JSONpath is the 4th argument of patchDoc
    // inside the post document's "doc" field. /reactions/frown
    //        
    model
      .patchDoc(docPath, authToken, evt.detail.op, jsonPath, username)
      .then((result: any) => {
        // Validate the PATCH result.
        const valid = ajv.validate(PatchResponseSchema, result);
        if (!valid) {
          slog.info("sendNewReaction: Failed to validate response.");
          console.log(ajv.errors);
          throw new Error(
            `Internal Server Error: Could not validate result`,
          );
        }

        console.log("result of PATCH request");
        console.log("result=", result);

        if (result.patchFailed) {
          throw new Error(result.message);
        }
      })
      .catch((error: Error) => {
        console.log("error is");
        console.log(error);
        console.log(error.message);
        pageView.displayError(error.message);
      });
  }

  slog.info("main: finished");
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();
});
