import { test, expect, jest } from "@jest/globals";
import { LoginEvent, LogoutEvent } from "../src/views/loginView";
import {
  Workspace,
  CreateWorkspaceEvent,
  UpdateChannelsEvent,
  ClearPostsEvent,
  DeleteWorkspaceEvent,
} from "../src/views/workspaceView";
import { SendMessageEvent } from "../src/views/pageView";
import {
  Channel,
  CreateChannelEvent,
  GetPostsEvent,
  DeleteChannelEvent,
} from "../src/views/channelView";
import { Post, SendReactionEvent } from "../src/views/postView";
import { SSEUpdateEvent } from "../src/model";
import {
  login,
  logout,
  getCurrentWorkspacesAndChannels,
  updateChannels,
  getPosts,
  clearPosts,
  createChannel,
  deleteChannel,
  createWorkspace,
  deleteWorkspace,
  handleServerUpdateEvent,
  sendNewMessage,
  sendNewReaction,
} from "../src/main";

/**
 * A dummy version of a model. This is used to test main.
 */
class ModelDummy {
  private currConnection: boolean = false;

  constructor() {}

  // Opens a connection
  subscribeCol(path: string, authToken: string): void {
    if (path != "" && authToken != "") {
      this.currConnection = true;
    }
  }

  // Closes the current connection
  closeConnection(): void {
    this.currConnection = false;
  }

  // Logs in a new user
  loginNewUser(username: string, authPath: string): Promise<any> {
    return new Promise((resolve, reject) => {
      if (username == "fail") {
        resolve({});
      } else if (username == "undefined") {
        resolve(undefined);
      } else if (username != "" && authPath != "") {
        resolve({ token: "newAuthToken" });
      } else {
        reject(new Error("Failed to fetch"));
      }
    });
  }

  // Logs out the current user
  logoutUser(authPath: string, authToken: string): Promise<number> {
    return new Promise((resolve, reject) => {
      if (authToken == "bad request") {
        resolve(400);
      } else if (authToken == "unauth") {
        resolve(401);
      } else if (authPath != "" && authToken != "") {
        resolve(204);
      } else {
        reject(new Error("Bad request"));
      }
    });
  }

  // Returns a post response
  postDoc(
    path: string,
    authToken: string,
    msg: string,
    parent: string,
  ): Promise<number> {
    return new Promise((resolve, reject) => {
      if (msg == "bad request") {
        resolve(400);
      } else if (msg == "unauth") {
        resolve(401);
      } else if (msg == "not found") {
        resolve(404);
      } else if (path != "" && authToken != "" && parent != "") {
        resolve(201);
      } else {
        reject(new Error("Bad request"));
      }
    });
  }

  // Returns a patch response
  patchDoc(
    path: string,
    authToken: string,
    op: string,
    jsonPath: string,
    jsonValue: string,
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      if (op == "fail") {
        resolve({});
      } else if (op == "patchfail") {
        resolve({
          uri: "dummy",
          patchFailed: true,
          message: "dummy",
        });
      } else if (
        path != "" &&
        authToken != "" &&
        op != "" &&
        jsonPath != "" &&
        jsonValue != ""
      ) {
        resolve({
          uri: "dummy",
          patchFailed: false,
          message: "dummy",
        });
      } else {
        reject(new Error("Bad request"));
      }
    });
  }

  // Returns a delete response
  deleteDoc(path: string, authToken: string): Promise<number> {
    return new Promise((resolve, reject) => {
      if (authToken == "bad request") {
        resolve(400);
      } else if (authToken == "unauth") {
        resolve(401);
      } else if (authToken == "not found") {
        resolve(404);
      } else if (path != "" && authToken != "") {
        resolve(204);
      } else {
        reject(new Error("Bad request"));
      }
    });
  }

  // Returns a document put response
  putDoc(path: string, authToken: string): Promise<number> {
    return new Promise((resolve, reject) => {
      if (authToken == "bad request") {
        resolve(400);
      } else if (authToken == "unauth") {
        resolve(401);
      } else if (authToken == "not found") {
        resolve(404);
      } else if (authToken == "already exists") {
        resolve(200);
      } else if (path != "" && authToken != "") {
        resolve(201);
      } else {
        reject(new Error("Bad request"));
      }
    });
  }

  // Returns a collection put response
  putCol(path: string, authToken: string): Promise<number> {
    return new Promise((resolve, reject) => {
      if (authToken == "col bad request") {
        resolve(400);
      } else if (path != "" && authToken != "") {
        resolve(201);
      } else {
        reject(new Error("Bad request"));
      }
    });
  }

  // Returns a collection query response
  getCol(path: string, authToken: string): Promise<any> {
    return new Promise((resolve, reject) => {
      if (authToken == "not array") {
        resolve({ goofy: "self" });
      } else if (authToken == "invalid") {
        resolve([{ goofy: "self" }]);
      } else if (
        path == "undefined/tring/channels/" &&
        authToken == "col invalid"
      ) {
        resolve([
          {
            path: "string",
            doc: {
              additionalProp1: "string",
              additionalProp2: "string",
              additionalProp3: "string",
            },
            meta: {
              createdAt: 0,
              createdBy: "string",
              lastModifiedAt: 0,
              lastModifiedBy: "string",
            },
          },
          { goofy: "self" },
        ]);
      } else if (path != "" && authToken != "") {
        resolve([
          {
            path: "string",
            doc: {
              additionalProp1: "string",
              additionalProp2: "string",
              additionalProp3: "string",
            },
            meta: {
              createdAt: 0,
              createdBy: "string",
              lastModifiedAt: 0,
              lastModifiedBy: "string",
            },
          },
        ]);
      } else {
        reject(new Error("Bad request"));
      }
    });
  }

  // Returns the current connection status
  getConnection(): boolean {
    return this.currConnection;
  }
}

