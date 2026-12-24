import type { BuildMetafile } from "bun";

const normalize = (path: string) =>
  path.replaceAll("\\", "/").replace(/^(\.\/|\/)/, "");
const mermaid = /(?:^|\/)node_modules\/@excalidraw\/mermaid-to-excalidraw\//;
const lazy = /(?:^|\/)(?:CodeMirrorEditor\.tsx|firebaseSDK\.ts)$/;
const locale =
  /(?:^|\/)packages\/excalidraw\/locales\/(?!en\.json$|percentages\.json$)[^/]+\.json$/;

export function collectPwaAssets(
  metafile: BuildMetafile,
  entry: string,
  styles: string[],
) {
  const outputs = new Map(
    Object.entries(metafile.outputs).map(([name, output]) => [
      normalize(name),
      output,
    ]),
  );
  const mermaidRoots = new Set<string>();
  const lazyRoots = new Set<string>();
  const localeRoots = new Set<string>();

  for (const [file, { entryPoint }] of outputs) {
    if (!entryPoint) {
      continue;
    }
    const source = normalize(entryPoint);
    if (mermaid.test(source)) {
      mermaidRoots.add(file);
    }
    if (lazy.test(source)) {
      lazyRoots.add(file);
    }
    if (locale.test(source)) {
      localeRoots.add(file);
    }
  }

  const excludedRoots = new Set([
    ...mermaidRoots,
    ...lazyRoots,
    ...localeRoots,
  ]);
  function reachable(roots: Iterable<string>, shell?: Set<string>) {
    const visited = new Set<string>();
    const pending = [...roots].map(normalize);
    while (pending.length) {
      const path = pending.pop()!;
      const output = outputs.get(path);
      // Bun may import shared bindings from the app entry in a lazy chunk.
      // Never traverse back into that entry and warm unrelated lazy features.
      if (!output || visited.has(path) || shell?.has(path)) {
        continue;
      }
      visited.add(path);
      for (const { path: reference, kind } of output.imports) {
        if (!(
          !shell &&
          kind === "dynamic-import" &&
          excludedRoots.has(normalize(reference))
        )) {
          pending.push(normalize(reference));
        }
      }
      if (output.cssBundle) {
        pending.push(normalize(output.cssBundle));
      }
    }
    return visited;
  }

  const neededByApp = reachable([entry, ...styles]);
  const onlyLazy = (roots: Set<string>) =>
    [...reachable(roots, neededByApp)].sort();

  return {
    mermaidChunks: onlyLazy(mermaidRoots),
    lazyChunks: onlyLazy(lazyRoots),
    localeChunks: onlyLazy(localeRoots),
  };
}
