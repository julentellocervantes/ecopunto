/* EcoPunto: service worker.
   La página siempre se pide primero a la red: quien abre el enlace ve la última versión publicada.
   Sin conexión, se usa la copia guardada. El código de css/ y js/ también se pide primero a la red.
   Cada versión se carga entera: la página nunca mezcla archivos de dos (index.html los pide con «?v=» y su versión).
   Para cambiar de versión: node scripts/version.js 52.0.0, que la escribe aquí y en todas las páginas. */
const VERSION = "ecopunto-v60.0.0";
const V = VERSION.slice("ecopunto-v".length);
const CORE = [
  "./", "index.html", "admin.html", "manifest.webmanifest",
  "css/admin.css", "css/marca.css", "css/estetica.css", "css/relieve.css", "css/objetos3d.css", "js/01a-objetos3d.js", "js/vida3d.js", "js/78-relieve.js", "css/ajustes-temas.css", "css/mapa.css", "css/empresa.css", "css/v9.css", "css/tablero.css", "css/pulido.css", "css/movil.css", "css/base.css", "css/organizacion.css", "css/secciones.css", "css/vivo.css", "css/widgets.css", "js/00-tema.js", "js/00-dentro.js", "js/01-base.js", "js/02-iconos.js", "js/03-buscar.js", "js/04-interfaz.js", "js/05-clasificar.js", "js/06-equipos.js", "js/07-balance.js", "js/08-animacion.js", "js/09-nube.js", "js/10-widgets.js", "js/11-mejoras.js", "js/12-ajustes.js", "js/13-anotar-qr.js", "js/14-configuracion.js", "js/15-arranque.js", "js/16-mapa.js", "js/17-plano.js", "js/18-empresa.js", "js/19-albaran.js", "js/20-informe-anual.js", "js/21-tutorial.js", "js/22-idiomas.js", "js/23-v9.js", "js/24-tablero.js", "js/25a-maqueta3d.js", "js/25-mapa3d.js", "js/26-pulido.js", "js/27-movil.js", "js/28-organizacion.js", "js/29-automatico.js", "css/automatico.css", "js/00-errores.js", "css/armonia.css", "css/profesional.css", "css/vida.css", "js/32-profesional.js", "js/34-enfoque.js", "js/35-historial.js", "js/36-anotar-fecha.js", "js/37-copia.js", "js/38-duplicados.js", "js/39-atajos.js", "js/40-deshacer-borrado.js", "js/41-rutina.js", "js/42-mejoras37.js", "css/mejoras37.css", "js/43-direccion.js", "css/direccion.css", "js/44-orden.js", "css/orden.css", "js/45-plan.js", "css/plan.css", "js/46-contratar.js", "js/47-piloto.js", "js/48-pulido.js", "js/49-gestores.js", "js/50-sedes.js", "js/51-csrd.js", "js/52-equipo.js", "js/53-pagos.js", "css/empresas.css", "js/54-simplificar.js", "js/55-nube-datos.js", "js/56-subir.js", "js/57-arreglos.js", "css/arreglos.css", "js/58-comercios.js", "css/carpeta.css", "js/59-carpeta.js", "js/60-decidir.js", "js/61-cuenta.js", "js/62-quien-anota.js","js/63-cada-sede.js","js/64-residuos-ler.js", "js/65-etiquetas-rp.js", "js/66-mismos-ajustes.js","js/ler.js", "js/etiqueta-rp.js", "css/comercios.css", "css/simplificar.css", "css/claridad.css", "impacto.html", "js/i18n/textos.js", "js/admin.js", "js/67-carpeta-menu.js", "js/68-inicio.js", "js/69-cierre-dia.js", "js/70-ejemplo.js", "js/71-pantallas.js", "js/72-alta.js", "js/73-limites.js", "js/74-acceso.js", "js/76-imagen.js", "js/77-dia-a-dia.js", "css/acera.css", "js/79-acera.js", "js/80-etiquetas.js", "js/81-tele.js", "css/edificio.css", "css/entrada.css", "css/barra.css", "js/84-edificio.js", "js/85-entrada.js", "js/86-barra.js", "js/87-correos.js", "js/82-anotar-balance.js", "js/83-portada.js",
  "vendor/three-ep.min.js", "js/piezas3d.js", "js/objetos3d.js", "js/contenedores3d.js", "js/negocios3d.js", "js/acera3d.js",
  "fonts/bigshoulders-stencil.woff2", "fonts/atkinson-next.woff2", "fonts/pdf-titulos.ttf", "fonts/pdf-texto.ttf", "fonts/pdf-texto-negrita.ttf",
  "vendor/jspdf.umd.min.js", "vendor/qrcode.js", "vendor/jsQR.js", "vendor/supabase.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png",
  "icons/3d/residuos.jpg", "icons/3d/anual.jpg", "icons/3d/direccion.jpg", "icons/3d/csrd.jpg", "icons/3d/borrado.jpg", "icons/3d/carpeta.jpg", "icons/3d/comida.jpg", "icons/3d/piloto.jpg", "icons/3d/renovar.jpg", "icons/3d/tabla.jpg", "icons/3d/cartel.jpg", "icons/3d/paso-1.jpg", "icons/3d/paso-2.jpg", "icons/3d/paso-3.jpg",
  "icons/3d/objetos.webp", "icons/3d/menu.webp", "icons/3d/campana.webp", "icons/3d/cab-inicio.webp", "icons/3d/cab-anotar.webp", "icons/3d/cab-carpeta.webp", "icons/3d/cab-balance.webp", "icons/3d/cab-equipos.webp"
];

