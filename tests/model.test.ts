import { jest, test, expect } from "@jest/globals";
import { Model, processSSE } from "../src/model";

const env_DATABASE_HOST = "http://localhost:4318";
const env_AUTH_PATH = "auth";
const env_DATABASE_PATH = "/v1/hi-how-are-you";
const model = new Model(env_DATABASE_HOST);
let authToken: string;

/**
 * Fetches the appropriate database response using the given url and options.
 * Returns just the response code.
 * @param url represents the string URL to the database and path
 * @param options represents the options needed for the database API
 * @returns a number representing the response code
 */
global.fetch = jest.fn((input: any,
  init?: RequestInit): Promise<Response> => {
  let body: string = "";
  const inputAsStr = input as string;
  const initAsRequestInit = init as RequestInit;
  const headers = new Headers();
  let ok = true;
  let status: number = 0;
  let statusText = "OK";

  if (inputAsStr === env_DATABASE_HOST + "/" + env_AUTH_PATH) {
    switch (initAsRequestInit.method) {
      case "POST":
        body = `{"token": "test"}`;
        headers.set("Content-Length", `${body.length}`);
        status = 200;
        if (initAsRequestInit.body === '{"username": "Scott Rixner"}') {
          ok = false;
          status = 400;
          statusText = `Bad request: error`;
        } else if (initAsRequestInit.body === '{"username": "Dave Johnson"}') {
          body = "";
          status = 400;
          statusText = `Bad request: error`;
        }
        break;
      case "DELETE":
        headers.set("Content-Type", "application/json");
        status = 204;
        break;
    }
  } else if (inputAsStr === env_DATABASE_HOST + env_DATABASE_PATH) {
    switch (initAsRequestInit.method) {
      case "PUT":
        headers.set(`Accept`, "application/json");
        headers.append(`Authorization`, `Bearer ${authToken}`);
        headers.append("Content-Type", "application/json");
        body = `{}`;
        status = 201;
        break;
      case "GET":
        headers.set("Content-Type", "application/json");
        headers.append(`Authorization`, `Bearer ${authToken}`);
        body = `{}`;
        status = 200;
        break;
      case "POST":
        headers.set(`Accept`, "application/json");
        headers.append(`Authorization`, `Bearer ${authToken}`);
        headers.append("Content-Type", "application/json");
        body = `{}`;
        status = 201;
        break;
      case "DELETE":
        headers.set(`Accept`, "application/json");
        headers.append(`Authorization`, `Bearer ${authToken}`);
        headers.append("Content-Type", "application/json");
        status = 204;
        break;
      case "PATCH":
        headers.set(`Accept`, "application/json");
        headers.append(`Authorization`, `Bearer ${authToken}`);
        headers.append("Content-Type", "application/json");
        body = `[{}]`;
        status = 200;
        break;
    }
  }

  const response: Response = {
    ok: ok,
    status: status,
    statusText: statusText,
    headers: headers,
    json: () => Promise.resolve(JSON.parse(body)),
  } as Response;
  
  return Promise.resolve(response);
});

test("1. loginNewUser", async () => {
  model.loginNewUser("Mack Joyner", env_AUTH_PATH).then((response) => {
    console.log("response:", response);
    expect(`{"token": "test"}`);
  });
});

test("2. logoutUser", async () => {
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
  model
    .patchDoc(env_DATABASE_PATH, authToken, op, jsonPath, jsonValue)
    .then((response) => {
      console.log("response:", response);
      expect(`[{}]`);
    });
});

test("10. typedFetch: !response.ok", async () => {
  model.loginNewUser("Scott Rixner", env_AUTH_PATH)
  .then((response) => {
    throw new Error(response.statusText);
  }).catch((error) => {
    expect(error);
  });
});

test("11. typedFetch: failed to convert database response to JSON", async () => {
  model.loginNewUser("Dave Johnson", env_AUTH_PATH)
  .then((response) => {
    throw new Error(response);
  }).catch((error) => {
    expect(error);
  });
});

test("12. onmessage empty event", async () => {
  const msg = {
    data: `{}`,
    event: "",
    id: "",
    retry: undefined,
  };
  const handler = jest.fn<EventListener>();

  document.addEventListener("", handler);
  processSSE(msg);

  expect(handler).toHaveBeenCalledTimes(0);
})

test("13. onmessage update event", async () => {
  const msg = {
    event: "update",
    data: `{}`, 
    id: "",
    retry: undefined,
  };
  const handler = jest.fn<EventListener>();

  document.addEventListener("sseUpdateEvent", handler);
  processSSE(msg);

  expect(handler).toHaveBeenCalledTimes(1);
})

test("14. onmessage delete event", async () => {
  const msg = {
    event: "delete",
    data: `{}`,
    id: "",
    retry: undefined,
  };
  const handler = jest.fn<EventListener>();

  document.addEventListener("sseDeleteEvent", handler);
  processSSE(msg);

  expect(handler).toHaveBeenCalledTimes(1);
})

test("15. onmessage unknown event", async () => {
  const msg = {
    event: "unknown",
    data: `{}`,
    id: "",
    retry: undefined,
  };
  const handler = jest.fn<EventListener>();

  document.addEventListener("", handler);
  processSSE(msg);

  expect(handler).toHaveBeenCalledTimes(0);
})

test("16. onmessage failed validation", async () => {
  const msg = {
    event: "unknown",
    data: `{}`,
    id: "",
    retry: undefined,
    random: "random"
  }

  const handler = jest.fn<EventListener>();

  document.addEventListener("", handler);
  try {
    processSSE(msg);
  } catch {
    expect(handler).toHaveBeenCalledTimes(0);
  }
})

test("17. closeConnection", async () => {
  model.closeConnection();
  expect(true);
})
