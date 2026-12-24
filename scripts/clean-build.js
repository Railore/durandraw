const { rmSync } = require("node:fs");

const { Glob } = require("bun");

// Bun Shell rejects unmatched globs on a clean checkout.
for (const path of new Glob("{packages,examples}/*/{build,dist}").scanSync({
  onlyFiles: false,
})) {
  rmSync(path, { recursive: true, force: true });
}
for (const dir of ["build", "dist", "dev-dist"]) {
  rmSync(`excalidraw-app/${dir}`, { recursive: true, force: true });
}
