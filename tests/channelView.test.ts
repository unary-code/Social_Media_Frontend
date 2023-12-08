import { test, expect, jest, beforeAll} from "@jest/globals";
import {
    ChannelView,
  } from "../src/views/channelView";
// import { ButtonSound } from "../src/buttonSound";

beforeAll(() => {
    // Create a Mock DOM
    document.body.innerHTML = "";

    // <ul class="channel-sidebar" id="sidebar-channels-list"></ul>

    // Mock workspace 
    let sidebarChannelsList = document.createElement("ul");
    sidebarChannelsList.setAttribute("id", "sidebar-channels-list");






    let workspaceCloseButton = document.createElement("button");
    workspaceCloseButton.setAttribute("id", "workspace-close-button");

    let channelBannerEle = document.createElement("section");
    channelBannerEle.setAttribute("id", "channel-banner");

    document.body.appendChild(sidebarChannelsList);
    document.body.appendChild(channelBannerEle);

});


test("1. click on channel button to select that channel", async () => {
    const handler = jest.fn<EventListener>();
    document.addEventListener("getPostsEvent", handler);

    //
    const channelView = new ChannelView();

    const workspaceToShow = {name: "animals", channels: [{name: "cats", posts: []}, {name: "dogs", posts: []}]};

    // Purpose: to create the buttons for the 'cats' and 'dogs' channels,
    // and to create the 'Create Channel:' form;
    // All of these elements are created in the left sidebar of the page.
    channelView.updateChannels(workspaceToShow);

    const catsChannelComponentId = "channel-component-" + encodeURIComponent("cats");

    // Simulate the user clicking the 'cats' channel button.
    const catsChannelComponent = document.querySelector("#" + catsChannelComponentId);
    
    const catsChannelButton = catsChannelComponent?.shadowRoot?.querySelector("button#channel-list-button") as HTMLButtonElement;

    catsChannelButton?.click();
    
    // const testEvent = new Event("click", {});
    // workspaceCreateButton.dispatchEvent(testEvent);

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));
  
    expect(handler).toHaveBeenCalledTimes(1);
  });

  

  test("2. click on the button to create a new channel", async () => {
    const handler = jest.fn<EventListener>();
    document.addEventListener("createChannelEvent", handler);

    //
    const channelView = new ChannelView();

    const workspaceToShow = {name: "animals", channels: [{name: "cats", posts: []}, {name: "dogs", posts: []}]};

    // Purpose: to create the buttons for the 'cats' and 'dogs' channels,
    // and to create the 'Create Channel:' form;
    // All of these elements are created in the left sidebar of the page.
    channelView.updateChannels(workspaceToShow);


    const chanInputEle = document.querySelector("#new-channel-name") as HTMLInputElement;
    chanInputEle.value = "penguins";

    const chanButtonEle = document.querySelector("#create-channel-button") as HTMLButtonElement;

    chanButtonEle.click();
    //

    
  

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));
  
    expect(handler).toHaveBeenCalledTimes(1);
  });

  
  test("3. click on channel X button to delete that channel", async () => {
    const handler = jest.fn<EventListener>();
    document.addEventListener("deleteChannelEvent", handler);

    //
    const channelView = new ChannelView();

    const workspaceToShow = {name: "animals", channels: [{name: "cats", posts: []}, {name: "dogs", posts: []}]};

    // Purpose: to create the buttons for the 'cats' and 'dogs' channels,
    // and to create the 'Create Channel:' form;
    // All of these elements are created in the left sidebar of the page.
    channelView.updateChannels(workspaceToShow);

    const catsChannelComponentId = "channel-component-" + encodeURIComponent("cats");

    // Simulate the user clicking the 'cats' channel button.
    const catsChannelComponent = document.querySelector("#" + catsChannelComponentId);
    
    const catsChannelDeleteButton = catsChannelComponent?.shadowRoot?.querySelector("button#channel-list-delete-button") as HTMLButtonElement;

    catsChannelDeleteButton?.click();
    
    // const testEvent = new Event("click", {});
    // workspaceCreateButton.dispatchEvent(testEvent);

    // Wait .5 second
    await new Promise((r) => setTimeout(r, 500));
  
    expect(handler).toHaveBeenCalledTimes(1);
  });

  
  // channel-list-delete-button