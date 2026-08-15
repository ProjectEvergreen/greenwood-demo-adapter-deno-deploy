import { parentPort } from "node:worker_threads";

function startLoaderWorker(loaderReady) {
  parentPort.once("message", ({ port }) => {
    port.on("message", async ({ action, url, signal }) => {
      const state = new Int32Array(signal);
      let message;

      try {
        const loader = await loaderReady;

        message = {
          result: await loader[action](url),
        };
      } catch (error) {
        const normalizedError = error instanceof Error
          ? error
          : new Error(String(error));

        message = {
          error: {
            message: normalizedError.message,
            name: normalizedError.name,
            stack: normalizedError.stack,
          },
        };
      }

      port.postMessage(message);
      Atomics.store(state, 0, 1);
      Atomics.notify(state, 0);
    });
  });
}

export { startLoaderWorker };
