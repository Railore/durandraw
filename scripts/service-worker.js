// Replaced by build-pwa.ts after the frontend is built.
const config = "__EXCALIDRAW_PWA_CONFIG__";
const shellPrefix = "excalidraw-shell-";
const shellCache = `${shellPrefix}${config.version}`;
const routes = new Set(config.routes);
const precache = new Set(config.precache);
const lazy = new Set(config.lazy);
const locales = new Set(config.locales);

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(shellCache);
      // addAll is atomic: a failed download leaves the previous worker active.
      await cache.addAll(
        config.precache.map((path) => new Request(path, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const obsolete = (await caches.keys()).filter(
        (name) =>
          (name.startsWith(shellPrefix) && name !== shellCache) ||
          name === `workbox-precache-v2-${self.registration.scope}`,
      );
      await Promise.all(obsolete.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

const cached = (request, cacheName) =>
  caches.match(request, { cacheName }).catch(() => undefined);

const cacheRuntime = (
  event,
  cacheName,
  maxEntries,
  { revalidate = false, allowOpaque = false } = {},
) => {
  const { request } = event;
  const hit = cached(request, cacheName);
  const update = hit.then(async (response) => {
    if (response && !revalidate) {
      return;
    }

    const fresh = await fetch(request);
    const cacheable =
      fresh.status === 200 || (allowOpaque && fresh.type === "opaque");
    return { fresh, copy: cacheable ? fresh.clone() : undefined };
  });

  event.respondWith(
    hit.then(async (response) => response ?? (await update).fresh),
  );
  event.waitUntil(
    update
      .then(async (result) => {
        if (!result?.copy) {
          return;
        }

        const cache = await caches.open(cacheName);
        await cache.put(request, result.copy);
        const entries = await cache.keys();
        const excess = entries.length - maxEntries;
        if (excess > 0) {
          await Promise.all(
            entries.slice(0, excess).map((key) => cache.delete(key)),
          );
        }
      })
      .catch(() => {
        // A failed refresh or a full cache must not break the network response.
      }),
  );
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.headers.has("range")) {
    return;
  }

  const url = new URL(request.url);
  const { pathname } = url;
  const sameOrigin = url.origin === self.location.origin;
  if (request.mode === "navigate") {
    if (sameOrigin && routes.has(pathname)) {
      event.respondWith(
        cached("/index.html", shellCache).then((hit) => hit ?? fetch(request)),
      );
    }
    return;
  }

  if (sameOrigin && precache.has(pathname)) {
    event.respondWith(
      cached(pathname, shellCache).then((hit) => hit ?? fetch(request)),
    );
  } else if (pathname.endsWith(".woff2")) {
    cacheRuntime(event, "fonts", 200, { allowOpaque: true });
  } else if (
    url.origin === "https://fonts.googleapis.com" &&
    pathname === "/css2"
  ) {
    cacheRuntime(event, "google-fonts-stylesheets", 100, { revalidate: true });
  } else if (
    sameOrigin &&
    (locales.has(pathname) ||
      /^\/(?:assets\/)?locales\/[^/]+\.js$/.test(pathname))
  ) {
    cacheRuntime(event, "locales", 50);
  } else if (
    sameOrigin &&
    /\/(?:[^/]+\.chunk|CodeMirrorEditor)-[^/]+\.js$/.test(pathname)
  ) {
    cacheRuntime(event, "chunk", 50);
  } else if (
    sameOrigin &&
    (lazy.has(pathname) || /^\/assets\/.+\.(?:js|css)$/.test(pathname))
  ) {
    cacheRuntime(event, "lazy-chunks", 200);
  }
});
