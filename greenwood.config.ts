import { greenwoodPluginAdapterDenoDeploy } from "@greenwood/plugin-adapter-deno-deploy";
import { greenwoodPluginImportRaw } from "@greenwood/plugin-import-raw";
import type { Config } from "@greenwood/cli";

export default {
  plugins: [
    greenwoodPluginImportRaw(),
    greenwoodPluginAdapterDenoDeploy({ serveStatic: true }),
  ],
} satisfies Config;
