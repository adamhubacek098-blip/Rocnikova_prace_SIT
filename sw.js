const CACHE_NAME = "fitness-app-v4" +
    "";
const FILES = [
    "./index.html",
    "./styles.css",
    "./script.js",
    "./manifest.json",
    "./icons/cinka-192x192.png",
    "./icons/cinka-512x512.png",
]

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES))
    );
});

self.addEventListener("fetch", (event) => {
    event.respondWith(
        caches.match(event.request, { ignoreSearch: true })
            .then((cached) => cached || fetch(event.request))
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((names) => {          // názvy všech cache
            return Promise.all(
                names
                    .filter((name) => name !== CACHE_NAME)   // jen ty staré
                    .map((name) => caches.delete(name))      // smaže je
            );
        })
    );
});