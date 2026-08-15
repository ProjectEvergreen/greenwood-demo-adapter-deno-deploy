import { getEnvironmentData, parentPort } from "node:worker_threads";

// TODO: figure this out / apply to other worker implementations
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

async function executeModule({
  executeModuleUrl,
  moduleUrl,
  compilation = "{}",
  page = "{}",
  prerender = false,
  htmlContents = null,
  scripts = "[]",
  request,
  contentOptions = "{}",
  params,
}) {
  const { executeRouteModule } = await import(executeModuleUrl);
  const data = await executeRouteModule({
    moduleUrl,
    compilation: JSON.parse(compilation),
    page: JSON.parse(page),
    prerender,
    htmlContents,
    scripts: JSON.parse(scripts),
    request,
    contentOptions: JSON.parse(contentOptions),
    params: params ? JSON.parse(params) : params,
  });

  parentPort.postMessage(data);
}

parentPort.on("message", async (task) => {
  await workerImportsReady;
  await executeModule(task);
});