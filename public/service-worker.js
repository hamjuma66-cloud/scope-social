/* SCOPE PWA cache policy
 * Cache only static same-origin assets. Never cache the app shell,
 * authenticated data, API responses, uploads, or user media.
 */
const CACHE_NAME = "scope-static-v2";
const STATIC_ASSET_PATTERN = /\.(?:avif|css|gif|ico|jpe?g|js|mjs|png|svg|webp|woff2?)$/i;

self.addEventListener("install", event => {
  // Do not precache "/" or HTML: production intentionally serves the app shell
  // with Cache-Control: no-store so sessions and releases are always fresh.
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // Remove only caches created by this service-worker cache policy.
    // Leave unrelated SCOPE caches owned by other app features untouched.
    await Promise.all(
      keys
        .filter(key => /^scope-(?:cache-v\d+|static-v\d+)$/.test(key) && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always fetch navigation and HTML from the network. Never serve a stale
  // login/session shell after an app update.
  if (request.mode === "navigate" ||
      request.destination === "document" ||
      url.pathname === "/" ||
      url.pathname.endsWith(".html")) return;

  // Only cache known static assets and the web-app manifest. All other
  // same-origin requests (including APIs, media and signed URLs) bypass cache.
  const isStaticAsset = STATIC_ASSET_PATTERN.test(url.pathname);
  const isManifest = url.pathname === "/manifest.json";
  if (!isStaticAsset && !isManifest) return;

  event.respondWith((async () => {
    let cache = null;
    // Cache storage can be unavailable or full. A cache failure must not
    // prevent a normal network response from being returned.
    try {
      cache = await caches.open(CACHE_NAME);
    } catch (error) {
      console.warn("SCOPE cache unavailable:", error);
    }

    try {
      const response = await fetch(request);
      const cacheControl = response.headers.get("Cache-Control") || "";
      if (cache && response.ok &&
          response.type === "basic" &&
          !/\bno-store\b/i.test(cacheControl)) {
        try {
          await cache.put(request, response.clone());
        } catch (error) {
          // Quota or storage failures must never break a successful request.
          console.warn("SCOPE static cache write skipped:", error);
        }
      }
      return response;
    } catch (error) {
      if (cache) {
        try {
          const cached = await cache.match(request);
          if (cached) return cached;
        } catch (cacheError) {
          console.warn("SCOPE offline cache read skipped:", cacheError);
        }
      }
      throw error;
    }
  })());
});


// Background push notifications share this worker and its root scope.
self.addEventListener("push", event => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (error) {
      data = { body: event.data.text() };
    }
  }

  const title = data.title || "SCOPE";
  const options = {
    body: data.body || "You have a new notification.",
    icon: data.icon || "/launchericon-192x192.png",
    badge: data.badge || "/launchericon-192x192.png",
    tag: data.tag || "scope-notification",
    data: { url: data.url || "/" },
    renotify: true
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const targetUrl = new URL(
    event.notification.data.url || "/",
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true })
      .then(windowClients => {
        for (const client of windowClients) {
          if (client.url.startsWith(self.location.origin)) {
            return client.focus().then(focusedClient =>
              focusedClient.navigate(targetUrl)
            );
          }
        }
        return self.clients.openWindow(targetUrl);
      })
  );
});
