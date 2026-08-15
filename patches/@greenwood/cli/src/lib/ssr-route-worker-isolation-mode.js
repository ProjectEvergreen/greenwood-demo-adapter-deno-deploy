// https://github.com/nodejs/modules/issues/307#issuecomment-858729422
import { getEnvironmentData, parentPort } from "node:worker_threads";

// Deno does not currently propagate --import preloads to worker threads.
// Load any imports registered by the parent without coupling Greenwood to a
// particular loader, filename, or external dependency.
// https://github.com/denoland/deno/issues/31992
const workerImportsReady = (async () => {
  if (typeof Deno === "undefined") {
    return;
  }

  const workerImports = getEnvironmentData("@greenwood/worker-imports") ?? [];

  for (const specifier of workerImports) {
    await import(specifier);
  }
})();

async function executeModule({ routeModuleUrl, request, compilation }) {
  const { handler } = await import(routeModuleUrl);
  const response = await handler(request, compilation);
  const html = await response.text();

  parentPort.postMessage(html);
}

parentPort.on("message", async (task) => {
  await workerImportsReady;
  await executeModule(task);
});
