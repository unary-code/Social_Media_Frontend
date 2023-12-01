import {beforeAll, test, expect, beforeEach} from '@jest/globals';
import {jest} from '@jest/globals';
import {Model} from '../src/model'
import {Workspace} from '../src/views/workspaceView'

//  Property `fetch` does not exist in the provided object
//  global.fetch = jest.spyOn(window, "fetch")

// global.fetch =
// var globalRef:any = global;
// globalRef.fetch = jest.fn().mockImplementation(() => mockFetchPromise);

// jest.fn().mockImplementation(

class WorkspaceViewDummy {
    // List of the currently loaded workspaces
    private currWorkspaces: Workspace[] = [];
    // The currently selected workspace
    private selectedWorkspace: Workspace = {name: "", channels: []};

    constructor() {

    }

    addNewWorkspace(newWorkspace: Workspace): void {
        // Create a new workspace object and add it to the current workspaces
        this.currWorkspaces.push(newWorkspace);

    }

    deleteWorkspace(nameOfWorkspaceToDelete: string): void {
        console.log("workspaceView: deleteWorkspace() is deleting a workspace with the name '" + nameOfWorkspaceToDelete + "'.");

        // Delete any workspace object that has the right name from this.currWorkspaces
        for (let i = this.currWorkspaces.length-1; i >= 0; i--) {
            if (this.currWorkspaces[i].name === nameOfWorkspaceToDelete) {
                // Remove the current workspace (index i in the array)
                // from the this.currWorkspaces array.
                this.currWorkspaces.splice(i, 1);
            }
        }

        this.selectedWorkspace = {name: "", channels: []};
    } // END of deleteWorkspace method.

    /**
     * Getter method for the current user-selected workspace.
     * @returns The workspace object that is currently displayed.
     */
    getSelectedWorkspace(): Workspace {
        return this.selectedWorkspace;
    }

    getCurrWorkspaces(): Workspace[] {
        return this.currWorkspaces;
    }
}

const env_DATABASE_HOST = "http://localhost:4318";
const env_AUTH_PATH = "auth";
const env_DATABASE_PATH = "/v1/hihowareyou";
const model = new Model(env_DATABASE_HOST);
let authToken : string;
let workspaceView:WorkspaceViewDummy = new WorkspaceViewDummy();

/*
 * Wrapper around fetch to return a Promise that resolves to the desired
 * type. This function does not validate whether the response actually
 * conforms to that type.

export function typedFetch<T>(url: string, options?: RequestInit): Promise<T> {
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
*/

/**
 * Fetches the appropriate database response using the given url and options.
 * Returns just the response code.
 * @param url represents the string URL to the database and path
 * @param options represents the options needed for the database API
 * @returns a number representing the response code
 */
export function mockFetch(
    url: string,
    options?: RequestInit,
): Promise<number> {
    return fetch(url, options).then((response: Response) => {
        return response.status;
    });
}

/*
function setupFetchStub(data):Promise<Response> {
    return function fetchStub(_url) {
      return new Promise((resolve) => {
        resolve({
          json: () =>
            Promise.resolve({
              data,
            }),
        })
      })
    }

}
*/

// global.fetch

/*
const fakeData = { fake: 'data' }
global.fetch = jest.fn().mockImplementation(setupFetchStub(fakeData))
*/

// jest.spyOn(global, "fetch").mockImplementation(setupFetchStub(fakeData))

// global.fetch.
/*
(input: RequestInfo | URL, init?: RequestInit | undefined) => {
    return Promise.resolve(new Response())
}
*/

/*
global.fetch = jest.fn(() => Promise.resolve({
    json: () => Promise.resolve([50, 47, 53, 50, 49, 51, 52])
}));
*/

// Changed "global.fetch" to "let fetch"

/*
global.fetch = jest.fn((input: RequestInfo | URL,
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
}) as jest.Mock;
*/



beforeEach(() => {
    // fetchMock.resetMocks()
    // console.log("global.fetch");
    // console.log(global.fetch);

    global.fetch = jest.fn().mockImplementationOnce((input, init?): Promise<Response> => {
        let body: string = "";
        const inputAsStr = input as string;
        const initAsRequestInit = init as RequestInit;
    
        if (inputAsStr === env_DATABASE_HOST + "/" + env_AUTH_PATH) {
            body = `{"token": "test"}`;
        } else if (inputAsStr.search("/v1/group03_test_db/([^\\/]+[\/]?)/channels/") == 0) {
            // input could be /v1/group03_test_db/cats/channels/
    
            if (initAsRequestInit?.method === "GET") {
                // Get all the channels (or channel names) in the workspace.
            }
    
        } else if (inputAsStr.search("/v1/group03_test_db/([^\\/]+[\/]?)+") == 0) {
        // /v1/group03_test_db/([^\\/]+\/)*
        // 
        } else if (inputAsStr.indexOf("channels") != -1) {
    
        }
        // More cases...
        
    
    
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
    }) as jest.MockedFunction<typeof global.fetch>;
    // as jest.MockedFunction<typeof global.fetch>
    
    
})