/**
 * A dummy version of a pageView. This is used to test main.
 */
class PageViewDummy {
  constructor() {}

  // Logs the given error
  displayError(error: string): void {
    console.log("DISPLAYING ERROR: ", error);
  }
}

/**
 * A dummy version of a loginView. This is used to test main.
 */
class LoginViewDummy {
  private username: string = "Dummy";
  private authToken: string = "DummyAuth";

  constructor() {}

  // Stores an auth token
  updateLogin(token: string, escapedUsername: string): void {
    this.username = escapedUsername;
    this.authToken = token;
  }

  // Returns the current user
  getUsername(): string {
    return this.username;
  }

  // Returns the current user's auth token
  getAuthToken(): string {
    return this.authToken;
  }
}

/**
 * A dummy version of a postView. This is used to test main.
 */
class PostViewDummy {
  private posts: Post[] = [];
  private pendingReplies: Post[] = [];

  constructor() {}

  // Adds a new post
  appendNewPost(
    post: Post,
    parent: Post | undefined,
    loggedInUser: string,
  ): void {
    if (parent) {
      post.parent = parent.path;
    }
    if (loggedInUser != "") {
      this.posts.push(post);
    }
  }

  // Empties the current posts
  clearPosts(): void {
    this.posts = [];
    this.pendingReplies = [];
  }

  // Adds a post to pendingReplies
  addPendingReply(reply: Post): void {
    this.pendingReplies.push(reply);
  }

  // Returns the current posts
  getPosts(): Post[] {
    return this.posts;
  }
}

/**
 * A dummy version of a channelView. This is used to test main.
 */
class ChannelViewDummy {
  private channels: Channel[] = [];
  private currChannel: Channel = { name: "Dummy", posts: [] };

  // Overwrites the current channels
  updateChannels(selectedWorkspace: Workspace): void {
    this.channels = selectedWorkspace.channels;
  }

  // Adds one channel
  addNewChannel(
    selectedWorkspace: Workspace,
    newChannel: Channel,
    addChannelToWorkspace: boolean,
  ): void {
    this.channels.push(newChannel);
    if (addChannelToWorkspace) {
      selectedWorkspace.channels.push(newChannel);
    }
  }

  // Deletes the given channel
  deleteExistingChannel(
    selectedWorkspace: Workspace,
    channelToDelete: Channel,
    deleteChannelFromWorkspace: boolean,
  ): void {
    if (deleteChannelFromWorkspace) {
      for (let i = 0; i < selectedWorkspace.channels.length; i++) {
        if (selectedWorkspace.channels[i].name === channelToDelete.name) {
          selectedWorkspace.channels.splice(i, 1);
        }
      }
    }
    let idx = this.channels.indexOf(channelToDelete);
    if (idx >= 0) {
      this.channels.splice(idx, 1);
    }
  }

  // Empties the current channels
  clearChannels(): void {
    this.currChannel = { name: "Dummy", posts: [] };
    this.channels = [];
  }

  // Returns the current channel
  getCurrentChannel(): Channel {
    return this.currChannel;
  }
}

/**
 * A dummy version of a workspaceView. This is used to test main.
 */
class WorkspaceViewDummy {
  private workspaces: Workspace[] = [];
  private currWorkspace: Workspace = { name: "Dummy", channels: [] };

