// Apariencias: 9 temas, Clarita por defecto, todos con fondo animado.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, abrirAjustes, sinErrores } = require("./ayuda");

test("Clarita es el tema por defecto y el antiguo «Automático» pasa a Clarita", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await expect(page.locator("html")).toHaveAttribute("data-th", "clarita");
  await abrirEmpresa(page, { extra: { ep_th: "auto" } });
  await expect(page.locator("html")).toHaveAttribute("data-th", "clarita");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ep_th")))).toBe("clarita");
  await sinErrores(err);
});

test("la galería tiene 9 temas y cada uno cambia colores y fondo animado", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await abrirAjustes(page);
  const temas = page.locator("#thg [data-th]");
  await expect(temas).toHaveCount(9);
  const vistos = new Set();
  for (const id of ["noche", "planta", "bosque", "oceano", "atardecer", "lavanda", "lima", "contraste", "clarita"]) {
    await page.locator(`#thg [data-th="${id}"]`).click();
    await expect(page.locator("html")).toHaveAttribute("data-th", id);
    const fondo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    vistos.add(fondo);
    // el lienzo del fondo se mueve: dos fotos seguidas son distintas
    const a = await page.evaluate(() => document.getElementById("rain").toDataURL());
    await page.waitForTimeout(400);
    const b = await page.evaluate(() => document.getElementById("rain").toDataURL());
    expect(a, "fondo animado en " + id).not.toBe(b);
  }
  expect(vistos.size).toBe(9);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ep_th")))).toBe("clarita");
  await sinErrores(err);
});
