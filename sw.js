// Offline-Hülle der App. Erst Netz, dann Zwischenspeicher: neue Versionen kommen beim Öffnen von selbst an.
const CACHE = 'rheinpegel-8';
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
  // no-cache: immer beim Server nachfragen, damit neue Versionen sofort ankommen (GitHub Pages cacht sonst 10 Minuten)
  const net = fetch(e.request, { cache: 'no-cache' });
  const copy = net.then(res => res.ok ? res.clone() : null);   // klonen, bevor die Antwort gelesen wird
  e.respondWith(net.catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  // Offline-Kopie schreiben; der Worker bleibt aktiv, bis sie gespeichert ist
  e.waitUntil(copy.then(c => c && caches.open(CACHE).then(cache => cache.put(e.request, c))).catch(() => {}));
});
