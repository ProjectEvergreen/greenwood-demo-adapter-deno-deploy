import { renderFromHTML } from "wc-compiler";
import { getProducts } from "../../services/products.ts";

export async function handler(request: Request) {
  const params = new URLSearchParams(
    request.url.slice(request.url.indexOf("?")),
  );
  const limit = params.has("limit") ? parseInt(params.get("limit") ?? "5") : 5;
  const offset = params.has("offset")
    ? parseInt(params.get("offset") ?? "0")
    : 0;
  const products = (await getProducts()).slice(offset, offset + limit);
  const { html } = await renderFromHTML(
    `
    ${
      products.map((item, idx) => {
        const { id, title, thumbnail } = item;

        return `
          <app-card
            id="${id}"
            title="${offset + idx + 1}) ${title}"
            thumbnail="${thumbnail}"
          ></app-card>
        `;
      }).join("")
    }
  `,
    [
      new URL("../../components/card/card.ts", import.meta.url),
    ],
  );

  return new Response(html, {
    headers: new Headers({
      "Content-Type": "text/html",
    }),
  });
}
