const CACHE = "samuel-ai-v15";
const FILES = [
  "./", 
  "index.html", 
  "style.css", 
  "app.js", 
  "manifest.json", 
  "icon-192.png", 
  "icon-512.png", 
  "icon-maskable-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(x => x !== CACHE).map(x => caches.delete(x))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  
  // Ne pas intercepter les requêtes externes (API Google/Mistral, etc.)
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  
  e.respondWith(
    fetch(e.request)
      .then(r => {
        const c = r.clone();
        caches.open(CACHE).then(x => x.put(e.request, c));
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
