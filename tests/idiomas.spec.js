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

test("los PDF y el Excel salen en el idioma elegido", async ({ page }) => {
  const errores = vigilar(page);
  await page.addInitScript(() => localStorage.setItem("ep_lang", "en"));
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => pdfLoad());
  const r = await page.evaluate(() => {
    const J = window.jspdf.jsPDF;
    return {
      titulo: i18nStr("ECOPUNTO · INFORME ANUAL DE RESIDUOS"),
      pagina: i18nStr("Página 2 de 5"),
      wrapped: J.__i18n === true,
    };
  });
  expect(r.titulo).toBe("ECOPUNTO · ANNUAL WASTE REPORT");
  expect(r.pagina).toBe("Page 2 of 5");
  expect(r.wrapped).toBe(true);
  const [descarga] = await Promise.all([page.waitForEvent("download"), page.evaluate(() => anXLSX(new Date().getFullYear()))]);
  expect(descarga.suggestedFilename()).toMatch(/\.xlsx$/);
  sinErrores(errores);
});

for (const [ruta, texto] of [["/web/", "Request the presentation"], ["/admin.html", "Sign in as manager"]]) {
  test(`${ruta} se traduce y tiene selector de idioma`, async ({ page }) => {
    const errores = vigilar(page);
    await page.addInitScript(() => localStorage.setItem("ep_lang", "en"));
    await page.goto(ruta);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByText(texto).first()).toBeVisible();
    await expect(page.locator("select.lngsel")).toHaveValue("en");
    sinErrores(errores);
  });
}
