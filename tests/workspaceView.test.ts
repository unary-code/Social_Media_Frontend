import { test, expect, jest, beforeAll} from "@jest/globals";
import {
    WorkspaceView,
  } from "../src/views/workspaceView";

beforeAll(() => {
    // Create a Mock DOM
    document.body.innerHTML = "";

    // Mock workspace 
    let workspaceDialog = document.createElement("dialog");
    workspaceDialog.setAttribute("id", "workspaces-modal");

    let workspaceCloseButton = document.createElement("button");
    workspaceCloseButton.setAttribute("id", "workspace-close-button");

    let workspaceCreateButton = document.createElement("button");
    workspaceCreateButton.setAttribute("id", "create-workspace-button");

    let workspaceTextInput = document.createElement("input");
    workspaceTextInput.setAttribute("id", "new-workspace-input");

    document.body.appendChild(workspaceDialog);
    document.body.append(workspaceCloseButton);
    document.body.append(workspaceCreateButton);
    document.body.append(workspaceTextInput);
});

test("1. workspace", async () => {
    new WorkspaceView();
  
    const handler = jest.fn<EventListener>();
    document.addEventListener("createWorkspaceEvent", handler);

    // Get the add workspace button and input
    const workspaceCreateButton = document.getElementById(
        "create-workspace-button",
    );

    // Confirm their HTML types
    if (!(workspaceCreateButton instanceof HTMLButtonElement)) {
        console.log(
            "createWorkspaceButton is not a button element",
            workspaceCreateButton,
        );
        return;
    }
    
    const testEvent = new Event("click", {});
    workspaceCreateButton.dispatchEvent(testEvent);

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));
  
    expect(handler).toHaveBeenCalledTimes(1);
  });


