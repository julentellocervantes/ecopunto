/* EcoPunto: service worker.
   La página siempre se pide primero a la red: quien abre el enlace ve la última versión publicada.
   Sin conexión, se usa la copia guardada. Sube VERSION cuando cambies archivos de vendor/, fonts/ o icons/. */
const VERSION = "ecopunto-v5.0.0";
const CORE = [
  "./", "index.html", "manifest.webmanifest",
  "fonts/bigshoulders-stencil.woff2", "fonts/atkinson-next.woff2",
  "vendor/jspdf.umd.min.js", "vendor/qrcode.js", "vendor/jsQR.js", "vendor/supabase.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  // cache:"reload" salta la caché HTTP para guardar siempre la última copia publicada
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("lento")), ms))]);

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Páginas (también las que abren los QR con ?t=…): primero la red, para tener siempre
  // la última versión; si no hay red o tarda más de 4 s, la copia guardada.
  if (req.mode === "navigate" || url.pathname.endsWith("/index.html")) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const r = await timeout(fetch("index.html", { cache: "no-cache" }), 4000);
        if (r.ok) { c.put("index.html", r.clone()); return r; }
        throw new Error(String(r.status));
      } catch (err) {
        return (await c.match("index.html")) || (await c.match("./")) || new Response("Sin conexión", { status: 503 });
      }
    })());
    return;
  }

  // sw.js y el manifiesto: siempre de la red
  if (url.pathname.endsWith("/sw.js") || url.pathname.endsWith(".webmanifest")) return;

  // Resto de archivos propios (librerías, letras, iconos): primero la copia guardada.
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      return new Response("", { status: 504 });
    }
  }));
});
