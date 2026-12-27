/* HSK4 shell: network-first for same-origin GET. Never cache API or non-GET. */
const CACHE = "hskpetpv-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE && k.startsWith("hskpetpv-")).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  let u;
  try { u = new URL(req.url); } catch { return; }
  if (u.origin !== self.location.origin) return;
  if (/generativelanguage|googleapis\.com/i.test(u.href)) return;
  e.respondWith((async () => {
    try {
      const net = await fetch(req, { cache: "no-store" });
      if (net && net.ok) {
        const cache = await caches.open(CACHE);
        cache.put(req, net.clone());
      }
      return net;
    } catch (err) {
      const hit = await caches.match(req);
      if (hit) return hit;
      throw err;
    }
  })());
});
