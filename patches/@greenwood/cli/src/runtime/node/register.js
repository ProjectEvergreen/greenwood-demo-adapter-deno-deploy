import module from "node:module";
import { createSyncLoaderHooks } from "../bridge.js";

module.registerHooks(
  createSyncLoaderHooks(new URL("./worker.js", import.meta.url), {
    // The internal loader worker must not inherit this preload and recursively
    // register another set of hooks.
    workerOptions: {
      env: {
        ...process.env,
        NODE_OPTIONS: "",
      },
      execArgv: [],
    },
  }),
);
