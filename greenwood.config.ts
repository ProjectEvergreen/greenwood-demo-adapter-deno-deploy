import { greenwoodPluginAdapterDenoDeploy } from "./deno-deploy-adapter.js";
import { greenwoodPluginImportRaw } from "@greenwood/plugin-import-raw";
import type { Config } from "@greenwood/cli";

export default {
  plugins: [
    greenwoodPluginImportRaw(),
    // TODO: do we even need static?
    greenwoodPluginAdapterDenoDeploy({ static: true }),
  ],
} satisfies Config;
