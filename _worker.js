/* EcoPunto en Cloudflare Pages: un solo proyecto sirve la web y la app.
   - ecopunto.eu (y www.)  → la web (carpeta web/ servida en la raíz) y legal/.
   - app.ecopunto.eu       → la app, tal cual está en el repositorio.
   - *.pages.dev, localhost → todo tal cual (como en GitHub Pages), para pruebas.
   Las carpetas compartidas (js, fonts, vendor, icons, css, legal) se sirven igual en los dos.
   Más detalle en docs/dominio-propio.md */
const SHARED = /^\/(js|fonts|vendor|icons|css|legal)\//;
const APP_PAGES = /^\/(index\.html|admin\.html|impacto\.html|sw\.js|manifest\.webmanifest)$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname;
    const p = url.pathname;
    const move = (to) => Response.redirect(to, 301);

    if (host.endsWith(".pages.dev") || host === "localhost" || host === "127.0.0.1") return env.ASSETS.fetch(request);

    if (host.startsWith("www.")) return move(`https://${host.slice(4)}${p}${url.search}`);

    if (host.startsWith("app.")) {
      const apex = host.slice(4);
      // La web dentro de la app (enlaces relativos «web/…») va al dominio principal
      if (p === "/web" || p.startsWith("/web/")) {
        const rest = p.slice(4).replace(/^\/?(index\.html)?$/, "/");
        return move(`https://${apex}${rest || "/"}${url.search}`);
      }
      return env.ASSETS.fetch(request);
    }

    // Dominio principal: la web
    if (p === "/web" || p.startsWith("/web/")) {
      const rest = p.slice(4).replace(/^\/?(index\.html)?$/, "/");
      return move(`https://${host}${rest || "/"}${url.search}`);
    }
    if (APP_PAGES.test(p) || url.searchParams.has("t") || url.searchParams.has("org")) {
      // La app y los QR (?t=…, ?org=…) viven en app.
      return move(`https://app.${host}${p === "/" ? "/" : p}${url.search}`);
    }
    if (SHARED.test(p)) return env.ASSETS.fetch(request);
    const inner = new URL(url);
    inner.pathname = "/web" + (p === "/" ? "/" : p);
    const res = await env.ASSETS.fetch(new Request(inner, request));
    return res;
  }
};
