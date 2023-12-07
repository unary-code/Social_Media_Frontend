import { beforeAll, test, expect } from "@jest/globals";
import { jest } from "@jest/globals";
import { main } from "../src/main";
// import { Post } from "../src/views/postView";
// import {WorkspaceViewDummy} from './model.test'
// import { Model } from '../src/model'

// import {PostComponent} from '../src/views/postView'
// import {Model} from '../src/model'
// import {typedFetch, mockFetch} from './model.test'

/*
// Changed "global.fetch" to "let fetch"
let fetch = jest.fn((input: RequestInfo | URL,
    init?: RequestInit): Promise<Response> => {
        let body: string = "";
        switch (input) {
        // case `${baseUrl}/${authSuffix}`:
        case process.env.DATABASE_HOST + "/" + process.env.AUTH_PATH:
        body = `{"token": "test"}`;
        break;
      // More cases...
      case process.env.DATABASE_HOST + "/v1/group03_test_db":
        body = `{"uri": "${process.env.DATABASE_HOST}/v1/group03_test_db"}`;
    }
    const hdrs = new Headers();
    hdrs.set("Content-Length", `${body.length}`);
    const response: Response = {
      ok: true,
      status: 200,
      statusText: "OK",
      headers: hdrs,
      json: () => Promise.resolve(JSON.parse(body)),
    } as Response;
    return Promise.resolve(response);
});
*/

/**
//  * Declare names and types of environment variables.
//  */
// declare const process: {
//     env: {
//         DATABASE_HOST: string;
//         DATABASE_PATH: string;
//         AUTH_PATH: string;
//     };
// };

// Interface to represent channels of workspaces.
// interface Channel {
//   name: string;
//   posts: Post[];
// }

// type Workspace = {
//   name: string;
//   channels: Channel[];
// };

// class PostViewDummy {
//   private postToReplyToId: string = "";

//   private posts: Post[] = [];

//   private pendingReplies: Map<string, Post[]> = new Map<string, Post[]>();

//   private aPostIsSelected: boolean = false;

//   constructor() {}

//   updateWhenUnselectPost() {
//     this.postToReplyToId = "";
//     this.aPostIsSelected = false;
//   }

//   appendNewPost(post: Post, loggedInUser: string) {
//     this.posts.splice(0, 0, post);
//   }

//   clearPosts(): void {
//     this.postToReplyToId = "";

//     this.aPostIsSelected = false;

//     this.posts = [];
//     this.pendingReplies = new Map<string, Post[]>();
//   }

//   // this.posts.append(post)
// }

// class ChannelViewDummy {
//   // Current channel
//   private currChannel: Channel = { name: "", posts: [] };

//   /**
//    * Clears the UI's list of channels.
//    */
//   clearChannels(): void {
//     this.currChannel = { name: "", posts: [] };
//   }
// }

// const env_DATABASE_HOST = "http://localhost:4318";
// const env_AUTH_PATH = "auth";
// const env_DATABASE_PATH = "/v1/hihowareyou";
// const model = new Model(env_DATABASE_HOST);

// let authToken: string;

// const postView = new PostViewDummy();

// const workspaceView = new WorkspaceViewDummy();

// const channelView = new ChannelViewDummy();

beforeAll(async () => {});

/*
test('create a new message', () => {
  model
  .postDoc(path, authToken, evt.detail.msg, evt.detail.parent)
  .catch((error: Error) => {
    console.log(error.message);
    pageView.displayError(error.message);
  });

});
*/

/*
test('create a workspace using the main function', () => {
  // I commented this test case out,
  // because I think (?) that I should not call main() from 'main.ts' .

  main();

  console.log("creating and sending loginEvent");
  const newLoginEvent = new CustomEvent("loginEvent", {
      detail: { username: "rixnerProfessor" },
  });
  document.dispatchEvent(newLoginEvent);

  const newCreateWorkspaceEvent = new CustomEvent("createWorkspaceEvent", {
    detail: { workspaceName: "zach's workspace" },
  });
  document.dispatchEvent(newCreateWorkspaceEvent);



})
*/

/*
test('getCurrentWorkspacesAndChannels', () => {
  let allWorkspaces: Workspace[] = [];
  const newWorkspace = <Workspace>{
    name: "cats",
    channels: [],};
  allWorkspaces.push(newWorkspace);

  // Pretend that allWorkspaces already had the "cats" workspace
  
  workspaceView.updateWorkspaces(allWorkspaces);
  channelView.clearChannels();
  postView.clearPosts();
});
*/

test("loginEvent emitter", () => {
  // Setup
  const loginEventHandler = jest.fn<EventListener>();
  document.addEventListener("loginEvent", loginEventHandler);

  console.log("creating and sending loginEvent");
  const newLoginEvent = new CustomEvent("loginEvent", {
    detail: { username: "rixnerProfessor" },
  });
  document.dispatchEvent(newLoginEvent);

  // Assertions
  expect(loginEventHandler).toHaveBeenCalledTimes(1);
});

