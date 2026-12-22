// v22: primeros pasos para una organización nueva, indicadores sin ceros y PDF bajo demanda.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("una organización nueva ve los primeros pasos y se van marcando", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  const arr = page.locator("#arr");
  await expect(arr).toBeVisible();
  await expect(arr).toContainText("0 de 5 hechos");
  await expect(arr.locator(".arrl li")).toHaveCount(5);
  // Sin registros no se enseñan indicadores a cero ni una «previsión 0 %» en rojo
  await expect(page.locator("#w-mes")).toBeHidden();
  // Primera recogida
  await page.evaluate(() => tab(1));
  await page.locator("#rt button").first().click();
  await page.fill("#rk", "2");
  await page.click("#radd");
  await page.evaluate(() => go(0));
  await expect(arr).toContainText("1 de 5 hechos");
  await expect(arr.locator(".arrl li").first()).toHaveClass(/ok/);
  await expect(page.locator("#w-mes")).toBeVisible();
  await expect(page.locator("#w-mes")).toContainText("2 kg");
  // Ocultar se recuerda
  await arr.getByRole("button", { name: "Ocultar" }).click();
  await expect(arr).toHaveCount(0);
  await page.reload();
  await page.waitForFunction(() => typeof recs !== "undefined" && !document.getElementById("app").inert);
  await expect(page.locator("#arr")).toHaveCount(0);
  await sinErrores(err);
});

test("con datos de demostración no salen los primeros pasos", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await expect(page.locator("#w-mes")).toBeVisible();
  await expect(page.locator("#arr")).toHaveCount(0);
  await sinErrores(err);
});

test("el generador de PDF se carga solo cuando hace falta", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  expect(await page.evaluate(() => !!(window.jspdf && window.jspdf.jsPDF))).toBe(false);
  await page.evaluate(() => { tab(3); setView("inf"); });
  const dl = page.waitForEvent("download");
  await page.evaluate(() => document.getElementById("dpdf").click());
  const f = await dl;
  expect(f.suggestedFilename()).toMatch(/^Informe_EcoPunto_.*\.pdf$/);
  expect(await page.evaluate(() => !!window.jspdf.jsPDF)).toBe(true);
  await sinErrores(err);
});

test("cada fila de traducciones tiene sus cuatro idiomas", async () => {
  // Una coma olvidada entre filas no da error de sintaxis (["a"]["b"] es válido) pero rompe el diccionario
  const vm = require("vm"), fs = require("fs"), path = require("path");
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/i18n/textos.js"), "utf8"), ctx);
  const R = ctx.window.I18N_TEXTOS || [];
  expect(R.length).toBeGreaterThan(1500);
  expect(R.filter(r => !Array.isArray(r) || r.length !== 4 || r.some(x => typeof x !== "string")).length).toBe(0);
  // Cada texto aparece una sola vez (si no, gana la última fila sin avisar)
  const vistos = new Set(), dup = R.map(r => r[0]).filter(k => vistos.has(k) || !vistos.add(k));
  expect(dup).toEqual([]);
});
