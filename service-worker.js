
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open('hamsoto-v1').then((cache) => cache.addAll([
      './',
      './index.html',
      './style.css',
      './app.js',
      './manifest.json',
      './icon-192.png',
      './icon-512.png',
      './hamster.svg'
    ]))
  );
});
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => response || fetch(e.request))
  );
});
