
const CACHE_NAME = "stockflow-pro-v1";
const ASSETS = [
  "/stock-app/",
  "/stock-app/index.html",
  "/stock-app/manifest.json",
  "/stock-app/css/tokens.css",
  "/stock-app/css/app.css",
  "/stock-app/js/firebase-config.js",
  "/stock-app/js/auth.js",
  "/stock-app/js/qr-link.js",
  "/stock-app/js/ui.js",
  "/stock-app/js/app.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
