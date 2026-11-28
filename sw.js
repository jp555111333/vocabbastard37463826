const CACHE = 'vocab-bastard-v3';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon.png',
  './sw.js'
];

self.addEventListener('install', event => {
  // Force the new service worker to take over as soon as possible
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      // Delete every old cache that isn't the current one
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(key => key !== CACHE)
          .map(key => {
            console.log('Deleting old cache:', key);
            return caches.delete(key);
          })
      );
      // Take control of all open pages immediately
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Only cache successful same-origin responses
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached);
    })
  );
});
