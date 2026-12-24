import { resolve, sep } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: { port: { type: "string", default: "5001" } },
});
const root = resolve(import.meta.dir, "../excalidraw-app/build");
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(values.port),
  async fetch(request) {
    let path: string;
    try {
      path = decodeURIComponent(new URL(request.url).pathname);
    } catch {
      return new Response(null, { status: 400 });
    }
    const target = resolve(root, `.${path}`);
    if (
      path.includes("\0") ||
      (target !== root && !target.startsWith(root + sep))
    ) {
      return new Response(null, { status: 400 });
    }
    const file = Bun.file(target);
    if (await file.exists()) {
      return new Response(file);
    }
    if (path === "/" || request.headers.get("accept")?.includes("text/html")) {
      return new Response(Bun.file(resolve(root, "index.html")));
    }
    return new Response(null, { status: 404 });
  },
});
console.info(`Preview: ${server.url}`);
