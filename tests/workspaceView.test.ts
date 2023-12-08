import { test, expect, jest, beforeAll} from "@jest/globals";
import {
    WorkspaceView,
    Workspace
  } from "../src/views/workspaceView";

beforeAll(() => {
    // Create a Mock DOM
    document.body.innerHTML = "";

    // Mock workspace 
    let workspaceDialog = document.createElement("dialog");
    workspaceDialog.setAttribute("id", "workspaces-modal");

    let workspaceDialogContents = document.createElement("section");
    workspaceDialogContents.setAttribute("id", "workspaces-settings-list-of-workspaces-section");
    workspaceDialog.appendChild(workspaceDialogContents);

    let workspaceCloseButton = document.createElement("button");
    workspaceCloseButton.setAttribute("id", "workspace-close-button");

    let workspaceCreateButton = document.createElement("button");
    workspaceCreateButton.setAttribute("id", "create-workspace-button");

    let workspaceTextInput = document.createElement("input");
    workspaceTextInput.setAttribute("id", "new-workspace-input");

    let workspaceBanner = document.createElement("section");
    workspaceBanner.setAttribute("id", "workspace-name-info");

    document.body.appendChild(workspaceDialog);
    document.body.append(workspaceCloseButton);
    document.body.append(workspaceCreateButton);
    document.body.appendChild(workspaceTextInput);
    document.body.append(workspaceBanner);
});

test("1. close workspace modal", async () => {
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

// test("2. workspace select", async () => {
//     let workspaceView = new WorkspaceView();

//     let dummyWorkspace1: Workspace = {name: "dummy1", channels: []};
//     workspaceView.updateWorkspaces([dummyWorkspace1]);

//     const workspaceNameAndOpenArrowContainerElem =
//         document.querySelector(".workspaceNameAndOpenArrowContainer");
//     if (!(workspaceNameAndOpenArrowContainerElem instanceof HTMLElement)) {
//         console.log(
//             "workspaceNameAndOpenArrowContainerElem is not a Section element!",
//             workspaceNameAndOpenArrowContainerElem,
//         );
//         return;
//     }

//     const handler = jest.fn<EventListener>();
//     document.addEventListener("updateChannelsEvent", handler);
//     document.addEventListener("clearChannelBannerEvent", handler);
//     document.addEventListener("clearPostsEvent", handler);

//     const testEvent = new Event("click", {});
//     workspaceNameAndOpenArrowContainerElem.dispatchEvent(testEvent);

//     // Wait .5 second
//     await new Promise((r) => setTimeout(r, 500));

//     expect(handler).toHaveBeenCalledTimes(3);
// });

test("3. workspace mouse hover", async () => {
    let workspaceView = new WorkspaceView();

    let dummyWorkspace1: Workspace = {name: "dummy1", channels: []};
    workspaceView.updateWorkspaces([dummyWorkspace1]);

    const workspaceNameAndOpenArrowContainerElem =
        document.querySelector(".workspaceNameAndOpenArrowContainer");
    if (!(workspaceNameAndOpenArrowContainerElem instanceof HTMLElement)) {
        console.log(
            "workspaceNameAndOpenArrowContainerElem is not a Section element!",
            workspaceNameAndOpenArrowContainerElem,
        );
        return;
    }

    const handler = jest.fn<EventListener>();
    document.addEventListener("updateChannelsEvent", handler);
    document.addEventListener("clearChannelBannerEvent", handler);
    document.addEventListener("clearPostsEvent", handler);

    const testEvent1 = new Event("mouseenter", {});
    workspaceNameAndOpenArrowContainerElem.dispatchEvent(testEvent1);
    const testEvent2 = new Event("mouseenter", {});
    workspaceNameAndOpenArrowContainerElem.dispatchEvent(testEvent2);

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));

    expect(handler).toHaveBeenCalledTimes(0);
});

test("4. workspace delete dispatch event", async () => {
    let workspaceView = new WorkspaceView();

    let dummyWorkspace1: Workspace = {name: "dummy1", channels: []};
    workspaceView.updateWorkspaces([dummyWorkspace1]);

    const newWorkspaceSection = document.querySelector(".workspaceNameWithDeleteButtonContainer");
    if (!(newWorkspaceSection instanceof HTMLElement)) {
        return;
    }
    const deleteCurrentWorkspaceButton =
      newWorkspaceSection.querySelector("button");
    if (!(deleteCurrentWorkspaceButton instanceof HTMLButtonElement)) {
      console.log(
        "deleteCurrentWorkspaceButton is not a Button element!",
        deleteCurrentWorkspaceButton,
      );
      return;
    }

    const handler = jest.fn<EventListener>();
    document.addEventListener("updateChannelsEvent", handler);
    document.addEventListener("deleteWorkspaceEvent", handler);

    const testEvent = new Event("click", {});
    deleteCurrentWorkspaceButton.dispatchEvent(testEvent);

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));

    expect(handler).toHaveBeenCalledTimes(2);
});

test("5. workspace delete update", async () => {
    let workspaceView = new WorkspaceView();

    let dummyWorkspace1: Workspace = {name: "dummy1", channels: []};
    workspaceView.updateWorkspaces([dummyWorkspace1]);

    const spy = jest.spyOn(workspaceView, "updateWorkspaces");

    workspaceView.deleteWorkspace("hi");

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));

    expect(spy).toHaveBeenCalledTimes(1);
});