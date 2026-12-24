// build-pwa.ts emits and precaches this list with the app shell.
export const MERMAID_CHUNKS_LIST_NAME = "mermaid-chunks";

// Lets the dialog load the chunks it needs first (mermaid-to-excalidraw, and
// those of the diagram type it converts), so that they aren't fetched twice:
// cached chunks are then served from the cache.
const CACHE_DELAY_MS = 5000;

let caching: Promise<unknown> | null = null;

/**
 * The mermaid chunks (mermaid-to-excalidraw, and Pele's chunk per diagram
 * type) aren't precached, as most users never use Mermaid. Once the TTD dialog
 * is opened, they're all fetched for the service worker to cache (`lazy-chunks`
 * runtime caching), so that offline, every diagram type converts, not just the
 * ones used while online.
 */
export const cacheMermaidChunks = (ownerWindow: Window) => {
  if (caching || !ownerWindow.navigator.serviceWorker) {
    return;
  }

  caching = new Promise((resolve) =>
    ownerWindow.setTimeout(resolve, CACHE_DELAY_MS),
  )
    .then(async () => {
      if (!ownerWindow.navigator.serviceWorker.controller) {
        caching = null;
        return;
      }

      const response = await ownerWindow.fetch(
        `/${MERMAID_CHUNKS_LIST_NAME}.json`,
      );
      if (!response.ok) {
        throw new Error("Could not load the Mermaid chunk list");
      }

      const fileNames: string[] = await response.json();
      await Promise.all(
        fileNames.map(async (fileName) => {
          const chunk = await ownerWindow.fetch(`/${fileName}`, {
            priority: "low",
          });
          if (!chunk.ok) {
            throw new Error(`Could not load Mermaid chunk ${fileName}`);
          }
        }),
      );
    })
    .catch(() => {
      // Retry on the next dialog open if a request failed.
      caching = null;
    });
};
