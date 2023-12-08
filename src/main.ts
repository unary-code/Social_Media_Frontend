import { slog } from "./slog";
import {
  SendMessageEvent,
  PageView,
  RefreshWorkspacesAndChannelsEvent,
  UpdatePostViewWhenUnselectPostEvent,
} from "./views/pageView";
import {
  LoginView,
  LoginEvent,
  LogoutEvent,
  GetWorkspacesAndChannelsEvent,
} from "./views/loginView";
import {
  WorkspaceView,
  Workspace,
  CreateWorkspaceEvent,
  UpdateChannelsEvent,
  ClearPostsEvent,
  DeleteWorkspaceEvent,
} from "./views/workspaceView";
import {
  ChannelView,
  Channel,
  CreateChannelEvent,
  GetPostsEvent,
  DeleteChannelEvent,
} from "./views/channelView";
import {
  PostView,
  Post,
  SendReactionEvent,
  UpdateMessageSectionWhenSelectPostEvent,
} from "./views/postView";
import { Model, SSEUpdateEvent } from "./model";
import TokenSchema from "../schemas/token.json";
import PostSchema from "../schemas/post.json";
import WorkspaceChannelSchema from "../schemas/workspacechannel.json";
import PatchResponseSchema from "../schemas/patchResponse.json";
import { PostComponent } from "./views/postView";
import Ajv from "ajv";
import { AudioView } from "./views/audioView";

// Interface that Model conforms to.
interface DatabaseManager {
  subscribeCol(path: string, authToken: string): void;
  closeConnection(): void;
  loginNewUser(username: string, authPath: string): Promise<any>;
  logoutUser(authPath: string, authToken: string): Promise<number>;
  patchDoc(
    path: string,
    authToken: string,
    op: string,
    jsonPath: string,
    jsonValue: string,
  ): Promise<any>;
  postDoc(
    path: string,
    authToken: string,
    msg: string,
    parent: string,
  ): Promise<number>;
  deleteDoc(path: string, authToken: string): Promise<number>;
  putDoc(path: string, authToken: string): Promise<number>;
  putCol(path: string, authToken: string): Promise<number>;
  getCol(path: string, authToken: string): Promise<any>;
}

// Interface that PageView conforms to.
interface PageManager {
  displayError(error: string): void;
}

// Interface that LoginView conforms to.
interface LoginManager {
  updateLogin(token: string, escapedUsername: string): void;
  getUsername(): string;
  getAuthToken(): string;
}

// Interface that PostView conforms to.
interface PostManager {
  appendNewPost(
    post: Post,
    parent: Post | undefined,
    loggedInUser: string,
  ): void;
  clearPosts(): void;
  addPendingReply(reply: Post): void;
}

// Interface that ChannelView conforms to.
interface ChannelManager {
  getCurrentChannel(): Channel;
  deleteExistingChannel(
    selectedWorkspace: Workspace,
    channelToDelete: Channel,
    deleteChannelFromWorkspace: boolean,
  ): void;
  addNewChannel(
    selectedWorkspace: Workspace,
    newChannel: Channel,
    addChannelToWorkspace: boolean,
  ): void;
  clearChannels(): void;
  updateChannels(selectedWorkspace: Workspace): void;
}

