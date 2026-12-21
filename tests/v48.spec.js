// v48: dominio propio. La dirección antigua (github.io) lleva a la nueva con los datos del dispositivo,
// y _worker.js reparte la web (dominio principal) y la app (app.) en Cloudflare Pages.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const OLD = "https://julentellocervantes.github.io";
const APP = "https://app.ecopunto.eu";
const WEB = "https://ecopunto.eu";
test.afterEach(async ({ page }) => { await page.unrouteAll({ behavior: "ignoreErrors" }); });

// Sirve el repositorio local como si fuera la dirección antigua y la nueva
async function dominios(page) {
  const local = "http://localhost:8123";
  await page.route(OLD + "/**", async route => {
    const u = new URL(route.request().url());
    if (u.pathname === "/ecopunto/vacia.html") return route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><title>v</title>" });
    try { const r = await route.fetch({ url: local + u.pathname.replace(/^\/ecopunto/, "") + u.search }); await route.fulfill({ response: r }); } catch (e) {}
  });
  for (const base of [APP, WEB]) await page.route(base + "/**", async route => {
    const u = new URL(route.request().url());
    const p = base === WEB && !/^\/(js|fonts|vendor|icons|css|legal)\//.test(u.pathname) ? "/web" + u.pathname : u.pathname;
    try { const r = await route.fetch({ url: local + p + u.search }); await route.fulfill({ response: r }); } catch (e) {}
  });
}
async function guardarEnAntigua(page, datos) {
  await page.goto(OLD + "/ecopunto/vacia.html");
  await page.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem(k, JSON.stringify(d[k])); }, datos);
}

test("la dirección antigua lleva a la nueva con los datos y la misma ruta", async ({ page }) => {
  await dominios(page);
  await guardarEnAntigua(page, {
    ep_cfg: { nombre: "Talleres Norte", tp: "empresa" },
    ep_recs: [{ id: 1, ts: Date.parse("2026-12-01T10:00:00Z"), clase: "IT", tipo: "papel", kg: 3 }],
    ep_w38: { base: "https://julentellocervantes.github.io/ecopunto/" },
    "esp2:ep_cfg": { nombre: "Segunda sede" }
  });
  await page.goto(OLD + "/ecopunto/?t=papel#registrar", { waitUntil: "commit" });
  await page.waitForURL(u => u.origin === APP && !/migrar=/.test(u.hash), { timeout: 15000, waitUntil: "commit" });
  expect(page.url()).toBe(APP + "/?t=papel#registrar");
  const d = await page.evaluate(() => ({
    cfg: JSON.parse(localStorage.getItem("ep_cfg")), recs: JSON.parse(localStorage.getItem("ep_recs")),
    w: JSON.parse(localStorage.getItem("ep_w38")), esp: JSON.parse(localStorage.getItem("esp2:ep_cfg"))
  }));
  expect(d.cfg.nombre).toBe("Talleres Norte");
  expect(d.recs).toHaveLength(1);
  expect(d.esp.nombre).toBe("Segunda sede");
  expect(d.w.base).toBe(APP + "/");
  // En la antigua queda marcado: la segunda vez no se vuelven a mandar los datos
  await page.goto(OLD + "/ecopunto/vacia.html");
  expect(await page.evaluate(() => !!localStorage.getItem("ep_migrado"))).toBe(true);
});

test("si la dirección nueva ya tiene datos, no se pisan", async ({ page }) => {
  await dominios(page);
  await page.route(APP + "/vacia.html", r => r.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><title>v</title>" }));
  await page.goto(APP + "/vacia.html");
  await page.evaluate(() => localStorage.setItem("ep_cfg", JSON.stringify({ nombre: "Ya estaba" })));
  await guardarEnAntigua(page, { ep_cfg: { nombre: "Antigua" }, ep_recs: [] });
  await page.goto(OLD + "/ecopunto/admin.html", { waitUntil: "commit" });
  await page.waitForURL(u => u.origin === APP && !u.hash, { timeout: 15000, waitUntil: "commit" });
  expect(new URL(page.url()).pathname).toBe("/admin.html");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ep_cfg")).nombre)).toBe("Ya estaba");
});

test("la web antigua lleva al dominio principal y su botón abre la app", async ({ page }) => {
  await dominios(page);
  await page.goto(OLD + "/ecopunto/web/#planes", { waitUntil: "commit" });
  await page.waitForURL(u => u.origin === WEB, { timeout: 15000, waitUntil: "commit" });
  expect(page.url()).toBe(WEB + "/#planes");
  await expect(page.locator("footer a", { hasText: "Abrir la app" })).toHaveAttribute("href", "../index.html");
});

test("_worker.js reparte web y app por dominio", async () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "_worker.js"), "utf8").replace("export default", "module.exports =");
  const ctx = { module: {}, URL, Request, Response }; vm.createContext(ctx); vm.runInContext(src, ctx);
  const w = ctx.module.exports, pedidos = [];
  const env = { ASSETS: { fetch: async r => { pedidos.push(new URL(r.url || r).pathname); return new Response("ok"); } } };
  const ir = async u => { pedidos.length = 0; const r = await w.fetch(new Request(u), env); return { st: r.status, to: r.headers.get("location"), p: pedidos[0] }; };
  expect(await ir(WEB + "/")).toMatchObject({ st: 200, p: "/web/" });
  expect(await ir(WEB + "/web.css")).toMatchObject({ p: "/web/web.css" });
  expect(await ir(WEB + "/fonts/atkinson-next.woff2")).toMatchObject({ p: "/fonts/atkinson-next.woff2" });
  expect(await ir(WEB + "/legal/privacidad.html")).toMatchObject({ p: "/legal/privacidad.html" });
  expect(await ir(WEB + "/web/")).toMatchObject({ st: 301, to: WEB + "/" });
  expect(await ir(WEB + "/index.html")).toMatchObject({ st: 301, to: APP + "/index.html" });
  expect(await ir(WEB + "/?t=papel")).toMatchObject({ st: 301, to: APP + "/?t=papel" });
  expect(await ir("https://www.ecopunto.eu/x")).toMatchObject({ st: 301, to: WEB + "/x" });
  expect(await ir(APP + "/?t=papel")).toMatchObject({ st: 200, p: "/" });
  expect(await ir(APP + "/sw.js")).toMatchObject({ p: "/sw.js" });
  expect(await ir(APP + "/web/index.html")).toMatchObject({ st: 301, to: WEB + "/" });
  expect(await ir("https://ecopunto.pages.dev/web/")).toMatchObject({ st: 200, p: "/web/" });
});
