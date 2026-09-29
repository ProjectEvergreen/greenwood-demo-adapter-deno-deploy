import { greenwoodPluginAdapterDenoDeploy } from "./deno-deploy-adapter.js";
import { greenwoodPluginImportRaw } from "@greenwood/plugin-import-raw";
import type { Config } from "@greenwood/cli";

export default {
  plugins: [
    greenwoodPluginImportRaw(),
    greenwoodPluginAdapterDenoDeploy({ serveStatic: true }),
  ],
} satisfies Config;
