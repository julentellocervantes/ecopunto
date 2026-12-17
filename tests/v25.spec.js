// v25: historial completo de registros con buscador, filtros y borrado.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

async function abrirHistorial(page) {
  await page.evaluate(() => { tab(3); setView("inf"); });
  const b = page.locator("#hisv");
  await expect(b).toBeVisible();
  await b.click();
  await expect(page.getByRole("dialog", { name: "Historial de registros" })).toBeVisible();
}

test("el historial enseña todos los registros y filtra por texto, tipo y mes", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const total = await page.evaluate(() => recs.length);
  await expect(page.locator("#hisv")).toHaveText(`Ver todo el historial (${total})`);
  await abrirHistorial(page);
  await expect(page.locator("#hisq")).toBeFocused();
  await expect(page.locator("#hisn")).toContainText(`${total} registros`);
  // 50 por página: con la demo caben todos y no sale «Ver más»
  await expect(page.locator("#hisl .hisr")).toHaveCount(Math.min(50, total));
  await expect(page.locator("#hism")).toBeHidden();
  // Texto
  await page.fill("#hisq", "vidrio");
  const nv = await page.evaluate(() => recs.filter(r => r.tipo === "vidrio").length);
  await expect(page.locator("#hisl .hisr")).toHaveCount(nv);
  // Tipo + mes
  await page.fill("#hisq", "");
  await page.selectOption("#hist", "papel");
  const mes = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); });
  await page.selectOption("#hism0", mes);
  const np = await page.evaluate((mes) => recs.filter(r => r.tipo === "papel" && hisMes(r.ts) === mes).length, mes);
  await expect(page.locator("#hisl .hisr")).toHaveCount(np);
  // Escape cierra y el foco vuelve al botón
  await page.keyboard.press("Escape");
  await expect(page.locator("#hisl")).toHaveCount(0);
  await expect(page.locator("#hisv")).toBeFocused();
  await sinErrores(err);
});

test("desde el historial se borra un registro antiguo y se sigue con los mismos filtros", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const antes = await page.evaluate(() => recs.length);
  await abrirHistorial(page);
  await page.fill("#hisq", "vidrio");
  const n = await page.locator("#hisl .hisr").count();
  // El más antiguo de la lista filtrada (no está entre los 6 últimos de Balance)
  const id = await page.locator("#hisl .hisx").last().getAttribute("data-id");
  await page.locator("#hisl .hisx").last().click();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(antes - 1);
  expect(await page.evaluate((id) => recs.some(r => String(r.id) === id), id)).toBe(false);
  await expect(page.locator("#hisq")).toHaveValue("vidrio");
  await expect(page.locator("#hisl .hisr")).toHaveCount(n - 1);
  await sinErrores(err);
});

test("con muchos registros se cargan de 50 en 50", async ({ page }) => {
  const err = vigilar(page);
  const now = Date.now();
  const R = Array.from({ length: 120 }, (_, i) => ({ id: "h" + i, ts: now - i * 36e5, clase: "IT", zona: "Planta baja", tipo: "papel", kg: 1, reuse: false, est: false }));
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  await abrirHistorial(page);
  await expect(page.locator("#hisl .hisr")).toHaveCount(50);
  await expect(page.locator("#hism")).toHaveText("Ver 50 más");
  await page.locator("#hism").click();
  await expect(page.locator("#hisl .hisr")).toHaveCount(100);
  await expect(page.locator("#hism")).toHaveText("Ver 20 más");
  await page.locator("#hism").click();
  await expect(page.locator("#hisl .hisr")).toHaveCount(120);
  await expect(page.locator("#hism")).toBeHidden();
  await sinErrores(err);
});

test("el historial está en el buscador de acciones", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  const ok = await page.evaluate(() => v9Acts().some(a => a[0] === "Historial de registros"));
  expect(ok).toBe(true);
});

test("con PIN, borrar desde el historial pide el PIN y vuelve al historial", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { CFG.pin = hsh("1234"); });
  const antes = await page.evaluate(() => recs.length);
  await abrirHistorial(page);
  await page.locator("#hisl .hisx").first().click();
  await expect(page.locator("#pinov")).toBeVisible();
  await page.fill("#pinin", "1234");
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(antes - 1);
  await expect(page.getByRole("dialog", { name: "Historial de registros" })).toBeVisible();
  // Con PIN incorrecto no se borra nada
  await page.locator("#hisl .hisx").first().click();
  await page.fill("#pinin", "0000");
  await page.keyboard.press("Enter");
  await expect(page.locator("#pinerr")).toHaveText("PIN incorrecto");
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(antes - 1);
  await sinErrores(err);
});
