var CACHE = 'miftah-v11';
var FILES = ['./', 'index.html', 'style.css', 'app.js', 'logic.js', 'icon.svg', 'readex-pro-arabic-400.woff2', 'readex-pro-arabic-700.woff2', 'readex-pro-latin-400.woff2', 'readex-pro-latin-700.woff2', 'OFL.txt', 'jetbrains-mono-latin-400.woff2', 'OFL-JetBrainsMono.txt', 'manifest.webmanifest', 'privacy.html'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('miftah-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function (r) {
      return r || fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return res;
      }).catch(function () { return caches.match('index.html'); });
    })
  );
});
