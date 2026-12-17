// Lightweight offline-resilient Service Worker for Xing Lab static site.
// - Immutable content-hashed assets (/_next/static/, /image-variants/): CacheFirst (0ms repeat loads)
// - HTML navigations: NetworkFirst with short timeout fallback to cache (always fresh + resilient to flaky links)
const STATIC_CACHE = "xinglab-static-v1";
const PAGE_CACHE = "xinglab-pages-v1";
const MAX_STATIC_ENTRIES = 160;
const NAV_TIMEOUT_MS = 2500;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== PAGE_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

async function cacheFirstImmutable(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok && response.type === "basic") {
    cache.put(request, response.clone()).then(() => trimCache(STATIC_CACHE, MAX_STATIC_ENTRIES));
  }
  return response;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  const cached = await cache.match(request);

  const networkPromise = fetch(request).then((response) => {
    if (response && response.ok && response.type === "basic") {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("text/html")) {
        cache.put(request, response.clone());
      }
    }
    return response;
  });

  if (!cached) {
    try {
      return await networkPromise;
    } catch {
      return (await cache.match("/")) || Response.error();
    }
  }

  // If we have a cached copy, race network against a short timeout so slow/stalled links never block rendering.
  let timer;
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => resolve(cached), NAV_TIMEOUT_MS);
  });

  try {
    const winner = await Promise.race([
      networkPromise.then((res) => {
        clearTimeout(timer);
        return res && res.ok ? res : cached;
      }).catch(() => {
        clearTimeout(timer);
        return cached;
      }),
      timeoutPromise
    ]);
    return winner;
  } finally {
    // Keep networkPromise alive silently if timeout won so the cache updates for the next visit.
    networkPromise.catch(() => {});
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js" || url.pathname.startsWith("/resources/")) return;

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/image-variants/")
  ) {
    event.respondWith(cacheFirstImmutable(request));
    return;
  }

  if (request.mode === "navigate" || request.destination === "document") {
    event.respondWith(networkFirstPage(request));
  }
});
