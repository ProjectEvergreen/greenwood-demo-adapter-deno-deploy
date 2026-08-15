/// <reference lib="deno.ns" />
import module from "node:module";
import { setEnvironmentData } from "node:worker_threads";
import { createSyncLoaderHooks } from "../bridge.js";
import { denoLoaderHooks } from "./hooks.js";

// Deno does not currently propagate --import preloads to node:worker_threads.
// Publish this loader's URL so worker entry points can preload it without
// knowing anything about the loader or the externals it handles.
setEnvironmentData("@greenwood/worker-imports", [import.meta.url]);

module.registerHooks(
  createSyncLoaderHooks(new URL("./worker.js", import.meta.url), {
    // Let the outer compatibility hook preserve Deno's native JSON semantics.
    shouldLoad: (url) => !url.pathname.endsWith(".json"),
    shouldResolve: (url) => !url.pathname.endsWith(".json"),
    workerOptions: {
      execArgv: [],
    },
  }),
);

// Register these last so Deno-specific cases run before the generic Greenwood
// resource pipeline and can short-circuit it when necessary.
module.registerHooks(denoLoaderHooks);
