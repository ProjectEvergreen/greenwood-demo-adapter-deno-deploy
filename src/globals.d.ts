import type { UpdateModalEvent } from "./components/modal/modal.ts";

// Note: Deno LSP has issues with .css files
// // @ts-expect-error - https://github.com/denoland/deno/issues/36583
declare module "*?type=text" {
  const text: string;

  export default text;
}

declare global {
  interface GlobalEventHandlersEventMap {
    "update-modal": UpdateModalEvent;
  }
}
