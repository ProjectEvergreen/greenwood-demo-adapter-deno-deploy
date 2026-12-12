import { greenwoodPluginAdapterDenoDeploy } from "@greenwood/plugin-adapter-deno-deploy";
import { greenwoodPluginImportText } from "@greenwood/plugin-import-text";
import type { Config } from "@greenwood/cli";

export default {
  plugins: [
    greenwoodPluginImportText(),
    greenwoodPluginAdapterDenoDeploy({ serveStatic: true }),
  ],
} satisfies Config;
