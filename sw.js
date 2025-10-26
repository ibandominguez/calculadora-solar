const CACHE_NAME = "solcal-cache-v1";

// Lista de recursos a cachear (App Shell y CDNs)
const urlsToCache = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.json",
  "https://unpkg.com/alpinejs",
  "https://cdn.tailwindcss.com",
  "https://fonts.googleapis.com/icon?family=Material+Icons",
];

// --------------------------
// 1. Instalación del SW
// --------------------------
self.addEventListener("install", (event) => {
  console.log("Service Worker: Instalando y cacheando recursos...");
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("Cache abierto, agregando URLs...");
        return cache.addAll(urlsToCache);
      })
      .catch((err) => {
        console.error("Error al cachear recursos:", err);
      }),
  );
  self.skipWaiting();
});

// --------------------------
// 2. Activación del SW
// --------------------------
self.addEventListener("activate", (event) => {
  console.log("Service Worker: Activado");
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((cacheName) => {
          if (!cacheWhitelist.includes(cacheName)) {
            console.log("Eliminando cache viejo:", cacheName);
            return caches.delete(cacheName);
          }
        }),
      ),
    ),
  );
  self.clients.claim();
});

// --------------------------
// 3. Manejo de Fetch
// --------------------------
self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Opcional: actualizar cache con respuestas válidas
        if (event.request.method === "GET") {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cachedResponse) => {
          // Devuelve cachedResponse o la página offline
          return cachedResponse || caches.match("/offline.html");
        }),
      ),
  );
});
