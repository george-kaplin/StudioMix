// StudioMix Offline Service Worker (Upload alongside index.html on GitHub Pages)
const CACHE_NAME = 'studiomix-offline-v0.9';
const CORE_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', 'https://cdn.tailwindcss.com', 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE_NAME).then(c => Promise.allSettled(CORE_ASSETS.map(u => c.add(u))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.includes('script.google.com')) return;
  e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request).then(res => { if (res && (res.status === 200 || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, copy)); } return res; }).catch(() => cached || caches.match('./index.html'))));
});