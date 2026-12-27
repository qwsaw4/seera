/* Seera service worker - the shell opens with no signal, and a deploy is never hidden behind it.
   Rules: navigation is network-first, so a returning visitor gets the build that is live now and
   only falls back to the cached shell when the network is gone; every other request is matched on
   its exact URL, which carries the build stamp, so new code is a cache miss instead of a stale hit;
   and the cache name carries the stamp, so activate drops every older cache. */
const CACHE = 'seera-clinic-8efef41317';
const PRECACHE = ["index.html", "manifest.webmanifest", "../assets/engine.js", "../assets/engine.css", "../assets/money.js", "../assets/ui.js", "../assets/views.js", "../assets/views2.js", "../assets/views3.js", "../assets/views4.js", "../assets/views5.js", "../assets/views6.js", "../assets/views7.js", "../assets/views8.js", "../assets/bind.js", "../assets/i18n.js", "../assets/qr.js", "../assets/licence.js", "../assets/licence.pub.js", "../assets/logo.svg", "../assets/logo-256.png"];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE).catch(() => {}))); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.indexOf('seera-clinic-') === 0 && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
        return res;
      } catch (err) {
        const c = await caches.open(CACHE);
        const s = (await c.match(req, { ignoreSearch: true })) || (await c.match('index.html', { ignoreSearch: true }));
        return s || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
    try { const res = await fetch(req); if (res && res.ok) cache.put(req, res.clone()); return res; }
    catch (err) { return Response.error(); }
  })());
});