beforeAll(async () => {
    // Create a new database path

    /*
    if (process.env.DATABASE_HOST == undefined) {
        throw Error("process.env.DATABASE_HOST is undefined");
        return;
    }
    */

    // let TEST_DB_PATH = "/v1/group03_test_db";
    // let url = process.env.DATABASE_HOST + TEST_DB_PATH;


    // jest.spyOn(global, "fetch").mockImplementation(setupFetchStub(fakeData));

    

    // jest.fn(global.fetch).mockImplementation .mockResponseOnce(JSON.stringify({ data: 'example' }));
    
    
});


test('Does beforeAll of model work?', async () => {
    console.log(env_DATABASE_PATH, authToken, workspaceView.getSelectedWorkspace().name);
    
    // const resOfFetch = await model.loginNewUser("Mack Joyner", env_AUTH_PATH);
    // console.log(resOfFetch);

    model.loginNewUser("Mack Joyner", env_AUTH_PATH).then((response) => {
        console.log("response=", response)
    });

    expect(true);
    /*.then((response) => {
        // Update the user's authentication token
        if (response.token != undefined) {
            authToken = response.token;
        } else {
            console.log("model loginNewUser: response token is undefined.");
            throw new Error(`Internal Server Error: Could not log in`);
        }

        // Create the appropriate path to the workspace
        let newWorkspaceName = "animals";
        let path = env_DATABASE_PATH + "/" + newWorkspaceName;
        model.putDoc(path, authToken).then((responseCode: number) => {
        }).then(() => {
            // Call PUT on model to create the "channels" collection
          let colPath = path + "/channels/";
          model
            .putCol(colPath, authToken)
            .then((responseCode: number) => {
              // A new collection was not successfully created
              if (responseCode == 201) {
                // Create a new workspace object
                let newWorkspace: Workspace = {name: newWorkspaceName, channels: []};
                workspaceView.addNewWorkspace(newWorkspace);

                // Test that workspaceView's field has exactly one workspace.
                expect(workspaceView.getCurrWorkspaces().length).toEqual(1);
              } else {
                throw new Error(`Internal Server Error: Collection "channels" could not be created for new workspace.`);
              }
            })
            .catch((error: Error) => {
              console.log(error.message);
            });
        }).catch((error: Error) => {
            console.log(error.message);
            // pageView.displayError(error.message);
        });
    }).catch((error: Error) => {
        console.log(error.message);
    });
    */

});

/*
test('PUT a workspace with the same name two times', async () => {
    expect(true);

    const numWorkspacesBefore = workspaceView.getCurrWorkspaces().length;

    const newWorkspaceName = "riceUni";
    // Creates the appropriate path to the channel that I want to create.
    let path = process.env.DATABASE_PATH + "/" + newWorkspaceName;


    await model
    .putDoc(path, authToken)
    .then((responseCode: number) => {
        if (responseCode == 201) {
            // Create a new workspace object
            let newWorkspace: Workspace = {name: newWorkspaceName, channels: []};
            workspaceView.addNewWorkspace(newWorkspace);

            const currWorkspacesTemp = workspaceView.getCurrWorkspaces();
            for (let i=0; i<currWorkspacesTemp.length; i++) {
                console.log("FIRST PUT DOC current workspace name=", currWorkspacesTemp[i].name);
            }

        } else {
        throw new Error(`Internal Server Error: Collection "channels" could not be created for new workspace.`);
        }
    }).catch((error: Error) => {
        console.log(error.message);
    });

    await model
    .putDoc(path, authToken)
    .then((responseCode: number) => {
        if (responseCode == 201) {
            // Create a new workspace object
            let newWorkspace: Workspace = {name: newWorkspaceName, channels: []};
            workspaceView.addNewWorkspace(newWorkspace);

            const currWorkspacesTemp = workspaceView.getCurrWorkspaces();
            for (let i=0; i<currWorkspacesTemp.length; i++) {
                console.log("SECOND PUT DOC current workspace name=", currWorkspacesTemp[i].name);
            }

        } else {
        throw new Error(`Internal Server Error: Collection "channels" could not be created for new workspace.`);
        }
    }).catch((error: Error) => {
        console.log(error.message);
    });

    const numWorkspacesAfter = workspaceView.getCurrWorkspaces().length;

    const numWorkspacesMore = numWorkspacesAfter-numWorkspacesBefore;

    expect(numWorkspacesMore).toEqual(1);
});

test('PUT a channel with the same name two times', () => {
    // let newChannelName = "cats";
    // let path = process.env.DATABASE_PATH + "/animals/channels/" + newChannelName;

});
*/