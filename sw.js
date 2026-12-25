const C = 'bez-sladkogo-6';
const FILES = ['./', 'app.js', 'manifest.webmanifest', 'rubik-cyr.woff2', 'rubik-lat.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('bez-sladkogo-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Открываемся сразу из кэша, свежую версию качаем в фоне: она появится при следующем запуске
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const net = fetch(e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(C)).put(e.request, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(c => c || net));
});
