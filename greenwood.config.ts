import { greenwoodPluginAdapterDenoDeploy } from "@greenwood/plugin-adapter-deno-deploy";
import { greenwoodPluginImportJsx } from "@greenwood/plugin-import-jsx";
import type { Config } from "@greenwood/cli";

export default {
  prerender: true,
  plugins: [
    greenwoodPluginImportJsx({ inferredObservability: true }),
    greenwoodPluginAdapterDenoDeploy({ serveStatic: true }),
  ],
} satisfies Config;
