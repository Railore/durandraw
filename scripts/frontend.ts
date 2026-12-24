import { readFile } from "node:fs/promises";
import { basename, join, relative, resolve, sep } from "node:path";
import { parseEnv } from "node:util";

import { compile } from "sass";

import { solidViews } from "./solid";
import {
  fontsDirectory,
  fontStylesheet,
  renderFontLinks,
} from "./woff2/woff2-browser";

import type { BunPlugin } from "bun";

export const root = resolve(import.meta.dir, "..");
export const appDirectory = join(root, "excalidraw-app");
export const publicDirectory = join(root, "public");
export const buildDirectory = join(appDirectory, "build");

export async function loadAppEnv(mode: string, defaultNodeEnv: string) {
  if (!mode || mode === "local" || /[/\\]/.test(mode)) {
    throw new Error(`Invalid frontend mode: ${JSON.stringify(mode)}`);
  }

  const parsed: Record<string, string> = {};
  for (const name of [
    ".env",
    ".env.local",
    `.env.${mode}`,
    `.env.${mode}.local`,
  ]) {
    try {
      Object.assign(parsed, parseEnv(await readFile(join(root, name), "utf8")));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }

  const processEnv = { ...process.env };
  const nodeEnv =
    processEnv.NODE_ENV ??
    (parsed.NODE_ENV === "development" ? "development" : defaultNodeEnv);
  const publicEnv: Partial<Record<`VITE_${string}`, string>> =
    Object.fromEntries(
      Object.entries({ ...parsed, ...processEnv }).filter(
        ([key, value]) => key.startsWith("VITE_") && value !== undefined,
      ),
    );
  const env = {
    ...publicEnv,
    VITE_APP_GIT_SHA:
      publicEnv.VITE_APP_GIT_SHA ?? processEnv.VERCEL_GIT_COMMIT_SHA ?? "",
    BASE_URL: "/",
    MODE: mode,
    DEV: nodeEnv !== "production",
    PROD: nodeEnv === "production",
    SSR: false,
  };
  return { env: Object.assign(publicEnv, env), nodeEnv };
}

const appAssets: BunPlugin = {
  name: "excalidraw-app-assets",
  setup(build) {
    build.onLoad({ filter: /\.scss$/ }, ({ path }) => ({
      contents: compile(path).css,
      loader: "css",
    }));

    build.onLoad({ filter: /\.woff2$/ }, ({ path }) => {
      const file = relative(fontsDirectory, path);
      if (!file.startsWith(`..${sep}`)) {
        return {
          // Keep the relative path identical to the one published on the CDN.
          contents: `export default ${JSON.stringify(`/fonts/${file.split(sep).join("/")}`)};`,
          loader: "js",
        };
      }
    });

    build.onLoad({ filter: /[/\\]fonts[/\\]fonts\.css$/ }, ({ path }) => {
      if (path === fontStylesheet) {
        // The app loads this separately from /fonts.css.
        return { contents: "", loader: "css" };
      }
    });
  },
};

export async function bundleApp(
  config: Awaited<ReturnType<typeof loadAppEnv>>,
  { devServer = false } = {},
) {
  const { env, nodeEnv } = config;
  const result = await Bun.build({
    root,
    entrypoints: [join(appDirectory, "index.tsx")],
    target: "browser",
    format: "esm",
    publicPath: "/",
    splitting: true,
    minify: !devServer,
    development: env.DEV,
    jsx: { development: env.DEV },
    sourcemap: "linked",
    metafile: !devServer,
    env: "disable",
    define: {
      "process.env.NODE_ENV": JSON.stringify(nodeEnv),
      "import.meta.env": JSON.stringify(env),
      ...Object.fromEntries(
        Object.entries(env).map(([key, value]) => [
          `import.meta.env.${key}`,
          JSON.stringify(value),
        ]),
      ),
    },
    naming: {
      entry: "assets/[name]-[hash].[ext]",
      chunk: "assets/[name]-[hash].[ext]",
      asset: "assets/[name]-[hash].[ext]",
    },
    loader: {
      ".svg": "file",
      ".woff2": "file",
    },
    plugins: [solidViews, appAssets],
  });

  for (const log of result.logs) {
    console.warn(log);
  }

  const files = new Map(
    result.outputs.map((output) => [
      `/${output.path
        .replace(/^\.[/\\]/, "")
        .split(sep)
        .join("/")}`,
      output,
    ]),
  );
  const entry = [...files].find(
    ([path, output]) =>
      output.kind === "entry-point" &&
      path.endsWith(".js") &&
      basename(path).startsWith("index-"),
  )?.[0];
  if (!entry) {
    throw new Error(
      `Missing browser entry. Outputs: ${[...files.keys()].slice(0, 4)}`,
    );
  }
  const styles = [...files.keys()].filter((path) => path.endsWith(".css"));
  const template = await readFile(join(appDirectory, "index.html"), "utf8");
  const html = template
    .replace(
      "<!-- APP_STYLES -->",
      [
        renderFontLinks(env.PROD),
        ...styles.map((path) => `<link rel="stylesheet" href="${path}" />`),
      ].join("\n    "),
    )
    .replace("./index.tsx", entry)
    .replace(
      /<!-- APP_PRODUCTION_START -->([\s\S]*?)<!-- APP_PRODUCTION_END -->/g,
      (_, content) =>
        env.PROD && env.VITE_APP_ENABLE_TRACKING === "true" ? content : "",
    );

  return { files, html, entry, styles, metafile: result.metafile };
}
