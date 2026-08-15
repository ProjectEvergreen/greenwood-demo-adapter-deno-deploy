import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("./", import.meta.url));
const patchesRoot = fileURLToPath(new URL("./patches/", import.meta.url));
const nodeModulesRoot = fileURLToPath(
  new URL("./node_modules/", import.meta.url),
);
const showDiff = process.argv.includes("--diff");

function printDiff(source: string, destination: string) {
  if (!fs.existsSync(destination)) {
    console.log(`New file: patches/${path.relative(patchesRoot, source)}`);
    return;
  }

  const { status } = spawnSync(
    "git",
    [
      "--no-pager",
      "diff",
      "--no-index",
      "--",
      path.relative(projectRoot, destination),
      path.relative(projectRoot, source),
    ],
    { cwd: projectRoot, stdio: "inherit" },
  );

  // `git diff` exits with 1 when it finds a difference.
  if (status === null || status > 1) {
    throw new Error(`Unable to diff ${source}`);
  }
}

function getFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);

    return entry.isDirectory() ? getFiles(entryPath) : entryPath;
  });
}

function copyDirectory(source: string, destination: string) {
  fs.mkdirSync(destination, { recursive: true });

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
    } else {
      console.log(
        `Copying patches/${
          path.relative(patchesRoot, sourcePath)
        } to node_modules/${path.relative(nodeModulesRoot, destinationPath)}`,
      );
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

if (showDiff) {
  for (const source of getFiles(patchesRoot)) {
    const destination = path.join(
      nodeModulesRoot,
      path.relative(patchesRoot, source),
    );

    printDiff(source, destination);
  }
} else {
  copyDirectory(patchesRoot, nodeModulesRoot);
}
