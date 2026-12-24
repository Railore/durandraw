import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";

import { APP_ROUTES } from "../excalidraw-app/app_routes";
import { MERMAID_CHUNKS_LIST_NAME } from "../excalidraw-app/data/cacheMermaidChunks";

import {
  buildDirectory,
  bundleApp,
  loadAppEnv,
  publicDirectory,
} from "./frontend";
import { collectPwaAssets } from "./pwa-assets";
import { fontsDirectory, renderFontStylesheet } from "./woff2/woff2-browser";

export async function buildApp({ mode = "production" } = {}) {
  const config = await loadAppEnv(mode, "production");
  const result = await bundleApp(config);
  if (!result.metafile) {
    throw new Error("Bun did not emit the app's build metafile.");
  }
  const pwaAssets = collectPwaAssets(
    result.metafile,
    result.entry,
    result.styles,
  );
  const html = result.html.replace(
    "</head>",
    `  <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="${MERMAID_CHUNKS_LIST_NAME}" content="${MERMAID_CHUNKS_LIST_NAME}.json" />
  </head>`,
  );

  await rm(buildDirectory, { recursive: true, force: true });
  await cp(publicDirectory, buildDirectory, { recursive: true });
  for await (const font of new Bun.Glob("**/*.woff2").scan({
    cwd: fontsDirectory,
  })) {
    const file = join(buildDirectory, "fonts", font);
    await mkdir(dirname(file), { recursive: true });
    await cp(join(fontsDirectory, font), file);
  }

  const routes = ["/", ...Object.values(APP_ROUTES)];
  const entries = routes.map(
    (route) =>
      `  <url><loc>https://excalidraw.com${route}</loc><changefreq>monthly</changefreq></url>`,
  );
  await Promise.all([
    ...[...result.files].map(([path, artifact]) =>
      Bun.write(join(buildDirectory, path), artifact),
    ),
    Bun.write(join(buildDirectory, "index.html"), html),
    Bun.write(
      join(buildDirectory, "pwa-assets.json"),
      JSON.stringify(pwaAssets),
    ),
    Bun.write(join(buildDirectory, "fonts.css"), await renderFontStylesheet()),
    Bun.write(
      join(buildDirectory, "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`,
    ),
  ]);
  return { outdir: buildDirectory, metafile: result.metafile };
}

if (import.meta.main) {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: { mode: { type: "string" }, metafile: { type: "string" } },
  });
  const { outdir, metafile } = await buildApp({ mode: values.mode });
  if (values.metafile) {
    await Bun.write(values.metafile, JSON.stringify(metafile));
  }
  console.info(`Built Excalidraw in ${outdir}`);
}
