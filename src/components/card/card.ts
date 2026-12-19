import { html, LitElement, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import { UpdateModalEvent } from "../modal/modal.ts";
// CSS imports not supported in Deno Deploy yet
// import sheet from "./card.css" with { type: "css" };
import styles from "./card.css?type=text";

@customElement("app-card")
export class Card extends LitElement {
  @property()
  accessor title: string = "";

  @property()
  accessor thumbnail: string = "";

  @property()
  accessor id: string = "";

  static styles = [unsafeCSS(styles)];

  constructor() {
    super();

    this.title;
    this.thumbnail;
    this.id;
  }

  selectItem() {
    const content = `You selected the "${this.title}"`;

    globalThis.dispatchEvent(new UpdateModalEvent(content));
  }

  render() {
    const { title, thumbnail, id } = this;

    if (!title && !thumbnail) {
      return;
    }

    const link = id
      ? html`<a href="/product/${id}/">View Item Details</a>`
      : "";

    return html`
      <div>
        <h3>${title}</h3>
        <img src="${thumbnail}" alt="${title}" loading="lazy" width="100%">
        ${link}
        <button @click="${this.selectItem}">View Item Details</button>
      </div>
    `;
  }
}
