import { slog } from "./slog";
import { EventSourceMessage, fetchEventSource } from "@microsoft/fetch-event-source";
import EventSchema from "../schemas/event.json";

/**
 * Event for sending server-sent event data to main for processing.
 * Contains a JSON object with the path to the document that has been deleted.
 */
export type SSEDeleteEvent = {
  JSONpath: any;
};

/**
 * Event for sending server-sent event data to main for processing.
 * Contains a JSON object with the updated document's data.
 */
export type SSEUpdateEvent = {
  JSONdata: any;
};

declare global {
  // Map containing the events that will be sent between view and main.
  interface DocumentEventMap {
      sseDeleteEvent: CustomEvent<SSEDeleteEvent>;
      sseUpdateEvent: CustomEvent<SSEUpdateEvent>;
  }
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

    // Return decoded JSON
    try {
      return response.json() as Promise<T>;
    } catch (error) {
      throw new Error(`Could not convert database response to JSON`);
    }
  });
}

/**
 * Wrapper around fetch to return a Promise that resolves to the response code
 * returned by the database.
 *
 * @param url      url to fetch from
 * @param options  fetch options
 * @returns        a Promise that resolves to the unmarshaled JSON response
 * @throws         an error if the fetch fails, there is no response body,
 *                 or the response is not valid JSON
 */