// Interface that WorkspaceView conforms to.
interface WorkspaceManager {
  getSelectedWorkspace(): Workspace;
  deleteWorkspace(nameOfWorkspaceToDelete: string): void;
  addNewWorkspace(newWorkspace: Workspace): void;
  updateWorkspaces(allWorkspaces: Workspace[]): void;
}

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
export function main(): void {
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
  new AudioView();

  // Create a JSON schema validator.
  const Ajv = require("ajv");
  const ajv = new Ajv();

  // Add a listener for LoginEvents
  document.addEventListener(
    "loginEvent",
    function (evt: CustomEvent<LoginEvent>) {
      login(model, evt, ajv, loginView, pageView);
    },
  );

  // Add a listener for LogoutEvents
  document.addEventListener(
    "logoutEvent",
    function (evt: CustomEvent<LogoutEvent>) {
      logout(model, evt, loginView, pageView);
    },
  );

  // Add a listeners for getting/refreshing workspace and channel events
  document.addEventListener(
    "getWorkspacesAndChannelsEvent",
    function (evt: CustomEvent<GetWorkspacesAndChannelsEvent>) {
      getCurrentWorkspacesAndChannels(
        model,
        evt,
        ajv,
        loginView,
        pageView,
        workspaceView,
        channelView,
        postView,
      );
    },
  );
  document.addEventListener(
    "refreshWorkspacesAndChannelsEvent",
    function (evt: CustomEvent<RefreshWorkspacesAndChannelsEvent>) {
      getCurrentWorkspacesAndChannels(
        model,
        evt,
        ajv,
        loginView,
        pageView,
        workspaceView,
        channelView,
        postView,
      );
    },
  );

  // UpdatePostViewWhenUnselectPostEvent
  document.addEventListener(
    "updatePostViewWhenUnselectPostEvent",
    function (evt: CustomEvent<UpdatePostViewWhenUnselectPostEvent>) {
      const existingMessageSection = document.getElementById(
        "unique-id-for-message-section",
      );
      if (
        existingMessageSection != null &&
        existingMessageSection instanceof HTMLElement
      ) {
        // Delete the MessageSection component from the DOM body.
        existingMessageSection.remove();
      }

      // Add the MessageComponent to the bottom sidebar.
      const bottomSidebarEle = document.getElementById("bottom-sidebar");
      if (!(bottomSidebarEle instanceof HTMLElement)) {
        console.log("bottomSidebarEle is not an HTML element");
        return;
      } else {
        const newMessageSectionInBottomSideBar =
          document.createElement("message-section");
        newMessageSectionInBottomSideBar.id = "unique-id-for-message-section";
        bottomSidebarEle.appendChild(newMessageSectionInBottomSideBar);
      }

      postView.updateWhenUnselectPost();
    },
  );

  // Add a listener for WorkspaceUpdateChannelsEvents
  document.addEventListener(
    "updateChannelsEvent",
    function (evt: CustomEvent<UpdateChannelsEvent>) {
      updateChannels(
        model,
        evt,
        ajv,
        loginView,
        pageView,
        workspaceView,
        channelView,
        postView,
      );
    },
  );

  // Add a listener for GetPostsEvents
  document.addEventListener(
    "getPostsEvent",
    function (evt: CustomEvent<GetPostsEvent>) {
      getPosts(
        model,
        evt,
        ajv,
        loginView,
        pageView,
        workspaceView,
        channelView,
        postView,
      );
    },
  );

  // Add a listener for ClearPostsEvents
  document.addEventListener(
    "clearPostsEvent",
    function (evt: CustomEvent<ClearPostsEvent>) {
      clearPosts(model, evt, postView);
    },
  );

  // Add a listener for CreateChannelEvents
  document.addEventListener(
    "createChannelEvent",
    function (evt: CustomEvent<CreateChannelEvent>) {
      createChannel(
        model,
        evt,
        loginView,
        pageView,
        workspaceView,
        channelView,
      );
    },
  );

  // Add a listener for DeleteChannelEvents
  document.addEventListener(
    "deleteChannelEvent",
    function (evt: CustomEvent<DeleteChannelEvent>) {
      deleteChannel(
        model,
        evt,
        loginView,
        pageView,
        workspaceView,
        channelView,
        postView,
      );
    },
  );

  // Add a listener for CreateWorkspaceEvents
  document.addEventListener(
    "createWorkspaceEvent",
    function (evt: CustomEvent<CreateWorkspaceEvent>) {
      createWorkspace(model, evt, loginView, pageView, workspaceView);
    },
  );

  // Add a listener for DeleteWorkspaceEvents
  document.addEventListener(
    "deleteWorkspaceEvent",
    function (evt: CustomEvent<DeleteWorkspaceEvent>) {
      deleteWorkspace(model, evt, loginView, pageView, workspaceView, postView);
    },
  );

  // Add listeners for SSEs.
  document.addEventListener(
    "sseUpdateEvent",
    function (evt: CustomEvent<SSEUpdateEvent>) {
      handleServerUpdateEvent(evt, ajv, loginView, postView);
    },
  );

  // Add a listener for this user's newly sent messages and reactions.
  document.addEventListener(
    "sendMessageEvent",
    function (evt: CustomEvent<SendMessageEvent>) {
      const parentOfPost = postView.getPostToReplyToPath();
      sendNewMessage(
        model,
        evt,
        loginView,
        pageView,
        workspaceView,
        channelView,
        parentOfPost,
      );
    },
  );
  document.addEventListener(
    "sendReactionEvent",
    function (evt: CustomEvent<SendReactionEvent>) {
      sendNewReaction(model, evt, ajv, loginView, pageView);
    },
  );

  document.addEventListener(
    "updateMessageSectionWhenSelectPostEvent",
    function (evt: CustomEvent<UpdateMessageSectionWhenSelectPostEvent>) {
      pageView.updateMessageSectionWhenSelectPost(
        evt.detail.usernameOfPostToReplyTo,
      );
    },
  );

  slog.info("main: finished");
}

