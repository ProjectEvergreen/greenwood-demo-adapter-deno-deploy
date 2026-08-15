import fs from "node:fs/promises";
import { builtinModules } from "node:module";
import { getDynamicPages } from "@greenwood/cli/src/lib/graph-utils.js";

const ADAPTER_OUTPUT_DIR = ".deno-deploy";
const ROUTE_WORKER_FILE = "route-worker.js";
const NODE_BUILTINS = new Set(
  builtinModules.map((specifier) => specifier.replace(/^node:/, "")),
);

function prefixNodeBuiltins() {
  return {
    name: "deno-prefix-node-builtins",
    resolveId: {
      order: "pre",
      handler(specifier) {
        if (NODE_BUILTINS.has(specifier)) {
          return { id: `node:${specifier}`, external: true };
        }
      },
    },
  };
}

function generateServer(
  apiRoutes,
  dynamicPages,
  outputDir,
  serveStatic,
  isolationMode,
) {
  const imports = [];
  const routes = [];

  const addRoute = ({ outputHref, route, segment, isolation }, type, index) => {
    const handlerAlias = `$handler${index}`;
    const outputPath = outputHref.replace(outputDir.href, "");
    const pathname = segment?.pathname ?? route;
    const shouldIsolate = isolation || isolationMode;
    const target = shouldIsolate
      ? `moduleUrl: new URL("../public/${outputPath}", import.meta.url).href, isolation: true`
      : `handler: ${handlerAlias}, isolation: false`;

    if (!shouldIsolate) {
      imports.push(
        `import { handler as ${handlerAlias} } from "../public/${outputPath}";`,
      );
    }

    routes.push(
      `  { pattern: new URLPattern({ pathname: ${
        JSON.stringify(pathname)
      } }), ${target}, type: "${type}", hasParams: ${Boolean(segment)} },`,
    );
  };

  dynamicPages.forEach((page, index) => addRoute(page, "page", index));
  [...apiRoutes.values()].forEach((api, index) => {
    addRoute(api, "api", dynamicPages.length + index);
  });

  // UPSTREAM NOTE: Deno Deploy runtime configuration is either static or dynamic. Once a
  // Greenwood project has API routes and uses a dynamic entrypoint, that entrypoint receives
  // every request and must also serve the static build output. Keep this fallback optional for
  // API-only projects, which otherwise do not need the @std/http runtime dependency.
  const staticImport = serveStatic
    ? `// deno-lint-ignore no-import-prefix
import { serveDir } from "jsr:@std/http@1.1.3/file-server";`
    : "";
  const fallback = serveStatic
    ? `return serveDir(request, {
    fsRoot: "./public",
    quiet: true,
    showDirListing: false,
  });`
    : 'return new Response("Not found", { status: 404 });';

  return `${imports.join("\n")}
${staticImport}

const routes = [
${routes.join("\n")}
];

async function invokeIsolatedRoute(route, request, params) {
  // A fresh worker matches Greenwood's per-request isolation semantics, but it also adds worker
  // startup and route module evaluation overhead. Consumers can disable isolation and use
  // idempotent custom element registration guards when that tradeoff is more appropriate.
  const body = ["GET", "HEAD"].includes(request.method.toUpperCase())
    ? null
    : await request.arrayBuffer();
  const worker = new Worker(new URL("./${ROUTE_WORKER_FILE}", import.meta.url).href, {
    type: "module",
  });

  return await new Promise((resolve, reject) => {
    const cleanup = () => {
      worker.terminate();
    };

    worker.addEventListener("message", ({ data }) => {
      cleanup();

      if (!data.ok) {
        const error = new Error(data.error.message);

        error.name = data.error.name;
        error.stack = data.error.stack;
        reject(error);
        return;
      }

      const { response } = data;

      resolve(new Response(response.body, {
        headers: response.headers,
        status: response.status,
        statusText: response.statusText,
      }));
    }, { once: true });
    worker.addEventListener("error", (event) => {
      cleanup();
      reject(event.error ?? new Error(event.message));
    }, { once: true });

    const message = {
      moduleUrl: route.moduleUrl,
      type: route.type,
      params,
      request: {
        url: request.url,
        method: request.method,
        headers: [...request.headers.entries()],
        body,
      },
    };

    try {
      worker.postMessage(message, body ? [body] : []);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

Deno.serve(async (request) => {
  const url = new URL(request.url);

  for (const route of routes) {
    const match = route.pattern.exec(url);

    if (match) {
      const params = route.hasParams ? match.pathname.groups : undefined;

      if (route.isolation) {
        return await invokeIsolatedRoute(route, request, params);
      }

      return route.type === "page"
        ? await route.handler(request, params)
        : await route.handler(request, { params });
    }
  }

  // TODO: handle base path
  if (url.pathname.startsWith("/api/")) {
    return Response.json({ error: "API route not found" }, { status: 404 });
  }

  ${fallback}
});
`;
}

function generateRouteWorker() {
  return `self.addEventListener("message", async ({ data }) => {
  try {
    const { moduleUrl, type, params, request: requestData } = data;
    const { handler } = await import(moduleUrl);
    const request = new Request(requestData.url, {
      method: requestData.method,
      headers: requestData.headers,
      body: requestData.body,
    });
    const response = type === "page"
      ? await handler(request, params)
      : await handler(request, { params });

    if (!(response instanceof Response)) {
      throw new TypeError("Isolated route handlers must return a Response object");
    }

    // Responses must currently be buffered to cross the worker boundary, so isolation mode does
    // not preserve streaming responses. ArrayBuffer keeps binary payloads intact.
    const body = response.body === null ? null : await response.arrayBuffer();

    self.postMessage({
      ok: true,
      response: {
        body,
        headers: [...response.headers.entries()],
        status: response.status,
        statusText: response.statusText,
      },
    }, body ? [body] : []);
  } catch (cause) {
    const error = cause instanceof Error
      ? cause
      : new Error(String(cause));

    self.postMessage({
      ok: false,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
    });
  }
});
`;
}

async function denoDeployAdapter(compilation, options) {
  const { static: serveStatic = true } = options;
  const { outputDir, projectDirectory } = compilation.context;
  const { isolation: isolationMode } = compilation.config;
  const dynamicPages = getDynamicPages(compilation);
  const adapterOutputUrl = new URL(
    `./${ADAPTER_OUTPUT_DIR}/`,
    projectDirectory,
  );

  await fs.rm(adapterOutputUrl, { recursive: true, force: true });
  await fs.mkdir(adapterOutputUrl, { recursive: true });
  await fs.writeFile(
    new URL("./server.js", adapterOutputUrl),
    generateServer(
      compilation.manifest.apis,
      dynamicPages,
      outputDir,
      serveStatic,
      isolationMode,
    ),
  );
  await fs.writeFile(
    new URL(`./${ROUTE_WORKER_FILE}`, adapterOutputUrl),
    generateRouteWorker(),
  );
}

const greenwoodPluginAdapterDenoDeploy = (options = {}) => [
  {
    type: "rollup",
    name: "plugin-adapter-deno-deploy:rollup",
    provider: () => [prefixNodeBuiltins()],
  },
  {
    type: "adapter",
    name: "plugin-adapter-deno-deploy",
    provider: (compilation) => {
      return async () => {
        await denoDeployAdapter(compilation, options);
      };
    },
  },
];

export { greenwoodPluginAdapterDenoDeploy };
