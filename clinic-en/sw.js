/* Seera service worker - the shell opens with no signal. Data already lives on the device. */
const CACHE = 'seera-clinic-en-7d73864b32';
const PRECACHE = ["index.html", "manifest.webmanifest", "../assets/engine.js", "../assets/engine.css", "../assets/money.js", "../assets/ui.js", "../assets/views.js", "../assets/views2.js", "../assets/views3.js", "../assets/views4.js", "../assets/views5.js", "../assets/views6.js", "../assets/views7.js", "../assets/views8.js", "../assets/bind.js", "../assets/i18n.js", "../assets/qr.js", "../assets/licence.js", "../assets/licence.pub.js", "../assets/logo.svg", "../assets/logo-256.png"];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE).catch(() => {}))); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) { fetch(req).then((r) => { if (r && r.ok) cache.put(req, r.clone()); }).catch(() => {}); return hit; }
    try { const res = await fetch(req); if (res && res.ok) cache.put(req, res.clone()); return res; }
    catch (err) { if (req.mode === 'navigate') { const s = await cache.match('index.html', { ignoreSearch: true }); if (s) return s; } throw err; }
  })());
});
