/*
  Tap Counter Offline App Shell
  Adapted from the proven module-library/offline-app-shell pattern.
*/

const CACHE_NAME = "congregation-tap-shell-v5";
const APP_SHELL = [
  "./install-180.png",
  "./",
  "./index.html",
  "./styles.css?v=1.3",
  "./app.js",
  "./local-json-state.js", "./icon.svg", "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("congregation-tap-shell-") && key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (!url.href.startsWith(self.registration.scope)) return;

  const isNavigation = event.request.mode === "navigate";

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(isNavigation ? "./index.html" : event.request, copy);
          });
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        if (isNavigation) {
          return (await cache.match("./index.html")) || Response.error();
        }
        return (await cache.match(event.request)) || Response.error();
      })
  );
});
