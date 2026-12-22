
/* =========================================================
   SCOPE SERVICE WORKER
   Discover Beyond the Ordinary
   PWA + Android installation support
   ========================================================= */

const CACHE_VERSION = "scope-v2";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

const APP_FILES = [
  "/",
  "/index.html",
  "/manifest.json"
];

const OFFLINE_PAGE = "/";

// INSTALL
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache =>
      cache.addAll(APP_FILES)
    )
  );

  self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith("scope-") &&
            ![STATIC_CACHE, PAGE_CACHE].includes(key)
          )
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// SECURITY FILTER
function isPrivateRequest(url) {
  return (
    url.pathname.includes("/auth/") ||
    url.pathname.includes("/rest/v1/") ||
    url.pathname.includes("/storage/v1/") ||
    url.pathname.includes("/functions/v1/") ||
    url.pathname.includes("/realtime/")
  );
}

// FETCH
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept external or private API requests.
  if (url.origin !== self.location.origin) return;
  if (isPrivateRequest(url)) return;

  // Navigation: network first.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(PAGE_CACHE).then(cache =>
              cache.put(request, copy)
            );
          }

          return response;
        })
        .catch(async () => {
          return (
            await caches.match(request) ||
            await caches.match(OFFLINE_PAGE) ||
            new Response(
              "SCOPE is offline. Please reconnect to continue.",
              {
                status: 503,
                headers: {
                  "Content-Type": "text/plain"
                }
              }
            )
          );
        })
    );

    return;
  }

  // Static assets: cache first.
  if (
    /\.(js|css|png|jpg|jpeg|webp|svg|ico|woff|woff2)$/i
      .test(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then(async cached => {
        if (cached) return cached;

        try {
          const response = await fetch(request);

          if (response.ok && response.type === "basic") {
            const copy = response.clone();

            caches.open(STATIC_CACHE).then(cache =>
              cache.put(request, copy)
            );
          }

          return response;
        } catch (error) {
          return new Response("Resource unavailable offline.", {
            status: 503
          });
        }
      })
    );
  }
});

// MESSAGE CONTROL
self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (event.data === "CLEAR_SCOPE_CACHE") {
    event.waitUntil(
      caches.keys().then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith("scope-"))
            .map(key => caches.delete(key))
        )
      )
    );
  }
});

// PUSH NOTIFICATIONS
self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch (error) {
    data = {
      title: "SCOPE",
      body: event.data ? event.data.text() : "You have a new notification."
    };
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || "SCOPE",
      {
        body: data.body || "You have a new notification.",
        icon: "/icons/scope-192.png",
        badge: "/icons/scope-192.png",
        data: {
          url: data.url || "/"
        }
      }
    )
  );
});

// NOTIFICATION CLICK
self.addEventListener("notificationclick", event => {
  event.notification.close();

  const target = new URL(
    event.notification.data?.url || "/",
    self.location.origin
  );

  if (target.origin !== self.location.origin) return;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windowClients => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin)) {
          return client.navigate(target.href).then(c => c.focus());
        }
      }

      return clients.openWindow(target.href);
    })
  );
});

console.log("SCOPE Service Worker v2 active.");
