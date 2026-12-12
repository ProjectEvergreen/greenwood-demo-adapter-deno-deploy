import styles from "./card.css?type=text";

export default class Card extends HTMLElement {
  selectItem() {
    const itemSelectedEvent = new CustomEvent("update-modal", {
      detail: {
        content: `You selected the "${this.title}"`,
      },
    });

    globalThis.dispatchEvent(itemSelectedEvent);
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const thumbnail = this.getAttribute("thumbnail");
      const title = this.getAttribute("title");
      const id = this.getAttribute("id");
      const template = document.createElement("template");
      const link = id ? `<a href="/product/${id}/">View Item Details</a>` : "";

      template.innerHTML = `
        <style>
          ${styles}
        </style>
        <div>
          <h3>${title}</h3>
          <img src="${thumbnail}" alt="${title}" loading="lazy" width="100%">
          ${link}
          <button onclick="this.getRootNode().host.selectItem()">Preview Item Details</button>
        </div>
      `;
      this.attachShadow({ mode: "open" });
      this.shadowRoot.appendChild(template.content.cloneNode(true));
    }
  }
}

customElements.define("app-card", Card);
