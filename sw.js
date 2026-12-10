/* Eenvoudige service worker: altijd eerst het netwerk (zodat updates direct zichtbaar zijn), bij geen verbinding de laatst bewaarde versie. */
const C = "wijnproeverij-v29";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)) } return r })
    // offline: ook ?g=… of ?kies=1 vindt de bewaarde pagina
    .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});
