import { getEnvironmentData } from "node:worker_threads";

const WORKER_IMPORTS_KEY = "@greenwood/worker-imports";

async function initializeWorkerImports() {
  const workerImports = getEnvironmentData(WORKER_IMPORTS_KEY) ?? [];

  for (const specifier of workerImports) {
    await import(specifier);
  }
}

export { initializeWorkerImports, WORKER_IMPORTS_KEY };
