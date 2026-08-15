import {
  MessageChannel,
  receiveMessageOnPort,
  Worker,
} from "node:worker_threads";

const DEFAULT_TIMEOUT = 30_000;

function hasCondition(context, condition) {
  return context.conditions?.includes?.(condition) ??
    context.conditions?.has?.(condition) ??
    false;
}

class SyncLoaderBridge {
  constructor(workerUrl, workerOptions = {}, timeout = DEFAULT_TIMEOUT) {
    const { port1, port2 } = new MessageChannel();

    this.port = port1;
    this.timeout = timeout;
    this.worker = new Worker(workerUrl, workerOptions);
    this.worker.postMessage({ port: port2 }, [port2]);
    this.port.unref();
    this.worker.unref();
  }

  dispatch(action, url) {
    const signal = new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT);
    const state = new Int32Array(signal);

    this.port.postMessage({ action, url, signal });

    if (Atomics.wait(state, 0, 0, this.timeout) === "timed-out") {
      throw new Error(
        `Timed out waiting for Greenwood's ${action} loader hook for ${url}`,
      );
    }

    const response = receiveMessageOnPort(this.port)?.message;

    if (!response) {
      throw new Error(
        `Greenwood's ${action} loader hook returned no response for ${url}`,
      );
    }

    if (response.error) {
      const error = new Error(response.error.message);

      error.name = response.error.name;
      error.stack = response.error.stack;
      throw error;
    }

    return response.result;
  }
}

function createSyncLoaderHooks(workerUrl, options = {}) {
  const bridge = new SyncLoaderBridge(
    workerUrl,
    options.workerOptions,
    options.timeout,
  );

  return {
    resolve(specifier, context, nextResolve) {
      if (!options.includeRequire && hasCondition(context, "require")) {
        return nextResolve(specifier, context);
      }

      const { parentURL } = context;
      const url = specifier.startsWith("file://")
        ? new URL(specifier)
        : specifier.startsWith(".") && parentURL
        ? new URL(specifier, parentURL)
        : undefined;

      if (
        !options.includeJavaScript &&
        url &&
        /\.(?:[cm]?js|json|node)$/.test(url.pathname)
      ) {
        return nextResolve(specifier, context);
      }

      const shouldDispatch = url &&
        (options.shouldResolve?.(url, context) ?? true);

      if (shouldDispatch && bridge.dispatch("resolve", url.href).shouldHandle) {
        return {
          url: url.href,
          shortCircuit: true,
        };
      }

      return nextResolve(specifier, context);
    },

    load(url, context, nextLoad) {
      const moduleUrl = new URL(url);

      // Built-in modules never represent user resources and must stay inside
      // the runtime's native loader.
      if (moduleUrl.protocol === "node:") {
        return nextLoad(url, context);
      }

      if (
        !options.includeRequire &&
        (hasCondition(context, "require") ||
          context.format?.startsWith("commonjs"))
      ) {
        return nextLoad(url, context);
      }

      if (
        !options.includeJavaScript &&
        /\.(?:[cm]?js|json|node)$/.test(moduleUrl.pathname)
      ) {
        return nextLoad(url, context);
      }

      if (!(options.shouldLoad?.(moduleUrl, context) ?? true)) {
        return nextLoad(url, context);
      }

      const result = bridge.dispatch("load", url);

      return result ?? nextLoad(url, context);
    },
  };
}

export { createSyncLoaderHooks };
