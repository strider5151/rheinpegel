// Offline-Hülle der App. Erst Netz, dann Zwischenspeicher: neue Versionen kommen beim Öffnen von selbst an.
const CACHE = 'rheinpegel-6';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'verlauf.csv', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Pegeldaten laufen direkt zur Schnittstelle und werden nicht zwischengespeichert
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    // no-cache: immer beim Server nachfragen, damit neue Versionen sofort ankommen (GitHub Pages cacht sonst 10 Minuten)
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        // waitUntil: der Browser darf den Worker erst beenden, wenn die Offline-Kopie geschrieben ist
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
