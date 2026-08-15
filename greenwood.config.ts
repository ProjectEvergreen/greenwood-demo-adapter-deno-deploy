import { greenwoodPluginAdapterDenoDeploy } from "./deno-deploy-adapter.js";

import type { Config } from "@greenwood/cli";

export default {
  plugins: [
    // TODO: do we even need static?
    greenwoodPluginAdapterDenoDeploy({ static: true }),
  ],
} satisfies Config;
