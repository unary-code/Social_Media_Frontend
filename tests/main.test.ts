import {beforeAll, test, expect} from '@jest/globals';
import {jest} from '@jest/globals';
// import {PostComponent} from '../src/views/postView'
// import {Model} from '../src/model'
// import {main} from '../src/main'


/**
 * Wrapper around fetch to return a Promise that resolves to the desired
 * type. This function does not validate whether the response actually
 * conforms to that type.
 *
 * @param url      url to fetch from
 * @param options  fetch options
 * @returns        a Promise that resolves to the unmarshaled JSON response
 * @throws         an error if the fetch fails, there is no response body,
 *                 or the response is not valid JSON
 */
function typedFetch<T>(url: string, options?: RequestInit): Promise<T> {
    return fetch(url, options).then((response: Response) => {  
      if (!response.ok) {
        throw new Error(response.statusText);
      }
  
      // Return decoded JSON
      try {
        return response.json() as Promise<T>;
      } catch (error) {
        throw new Error(`Could not convert database response to JSON`);
      }
    });
  }

/**
 * Fetches the appropriate database response using the given url and options.
 * Returns just the response code.
 * @param url represents the string URL to the database and path
 * @param options represents the options needed for the database API
 * @returns a number representing the response code
 */
function mockFetch(
    url: string,
    options?: RequestInit,
): Promise<number> {
    return fetch(url, options).then((response: Response) => {
        return response.status;
    });
}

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
            body = `{"uri": "${process.env.DATABASE_HOST}/v1/group03_test_db"}`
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

beforeAll(async () => {
    // Create a new database path
    let TEST_DB_PATH = "/v1/group03_test_db";
    let url = process.env.DATABASE_HOST + TEST_DB_PATH;

    // Log into the database
    const loginOptions = {
        method: "POST",
        body: `{"username": "testUser"}`,
        headers: {
            "Content-Type": "application/json",
        },
    };

    // authUrl should be similar to http://localhost:4318/auth
    const authUrl = process.env.DATABASE_HOST + "/" + process.env.AUTH_PATH;
    let auth_token = await typedFetch<string>(authUrl, loginOptions);

    // Set up options for fetch
    const putOptions = {
        method: "PUT",
        body: `{""}`,
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + auth_token,
        },
    };

    // Set up a new database with existing workspaces, channels, and posts.
    await mockFetch(url, putOptions); // Create group03_test_db database


    // Create workspaces
    // Purpose: So that test cases have workspaces to do operations on.
    // Another purpose of creating workspaces: To test doing operations
    // on a workspace whose name has a ' or space character.
    await mockFetch(url + "/tommy's workspace", putOptions);
    await mockFetch(url + "/amy's workspace", putOptions);
    await mockFetch(url + "/zach's workspace", putOptions);
    await mockFetch(url + "/testWorkspace", putOptions);


    // Create channel collections
    await mockFetch(url + "/tommy's workspace/channels/", putOptions);
    await mockFetch(url + "/amy's workspace/channels/", putOptions);
    await mockFetch(url + "/zach's workspace/channels/", putOptions);
    await mockFetch(url + "/testWorkspace/channels/", putOptions);

    // Create channels
    await mockFetch(url + "/tommy's workspace/channels/channel1", putOptions);
    await mockFetch(url + "/amy's workspace/channels/channel1", putOptions);
    await mockFetch(url + "/zach's workspace/channels/math classes", putOptions);
    await mockFetch(url + "/testWorkspace/channels/sadness", putOptions);
    await mockFetch(url + "/testWorkspace/channels/empty", putOptions);
    await mockFetch(url + "/testWorkspace/channels/crying", putOptions);
});

test('Does test database set up work?', () => {
    expect(true);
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