const cacheName = 'habit-tracker-v1';
const filesToCache = ['./', './index.html', './styles.css', './app.js', './manifest.json', './sounds/celebration.mp3'];

self.addEventListener('install', e => e.waitUntil(caches.open(cacheName).then(cache => cache.addAll(filesToCache))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
