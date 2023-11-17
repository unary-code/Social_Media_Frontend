// import {beforeAll, test, expect, jest} from '@jest/globals';

// /**
//  * Wrapper around fetch to return a Promise that resolves to the desired
//  * type. This function does not validate whether the response actually
//  * conforms to that type.
//  *
//  * @param url      url to fetch from
//  * @param options  fetch options
//  * @returns        a Promise that resolves to the unmarshaled JSON response
//  * @throws         an error if the fetch fails, there is no response body,
//  *                 or the response is not valid JSON
//  */
// function typedFetch<T>(url: string, options?: RequestInit): Promise<T> {
//     return fetch(url, options).then((response: Response) => {  
//       if (!response.ok) {
//         throw new Error(response.statusText);
//       }
  
//       // Return decoded JSON
//       try {
//         return response.json() as Promise<T>;
//       } catch (error) {
//         throw new Error(`Could not convert database response to JSON`);
//       }
//     });
//   }

// /**
//  * Fetches the appropriate database response using the given url and options.
//  * Returns just the response code.
//  * @param url represents the string URL to the database and path
//  * @param options represents the options needed for the database API
//  * @returns a number representing the response code
//  */
// function mockFetch(
//     url: string,
//     options?: RequestInit,
// ): Promise<number> {
//     return fetch(url, options).then((response: Response) => {
//         return response.status;
//     });
// }

// global.fetch = jest.fn((input: RequestInfo | URL,
//     init?: RequestInit): Promise<Response> => {
//         let body: string = "";
//         switch (input) {
//         case `${baseUrl}/${authSuffix}`:
//         body = `{"token": "test"}`;
//         break;
//         // More cases...
//         }
//         const hdrs = new Headers();
//         hdrs.set("Content-Length", `${body.length}`);
//         const response: Response = {
//         ok: true,
//         status: 200,
//         statusText: "OK",
//         headers: hdrs,
//         json: () => Promise.resolve(JSON.parse(body)),
//         } as Response;
//     return Promise.resolve(response);
// });

// /**
//  * Declare names and types of environment variables.
//  */
// declare const process: {
//     env: {
//         DATABASE_HOST: string;
//         DATABASE_PATH: string;
//         AUTH_PATH: string;
//     };
// };

// beforeAll(async () => {
//     // Create a new database path
//     let TEST_DB_PATH = "/v1/group03_db"
//     let url = process.env.DATABASE_HOST + TEST_DB_PATH;

//     // Log into the database
//     const loginOptions = {
//         method: "POST",
//         body: `{"username": "group03"}`,
//         headers: {
//             "Content-Type": "application/json",
//         },
//     };
//     const authUrl = process.env.DATABASE_HOST + "/" + process.env.AUTH_PATH;
//     let auth_token = await typedFetch<string>(authUrl, loginOptions);

//     // Set up options for fetch
//     const putOptions = {
//         method: "PUT",
//         body: `{""}`,
//         headers: {
//             "Content-Type": "application/json",
//             Authorization: "Bearer " + auth_token,
//         },
//     };

//     // Set up a new database with existing workspaces, channels, and posts.
//     await mockFetch(url, putOptions); // Create group03_db database
//     // Create workspaces
//     await mockFetch(url + "/tommy's workspace", putOptions);
//     await mockFetch(url + "/amy's workspace", putOptions);
//     await mockFetch(url + "/zach's workspace", putOptions);
//     await mockFetch(url + "/testWorkspace", putOptions);
//     // Create channel collections
//     await mockFetch(url + "/tommy's workspace/channels/", putOptions);
//     await mockFetch(url + "/amy's workspace/channels/", putOptions);
//     await mockFetch(url + "/zach's workspace/channels/", putOptions);
//     await mockFetch(url + "/testWorkspace/channels/", putOptions);
//     // Create channels
//     await mockFetch(url + "/tommy's workspace/channels/channel1", putOptions);
//     await mockFetch(url + "/amy's workspace/channels/channel1", putOptions);
//     await mockFetch(url + "/zach's workspace/channels/channel1", putOptions);
//     await mockFetch(url + "/testWorkspace/channels/sadness", putOptions);
//     await mockFetch(url + "/testWorkspace/channels/empty", putOptions);
//     await mockFetch(url + "/testWorkspace/channels/crying", putOptions);
// });

// test('Does test database set up work?', () => {
//     expect(true);
// });