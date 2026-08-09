import "../../components/card/card.ts";
import { getProductById } from "../../services/products.ts";

interface PageProps {
  request: Request;
  params: {
    id: string;
  };
}

export default class ProductDetailsPage extends HTMLElement {
  #id;

  constructor({ params }: PageProps) {
    super();
    this.#id = params?.id;
  }

  async connectedCallback() {
    const product = await getProductById(this.#id);
    const { title, thumbnail } = product;

    this.innerHTML = `
      <div class="products-cards-container">
        <app-card
          title="${title}"
          thumbnail="${thumbnail}"
        >
        </app-card>
      </div>
    `;
  }
}
