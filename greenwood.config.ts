import { greenwoodPluginAdapterDenoDeploy } from "@greenwood/plugin-adapter-deno-deploy";
import { greenwoodPluginImportText } from "@greenwood/plugin-import-text";
import { greenwoodPluginRendererLit } from "@greenwood/plugin-renderer-lit";
import type { Config } from "@greenwood/cli";

export default {
  useTsc: true,
  isolation: true,
  plugins: [
    greenwoodPluginImportText(),
    greenwoodPluginRendererLit(),
    greenwoodPluginAdapterDenoDeploy({ serveStatic: true }),
  ],
} satisfies Config;
