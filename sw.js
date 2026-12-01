const CACHE = 'adlogic-v1';
const ASSETS = [
  './index.html', './manifest.json', './sw.js',
  './icon-192.png', './icon-512.png', './mqtt.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks =>
      Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(r => {
        if (r.ok) {
          try { caches.open(CACHE).then(c => c.put(e.request, r.clone())); } catch (e) {}
        }
        return r;
      });
    })
  );
});

// --- всплывающие уведомления ---
self.addEventListener('message', e => {
  if (e.data.type !== 'showNotification') return;
  const reg = navigator.serviceWorker.registration;
  if (!reg || !reg.showNotification) return;
  reg.showNotification(e.data.title, {
    body: e.data.body,
    icon: '/icon-192.png',
    tag: 'adlogic-alert'
  });
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  self.clients.openWindow('/').catch(() => {});
});
