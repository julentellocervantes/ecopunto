// v24: página pública de impacto con errores explicados, versión coherente y gráficos sin meses vacíos.
const { test, expect } = require("@playwright/test");
const fs = require("fs"), path = require("path");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("la versión de los avisos de error es la de la app publicada", async () => {
  const sw = fs.readFileSync(path.join(__dirname, "../sw.js"), "utf8");
  const err = fs.readFileSync(path.join(__dirname, "../js/00-errores.js"), "utf8");
  const v1 = sw.match(/VERSION = "ecopunto-v([\d.]+)"/)[1], v2 = err.match(/var VER="([\d.]+)"/)[1];
  expect(v2).toBe(v1);
  // y la llevan todos los archivos en su dirección: si no, al publicar se mezclan con los que el navegador tenía guardados
  const { conVersion } = require("../scripts/version.js"), sin = ["index.html", "admin.html", "web/index.html"].filter(f => { const h = fs.readFileSync(path.join(__dirname, "..", f), "utf8"); return conVersion(h) !== h; });
  expect(sin, "Ejecuta: node scripts/version.js").toEqual([]);
});

test("Ajustes enseña la versión de la app", async ({ page }) => {
  await abrirEmpresa(page);
  const v = await page.evaluate(() => window.EP_VER);
  expect(await page.locator("#stver").textContent()).toBe("EcoPunto " + v.replace(/\.0$/, ""));
});

test("impacto: un enlace mal copiado explica qué pasa y ofrece salida", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/impacto.html?p=xx");
  await expect(page.getByRole("heading", { name: "Enlace no válido" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Conocer EcoPunto" })).toHaveAttribute("href", "./web/");
  await sinErrores(err);
});

test("impacto: sin conexión se puede reintentar", async ({ page }) => {
  await page.route("**/rest/v1/rpc/ep_public_stats", r => r.abort());
  await page.goto("/impacto.html?p=abc123def456");
  await expect(page.getByRole("heading", { name: "Sin conexión" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
});

test("impacto: la gráfica empieza en el primer mes con datos", async ({ page }) => {
  const err = vigilar(page);
  const n = new Date(), m = (k) => { const d = new Date(n.getFullYear(), n.getMonth() - k, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
  const datos = { name: "Pruebas S. L.", fac: {}, tot: { papel: 10 }, mes: { papel: 4 }, months: [{ m: m(1), kg: 6 }, { m: m(0), kg: 4 }] };
  await page.route("**/rest/v1/rpc/ep_public_stats", r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(datos) }));
  await page.goto("/impacto.html?p=abc123def456");
  await expect(page.locator(".mb>div")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "Mes a mes" })).toBeVisible();
  await sinErrores(err);
});

test("modo pantalla: la evolución mensual empieza en el primer mes con datos", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => kioOpen());
  const barras = page.locator(".kio .kbars>*");
  await expect(barras.first()).toBeVisible();
  // La demo empieza hace 3 meses: 4 barras, sin meses vacíos delante
  expect(await barras.count()).toBe(await page.evaluate(() => { let m = monthly(6); while (m.length > 2 && !m[0].n) m = m.slice(1); return m.length; }));
  await page.keyboard.press("Escape");
  await sinErrores(err);
});

test("si el navegador se queda sin espacio, la app lo avisa", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => {
    const s0 = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (String(k).includes("ep_recs")) { const e = new Error("lleno"); e.name = "QuotaExceededError"; throw e; } return s0.call(this, k, v); };
  });
  await page.evaluate(() => tab(1));
  await page.locator("#rt button").first().click();
  await page.fill("#rk", "2");
  await page.click("#radd");
  await expect(page.locator("#toast")).toContainText("No queda espacio en este dispositivo");
});

test("los registros dañados se corrigen o se descartan al cargar, sin romper nada", async ({ page }) => {
  const err = vigilar(page);
  const now = Date.now();
  const malos = [
    { id: "a1", ts: now, clase: "IT", zona: "Planta baja", tipo: "papel", kg: "3,5" },
    { id: "a2", ts: "ayer", clase: "IT", zona: "Planta baja", tipo: "papel", kg: 2 },
    { id: "a3", ts: now, clase: "IT", zona: "Planta baja", tipo: "no_existe", kg: 4 },
    null, 5, "texto",
    { id: "a5", ts: now, clase: "IT", zona: "Planta baja", tipo: "electronica", kg: -3 },
    { id: "a6", ts: now, clase: "IT", zona: "Planta baja", tipo: "organico", kg: 1e9 },
  ];
  await abrirEmpresa(page, { extra: { ep_recs: malos } });
  const r = await page.evaluate(() => recs.map(x => [x.id, x.kg]));
  expect(r).toEqual([["a1", 3.5]]);
  for (const v of ["res", "cla", "inf", "esg"]) await page.evaluate(v => { tab(3); setView(v); }, v);
  await sinErrores(err);
});