/**
 * Performs user authentication and updates the UI based on the login event.
 *
 * @param model     the database manager
 * @param evt       the custom event containing login details
 * @param ajv       the Ajv instance for validating the response
 * @param loginView the login manager
 * @param pageView  the page manager
 */
export function login(
  model: DatabaseManager,
  evt: CustomEvent<LoginEvent>,
  ajv: Ajv,
  loginView: LoginManager,
  pageView: PageManager,
): void {
  slog.info("login() beginning");
  let authToken: string;

  model
    .loginNewUser(evt.detail.username, process.env.AUTH_PATH)
    .then((response: any) => {
      // Validate response as a token string
      const valid = ajv.validate(TokenSchema, response);
      if (!valid) {
        slog.info("LoginEvent: Failed to validate response.");
        console.log(ajv.errors);
        throw new Error(`Internal Server Error: Could not validate user token`);
      }
      // Update the user's authentication token
      authToken = response.token;
      console.log("Got auth token: " + authToken);

      // Escape user input.
      const escapedUsername = escapeInput(evt.detail.username);

      // Update the UI.
      loginView.updateLogin(authToken, escapedUsername);
      return authToken;
    })
    .catch((error: Error) => {
      console.log(error.message);
      // Could not fetch from the given database
      if (error.message == "Failed to fetch") {
        pageView.displayError("Could not connect to the database");
      } else {
        pageView.displayError(error.message);
      }
    });
}

/**
 * Logs out the user, invalidates the authentication token, and updates the UI accordingly.
 *
 * @param model       the database manager
 * @param evt         the custom event triggering the logout process
 * @param loginView   the login manager
 * @param pageView    the page manager
 */
