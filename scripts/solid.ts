import { readFile } from "node:fs/promises";

import type { BunPlugin } from "bun";

// Keep React's JSX transform for existing files while migrating one view at a time.
export const solidViews: BunPlugin = {
  name: "solid-views",
  setup(build) {
    build.onLoad({ filter: /\.solid\.tsx$/ }, async ({ path }) => {
      const { transformAsync } = await import("@babel/core");
      const result = await transformAsync(await readFile(path, "utf8"), {
        filename: path,
        babelrc: false,
        configFile: false,
        parserOpts: { plugins: ["typescript", "jsx"] },
        presets: [import.meta.resolveSync("babel-preset-solid")],
      });
      if (!result?.code) {
        throw new Error(`Could not compile Solid view: ${path}`);
      }
      return { contents: result.code, loader: "ts" };
    });
  },
};