function checkResponseFetch(
  url: string,
  options?: RequestInit,
): Promise<number> {
  return fetch(url, options).then((response: Response) => {
    console.log("response=", response);
    slog.info("checkResponseFetch returned");
    return response.status;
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
   * @param authPath  a string representing the path to the database's authenticator
   * @returns         a Promise of type any representing a JSON object that was
   *                  returned by the database after requesting a user authentication
   */
  loginNewUser(username: string, authPath: string): Promise<any> {
    const options = {
      method: "POST",
      body: `{"username": "${username}"}`,
      headers: {
        "Content-Type": "application/json",
      },
    };
    const authUrl = this.url + "/" + authPath;
    return typedFetch<JSON>(authUrl, options);
  }
  
  /**
   * Logs out a user from the model's given database. Destroys their respective authentication token.
   * 
   * @param authPath  a string representing the path to the database's authenticator
   * @returns         a Promise of type any representing a JSON object that was
   *                  returned by the database after requesting a user authentication
   */
  logoutUser(authPath: string, authToken: string): Promise<number> {
    const options = {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "accept": "*/*",
        Authorization: "Bearer " + authToken,
      },
    };
    const authUrl = this.url + "/" + authPath;
    return checkResponseFetch(authUrl, options);
  }

  /**
   * Creates a document with an empty body at the given location.
   *
   * @param path  a string that represents the path to the desired document.
   * @param authToken a string that represents the user's authentication token to the database
   * @returns     a Promise of type any that represents a JSON object that was returned by the given database.
   */
  putDoc(path: string, authToken: string): Promise<any> {
    const options = {
      method: "PUT",
      body: `{}`,
      headers: {
        "Accept": "application/json",
        Authorization: "Bearer " + authToken,
        "Content-Type": "application/json",
      },
    };
    const docUrl = this.url + path;

    console.log("authToken=", authToken);
    return checkResponseFetch(docUrl, options);
  }

  /**
   * Creates a collection at the given location.
   * This collection will always be named "col".
   *
   * @param path  a string that represents the path to the document the collection
   *              should be added to
   * @param authToken a string that represents the user's authentication token to the database
   * @returns     a Promise of type any that represents a JSON object that was returned
   */
  putCol(path: string, authToken: string): Promise<any> {
    const options = {
      method: "PUT",
      headers: {
        "Accept": "application/json",
        Authorization: "Bearer " + authToken,
      },
    };
    const colUrl = this.url + path;
    return checkResponseFetch(colUrl, options);
  }

  /**
   * Queries a collection to retrieve all its documents by calling the given
   * database's GET method.
   *
   * @param path   a string that represents the collection path
   * @param authToken a string that represents the user's authentication token to the database
   * @returns      a Promise of type any that represents a JSON object that was returned
   */
  getCol(path: string, authToken: string): Promise<any> {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + authToken,
      },
    };
    const colUrl = this.url + path;
    return typedFetch<JSON>(colUrl, options);
  }

  // /**
  //  * Queries a database to retrieve all its documents by calling the given
  //  * database's GET method.
  //  *
  //  * @param path   a string that represents the path to the database, including a "/" at its end.
  //  * @param authToken a string that represents the user's authentication token to the database
  //  * @returns      a Promise of type any that represents a JSON object that was returned
  //  */
  // getDatabase(path: string, authToken: string): Promise<any> {
  //   const options = {
  //     method: "GET",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: "Bearer " + authToken,
  //     },
  //   };
  //   const colUrl = this.url + path;
  //   return typedFetch<any>(colUrl, options);
  // }

  // /**
  //  * Creates a new empty database with the name specified by the last component in "path"
  //  * by calling the given database's PUT method.
  //  *
  //  * @param path   a string that represents the path to the database to be created, without a "/" at its end.
  //  * @param authToken a string that represents the user's authentication token to the database
  //  * @returns      a Promise of type any that represents a JSON object that was returned
  //  */
  // putDatabase(path: string, authToken: string): Promise<any> {
  //   const options = {
  //     method: "PUT",
  //     headers: {
  //       "Content-Type": "application/json",
  //       Authorization: "Bearer " + authToken,
  //     },
  //   };
  //   console.log("CALL OF putDatabase: this.url=", this.url, "; path=", path);
  //   const colUrl = this.url + path;
  //   return typedFetch<any>(colUrl, options);
  // }

  /**
   * Subscribes to the given collection. Opens a connection for
   * server-sent events, and sends events back to main with the data.
   * @param path  a string that represents the path to the document the collection
   *              should be added to
   * @param authToken a string that represents the user's authentication token to the database
   */
  subscribeCol(path: string, authToken: string): void {
    path = this.url + path + "?mode=subscribe";

    // Create a JSON schema validator.
    const Ajv = require("ajv");
    const ajv = new Ajv();

    fetchEventSource(path, {
      // Pass in the headers
      method: "GET",
      headers: {
        "accept": "application/json",
        Authorization: "Bearer " + authToken
      },

      // Handle the messages
      onmessage(msg: EventSourceMessage) {
        console.log("RUN OF onmessage;");
        console.log("msg=", msg);

        // Validate the message from the query
        const valid = ajv.validate(EventSchema, msg);
        if (!valid) {
          slog.info("subscribeCol: Failed to validate response.");
          console.log(ajv.errors);
          throw new Error(
            `Internal Server Error: Could not validate message`,
          );
        }

        switch(msg.event) {
          case "": // Database sent an empty message for keeping connection open
            console.log("SSE sent message: \"", msg.data, "\"");
            break;
          case "update": // Database had either a new post or a post modification
            // Convert the data to JSON and send it to main
            console.log("BEFORE sending a newSSEUpdateEvent");
            let eventData = JSON.parse(msg.data);
            const newSSEUpdateEvent = new CustomEvent("sseUpdateEvent", {
              detail: {JSONdata: eventData}
            });
            document.dispatchEvent(newSSEUpdateEvent);
            break;
          case "delete": // Database had a post deleted
            // Convert the data to JSON and send it to main
            console.log("BEFORE sending a newSSEDeleteEvent");

            let eventPath = JSON.parse(msg.data);
            const newSSEDeleteEvent = new CustomEvent("sseDeleteEvent", {
              detail: {JSONpath: eventPath}
            });
            document.dispatchEvent(newSSEDeleteEvent);
            break;
          default:
            console.log("SSE sent unknown event: ", msg);
        }
      },
      // onerror() {
      //   console.log("SSE fetch connection ran into an error!");
      //   throw new Error(`Could not establish a connection to the database.`);
      // },
    
      // Keep connection open when the browser tab/window is hidden
      openWhenHidden: true
      
    });

  }

  /**
   * Creates a document representing a posted message.
   * It will have a random name at the given location.
   *
   * @param path      a string representing the path of the document's collection to add
   *                  the new document to.
   * @param authToken a string that represents the user's authentication token to the database
   * @param msg       a string representing the post's message.
   * @param parent    a string representing the post's parent message.
   * @returns         type any representing a JSON object that was returned by the given database.
   */
  postDoc(
    path: string,
    authToken: string,
    msg: string,
    parent: string,
  ): Promise<any> {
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

    console.log("RUN of postDoc");
    console.log("docUrl=", docUrl);
    console.log("options.body=", options.body);
    return typedFetch<JSON>(docUrl, options);
  }

  /**
   * Deletes a document with a specific name
   *
   * @param path  a string that represents the path to the desired document.
   * @param authToken a string that represents the user's authentication token to the database
   * @returns     a Promise of type number that represents the response code returned by the database.
   */
  deleteDoc(path: string, authToken: string): Promise<number> {
    const options = {
      method: "DELETE",
      headers: {
        "Accept": "application/json",
        Authorization: "Bearer " + authToken,
        "Content-Type": "application/json",
      },
    };


    const docUrl = this.url + path;

    slog.info("deleteDoc: docUrl is '" + docUrl + ".");
    return checkResponseFetch(docUrl, options);
  }

  /**
   * Calls PATCH on the document at the given path.
   * 
   * @param path      the path of the document in the database
   * @param authToken a string that represents the user's authentication token to the database
   * @param op        the type of operation to use for the PATCH
   * @param JSONpath  the path to the JSON value to patch
   * @param JSONvalue the value to modify at the JSONpath
   * @returns         Promise of type any representing a JSON object returned by the database.
   *                  Confirms whether the patch was successful or not.
   */
  patchDoc(path: string, authToken: string, op: string, jsonPath: string, jsonValue: string): Promise<any> {
    const options = {
      method: "PATCH",
      body: `[{"op": "${op}",
              "path": "${jsonPath}",
              "value": "${jsonValue}"}]`,
      headers: {
        "Accept": "application/json",
        Authorization: "Bearer " + authToken,
        "Content-Type": "application/json",
      },
    };

    console.log("options.body=", options.body);

    const docUrl = this.url + path;

    console.log("this.url=", this.url);
    console.log("path=", path);


    console.log("docUrl=", docUrl);

    return typedFetch<JSON>(docUrl, options);
  }
}
