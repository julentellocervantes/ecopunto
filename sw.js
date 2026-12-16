/* EcoPunto: service worker. Sube VERSION cada vez que cambies algún archivo. */
const VERSION = "ecopunto-v4.1.0";
const CORE = [
  "./", "index.html", "manifest.webmanifest",
  "fonts/bigshoulders-stencil.woff2", "fonts/atkinson-next.woff2",
  "vendor/jspdf.umd.min.js", "vendor/qrcode.js", "vendor/jsQR.js", "vendor/supabase.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"
];
const FONTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Páginas (también las que abren los QR con ?t=…): la app guardada al instante
  // y, si hay red, se actualiza en segundo plano para la próxima vez.
  if (req.mode === "navigate" && url.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const cached = await c.match("index.html");
      const fresh = fetch("index.html", { cache: "no-cache" })
        .then(r => { if (r.ok) c.put("index.html", r.clone()); return r; })
        .catch(() => null);
      return cached || (await fresh) || new Response("Sin conexión", { status: 503 });
    }));
    return;
  }

  // Archivos propios y tipografía: primero la copia guardada.
  if (url.origin === location.origin || FONTS.includes(url.hostname)) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req, { ignoreSearch: url.origin === location.origin });
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r.ok || r.type === "opaque") c.put(req, r.clone());
        return r;
      } catch (err) {
        return new Response("", { status: 504 });
      }
    }));
  }
});
