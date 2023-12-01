import { jest, beforeEach, test, expect } from '@jest/globals';
import { Model } from '../src/model'
import { Workspace } from '../src/views/workspaceView'

export class WorkspaceViewDummy {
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

    updateWorkspaces(allWorkspaces: Workspace[]): void {
        // Empty out the workspace dropdown list
        this.currWorkspaces = [];
        this.selectedWorkspace = { name: "", channels: [] };


        // Update the workspace dropdown list UI
        allWorkspaces.forEach((workspace) => {
            this.addNewWorkspace(workspace);
        });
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

beforeEach(() => {
    global.fetch = jest.fn().mockImplementationOnce((input, init?): Promise<Response> => {
        let body: string = "";
        const inputAsStr = input as string;
        const initAsRequestInit = init as RequestInit;
        const hdrs = new Headers();
        let status: number = 0;


        const URL = inputAsStr.split('/');
        const numComponentsInURL = URL.length;
    
        if (initAsRequestInit.method === "POST" && inputAsStr === env_DATABASE_HOST + "/" + env_AUTH_PATH) {
            body = `{"token": "test"}`;
            hdrs.set("Content-Length", `${body.length}`);
            status = 200;
        } else if (initAsRequestInit.method === "DELETE" && inputAsStr === env_DATABASE_HOST + "/" + env_AUTH_PATH) {
            hdrs.set("Content-Type", "application/json");
            status = 204;
        } else if (initAsRequestInit.method === "PUT" && inputAsStr === env_DATABASE_HOST + env_DATABASE_PATH) {
            // Create the specific database.
            hdrs.set(`Accept`, "application/json");
            hdrs.append(`Authorization`, `Bearer ${authToken}`);
            hdrs.append("Content-Type", "application/json");
            body = `{}`;
            status = 201;
        } else if (initAsRequestInit.method === "GET" && inputAsStr === env_DATABASE_HOST + env_DATABASE_PATH + "/") {
            // Get all top-level documents (aka: all the WORKSPACES) in the specific database.
            hdrs.set("Content-Type", "application/json");
            hdrs.append(`Authorization`, `Bearer ${authToken}`);
            body = `{}`;
            status = 200;
        } else if (initAsRequestInit.method === "POST" && inputAsStr === env_DATABASE_HOST + env_DATABASE_PATH + "/") {
            // Post a workspace to the specific database.
            hdrs.set(`Accept`, "application/json");
            hdrs.append(`Authorization`, `Bearer ${authToken}`);
            hdrs.append("Content-Type", "application/json");
            body = `{}`;
            status = 201;
        } else if (inputAsStr.search(env_DATABASE_HOST + env_DATABASE_PATH + "/([^\\/]+[\/]?)") == 0) {
            const workspaceName = URL[numComponentsInURL-1];
            
        } else (initAsRequestInit.method === "PUT" && inputAsStr === env_DATABASE_HOST + env_DATABASE_PATH + "/") {
            // Put a workspace with a specific name to the specific database.


            hdrs.set(`Accept`, "application/json");
            hdrs.append(`Authorization`, `Bearer ${authToken}`);
            hdrs.append("Content-Type", "application/json");
            body = `{}`;
            status = 201;
        } else if (initAsRequestInit.method === "DELETE" && inputAsStr === env_DATABASE_HOST + env_DATABASE_PATH) {
            hdrs.set(`Accept`, "application/json");
            hdrs.append(`Authorization`, `Bearer ${authToken}`);
            hdrs.append("Content-Type", "application/json");
            status = 204;
        } else if (initAsRequestInit.method === "PATCH" && inputAsStr === env_DATABASE_HOST + env_DATABASE_PATH) {
            hdrs.set(`Accept`, "application/json");
            hdrs.append(`Authorization`, `Bearer ${authToken}`);
            hdrs.append("Content-Type", "application/json");
            body = `[{}]`;
            status = 200;
        }

        const response: Response = {
            ok: true,
            status: status,
            statusText: "OK",
            headers: hdrs,
            json: () => Promise.resolve(JSON.parse(body)),
        } as Response;
        return Promise.resolve(response);
    }) as jest.MockedFunction<typeof global.fetch>;
})

test("1. loginNewUser", async () => {
    console.log(env_DATABASE_PATH, authToken, workspaceView.getSelectedWorkspace().name);

    model.loginNewUser("Mack Joyner", env_AUTH_PATH).then((response) => {
        console.log("response:", response);
        expect(`{"token": "test"}`);
    });
});

test("2. logoutUser", async () => {
    console.log(env_DATABASE_PATH, authToken, workspaceView.getSelectedWorkspace().name);

    model.logoutUser(env_AUTH_PATH, authToken).then((response) => {
        console.log("response:", response);
        expect(response).toBe(204);
    });
});

test("3. putDoc", async () => {
    model.putDoc(env_DATABASE_PATH, authToken).then((response) => {
        console.log("response:", response);
        expect(response).toBe(201);
    });
});

test("4. putCol", async () => {
    model.putCol(env_DATABASE_PATH, authToken).then((response) => {
        console.log("response:", response);
        expect(response).toBe(201);
    });
});

test("5. getCol", async () => {
    model.getCol(env_DATABASE_PATH, authToken).then((response) => {
        console.log("response:", response);
        expect(`{}`);
    });
});

test("6. subscribeCol", async () => {
    model.subscribeCol(env_DATABASE_PATH, authToken);
    expect(true);
});

test("7. postDoc", async () => {
    const msg = "testMsg";
    const parent = "";
    model.postDoc(env_DATABASE_PATH, authToken, msg, parent).then((response) => {
        console.log("response:", response);
        expect(`{}`);
    });
});

test("8. deleteDoc", async () => {
    model.deleteDoc(env_DATABASE_PATH, authToken).then((response) => {
        console.log("response:", response);
        expect(response).toBe(204);
    });
});

test("9. patchDoc", async () => {
    const op = "ArrayAdd";
    const jsonPath = "/a/b/c";
    const jsonValue = `{"user": "another_user"}`;
    model.patchDoc(env_DATABASE_PATH, authToken, op, jsonPath, jsonValue).then((response) => {
        console.log("response:", response);
        expect(`[{}]`);
    });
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