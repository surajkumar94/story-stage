const version = "storystage-v2";
const assets = ["art.js", "art/arlo.webp", "art/book.webp", "art/cafe.webp", "art/castle.webp", "art/elena.webp", "art/forest.webp", "art/harbor.webp", "art/library.webp", "art/mina.webp", "art/night.webp", "art/rooftop.webp", "art/theo.webp","./","index.html","styles.css","app.js","parser.js","reader.js","imports.js","worker.js","manifest.webmanifest","icon-192.png","icon-512.png","vendor/pdf.min.mjs","vendor/pdf.worker.min.mjs"];
self.addEventListener("install", e => e.waitUntil(caches.open(version).then(cache => cache.addAll(assets))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith("storystage-") && k !== version).map(k => caches.delete(k))))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !assets.some(path => new URL(path,self.registration.scope).href === e.request.url)) return;
  e.respondWith(caches.open(version).then(async cache => await cache.match(e.request) || fetch(e.request)));
});
