import { watch } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";

import { APP_ROUTES } from "../excalidraw-app/app_routes";

import {
  appDirectory,
  bundleApp,
  loadAppEnv,
  publicDirectory,
  root,
} from "./frontend";
import { fontsDirectory, renderFontStylesheet } from "./woff2/woff2-browser";

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    mode: { type: "string", default: "development" },
    port: { type: "string" },
    host: { type: "string", default: "localhost" },
  },
});
const mode = values.mode;
const config = await loadAppEnv(mode, "development");
const port = Number(values.port ?? (config.env.VITE_APP_PORT || 3000));
const reloadPath = "/__app_reload";
const appRoutes = new Set(["/", "/index.html", ...Object.values(APP_ROUTES)]);
const reloadEnabled = config.env.VITE_APP_DEV_DISABLE_LIVE_RELOAD !== "true";

let revision = 0;
const listeners = new Set<ReadableStreamDefaultController<string>>();
let rebuildTimer: ReturnType<typeof setTimeout>;

function invalidate() {
  revision++;
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => {
    for (const listener of listeners) {
      listener.enqueue("data: reload\n\n");
      listener.close();
    }
    listeners.clear();
  }, 100);
}

for (const directory of [
  appDirectory,
  join(root, "packages"),
  publicDirectory,
]) {
  watch(directory, { recursive: true }, (_, filename) => {
    if (
      !filename ||
      !/(^|[/\\])(node_modules|build|dist|\.git)([/\\]|$)/.test(filename)
    ) {
      invalidate();
    }
  });
}
watch(root, (_, filename) => {
  if (filename?.startsWith(".env")) {
    invalidate();
  }
});

type Snapshot = Awaited<ReturnType<typeof bundleApp>> & { revision: number };
let current: Snapshot | undefined;
let previous: Snapshot | undefined;
let pending: Promise<Snapshot> | undefined;

async function getBundle() {
  if (current?.revision === revision) {
    return current;
  }
  const buildingRevision = revision;
  pending ??= (async () => {
    try {
      const env = await loadAppEnv(mode, "development");
      const result = await bundleApp(env, { devServer: true });
      previous = current;
      current = { ...result, revision: buildingRevision };
      return current;
    } finally {
      pending = undefined;
    }
  })();
  return pending;
}

function reloadScript(builtRevision: number) {
  return reloadEnabled
    ? `<script>
        (() => {
          const view = document.currentScript.ownerDocument.defaultView;
          const source = new view.EventSource("${reloadPath}?revision=${builtRevision}");
          source.onmessage = () => {
            source.close();
            view.location.reload();
          };
        })();
      </script>`
    : "";
}

function reloadEvents(request: Request) {
  const currentRevision = new URL(request.url).searchParams.get("revision");
  let subscription: ReadableStreamDefaultController<string>;
  return new ReadableStream<string>({
    start(controller) {
      subscription = controller;
      if (currentRevision !== String(revision)) {
        controller.enqueue("data: reload\n\n");
        controller.close();
        return;
      }
      controller.enqueue(": connected\n\n");
      listeners.add(controller);
    },
    cancel() {
      listeners.delete(subscription);
    },
  });
}

function fileIn(directory: string, pathname: string) {
  if (pathname.includes("\\")) {
    return;
  }
  const file = resolve(directory, `.${pathname}`);
  const local = relative(directory, file);
  if (local && local !== ".." && !local.startsWith(`..${sep}`)) {
    return Bun.file(file);
  }
}

const server = Bun.serve({
  hostname: values.host,
  port,
  async fetch(request, server) {
    const url = new URL(request.url);
    let path: string;
    try {
      path = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Invalid path", { status: 400 });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }
    const body =
      request.method === "HEAD" ? () => null : (content: BodyInit) => content;
    const headers = { "cache-control": "no-store" };

    if (path === reloadPath && reloadEnabled && request.method === "GET") {
      server.timeout(request, 0);
      return new Response(reloadEvents(request), {
        headers: { ...headers, "content-type": "text/event-stream" },
      });
    }
    if (appRoutes.has(path)) {
      try {
        const bundle = await getBundle();
        const html = bundle.html.replace(
          "</body>",
          `${reloadScript(bundle.revision)}</body>`,
        );
        return new Response(body(html), {
          headers: { ...headers, "content-type": "text/html; charset=utf-8" },
        });
      } catch (error) {
        console.error(error);
        const html = `<p>App bundling failed. See the terminal for details.</p>${reloadScript(revision)}`;
        return new Response(body(html), {
          status: 500,
          headers: { ...headers, "content-type": "text/html; charset=utf-8" },
        });
      }
    }
    if (path === "/fonts.css") {
      return new Response(body(await renderFontStylesheet()), {
        headers: { ...headers, "content-type": "text/css; charset=utf-8" },
      });
    }
    const artifact = current?.files.get(path) ?? previous?.files.get(path);
    const file =
      path.startsWith("/fonts/") && path.endsWith(".woff2")
        ? fileIn(fontsDirectory, path.slice("/fonts".length))
        : fileIn(publicDirectory, path);
    const asset =
      artifact ?? (file && (await file.exists()) ? file : undefined);
    if (asset) {
      return new Response(body(asset), {
        headers: { ...headers, "content-type": asset.type },
      });
    }

    return new Response(body(Bun.file(join(publicDirectory, "404.html"))), {
      status: 404,
      headers: { ...headers, "content-type": "text/html; charset=utf-8" },
    });
  },
});

console.info(`Excalidraw dev server: ${server.url}`);
