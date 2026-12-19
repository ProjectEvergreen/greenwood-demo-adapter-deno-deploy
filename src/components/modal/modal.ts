import styles from "./modal.css?type=text";

const template = document.createElement("template");

/**
 * An event that's fired when the modal content needs to be updated
 */
export class UpdateModalEvent extends Event {
  static readonly eventName = "update-modal";

  readonly content: string;

  constructor(content: string) {
    super(UpdateModalEvent.eventName, { bubbles: true, composed: true });
    this.content = content;
  }
}

template.innerHTML = `
  <style>
    ${styles}
  </style>
  <dialog>
    <h3 id="content"></h3>
    <button autofocus>Close</button>
  </dialog>
`;

export default class Modal extends HTMLElement {
  updateModal(detail: CustomEvent<UpdateModalEvent>["detail"]) {
    console.log(`selected item is => ${detail.content}`);
    const modal = this.shadowRoot.querySelector("dialog");

    modal.querySelector("#content").textContent = detail.content;
    modal.showModal();
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.appendChild(template.content.cloneNode(true));
    }

    // setup event handlers for updating and closing the dialog
    globalThis.addEventListener(
      "update-modal",
      (event: CustomEvent<UpdateModalEvent>) => {
        this.updateModal(event.detail);
      },
    );

    const modal = this.shadowRoot.querySelector("dialog");

    modal.querySelector("button").addEventListener("click", () => {
      modal.close();
    });
  }
}

customElements.define("app-modal", Modal);
