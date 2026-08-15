import fs from "node:fs/promises";
import { builtinModules } from "node:module";
import { getDynamicPages } from "@greenwood/cli/src/lib/graph-utils.js";

const ADAPTER_OUTPUT_DIR = ".deno-deploy";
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

function generateServer(apiRoutes, dynamicPages, outputDir, serveStatic) {
  const imports = [];
  const routes = [];

  const addRoute = ({ outputHref, route, segment }, type, index) => {
    const handlerAlias = `$handler${index}`;
    const outputPath = outputHref.replace(outputDir.href, "");
    const pathname = segment?.pathname ?? route;

    imports.push(
      `import { handler as ${handlerAlias} } from "../public/${outputPath}";`,
    );
    routes.push(
      `  { pattern: new URLPattern({ pathname: ${
        JSON.stringify(pathname)
      } }), handler: ${handlerAlias}, type: "${type}", hasParams: ${
        Boolean(segment)
      } },`,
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

Deno.serve(async (request) => {
  const url = new URL(request.url);

  for (const { pattern, handler, type, hasParams } of routes) {
    const match = pattern.exec(url);

    if (match) {
      const params = hasParams ? match.pathname.groups : undefined;

      return type === "page"
        ? await handler(request, params)
        : await handler(request, { params });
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

async function denoDeployAdapter(compilation, options) {
  const { static: serveStatic = true } = options;
  const { outputDir, projectDirectory } = compilation.context;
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
    ),
  );
}

/**
 * @type {(options?: { static?: boolean }) => [
 *   import("@greenwood/cli").RollupPlugin,
 *   import("@greenwood/cli").AdapterPlugin
 * ]}
 */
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
