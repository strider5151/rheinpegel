// Offline-Hülle der App. Erst Netz, dann Zwischenspeicher: neue Versionen kommen beim Öffnen von selbst an.
// Die Nummer muss zu CONFIG.version in index.html passen.
const PREFIX = 'rheinpegel-', CACHE = PREFIX + '10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'verlauf.csv', 'icon-192.png', 'icon-512.png'];
const PATIENCE = 3000;   // so lange auf das Netz warten, bevor die gespeicherte Kopie kommt (ms)

self.addEventListener('install', e => {
  // reload: am Browser-Cache vorbei, sonst landen bis zu 10 Minuten alte Dateien in der neuen Version
  const files = FILES.map(f => new Request(f, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(files)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Nur eigene alte Stände löschen: unter derselben Adresse können andere Apps liegen
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  // Pegeldaten laufen direkt zur Schnittstelle und werden nicht zwischengespeichert
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const net = fetch(req, { cache: 'no-cache' });               // immer beim Server nachfragen
  const copy = net.then(res => res.ok ? res.clone() : null);   // klonen, bevor die Antwort gelesen wird
  e.respondWith(answer(req, net));
  // Offline-Kopie schreiben; der Worker bleibt aktiv, bis sie gespeichert ist
  e.waitUntil(copy.then(res => res && caches.open(CACHE).then(c => c.put(req, res))).catch(() => {}));
});

// Netz, bei Ausfall, Serverfehler oder Hänger die gespeicherte Kopie
async function answer(req, net) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await cache.match('index.html'));
  if (!saved) return net;
  const tooSlow = new Promise(done => setTimeout(done, PATIENCE));
  const res = await Promise.race([net, tooSlow]).catch(() => null);
  return res && res.ok ? res : saved;
}
