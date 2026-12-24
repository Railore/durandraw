import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

export const fontsDirectory = resolve(
  import.meta.dir,
  "../../packages/excalidraw/fonts",
);
export const fontStylesheet = join(fontsDirectory, "fonts.css");

export async function renderFontStylesheet() {
  const stylesheet = await readFile(fontStylesheet, "utf8");
  return stylesheet.replace(
    /url\(\.\.\/fonts\/([^)]*\.woff2)\) format\("woff2"\)/g,
    'url(/fonts/$1) format("woff2")',
  );
}

export function renderFontLinks(production: boolean) {
  const stylesheet = '<link rel="stylesheet" href="/fonts.css" />';
  if (!production) {
    return `<script>window.EXCALIDRAW_ASSET_PATH = window.origin;</script>\n    ${stylesheet}`;
  }

  const preloads = [
    "Excalifont/Excalifont-Regular-a88b72a24fb54c9f94e3b5fdaa7481c9.woff2",
    "Assistant/Assistant-SemiBold.woff2",
  ];
  return [
    `<script>window.EXCALIDRAW_ASSET_PATH = window.origin;</script>`,
    ...preloads.map(
      (file) =>
        `<link rel="preload" href="/fonts/${file}" as="font" type="font/woff2" crossorigin />`,
    ),
    stylesheet,
  ].join("\n    ");
}
