/// <reference lib="deno.ns" />

import { assertEquals } from "@std/assert";
import { getProductById, getProducts } from "../../src/services/products.ts";

Deno.test("product services request and return product data", async () => {
  const product = {
    id: "1",
    title: "Deno Dinosaur",
    thumbnail: "https://example.com/deno.png",
  };
  const requestedUrls: string[] = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (input: string | URL | Request) => {
    const url = String(input);
    requestedUrls.push(url);

    return Promise.resolve(
      Response.json(
        url.endsWith("/products") ? { products: [product] } : product,
      ),
    );
  };

  try {
    assertEquals(await getProductById(1), product);
    assertEquals(await getProducts(), [product]);
    assertEquals(requestedUrls, [
      "https://dummyjson.com/products/1",
      "https://dummyjson.com/products",
    ]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
