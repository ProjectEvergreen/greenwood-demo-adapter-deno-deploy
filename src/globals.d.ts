// Note: Deno LSP has issues with .css files
// // @ts-expect-error - https://github.com/denoland/deno/issues/36583
declare module "*?type=raw" {
  const text: string;

  export default text;
}
