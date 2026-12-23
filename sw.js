
/* =========================================================
   SCOPE SERVICE WORKER
   Discover Beyond the Ordinary
   PWA + Android installation support
   ========================================================= */

const CACHE_VERSION = "scope-v3";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const DYNAMIC_CACHE = `${CACHE_VERSION}-dynamic`;

const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.json"
];

/* INSTALL */
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

/* ACTIVATE */
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith("scope-") &&
            key !== STATIC_CACHE &&
            key !== DYNAMIC_CACHE
          )
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

/* FETCH */
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(DYNAMIC_CACHE)
              .then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () =>
          await caches.match(request) ||
          await caches.match("/index.html") ||
          new Response("SCOPE is currently offline.", {
            headers: { "Content-Type": "text/plain" }
          })
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request).then(response => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(DYNAMIC_CACHE)
            .then(cache => cache.put(request, copy));
        }
        return response;
      });

      return cached || network;
    })
  );
});

/* PUSH NOTIFICATIONS */
self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      title: "SCOPE",
      body: event.data ? event.data.text() : "You have a new update."
    };
  }

  const title = data.title || "SCOPE";
  const options = {
    body: data.body || "You have a new update.",
    icon: data.icon || "/icons/icon-192.png",
    badge: data.badge || "/icons/icon-192.png",
    tag: data.tag || "scope-update",
    renotify: true,
    data: {
      url: data.url || "/",
      type: data.type || "general"
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

/* NOTIFICATION CLICK */
self.addEventListener("notificationclick", event => {
  event.notification.close();

  const target = new URL(
    event.notification.data?.url || "/",
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windowClients => {
      for (const client of windowClients) {
        if (new URL(client.url).origin === self.location.origin) {
          return client.navigate(target).then(() => client.focus());
        }
      }

      return clients.openWindow(target);
    })
  );
});

/* NOTIFICATION CLOSE */
self.addEventListener("notificationclose", event => {
  // Notification dismissed by the user.
});

/* BACKGROUND MESSAGE */
self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
