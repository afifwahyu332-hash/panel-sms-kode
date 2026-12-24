/* Service worker — membuat aplikasi bisa dibuka offline & di-install (PWA).
   Hanya aktif bila aplikasi disajikan lewat http(s), bukan file:// langsung.
   Versi cache dinaikkan tiap ada perubahan file, supaya browser tidak
   menampilkan index.html lama dari cache. */
var CACHE = 'smsapp-v3';
var FILES = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', function (e) {
  self.skipWaiting(); // versi baru langsung aktif, tidak menunggu semua tab ditutup
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // Halaman utama selalu ambil dari jaringan dulu supaya tidak tertahan di versi lama;
  // kalau offline, pakai cache.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return res;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) { return hit || fetch(e.request); })
  );
});
