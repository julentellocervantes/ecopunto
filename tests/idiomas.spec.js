// Idiomas: la app se traduce sin romper la lógica (selects, anotar, buscar)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

const valores = (page) => page.$$eval("select", (ss) => ss.map((s) => s.id + ":" + [...s.options].map((o) => o.value).join("|")));

test("cambiar a inglés desde Ajustes traduce la app y sigue funcionando", async ({ page }) => {
  const errores = vigilar(page);
  await abrirEmpresa(page);
  const antes = await valores(page);
  await page.evaluate(() => openSheet());
  await page.locator('#slng [data-l="en"]').click();
  await page.waitForLoadState("load");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("Log a collection").first()).toBeVisible();
  // Los <option> conservan su valor en castellano
  expect(await valores(page)).toEqual(antes);
  // El buscador entiende palabras en inglés
  await page.evaluate(() => tab(0));
  await page.fill("#q", "battery");
  await page.keyboard.press("Enter");
  await expect(page.locator("#out")).toContainText(/Batter/);
  sinErrores(errores);
});

for (const [l, palabra] of [["ca", "Configuració"], ["eu", "Ezarpenak"]]) {
  test(`la app se abre en ${l}`, async ({ page }) => {
    const errores = vigilar(page);
    await page.addInitScript((l) => localStorage.setItem("ep_lang", l), l);
    await abrirEmpresa(page);
    await expect(page.locator("html")).toHaveAttribute("lang", l);
    await expect(page.locator("#st")).toContainText(palabra);
    sinErrores(errores);
  });
}
