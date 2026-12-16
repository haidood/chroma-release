const CACHE_NAME = 'chroma-pocket-v0.3.1-tiktok-mp4';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './presets.js',
  './engine.js',
  './app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('workers.dev')) return;
  const url = event.request.url;
  const isCodeOrManifest = /\.(html|js|json)(\?|$)/i.test(url) || url.endsWith('/');

  // Network-first for HTML/JS/JSON so Home-Screen iOS PWAs auto-update cleanly when online
  if (isCodeOrManifest) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((resp) => {
          if (resp && resp.status === 200 && resp.type === 'basic') {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return resp;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