export function logout(
  model: DatabaseManager,
  evt: CustomEvent<LogoutEvent>,
  loginView: LoginManager,
  pageView: PageManager,
): void {
  slog.info("logout() beginning");

  model
    .logoutUser(process.env.AUTH_PATH, loginView.getAuthToken())
    .then((response: number) => {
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
}

/**
 * Gets the current and updated workspaces and channels in the given database.
 * Also tells the View to update the displayed UI with the updated data.
 *
 * @param model           the database manager
 * @param authToken       the authentication token
 * @param evt             the custom event that needs the updated data
 * @param ajv             the Ajv instance for validating the response
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 * @param channelView     the channel manager
 * @param postView        the post manager
 */
export function getCurrentWorkspacesAndChannels(
  model: DatabaseManager,
  evt: CustomEvent,
  ajv: Ajv,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
  channelView: ChannelManager,
  postView: PostManager,
): void {
  slog.info("getCurrentWorkspacesAndChannels() beginning");

  // Query all workspaces in database
  let wsPath = process.env.DATABASE_PATH + "/";
  console.log(
    "Path that is being fetched: ",
    process.env.DATABASE_HOST + wsPath,
  );

  let authToken = loginView.getAuthToken();
  model
    .getCol(wsPath, authToken)
    .then(async (result: JSON) => {
      // Check if the result is a JSON array
      if (!Array.isArray(result)) {
        throw new Error(`Internal Server Error: Could not validate workspace`);
      }
      let allWorkspaces: Workspace[] = [];
      for (let workspace of result) {
        // Validate the workspace from the query
        const valid = ajv.validate(WorkspaceChannelSchema, workspace);
        if (!valid) {
          slog.info(
            "getCurrentWorkspacesAndChannels: Failed to validate response.",
          );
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
                slog.info(
                  "getCurrentWorkspacesAndChannels: Failed to validate response.",
                );
                console.log(ajv.errors);
                throw new Error(
                  `Internal Server Error: Could not validate channel`,
                );
              }

              // Add channel to workspace
              const splitPath = channel.path.split("/");
              const channelName = splitPath[splitPath.length - 1];
              console.log(
                "getCol: returned workspace channel name:",
                channelName,
              );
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
        slog.info(
          "main: getCurrentWorkspacesAndChannels(): updating workspaces and clearing channels/posts.",
        );
      }
      workspaceView.updateWorkspaces(allWorkspaces);
      channelView.clearChannels();
      model.closeConnection();
      postView.clearPosts();
    })
    .catch((error: Error) => {
      console.log(error.message);
      pageView.displayError(error.message);
    });
}

/**
 * Updates the list of channels in the workspace.
 *
 * @param model           the database manager
 * @param evt             the custom event containing information about channel updates
 * @param ajv             the Ajv instance for validating the response
 * @param loginView       the login manager
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 * @param channelView     the channel manager
 * @param postView        the post manager
 */
export function updateChannels(
  model: DatabaseManager,
  evt: CustomEvent<UpdateChannelsEvent>,
  ajv: Ajv,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
  channelView: ChannelManager,
  postView: PostManager,
): void {
  slog.info("updateChannels() beginning");

  const path =
    process.env.DATABASE_PATH + "/" + workspaceView.getSelectedWorkspace().name;
  model
    .getCol(path, loginView.getAuthToken())
    .then(() => {
      console.log("updateChannelsEvent", evt);

      // Update the UI.
      channelView.updateChannels(evt.detail.currWorkspace);
    })
    .catch((error: Error) => {
      const newRefreshEvent = new CustomEvent(
        "refreshWorkspacesAndChannelsEvent",
        { detail: {} },
      );
      getCurrentWorkspacesAndChannels(
        model,
        newRefreshEvent,
        ajv,
        loginView,
        pageView,
        workspaceView,
        channelView,
        postView,
      );
      console.log(error.message);
      pageView.displayError(error.message);
    });
}

/**
 * Retrieves and displays posts for the specified channel.
 *
 * @param model           the database manager
 * @param evt             the custom event containing information about channel updates
 * @param ajv             the Ajv instance for validating the response
 * @param loginView       the login manager
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 * @param channelView     the channel manager
 * @param postView        the post manager
 */
export function getPosts(
  model: DatabaseManager,
  evt: CustomEvent<GetPostsEvent>,
  ajv: Ajv,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
  channelView: ChannelManager,
  postView: PostManager,
): void {
  slog.info("getPosts() beginning");

  let path =
    process.env.DATABASE_PATH +
    "/" +
    workspaceView.getSelectedWorkspace().name +
    "/channels/" +
    channelView.getCurrentChannel().name +
    "/posts/";
  let authToken = loginView.getAuthToken();
  model
    .getCol(path, authToken)
    .then(() => {
      model.closeConnection();
      postView.clearPosts();
      model.subscribeCol(path, authToken);
    })
    .catch((error: Error) => {
      const newRefreshEvent = new CustomEvent(
        "refreshWorkspacesAndChannelsEvent",
        { detail: {} },
      );
      getCurrentWorkspacesAndChannels(
        model,
        newRefreshEvent,
        ajv,
        loginView,
        pageView,
        workspaceView,
        channelView,
        postView,
      );
      console.log(error.message);
      pageView.displayError(error.message);
    });
}

/**
 * Clears and removes all posts from the UI for the specified channel.
 *
 * @param model           the database manager
 * @param evt             the custom event for clearing posts
 * @param postView        the post manager
 */
export function clearPosts(
  model: DatabaseManager,
  evt: CustomEvent<ClearPostsEvent>,
  postView: PostManager,
): void {
  console.log("clearPosts() beginning");
  model.closeConnection();
  postView.clearPosts();
}

/**
 * Creates a new channel based on the provided event and updates the UI accordingly.
 *
 * @param model           the database manager
 * @param evt             the custom event containing information about creating a channel
 * @param loginView       the login manager
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 * @param channelView     the channel manager
 */
export function createChannel(
  model: DatabaseManager,
  evt: CustomEvent<CreateChannelEvent>,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
  channelView: ChannelManager,
) {
  console.log("createChannel() beginning");

  // Create the appropriate path to the channel
  let currWorkspace = workspaceView.getSelectedWorkspace();
  if (currWorkspace.name == "") {
    pageView.displayError(
      `No workspace is selected. Please select a workspace before creating a channel`,
    );
    return;
  }
  let path =
    process.env.DATABASE_PATH +
    "/" +
    currWorkspace.name +
    "/channels/" +
    evt.detail.channelName;

  let authToken = loginView.getAuthToken();

  // Call PUT on model to create a channel
  model
    .putDoc(path, authToken)
    .then((responseCode: number) => {
      // A new workspace/channel was successfully created
      if (responseCode == 201) {
        slog.info(
          "main(): CreateChannelListener: channel successfully created.",
        );
      } else if (responseCode == 200) {
        // The workspace/channel already existed
        throw new Error(`Channel already exists.`);
      } else {
        // Another error occurred from the database
        throw new Error(`Internal Server Error: Channel could not be created.`);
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
            let newChannel: Channel = {
              name: evt.detail.channelName,
              posts: [],
            };
            channelView.addNewChannel(currWorkspace, newChannel, true);
          } else {
            throw new Error(
              `Internal Server Error: Collection "posts" could not be created for new channel.`,
            );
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
}

/**
 * Deletes a channel based on the provided event and updates the UI accordingly.
 *
 * @param model           the database manager
 * @param evt             the custom event containing information about deleting a channel
 * @param loginView       the login manager
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 * @param channelView     the channel manager
 * @param postView        the post manager
 */
export function deleteChannel(
  model: DatabaseManager,
  evt: CustomEvent<DeleteChannelEvent>,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
  channelView: ChannelManager,
  postView: PostManager,
) {
  console.log("deleteChannel() beginning");

  // Create the appropriate path to the channel
  let currWorkspace = workspaceView.getSelectedWorkspace();
  if (currWorkspace.name == "") {
    pageView.displayError(
      `No workspace is selected. Please select a workspace before deleting a channel`,
    );
    return;
  }
  let path =
    process.env.DATABASE_PATH +
    "/" +
    currWorkspace.name +
    "/channels/" +
    evt.detail.channelName;

  // Call DELETE on the given channel
  model
    .deleteDoc(path, loginView.getAuthToken())
    .then((responseCode: number) => {
      // A new workspace/channel was successfully created
      if (responseCode == 204) {
        slog.info(
          "main(): DeleteChannelListener: channel successfully deleted.",
        );
      } else if (responseCode == 404) {
        // The workspace/channel already existed
        throw new Error(`Channel for a DELETE request did not exist.`);
      } else if (responseCode == 401) {
        throw new Error(
          `DELETE on this channel is unauthorized, because the user is logged out.`,
        );
      } else {
        // Another error occurred from the database
        throw new Error(`Internal Server Error: Channel could not be deleted.`);
      }
    })
    .then(() => {
      let existingChannel: Channel = {
        name: evt.detail.channelName,
        posts: [],
      };
      channelView.deleteExistingChannel(currWorkspace, existingChannel, true);
      model.closeConnection();
      postView.clearPosts();

      const channelBanner = document.getElementById("channel-banner");

      if (!(channelBanner instanceof HTMLElement)) {
        slog.info("channelBanner is not an HTML element");
        throw new Error("channelBanner is not an HTMLElement");
      }

      channelBanner.textContent = "";
    })
    .catch((error: Error) => {
      console.log(error.message);
      pageView.displayError(error.message);
    });
}

/**
 * Creates a new workspace based on the provided event and updates the UI accordingly.
 *
 * @param model           the database manager
 * @param evt             the custom event containing information about creating a workspace
 * @param loginView       the login manager
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 */
export function createWorkspace(
  model: DatabaseManager,
  evt: CustomEvent<CreateWorkspaceEvent>,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
): void {
  console.log("createWorkspace() beginning");

  // Create the appropriate path to the workspace
  let path = process.env.DATABASE_PATH + "/" + evt.detail.workspaceName;

  // Call PUT on model to create a channel
  model
    .putDoc(path, loginView.getAuthToken())
    .then((responseCode: number) => {
      // A new workspace/channel was successfully created
      if (responseCode == 201) {
        slog.info(
          "main(): CreateWorkspaceListener: workspace successfully created.",
        );
      } else if (responseCode == 200) {
        // The workspace/channel already existed
        throw new Error(`Workspace already exists.`);
      } else if (responseCode == 401) {
        // 401 Unauthorized "Missing or invalid bearer token"
        // Source: from http://localhost:8318/swagger/#/Documents/putDocument
        throw new Error(
          `An issue with authorization occurred, so it was impossible to create the workspace`,
        );
      } else if (responseCode == 404) {
        // 404 Containing Collection Not Found "Collection does not exist"
        // Source: from http://localhost:8318/swagger/#/Documents/putDocument
        throw new Error(`Database does not exist!`);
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
        .putCol(colPath, loginView.getAuthToken())
        .then((responseCode: number) => {
          // A new collection was not successfully created
          if (responseCode == 201) {
            // Create a new workspace object
            let newWorkspace: Workspace = {
              name: evt.detail.workspaceName,
              channels: [],
            };
            workspaceView.addNewWorkspace(newWorkspace);
          } else {
            throw new Error(
              `Internal Server Error: Collection "channels" could not be created for new workspace.`,
            );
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
}

/**
 * Deletes a workspace based on the provided event and updates the UI accordingly.
 *
 * @param model           the database manager
 * @param evt             the custom event containing information about deleting a workspace
 * @param loginView       the login manager
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 * @param postView        the post manager
 */
export function deleteWorkspace(
  model: DatabaseManager,
  evt: CustomEvent<DeleteWorkspaceEvent>,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
  postView: PostManager,
): void {
  console.log("deleteWorkspace() beginning");

  // Create the appropriate path to the workspace
  let path = process.env.DATABASE_PATH + "/" + evt.detail.workspaceName;

  // Call PUT on model to create a channel
  model
    .deleteDoc(path, loginView.getAuthToken())
    .then((responseCode: number) => {
      // A new workspace/channel was successfully created
      if (responseCode == 204) {
        slog.info(
          "main(): DeleteWorkspaceListener: workspace with the name " +
            evt.detail.workspaceName +
            " successfully deleted.",
        );
      } else if (responseCode == 401) {
        // User not authorized
        throw new Error(
          `An issue with authorization occurred, so it was impossible to delete the workspace with name ` +
            evt.detail.workspaceName +
            `.`,
        );
      } else if (responseCode == 404) {
        // The workspace/channel did NOT exist
        throw new Error(
          `Workspace with the name ` +
            evt.detail.workspaceName +
            ` did not exist when you made an attempt to delete it.`,
        );
      } else {
        // Another error occurred from the database
        throw new Error(
          `Internal Server Error: Workspace could not be deleted.`,
        );
      }
    })
    .then(() => {
      // Clear the posts and close the SSE connection if the current workspace was deleted
      if (
        workspaceView.getSelectedWorkspace().name == evt.detail.workspaceName
      ) {
        model.closeConnection();
        postView.clearPosts();
      }
      // Need to update the workspaceView object's list of workspaces
      workspaceView.deleteWorkspace(evt.detail.workspaceName);

      const wsBanner = document.getElementById("workspace-name-info");
      const channelBanner = document.getElementById("channel-banner");

      if (!(wsBanner instanceof HTMLElement)) {
        slog.info("wsBanner is not an HTML element");
        throw new Error("wsBanner is not an HTML Element");
      }

      if (!(channelBanner instanceof HTMLElement)) {
        slog.info("channelBanner is not an HTML element");
        throw new Error("channelBanner is not an HTMLElement");
      }

      wsBanner.textContent = "";
      channelBanner.textContent = "";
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
 * @param evt         the custom event for SSE updates
 * @param ajv         the Ajv instance for validating the response
 * @param loginView   the login manager
 * @param postView    the post manager
 */
export function handleServerUpdateEvent(
  evt: CustomEvent<SSEUpdateEvent>,
  ajv: Ajv,
  loginView: LoginManager,
  postView: PostManager,
): void {
  slog.info("handleServerUpdateEvent() beginning");

  // evt.detail.JSONdata has the "doc", "meta", "path" fields.
  let data = evt.detail.JSONdata;

  // Validate the event data's JSON object.
  const valid = ajv.validate(PostSchema, data);
  if (!valid) {
    slog.info("handleServerUpdateEvent: Failed to validate response.");
    console.log(ajv.errors);
    return;
  }

  let postParent: string;

  // Check if the post has the parent attribute
  if (data.doc.hasOwnProperty("parent")) {
    postParent = data.doc.parent; // The post is a reply
  } else {
    postParent = "";
  }

  // Convert reactions object to a Map.
  let msgReactions = new Map<string, string[]>();
  if (data.doc.reactions) {
    msgReactions = new Map(Object.entries(data.doc.reactions));
  }

  // Pre-process undefined reactions to empty arrays.
  let allReactions = ["smile", "frown", "like", "celebrate"];
  for (let reaction of allReactions) {
    if (!msgReactions.has(reaction)) {
      msgReactions.set(reaction, []);
    }
  }

  // Get the current user
  const loggedInUser = loginView.getUsername();

  // Check if the updated post already exists
  let updatedPost: HTMLElement | null = document.getElementById(data.path);

  if (!(updatedPost instanceof HTMLLIElement)) {
    /*
    Post doesn't exist yet, the update was for a new post.
    If there is no parent, create a new top-level post. 
    */

    // Create a new post
    let newPost: Post = {
      path: data.path,
      msgContent: data.doc.msg,
      user: data.meta.createdBy,
      time: data.meta.createdAt,
      parent: postParent,
      children: [],
      level: 0,
      reactions: msgReactions,
    };

    if (postParent == "") {
      postView.appendNewPost(newPost, undefined, loggedInUser);
    } else {
      // Look for the reply's parent
      let parent = document.getElementById(postParent);
      if (!(parent instanceof HTMLLIElement)) {
        // Parent has not been displayed yet
        console.log(
          "handleSSEUpdates(): Parent of reply: ",
          data.path,
          " does not exist yet.",
        );
        // Store the reply to display once its parent is displayed
        postView.addPendingReply(newPost);
      } else {
        // Parent exists, display new reply under it
        const newReplyEvent = new CustomEvent("displayNewReplyEvent", {
          detail: { reply: newPost },
        });
        parent.dispatchEvent(newReplyEvent);
      }
    }
  } else {
    // Post already exists, the update was for a reaction
    const newReactionEvent = new CustomEvent("updateReactionEvent", {
      detail: {
        reactions: msgReactions,
        currUser: loggedInUser,
      },
    });

    // Find the original post component to send the reaction event to
    const updatedPostChild = updatedPost.children[0];
    if (!(updatedPostChild instanceof PostComponent)) {
      console.log("updatedPostChild is NOT a PostComponent");
      throw new Error(
        `New reaction event: Could not find the original post element!`,
      );
    }

    const updatedPostPostElem = updatedPostChild.getPostElem();
    if (!(updatedPostPostElem instanceof HTMLElement)) {
      console.log("updatedPostPostElem is NOT a HTMLElement");
      throw new Error(
        `New reaction event: Could not find the original post element!`,
      );
    }

    updatedPostPostElem.dispatchEvent(newReactionEvent);
  }
}

/**
 * Creates a new post message in the database, and updates the view.
 *
 * @param model           the database manager
 * @param authToken       the authentication token
 * @param evt             the custom event containing data to POST the user's sent message
 * @param pageView        the page manager
 * @param workspaceView   the workspace manager
 * @param channelView     the channel manager
 */
export function sendNewMessage(
  model: DatabaseManager,
  evt: CustomEvent<SendMessageEvent>,
  loginView: LoginManager,
  pageView: PageManager,
  workspaceView: WorkspaceManager,
  channelView: ChannelManager,
  parentOfPost: string,
): void {
  slog.info("sendNewMessage() beginning");

  // Create the path to the post
  let workspaceName = workspaceView.getSelectedWorkspace().name;
  let channelName = channelView.getCurrentChannel().name;
  let path =
    process.env.DATABASE_PATH +
    "/" +
    workspaceName +
    "/channels/" +
    channelName +
    "/posts/";

  // const parentOfPost = evt.detail.parent;

  // Request model to send a new post to the database
  model
    .postDoc(path, loginView.getAuthToken(), evt.detail.msg, parentOfPost)
    .then((responseCode: number) => {
      // A new workspace/channel was successfully created
      if (responseCode == 201) {
        slog.info(
          "main(): sendNewMessage: with message " +
            evt.detail.msg +
            " successfully created.",
        );
      } else if (responseCode == 401) {
        // User not authorized
        throw new Error(
          `An issue with authorization occurred, so it was impossible to create a post.`,
        );
      } else if (responseCode == 404) {
        // The database did NOT exist
        throw new Error(`The database was not found.`);
      } else {
        // Another error occurred from the database
        console.log("Error: response code is ", responseCode);
        throw new Error(`Internal Server Error: Post could not be created.`);
      }
    })
    .catch((error: Error) => {
      console.log(error.message);
      pageView.displayError(error.message);
    });
}

/**
 * Sends the user's reaction. Modifies the reacted post.
 *
 * @param model       the database manager
 * @param authToken   the authentication token
 * @param evt         the custom event containing data to PATCH the user's reaction
 * @param ajv         the Ajv instance for validating the response
 * @param loginView
 * @param pageView    the page manager
 */
export function sendNewReaction(
  model: DatabaseManager,
  evt: CustomEvent<SendReactionEvent>,
  ajv: Ajv,
  loginView: LoginManager,
  pageView: PageManager,
): void {
  slog.info("main: sendNewReaction() beginning");

  let docPath = process.env.DATABASE_PATH + evt.detail.path;
  let jsonPath = "/reactions/" + evt.detail.reaction;
  let username = loginView.getUsername();

  // JSONpath is the 4th argument of patchDoc
  // inside the post document's "doc" field. /reactions/frown
  model
    .patchDoc(
      docPath,
      loginView.getAuthToken(),
      evt.detail.op,
      jsonPath,
      username,
    )
    .then((result: any) => {
      // Validate the PATCH result.
      const valid = ajv.validate(PatchResponseSchema, result);
      if (!valid) {
        slog.info("sendNewReaction: Failed to validate response.");
        console.log(ajv.errors);
        throw new Error(`Internal Server Error: Could not validate result`);
      }

      if (result.patchFailed) {
        throw new Error(result.message);
      }
    })
    .catch((error: Error) => {
      console.log(error.message);
      pageView.displayError(error.message);
    });
}

/**
 *
 */
export function escapeInput(input: string): string {
  const sanitizeMap: { [key: string]: string } = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#x27;",
    "/": "&#x2F;",
  };
  return input.replace(/[&<>"'/]/gi, (match) => sanitizeMap[match]);
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();
});
