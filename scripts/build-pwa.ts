import { createHash } from "node:crypto";
import { resolve } from "node:path";

import { APP_ROUTES } from "../excalidraw-app/app_routes";
import { MERMAID_CHUNKS_LIST_NAME } from "../excalidraw-app/data/cacheMermaidChunks";

const buildDir = resolve("excalidraw-app/build");
const mermaidListFile = `${MERMAID_CHUNKS_LIST_NAME}.json`;

const manifest = {
  short_name: "Excalidraw",
  name: "Excalidraw",
  description:
    "Excalidraw is a whiteboard tool that lets you easily sketch diagrams that have a hand-drawn feel to them.",
  lang: "en",
  start_url: "/",
  scope: "/",
  id: "excalidraw",
  display: "standalone",
  theme_color: "#121212",
  background_color: "#ffffff",
  icons: [
    { src: "android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
    { src: "android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    { src: "apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    { src: "favicon-32x32.png", sizes: "32x32", type: "image/png" },
    { src: "favicon-16x16.png", sizes: "16x16", type: "image/png" },
  ],
  file_handlers: [
    {
      action: "/",
      accept: { "application/vnd.excalidraw+json": [".excalidraw"] },
    },
  ],
  screenshots: [
    "virtual-whiteboard",
    "wireframe",
    "illustration",
    "shapes",
    "collaboration",
    "export",
  ].map((name) => ({
    src: `/screenshots/${name}.png`,
    type: "image/png",
    sizes: "462x945",
  })),
};

if (!(await Bun.file(resolve(buildDir, "index.html")).exists())) {
  throw new Error("Build the frontend before generating the service worker.");
}

// The frontend build identifies assets reachable only from large lazy features
// (Mermaid, CodeMirror, Firebase and non-English locales). Shared assets needed
// by the app shell must stay out of these lists even if a lazy chunk uses them.
const {
  mermaidChunks,
  lazyChunks,
  localeChunks = [],
}: {
  mermaidChunks: string[];
  lazyChunks: string[];
  localeChunks?: string[];
} = await Bun.file(resolve(buildDir, "pwa-assets.json")).json();

await Promise.all([
  Bun.write(
    resolve(buildDir, "manifest.webmanifest"),
    JSON.stringify(manifest),
  ),
  Bun.write(
    resolve(buildDir, mermaidListFile),
    JSON.stringify([...new Set(mermaidChunks)].sort()),
  ),
]);

const lazyFiles = new Set([...lazyChunks, ...mermaidChunks, ...localeChunks]);
const precache = new Set([
  "index.html",
  "manifest.webmanifest",
  mermaidListFile,
  ...manifest.icons.map(({ src }) => src),
]);

// Include the stylesheet and local UI/default drawing fonts in the shell:
// the first page can request them before the worker takes control.
const shellAssets = new Bun.Glob("**/*");
for await (const file of shellAssets.scan({
  cwd: buildDir,
})) {
  const path = file.replaceAll("\\", "/");
  if (
    (/^(?:assets\/.*|[^/]+)\.(js|css)$/.test(path) ||
      /^fonts\/(Assistant|Excalifont)\/[^/]+\.woff2$/.test(path)) &&
    !lazyFiles.has(path) &&
    !/^(?:sw\.js|service-worker\.js|workbox-.*\.js)$/.test(path) &&
    !/\.map$|^assets\/.*\.woff2$/.test(path)
  ) {
    precache.add(path);
  }
}

const toURLPath = (file: string) =>
  `/${file.split("/").map(encodeURIComponent).join("/")}`;
const precacheFiles = [...precache].sort();
const config = {
  routes: ["/", ...Object.values(APP_ROUTES)].sort(),
  precache: precacheFiles.map(toURLPath),
  lazy: [...lazyFiles].sort().map(toURLPath),
  locales: [...localeChunks].sort().map(toURLPath),
};

const template = await Bun.file(
  resolve(import.meta.dir, "service-worker.js"),
).text();
const version = createHash("sha256")
  .update(template)
  .update(JSON.stringify(config));
for (const file of [...precacheFiles, ...[...lazyFiles].sort()]) {
  const contents = new Uint8Array(
    await Bun.file(resolve(buildDir, file)).arrayBuffer(),
  );
  const digest = createHash("sha256").update(contents).digest("hex");
  version.update(JSON.stringify([file, digest]));
}

const worker = template.replace('"__EXCALIDRAW_PWA_CONFIG__"', () =>
  JSON.stringify({ ...config, version: version.digest("hex") }),
);
await Bun.write(resolve(buildDir, "sw.js"), worker);

console.info(`Service worker precaches ${precacheFiles.length} files.`);
