// Note: Deno LSP has issues with .css files
// // @ts-expect-error - https://github.com/denoland/deno/issues/36583
declare module "*?type=text" {
  const text: string;

  export default text;
}
