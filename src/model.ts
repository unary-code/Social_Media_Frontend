import { slog } from "./slog";
import { workspaceNameType } from "./main";
import PostSchema from "../schemas/post.json";

/**
 * A custom type to represent a message in a channel.
 */
type message = {
  msgContent: string;
  user: string;
  time: number;
  children: message[];
}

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
    slog.info("typedFetch returned. Processing response");

    if (!response.ok) {
      slog.info("typedFetch: response returned error");
      throw new Error(response.statusText);
    }

    // Return decoded JSON if there is a response body or null otherwise
    const contentLength = response.headers.get("Content-Length");
    if (contentLength && contentLength !== "0") {
      // Type of unmarshaled response needs to be validated
      return response.json() as Promise<T>;
    } else {
      // No content
      throw new Error(`unexpected empty response`);
    }
  });
}

/**
 * Wrapper around fetch to return a Promise that resolves when a "Not Found"
 * response is received.
 * 
 * @param url      url to fetch from
 * @param options  fetch options
 * @returns        a Promise that resolves to the unmarshaled JSON response
 * @throws         an error if the fetch fails, there is no response body,
 *                 or the response is not valid JSON
 */
function checkNotExistsFetch(url: string, options?: RequestInit): Promise<void> {
  return fetch(url, options).then((response: Response) => {
    slog.info("checkNotExistsFetch returned. Processing response");

    if (response.status == 404) {
      slog.info("checkNotExistsFetch: response returned successfully");
      return;
    } else {
      // Element at url already exists, throw error
      throw new Error(`element already exists`);
    }
  });
}

/**
 * Model class that interfaces with the database.
 */
export class Model {
  private url: string;

  constructor(databaseUrl: string) {
    this.url = databaseUrl;
  }

  /**
   * Logs in a new user to the model's given database. Authenticates the user
   * and returns their respective authentication token in JSON format.
   * 
   * @param username  a string that represents the user's given name.
   * @param auth_path a string representing the path to the database's authenticator
   * @returns         a Promise of type any representing a JSON object that was
   *                  returned by the database after requesting a user authentication
   */
  loginNewUser(username: string, auth_path: string): Promise<any> {
    const options = {
      method: "POST",
      body: `{"username": "${username}"}`,
      headers: {
        "Content-Type": "application/json",
      },
    };
    const authUrl = this.url + "/" + auth_path;
    return typedFetch<any>(authUrl, options);
  }

  /**
   * Creates a document at the given location.
   * 
   * @param path  a string that represents the path to the desired document.
   * @returns     a Promise of type any that represents a JSON object that was returned by the given database.
   */
  putDoc(path: string): Promise<any> {
    const options = {
      method: "PUT",
      body: `{""}`,
      headers: {
        "Content-Type": "application/json",
      },
    };
    const docUrl = this.url + "/" + path;
    return typedFetch<any>(docUrl, options);
  }

  /**
   * Creates a collection at the given location. 
   * This collection will always be named "col".
   *
   * @param path  a string that represents the path to the document the collection
   *              should be added to
   * @returns     a Promise of type any that represents a JSON object that was returned
   */
  putCol(path: string): Promise<any> {
    const options = {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
    };
    // Always names the new collection "col"
    const colUrl = this.url + "/" + path + "/col/";
    return typedFetch<any>(colUrl, options);
  }

  /**
   * Retrieves a document by calling the given database's GET method.
   *
   * @param path   a string that represents the document path
   * @returns      a Promise of type any that represents a JSON object that was returned
   */
  getDoc(path: string): Promise<any> {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    };
    const docUrl = this.url + "/" + path;
    return typedFetch<any>(docUrl, options);
  }

  /**
   * Queries a collection to retrieve all its documents by calling the given
   * database's GET method.
   *
   * @param path   a string that represents the collection path
   * @returns      a Promise of type any that represents a JSON object that was returned
   */
  getCol(path: string): Promise<any> {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    };
    const colUrl = this.url + "/" + path;
    return typedFetch<any>(colUrl, options);
  }

  /**
   * Retrieves all the posts and replies in a channel.
   *
   * @param path   a string that represents the collection path from the given channel
   * @returns      an array of messages
   */
  getPosts(path: string): message[] {
    let messages: message[] = [];
    let queriedDocs = this.getCol(path);

    // JSON validator
    const Ajv = require("ajv");
    const ajv = new Ajv();

    queriedDocs.then((result: any) => {
      for (let doc of result) {
        // Validate the document from the query
        const valid = ajv.validate(PostSchema, doc);
        if (!valid) {
          console.log(ajv.errors);
          throw new Error(`internal server error: could not validate document`);
        }

        let docMsg: message =
        {
          msgContent: doc.msg,
          user: doc.metadata.createdBy,
          time: doc.metadata.createdAt,
          children: this.getPosts(path + doc.name),
        };
        messages.push(docMsg);
      }
    });

    queriedDocs.catch((error: Error) => {
      console.log(error);
    });
    
    return messages;
  }

  /**
   * Creates a document representing a posted message. 
   * It will have a random name at the given location.
   * 
   * @param path is a string representing the path of the document to add the new
   *             document to.
   * @param msg is a string representing the post's message.
   * @param parent is a string representing the post's parent message.
   * @param reactions is a JSON object representing a map of reactions to reacting users.
   * @returns type any representing a JSON object that was returned by the given database.
   */
  postDoc(path: string, msg: string, parent: string, reactions: any): Promise<any> {
    const options = {
      method: "POST",
      body: `{"msg": "${msg}",
              "parent": "${parent}",
              "reactions": "",
              "extensions": ""}`,
      headers: {
        "Content-Type": "application/json",
      },
    };
    const docUrl = this.url + "/col/";
    return typedFetch<any>(docUrl, options);
  }

  getWorkspacesAndChannels(path: string): void {
    let newWorkspaceList: workspaceNameType[];

    // Query all workspaces
    this.getCol(path)
      .then((result: any) => {
        for (let workspace of result) {
          // Create a new workspace object
          const newWorkspace = <workspaceNameType>({
            name: workspace.name,
            channelNames: []
          });
          // Get the workspaces channels for the workspace object
          this.getCol(path + workspace.name + "/col/")
            .then((result: any) => {
              for (let channel of result) {
                // Add channel name to workspace
                newWorkspace.channelNames.push(channel.name)
              }
            })
        }
      })
      .catch(error)


  }

  // validateAndCreateWorkspace(name: string): Promise<any> {
  //   const docUrl = this.url + "/" + name;
  //   // First attempt to get the workspace
  //   this.getDoc(docUrl)
  //   .then(() => {

  //   });
  // }
}
