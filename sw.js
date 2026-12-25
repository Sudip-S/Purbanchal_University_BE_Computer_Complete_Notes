const shell = "pu-companion-shell-v1";
const books = "pu-companion-books";
const paths = [
  "./",
  "./index.html",
  "./library.js",
  "./catalog.js",
  "./library.css",
  "./mark.svg",
  "./hills.svg",
  "./vendor/pdf.min.mjs",
  "./vendor/pdf.worker.min.mjs",
];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(shell).then((cache) => cache.addAll(paths))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("pu-companion-shell-") && key !== shell)
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method !== "GET" ||
    !request.url.startsWith(self.registration.scope)
  )
    return;
  event.respondWith(
    (async () => {
      const saved = await (await caches.open(books)).match(request);
      if (saved) return saved;
      const cached = await (
        await caches.open(shell)
      ).match(request, { ignoreSearch: true });
      return cached || fetch(request);
    })(),
  );
});