self.addEventListener("install", e => {
  // cache:"reload" salta la caché del navegador, y «?v=» la de GitHub Pages: así se guarda siempre lo de esta versión, entera.
  // Si en mitad de la instalación se publica otra, la página ya es la nueva: esta copia se descarta y se instala la siguiente.
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.all(CORE.map(async u => {
      const r = await fetch(/^(css|js)\//.test(u) ? `${u}?v=${V}` : u, { cache: "reload" });
      if (!r.ok) throw new Error(`${u}: ${r.status}`);
      if (u === "index.html" && !(await r.clone().text()).includes(`js/00-errores.js?v=${V}"`)) throw new Error("hay otra versión publicada");
      await c.put(u, r);
    }));
    await self.skipWaiting();
  })().catch(async err => { await caches.delete(VERSION); throw err; }));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "ecopunto-avisos").map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cuándo se abrió la app por última vez con la copia guardada, por falta de red o por ir muy lenta
let lenta = 0;
// La página de una versión más nueva no se guarda con los archivos de esta: sin conexión no funcionaría. Se la guarda la suya al instalarse.
async function guarda(c, r) {
  if ((await r.clone().text()).includes(`js/00-errores.js?v=${V}"`)) await c.put("index.html", r);
}
const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("lento")), ms))]);

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Páginas (también las que abren los QR con ?t=…): primero la red, para tener siempre
  // la última versión; si no hay red o tarda más de 4 s, la copia guardada.
  // Panel de administración: su propia página, siempre de la red (copia guardada sin conexión).
  if (url.pathname.endsWith("/admin.html")) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const r = await timeout(fetch("admin.html", { cache: "no-cache" }), 4000);
        if (r.ok) { c.put("admin.html", r.clone()); return r; }
        throw new Error(String(r.status));
      } catch (err) {
        return (await c.match("admin.html")) || new Response("Sin conexión", { status: 503 });
      }
    })());
    return;
  }

  // Otras páginas (web de presentación, textos legales): primero la red y, sin conexión, la copia guardada.
  const scope = new URL(self.registration.scope).pathname;
  const appPage = url.pathname === scope || url.pathname === scope + "index.html";
  if (req.mode === "navigate" && !appPage && /\.html$|\/$/.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const r = await timeout(fetch(req, { cache: "no-cache" }), 4000);
        if (r.ok) c.put(req, r.clone());
        return r;
      } catch (err) {
        return (await c.match(req, { ignoreSearch: true })) || new Response("Sin conexión", { status: 503 });
      }
    })());
    return;
  }

  // Solo la app: un PDF u otro archivo abierto en una pestaña también es una navegación y debe llegar tal cual.
  if (appPage) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const r = await timeout(fetch("index.html", { cache: "no-cache" }), 4000);
        if (r.ok) { lenta = 0; guarda(c, r.clone()).catch(() => {}); return r; }
        throw new Error(String(r.status));
      } catch (err) {
        lenta = Date.now();
        return (await c.match("index.html")) || (await c.match("./")) || new Response("Sin conexión", { status: 503 });
      }
    })());
    return;
  }

  // Código de la app (css/ y js/). Con la versión de esta copia en la dirección, de la copia guardada: es el mismo archivo, y preguntar
  // a la red por los más de cien que tiene la app era lo que más tardaba en cada apertura con el móvil. Sin versión, primero la red.
  if (/\/(css|js|web)\/(i18n\/)?[^/]+\.(css|js)$/.test(url.pathname)) {
    // Una página más nueva que esta copia: sus archivos, solo de la red
    const v = url.searchParams.get("v");
    if (v && v !== V) return;
    e.respondWith((async () => {
      const c = await caches.open(VERSION), k = url.origin + url.pathname;
      // También si la página ha salido de la copia guardada: sus archivos, sin volver a esperar a la red
      if (v || Date.now() - lenta < 20000) { const g = await c.match(k); if (g) return g; }
      try {
        const r = await timeout(fetch(req, { cache: "no-cache" }), 4000);
        if (r.ok) { c.put(k, r.clone()); return r; }
        throw new Error(String(r.status));
      } catch (err) {
        return (await c.match(k)) || new Response("", { status: 504 });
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
      if (r.status === 200) c.put(req, r.clone());
      return r;
    } catch (err) {
      return new Response("", { status: 504 });
    }
  }));
});

// Avisos en segundo plano: la app deja en la caché «ecopunto-avisos» cuándo vence cada contenedor.
// Con la sincronización periódica (Chrome con la app instalada) se avisa aunque la app esté cerrada.
async function avisosPendientes() {
  const c = await caches.open("ecopunto-avisos");
  const r = await c.match("plan.json"); if (!r) return;
  const plan = await r.json().catch(() => null); if (!plan || !Array.isArray(plan.P)) return;
  const s = await c.match("vistos.json"); const vistos = new Set(s ? await s.json().catch(() => []) : []);
  const now = Date.now(), nuevos = plan.P.filter(x => x.at <= now && !vistos.has(x.id)).slice(0, 3);
  for (const x of nuevos) {
    await self.registration.showNotification(x.t, { body: x.b, tag: x.id, icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { url: "./?avisos=1" } });
    vistos.add(x.id);
  }
  await c.put("vistos.json", new Response(JSON.stringify([...vistos].slice(-300)), { headers: { "Content-Type": "application/json" } }));
}
self.addEventListener("periodicsync", e => { if (e.tag === "ep-avisos") e.waitUntil(avisosPendientes()); });
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const w = cs.find(c => c.url.startsWith(self.registration.scope));
    if (w) { w.focus(); return w.navigate ? w.navigate(url).catch(() => {}) : null; }
    return self.clients.openWindow(url);
  }));
});
