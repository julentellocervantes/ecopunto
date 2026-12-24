// Utilidades comunes de las pruebas.
const { expect } = require("@playwright/test");

/** Recoge los errores de JavaScript de la página para comprobar al final que no hubo ninguno. */
function vigilar(page) {
  const errores = [];
  page.on("pageerror", e => errores.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::|supabase|favicon/i.test(m.text())) errores.push(m.text()); });
  return errores;
}

/** Un plan de pago solo lo confirma el servidor, y eso se prueba en v51-plan.spec.js. Donde lo que importa es lo que trae cada
    plan, se da por confirmado: el plan de prueba se pone al cargar la app y en cada recarga. */
const ponPlan = () => {
  const p = JSON.parse(localStorage.getItem("prueba_plan") || "null"); if (!p || typeof planGet !== "function") return;
  planFirme = () => true; S.set("ep_plan", p); planTodo(); plnTodo(); decFin(); refreshViews();
};
/** Cambia de plan con la app abierta, como cuando llega la respuesta del servidor */
const cambiaPlan = async (page, id) => { await page.evaluate(p => localStorage.setItem("prueba_plan", p), JSON.stringify({ id, ini: "2026-01-01", src: "pago", st: "active" })); await page.evaluate(ponPlan); };

/** Abre la app ya configurada como empresa (sin bienvenida ni asistente). */
async function abrirEmpresa(page, { demo = false, extra = {} } = {}) {
  const pagado = extra.ep_plan && extra.ep_plan.id !== "piloto" ? { src: "pago", st: "active", ...extra.ep_plan } : null;
  if (pagado && !page.conPlan) { page.conPlan = true; await page.addInitScript(`addEventListener("DOMContentLoaded", ${ponPlan})`); }
  // Los datos se preparan desde un archivo sin la app: si está abierta, sus temporizadores pueden guardar algo
  // (el plan del piloto, por ejemplo) justo después de limpiar
  await page.goto("/icons/icon-192.png");
  await page.evaluate(({ demo, extra, pagado }) => {
    localStorage.clear();
    sessionStorage.setItem("ep_intro", "1");
    sessionStorage.setItem("ep_skip", "1");
    localStorage.setItem("ep_seen", "1");
    localStorage.setItem("ep_tour", JSON.stringify(1));
    localStorage.setItem("ep_cfg", JSON.stringify({ v: 1, tp: "emp", nombre: "Pruebas S. L.", zonas: ["Planta baja", "Planta 1", "Almacén"], grupos: ["Dirección", "IT", "Comercial"] }));
    localStorage.setItem("ep_recs", JSON.stringify(demo ? "demo" : []));
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, JSON.stringify(v));
    if (pagado) localStorage.setItem("prueba_plan", JSON.stringify(pagado));
  }, { demo, extra, pagado });
  await page.goto("/index.html");
  await page.waitForFunction(() => typeof recs !== "undefined" && document.getElementById("app") && !document.getElementById("app").inert, null, { timeout: 15000 });
}

/** Abre Ajustes: en escritorio desde la cabecera; en el móvil desde el botón «Más» de la barra inferior. */
async function abrirAjustes(page) {
  if (await page.locator("#st").isVisible()) { await page.click("#st"); return; }
  await page.click("#tbmas");
  await page.locator(".mvov:not(.out) .mvt", { hasText: /Ajustes|Settings|Ezarpenak/ }).click();
}

/** La web apaga su 3D cuando los gráficos van por software, que es lo que hay en las máquinas de pruebas.
    Para probarlo se le esconde qué tarjeta tiene; quien no lo llame ve la web de quien no tiene tarjeta gráfica. */
const con3d = page => page.addInitScript(() => {
  const g = WebGL2RenderingContext.prototype.getExtension;
  WebGL2RenderingContext.prototype.getExtension = function (n) { return n === "WEBGL_debug_renderer_info" ? null : g.call(this, n); };
});

/** Los datos de la empresa que pide el alta. */
async function datosAlta(page, { nif = "B12345674", nom = "Ana Ruiz", tel = "612 345 678" } = {}) {
  await page.fill("#obnif", nif); await page.fill("#obnom", nom); await page.fill("#obtel", tel); await page.locator("#obok").check();
}

async function sinErrores(errores) { expect(errores, "Errores de JavaScript: " + errores.join(" | ")).toEqual([]); }

module.exports = { vigilar, abrirEmpresa, abrirAjustes, cambiaPlan, con3d, datosAlta, sinErrores };
