import { slog } from "./slog";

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
 * Model class that interfaces with the database.
 */
export class Model {
    private url: string;

    constructor(databaseUrl: string) {
        this.url = databaseUrl;
    }

    loginNewUser(username: string, auth_path: string): Promise<string> {
        const options = {
            method: "POST",
            body: `{"username": "${username}"}`,
            headers: {
                "Content-Type": "application/json",
            },
        };
        const authUrl = this.url + "/" + auth_path;
        return typedFetch<string>(authUrl, options);
    }
}
