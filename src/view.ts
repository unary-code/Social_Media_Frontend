import { slog } from "./slog";

/* UNUSED PACKAGE */

declare global {
  // Map containing the events that will be sent between view and main.
  interface DocumentEventMap {
  }
}

// /* A web component to display one post reaction */
// class ReactionDisplay extends HTMLElement {
//   constructor() {
//     super();
//     this.attachShadow({ mode: "open" });
//   }

//   displayReaction(post: Post, icon: string, label: string): void {
//     console.log(post);
//     if (this.shadowRoot) {
//       this.shadowRoot.innerHTML += `
//         <section>
//           <button class="reaction-button"><iconify-icon icon="${icon}" aria-label="${label}"></iconify-icon></button>
//         </section>
//         <section>
//           post.reactions.get("celebrate").length.toString();
//         </section>
//       `;
//     } else {
//       throw new Error("shadowRoot does not exist");
//     }
//   }
// }

// /* A web component to display posts */
// class PostsDisplay extends HTMLElement {
//   constructor() {
//     super();
//     this.attachShadow({ mode: "open" });
//   }

//   connectedCallback(): void {
//     this.clear();
//   }

//   clear(): void {
//     if (this.shadowRoot) {
//       this.shadowRoot.innerHTML = "";
//     } else {
//       throw new Error("shadowRoot does not exist");
//     }
//   }

//   displayPost(post: Post): void {
//     console.log(post);
//     if (this.shadowRoot) {
//       this.shadowRoot.innerHTML += `
//         <section>
//           <p>Activity: ${activity.activity}</p>
//           <p>Type: ${activity.type}</p>
//           <p>Participants: ${activity.participants}</p>
//           <p>Price: ${activity.price}</p>
//           <p>Link: ${activity.link}</p>
//           <p>Key: ${activity.key}</p>
//           <p>Accessibility: ${activity.accessibility}</p>
//         </section>
//       `;
//     } else {
//       throw new Error("shadowRoot does not exist");
//     }
//   }
// }

// customElements.define("reaction-display", ReactionDisplay);
// customElements.define("posts-display", PostsDisplay);

export class View {
  constructor() {
    console.log("IN constructor of VIEW");
    const tmpl = document.querySelector("#main-page-template");
    if (!(tmpl instanceof HTMLTemplateElement)) {
      console.log("!(tmpl is instanceof HTMLTemplateElement)");
      console.log("tmpl=", tmpl);
      console.log("typeof(tmpl)=", typeof tmpl);
      // handle error...
    } else {
      // Clone template for use (pass true for deep clone)
      const clone = tmpl.content.cloneNode(true);
      console.log("BEFORE appending clone to document.body");

      document.body.append(clone);

      const newChannelInput = document.querySelector("#newChannel");
      const createChannelButton = document.querySelector(
        "#createChannelButton",
      );
      console.log("newChannelInput=", newChannelInput);
      console.log("createChannelButton=", createChannelButton);

      // Confirm the new channel elements are the expected types.
      if (!(newChannelInput instanceof HTMLInputElement)) {
        console.log("newChannelInput is not an input:", newChannelInput);
        return;
      }

      if (!(createChannelButton instanceof HTMLButtonElement)) {
        console.log(
          "Create Channel Button is not a button:",
          createChannelButton,
        );
        return;
      }
    }
  }
}
