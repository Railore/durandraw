#!/usr/bin/env bun

import path from "node:path";
import zlib from "node:zlib";

const buildDir = path.resolve(
  import.meta.dirname,
  "../../excalidraw-app/build",
);
const statsFile = "bundle-stats.json";
const glob = new Bun.Glob("**/*");
const files = [...glob.scanSync({ cwd: buildDir, dot: true })]
  .filter((file) => file !== statsFile && !file.endsWith(".map"))
  .sort();
const emittedFiles = new Set(files);
const initialFiles = new Set(["index.html"]);
const origin = "https://excalidraw.invalid";

function addInitialFile(reference, importer) {
  if (!reference) {
    return;
  }
  const url = new URL(reference, `${origin}/${importer}`);
  if (url.origin !== origin) {
    return;
  }
  const file = decodeURIComponent(url.pathname.slice(1));
  if (emittedFiles.has(file)) {
    initialFiles.add(file);
  }
}

const html = await Bun.file(path.join(buildDir, "index.html")).text();
new HTMLRewriter()
  .on("script[src]", {
    element: (element) => {
      addInitialFile(element.getAttribute("src"), "index.html");
    },
  })
  .on("link[rel=stylesheet], link[rel=modulepreload], link[rel=preload]", {
    element: (element) => {
      addInitialFile(element.getAttribute("href"), "index.html");
    },
  })
  .transform(html);

// Follow static imports from the page's entry scripts and their shared chunks.
const transpiler = new Bun.Transpiler({ loader: "js" });
for (const file of initialFiles) {
  if (file.endsWith(".js")) {
    const source = await Bun.file(path.join(buildDir, file)).text();
    for (const { kind, path: reference } of transpiler.scanImports(source)) {
      if (kind === "import-statement") {
        addInitialFile(reference, file);
      }
    }
  }
}

const types = {
  ".js": "js",
  ".css": "css",
  ".html": "html",
  ".woff": "font",
  ".woff2": "font",
  ".ttf": "font",
  ".otf": "font",
};
const nameCounts = new Map();
const assets = [];
for (const file of files) {
  const source = await Bun.file(path.join(buildDir, file)).bytes();
  const name = file.replace(/-[\w-]{8}(\.[^./]+)$/, "$1");
  const count = (nameCounts.get(name) ?? 0) + 1;
  nameCounts.set(name, count);
  assets.push({
    name: count > 1 ? `${name} (${count})` : name,
    file,
    type: types[path.extname(file)] ?? "other",
    initial: initialFiles.has(file),
    bytes: source.length,
    gzipBytes: zlib.gzipSync(source, { level: 9 }).length,
    brotliBytes: zlib.brotliCompressSync(source, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
    }).length,
    // Keep the API shape; package attribution isn't available from the files.
    packages: {},
  });
}

await Bun.write(
  path.join(buildDir, statsFile),
  JSON.stringify({ assets }, null, 2),
);
