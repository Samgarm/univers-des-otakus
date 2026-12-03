/* Service worker de Lyon : L'Éveil — installation (PWA) + fonctionnement hors ligne.
   Stratégie : réseau d'abord (toujours la dernière version), cache en secours. Firebase n'est jamais mis en cache. */
const CACHE = "lyon-eveil-v16";
const FILES = ["./", "index.html", "style.css", "manifest.json", "icon-192.png", "icon-512.png", "data.js", "battle.js", "world.js", "tactical.js", "cloud.js", "game.js", "ui.js", "ui2.js", "social.js", "social2.js", "social3.js", "social4.js", "social5.js", "social6.js", "social7.js", "social8.js", "social9.js", "social10.js", "auth.js", "img/fort.webp", "img/senate.webp", "img/villa.webp", "img/tavern.webp", "img/forge.webp", "img/camp.webp", "img/tile.jpg", "img/map.jpg", "img/hero_roly.webp", "img/fire.jpg", "img/splash.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
});
