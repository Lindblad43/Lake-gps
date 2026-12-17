// Keeps the app on the phone so it opens with no signal. With signal, it always opens the newest version.
const C = 'lake-structure-2', F = ['./', 'index.html', 'manifest.json', 'icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lake-structure-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  const saved = () => caches.open(C).then(c => c.match(key, { ignoreSearch: true }));
  const net = fetch(page ? './' : e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) { const copy = r.clone(); await (await caches.open(C)).put(key, copy); } return r; });
  e.waitUntil(net.catch(() => {}));
  // wait up to 4 seconds for the newest copy, then use the saved one
  const slow = new Promise(r => setTimeout(r, 4000)).then(saved);
  e.respondWith(Promise.race([net.catch(saved), slow.then(s => s || net)]).then(r => r || Response.error()));
});
