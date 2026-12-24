import { once } from "node:events";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

// Keep the dev-only inspection API out of production benchmarks.
const server = spawn(
  process.execPath,
  ["scripts/dev.ts", "--host", "127.0.0.1", "--port", "0"],
  {
    stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, VITE_APP_DEV_DISABLE_LIVE_RELOAD: "true" },
  },
);
const stopped = once(server, "exit");
const lines = createInterface({ input: server.stdout });
try {
  const { value } = await lines[Symbol.asyncIterator]().next();
  const url = value?.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
  if (!url) {
    throw new Error(`Dev server did not start: ${value}`);
  }
  process.env.APP_URL = url;
  await import("./check-editor-behavior.mjs");
  await import("./check-drawing-tabs.mjs");
} finally {
  lines.close();
  server.kill();
  await stopped;
}