test("logoutEvent emitter", () => {
  // Setup
  const logoutEventHandler = jest.fn<EventListener>();
  document.addEventListener("logoutEvent", logoutEventHandler);

  console.log("creating and sending logoutEvent");
  const newLogoutEvent = new CustomEvent("logoutEvent", {
    detail: {},
  });
  document.dispatchEvent(newLogoutEvent);

  // Assertions
  expect(logoutEventHandler).toHaveBeenCalledTimes(1);
});

test("getWorkspacesAndChannelsEvent emitter", () => {
  // Setup
  const getWorkspacesAndChannelsEventHandler = jest.fn<EventListener>();
  document.addEventListener(
    "getWorkspacesAndChannelsEvent",
    getWorkspacesAndChannelsEventHandler,
  );

  console.log("creating and sending getWorkspacesAndChannelsEvent");
  const newGetWorkspacesAndChannelsEvent = new CustomEvent(
    "getWorkspacesAndChannelsEvent",
    {
      detail: {},
    },
  );
  document.dispatchEvent(newGetWorkspacesAndChannelsEvent);

  // Assertions
  expect(getWorkspacesAndChannelsEventHandler).toHaveBeenCalledTimes(1);
});

test("refreshWorkspacesAndChannelsEvent emitter", () => {
  // Setup
  const refreshWorkspacesAndChannelsEventHandler = jest.fn<EventListener>();
  document.addEventListener(
    "refreshWorkspacesAndChannelsEvent",
    refreshWorkspacesAndChannelsEventHandler,
  );

  console.log("creating and sending refreshWorkspacesAndChannelsEvent");
  const newRefreshWorkspacesAndChannelsEvent = new CustomEvent(
    "refreshWorkspacesAndChannelsEvent",
    {
      detail: {},
    },
  );
  document.dispatchEvent(newRefreshWorkspacesAndChannelsEvent);

  // Assertions
  expect(refreshWorkspacesAndChannelsEventHandler).toHaveBeenCalledTimes(1);
});

test("getPostsEvent emitter", () => {
  // Setup
  const getPostsEventHandler = jest.fn<EventListener>();
  document.addEventListener("getPostsEvent", getPostsEventHandler);

  console.log("creating and sending getPostsEvent");
  const newGetPostsEvent = new CustomEvent("getPostsEvent", {
    detail: { workspace: "cats", channel: "tabby" },
  });
  document.dispatchEvent(newGetPostsEvent);

  // Assertions
  expect(getPostsEventHandler).toHaveBeenCalledTimes(1);
});

/*
test('Click on the Workspaces button', () => {
    // let TEST_DB_PATH = "/v1/group03_test_db";
    main();



    // Send a login event to main, which will call login for OwlDB.
    console.log("creating and sending loginEvent");
    const newLoginEvent = new CustomEvent("loginEvent", {
        detail: { username: "testUserZach" },
    });

    // Eventually, this newLoginEvent in main.ts
    // will call loginView.updateLogin(),
    // which itself will send a getWorkspacesAndChannelsEvent event.
    document.dispatchEvent(newLoginEvent);


    // Simulate the user creating a workspace.
     // Send event to main to create a new workspace in the database
     console.log(" creating new workspace");
     const newCreateWorkspaceEvent = new CustomEvent("createWorkspaceEvent", {
         detail: { workspaceName: "zach's workspace" },
     });
     document.dispatchEvent(newCreateWorkspaceEvent);

     /*


    let process_DATABASE_HOST = process.env.DATABASE_HOST;
    if (process_DATABASE_HOST == undefined) {
        return;
    }
    // Instantiate a model, using the given database host in .env
    const model = new Model(process_DATABASE_HOST);



    let url = process.env.DATABASE_HOST + TEST_DB_PATH;

    expect(true);

    const myPostComponent = new PostComponent();
    console.log("myPostComponent=", myPostComponent);

    const msg = "Fun Fact #1: Axolotls live in freshwater lakes in Mexico.";
    const parent = "";

    const options = {
        method: "POST",
        body: `{"msg": "${msg}",
                "parent": "${parent}",
                "reactions": {
                  "smile": [],
                  "frown": [],
                  "like": [],
                  "celebrate": []
                }}`,
        headers: {
          "Accept": "application/json",
          Authorization: "Bearer " + authToken,
          "Content-Type": "application/json"
        },
      };
      const docUrl = this.url + path;
      return typedFetch<JSON>(docUrl, options);

    let newPost: Post = {
        path: url + "/zach's workspace/channels/math classes/",
        msgContent: data.doc.msg,
        user: data.meta.createdBy,
        time: data.meta.createdAt,
        parent: "",
        children: [],
        level: 0,
        // reactions: new Map<string, string[]>(),
        reactions: reactionsOfPostToLoad
      };

    postView.displayTopLevelPost(newPost);

      
});
*/
