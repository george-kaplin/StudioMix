// StudioMix Offline Service Worker (v1.0.5 — Upload alongside index.html on GitHub Pages)
const CACHE_NAME = 'studiomix-offline-v1.0.5';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(CORE_ASSETS.map(url => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.url.includes('script.google.com') || req.url.includes('script.googleusercontent.com')) return;

  // Network-first for HTML pages and manifest.json so updates & PWA installs always stay fresh
  if (req.mode === 'navigate' || req.url.endsWith('.html') || req.url.endsWith('/manifest.json')) {
    event.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          const cacheKey = req.url.endsWith('/manifest.json') ? './manifest.json' : './index.html';
          caches.open(CACHE_NAME).then(c => c.put(cacheKey, copy));
        }
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true }).then(r => r || caches.match(req.url.endsWith('/manifest.json') ? './manifest.json' : './index.html'))
      )
    );
    return;
  }

  // Cache-first for static assets, fonts, icons & CDN styles
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});