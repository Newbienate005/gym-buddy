// Offline support. Online, files come from the network first so updates show on the next open;
// offline (or after 4 seconds without an answer) the cached copy is used. Bump VERSION when files change.
const VERSION = "gymbuddy-v8";
const FILES = ["./", "index.html", "styles.css", "data.js", "demos.js", "skills.js", "app.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("gymbuddy-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match("index.html"));
  const net = fetch(e.request, { cache: "no-cache" }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  });
  const slow = new Promise((_, no) => setTimeout(no, 4000));
  e.respondWith(Promise.race([net, slow]).catch(cached));
});