  constructor() {}

  // Overwrites the current workspaces
  updateWorkspaces(allWorkspaces: Workspace[]): void {
    this.workspaces = allWorkspaces;
  }

  // Gets the current workspace
  getSelectedWorkspace(): Workspace {
    return this.currWorkspace;
  }

  // Adds one workspace
  addNewWorkspace(newWorkspace: Workspace): void {
    this.workspaces.push(newWorkspace);
  }

  // Deletes one workspace
  deleteWorkspace(nameOfWorkspaceToDelete: string): void {
    for (let i = this.workspaces.length - 1; i >= 0; i--) {
      if (this.workspaces[i].name === nameOfWorkspaceToDelete) {
        this.workspaces.splice(i, 1);
      }
    }
  }

  // Sets the current workspace
  setCurrWorkspace(currWorkspace: Workspace): void {
    this.currWorkspace = currWorkspace;
  }
}

const model = new ModelDummy();
const loginView = new LoginViewDummy();
const channelView = new ChannelViewDummy();
const workspaceView = new WorkspaceViewDummy();

const Ajv = require("ajv");
const ajv = new Ajv();

test("clearPosts", async () => {
  let postView = new PostViewDummy();

  const testEvent = new CustomEvent(
    "clearPostsEvent",
    {},
  ) as CustomEvent<ClearPostsEvent>;
  const testPost = {
    path: "test",
    msgContent: "test",
    user: "test",
    time: 10,
    parent: "",
    children: [],
    level: 0,
    reactions: new Map<string, string[]>(),
  };
  model.subscribeCol("dummy", "dummy");
  postView.appendNewPost(testPost, undefined, "user");
  clearPosts(model, testEvent, postView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(model.getConnection()).toBe(false);
  expect(postView.getPosts().length).toBe(0);
});

test("1. login success", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("loginEvent", {
    detail: { username: "zach" },
  }) as CustomEvent<LoginEvent>;

  login(model, testEvent, ajv, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(loginView.getAuthToken()).toBe("newAuthToken");
});

test("2. login undefined", async () => {
  const pageView = new PageViewDummy();
  const loginView = new LoginViewDummy();

  const testEvent = new CustomEvent("loginEvent", {
    detail: { username: "undefined" },
  }) as CustomEvent<LoginEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  login(model, testEvent, ajv, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. login fetch failed", async () => {
  const pageView = new PageViewDummy();
  const loginView = new LoginViewDummy();

  const testEvent = new CustomEvent("loginEvent", {
    detail: { username: "" },
  }) as CustomEvent<LoginEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  login(model, testEvent, ajv, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. login invalid", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("loginEvent", {
    detail: { username: "fail" },
  }) as CustomEvent<LoginEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  login(model, testEvent, ajv, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalled();
});

test("1. send new reaction success", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("sendReactionEvent", {
    detail: {
      path: "DummyPath",
      op: "ArrayAdd",
      reaction: "smile",
    },
  }) as CustomEvent<SendReactionEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  sendNewReaction(model, testEvent, ajv, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(0);
});

test("2. send new reaction invalid response", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("sendReactionEvent", {
    detail: {
      path: "dummy",
      op: "fail",
      reaction: "smile",
    },
  }) as CustomEvent<SendReactionEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  sendNewReaction(model, testEvent, ajv, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. send new reaction patchFailed", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("sendReactionEvent", {
    detail: {
      path: "dummy",
      op: "patchfail",
      reaction: "smile",
    },
  }) as CustomEvent<SendReactionEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  sendNewReaction(model, testEvent, ajv, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("1. send new message success", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("sendMessageEvent", {
    detail: {
      msg: "hello",
    },
  }) as CustomEvent<SendMessageEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  sendNewMessage(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    "parent",
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(0);
});

test("2. send new message unauth", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("sendMessageEvent", {
    detail: {
      msg: "unauth",
    },
  }) as CustomEvent<SendMessageEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  sendNewMessage(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    "parent",
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. send new message db not found", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("sendMessageEvent", {
    detail: {
      msg: "not found",
    },
  }) as CustomEvent<SendMessageEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  sendNewMessage(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    "parent",
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("4. send new message bad request", async () => {
  const pageView = new PageViewDummy();
  const testEvent = new CustomEvent("sendMessageEvent", {
    detail: {
      msg: "bad request",
    },
  }) as CustomEvent<SendMessageEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  sendNewMessage(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    "parent",
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("1. SSE update new top-level post", async () => {
  let postView = new PostViewDummy();

  const testEvent = new CustomEvent("sseUpdateEvent", {
    detail: {
      JSONdata: {
        path: "dummy/path",
        doc: {
          msg: "",
        },
        meta: {
          createdAt: 10,
          createdBy: "zach",
          lastModifiedAt: 10,
          lastModifiedBy: "zach",
        },
      },
    },
  }) as CustomEvent<SSEUpdateEvent>;

  const spy = jest.spyOn(postView, "appendNewPost");

  handleServerUpdateEvent(testEvent, ajv, loginView, postView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. SSE update new pending reply", async () => {
  let postView = new PostViewDummy();

  const testEvent = new CustomEvent("sseUpdateEvent", {
    detail: {
      JSONdata: {
        path: "dummy/path",
        doc: {
          msg: "",
          parent: "does not exist",
          reactions: {
            smile: ["amy"],
          },
        },
        meta: {
          createdAt: 10,
          createdBy: "zach",
          lastModifiedAt: 10,
          lastModifiedBy: "zach",
        },
      },
    },
  }) as CustomEvent<SSEUpdateEvent>;

  const spy = jest.spyOn(postView, "addPendingReply");

  handleServerUpdateEvent(testEvent, ajv, loginView, postView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. SSE update invalid request", async () => {
  let postView = new PostViewDummy();
  const testEvent = new CustomEvent("sseUpdateEvent", {
    detail: {
      JSONdata: {
        msg: "goofy lookin request",
      },
    },
  }) as CustomEvent<SSEUpdateEvent>;

  const spy = jest.spyOn(postView, "appendNewPost");

  handleServerUpdateEvent(testEvent, ajv, loginView, postView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(0);
});

test("1. delete workspace success", async () => {
  let pageView = new PageViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("success", "zach");

  const testEvent = new CustomEvent("deleteWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteWorkspaceEvent>;

  const spy = jest.spyOn(workspaceView, "deleteWorkspace");

  deleteWorkspace(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. delete workspace unauth", async () => {
  let pageView = new PageViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("unauth", "zach");

  const testEvent = new CustomEvent("deleteWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  deleteWorkspace(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. delete workspace not found", async () => {
  let pageView = new PageViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("not found", "zach");

  const testEvent = new CustomEvent("deleteWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  deleteWorkspace(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("4. delete workspace bad request", async () => {
  let pageView = new PageViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("bad request", "zach");

  const testEvent = new CustomEvent("deleteWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  deleteWorkspace(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("5. delete workspace current workspace", async () => {
  let pageView = new PageViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let model = new ModelDummy();

  loginView.updateLogin("zach", "zach");

  let dummyWorkspace: Workspace = { name: "dummy", channels: [] };
  workspaceView.setCurrWorkspace(dummyWorkspace);

  const testEvent = new CustomEvent("deleteWorkspaceEvent", {
    detail: {
      workspaceName: "dummy",
    },
  }) as CustomEvent<DeleteWorkspaceEvent>;

  const spy1 = jest.spyOn(model, "closeConnection");
  const spy2 = jest.spyOn(postView, "clearPosts");

  deleteWorkspace(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy1).toBeCalledTimes(1);
  expect(spy2).toBeCalledTimes(1);
});

test("1. create workspace success", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("zach", "zach");

  const testEvent = new CustomEvent("createWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateWorkspaceEvent>;

  const spy = jest.spyOn(workspaceView, "addNewWorkspace");

  createWorkspace(model, testEvent, loginView, pageView, workspaceView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. create workspace bad request", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("bad request", "zach");

  const testEvent = new CustomEvent("createWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createWorkspace(model, testEvent, loginView, pageView, workspaceView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. create workspace already exists", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("already exists", "zach");

  const testEvent = new CustomEvent("createWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createWorkspace(model, testEvent, loginView, pageView, workspaceView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("4. create workspace unauth", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("unauth", "zach");

  const testEvent = new CustomEvent("createWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createWorkspace(model, testEvent, loginView, pageView, workspaceView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("5. create workspace not found", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("not found", "zach");

  const testEvent = new CustomEvent("createWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createWorkspace(model, testEvent, loginView, pageView, workspaceView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("6. create workspace collection bad request", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("col bad request", "zach");

  const testEvent = new CustomEvent("createWorkspaceEvent", {
    detail: {
      workspaceName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateWorkspaceEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createWorkspace(model, testEvent, loginView, pageView, workspaceView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("1. delete channel success", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  let postView = new PostViewDummy();
  loginView.updateLogin("zach", "zach");

  const testEvent = new CustomEvent("deleteChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteChannelEvent>;

  const spy = jest.spyOn(channelView, "deleteExistingChannel");

  deleteChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. delete channel not found", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  let postView = new PostViewDummy();
  loginView.updateLogin("not found", "zach");

  const testEvent = new CustomEvent("deleteChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  deleteChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. delete channel unauth", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  let postView = new PostViewDummy();
  loginView.updateLogin("unauth", "zach");

  const testEvent = new CustomEvent("deleteChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  deleteChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("4. delete channel bad request", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  let postView = new PostViewDummy();
  loginView.updateLogin("bad request", "zach");

  const testEvent = new CustomEvent("deleteChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  deleteChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("5. delete channel current workspace not found", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  let postView = new PostViewDummy();

  loginView.updateLogin("not found", "zach");

  let dummyWorkspace: Workspace = { name: "", channels: [] };
  workspaceView.setCurrWorkspace(dummyWorkspace);

  const testEvent = new CustomEvent("deleteChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<DeleteChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  deleteChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("1. create channel success", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("zach", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(channelView, "addNewChannel");

  createChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. create channel already exists", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("already exists", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. create channel bad request", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("bad request", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("4. create channel collection bad request", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();
  loginView.updateLogin("col bad request", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("5. create channel current workspace not found", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("zach", "zach");

  let dummyWorkspace: Workspace = { name: "", channels: [] };
  workspaceView.setCurrWorkspace(dummyWorkspace);

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {
      channelName: "GOOFY AHHH",
    },
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  createChannel(
    model,
    testEvent,
    loginView,
    pageView,
    workspaceView,
    channelView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("1. get posts success", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("zach", "zach");

  const testEvent = new CustomEvent("getPostsEvent", {
    detail: {
      workspace: "dummy",
      channel: "dummy",
    },
  }) as CustomEvent<GetPostsEvent>;

  const spy = jest.spyOn(model, "subscribeCol");

  getPosts(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. get posts fail", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("", "");

  const testEvent = new CustomEvent("getPostsEvent", {
    detail: {
      workspace: "dummy",
      channel: "dummy",
    },
  }) as CustomEvent<GetPostsEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  getPosts(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(2);
});

test("1. update channels success", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("zach", "zach");

  const testEvent = new CustomEvent("updateChannelsEvent", {
    detail: { currWorkspace: "dummy" },
  }) as unknown as CustomEvent<UpdateChannelsEvent>;

  const spy = jest.spyOn(channelView, "updateChannels");

  updateChannels(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. update channels fail", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("", "");

  const testEvent = new CustomEvent("updateChannelsEvent", {
    detail: { currWorkspace: "dummy" },
  }) as unknown as CustomEvent<UpdateChannelsEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  updateChannels(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(2);
});

test("1. get workspaces and channels success", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("zach", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {},
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(workspaceView, "updateWorkspaces");

  getCurrentWorkspacesAndChannels(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("2. get workspaces and channels not array", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("not array", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {},
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  getCurrentWorkspacesAndChannels(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. get workspaces and channels invalid", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("invalid", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {},
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  getCurrentWorkspacesAndChannels(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("4. get workspaces and channels col invalid", async () => {
  let pageView = new PageViewDummy();
  let workspaceView = new WorkspaceViewDummy();
  let channelView = new ChannelViewDummy();
  let postView = new PostViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("col invalid", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {},
  }) as CustomEvent<CreateChannelEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  getCurrentWorkspacesAndChannels(
    model,
    testEvent,
    ajv,
    loginView,
    pageView,
    workspaceView,
    channelView,
    postView,
  );

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("1. logout success", async () => {
  let pageView = new PageViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("zach", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {},
  }) as CustomEvent<LogoutEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  logout(model, testEvent, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(0);
});

test("2. logout bad request", async () => {
  let pageView = new PageViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("bad request", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {},
  }) as CustomEvent<LogoutEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  logout(model, testEvent, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});

test("3. logout unauth", async () => {
  let pageView = new PageViewDummy();
  let loginView = new LoginViewDummy();

  loginView.updateLogin("unauth", "zach");

  const testEvent = new CustomEvent("createChannelEvent", {
    detail: {},
  }) as CustomEvent<LogoutEvent>;

  const spy = jest.spyOn(pageView, "displayError");

  logout(model, testEvent, loginView, pageView);

  // Wait .5 second
  await new Promise((r) => setTimeout(r, 500));

  expect(spy).toBeCalledTimes(1);
});
