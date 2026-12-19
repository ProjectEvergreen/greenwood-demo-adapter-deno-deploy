import { html } from "lit";
import { getProductById } from "../../services/products.ts";
import "../../components/card/card.ts";
import type { Compilation, Page } from "@greenwood/cli";

type Params = {
  id: string;
};

export async function getBody(
  _compilation: Compilation,
  _page: Page,
  _request: Request,
  params: Params,
) {
  const product = await getProductById(parseInt(params.id, 10));
  const { title, thumbnail } = product;

  return html`
    <div class="products-cards-container">
      <app-card
        title="${title}"
        thumbnail="${thumbnail}"
      ></app-card>
    </div>
  `;
}

// TODO: is this getting dropped?
// otherwise do https://github.com/ProjectEvergreen/greenwood/issues/1735
// export const prerender = false;
