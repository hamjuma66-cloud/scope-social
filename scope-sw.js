
'use strict';

self.addEventListener('push', function (event) {
  let data = {};

  if (event.data) {
    try {
      data = event.data.json();
    } catch (error) {
      data = {
        body: event.data.text()
      };
    }
  }

  const title = data.title || 'SCOPE';
  const options = {
    body: data.body || 'You have a new notification.',
    icon: data.icon || '/launchericon-192x192.png',
    badge: data.badge || '/launchericon-192x192.png',
    tag: data.tag || 'scope-notification',
    data: {
      url: data.url || '/'
    },
    renotify: true
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data.url || '/',
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(function (windowClients) {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin)) {
          return client.focus().then(function (focusedClient) {
            return focusedClient.navigate(targetUrl);
          });
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});
