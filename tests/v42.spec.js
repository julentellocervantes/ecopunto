// v42: pulido (móvil sin desbordes, traducciones que faltaban)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("en el móvil, Resumen y ESG caben en la pantalla", async ({ page, isMobile }) => {
  test.skip(!isMobile, "solo móvil");
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  for (const v of ["res", "esg"]) {
    await page.evaluate(v => { tab(3); setView(v); }, v);
    await page.waitForTimeout(500);
    const fuera = await page.evaluate(() => { const vw = document.documentElement.clientWidth; return [...document.querySelectorAll("#p4 .dash *")].filter(e => e.getClientRects().length && !e.closest(".kpg") && e.getBoundingClientRect().right > vw + 2).map(e => (e.id || e.className) + " " + Math.round(e.getBoundingClientRect().right)).slice(0, 5); });
    expect(fuera, "elementos fuera de la pantalla en " + v).toEqual([]);
  }
  await sinErrores(err);
});

test("en inglés, la frase de dirección y las fechas con mayúscula se traducen", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => localStorage.setItem("ep_lang", "en"));
  await page.reload();
  await page.waitForFunction(() => typeof I18N !== "undefined" && I18N.ready);
  const r = await page.evaluate(() => [dirFrase(dirData("mes")), i18nLook("Viernes, 18 de diciembre")]);
  expect(r[0]).toContain("kg of waste managed");
  expect(r[0]).not.toContain("residuos");
  expect(r[1]).toMatch(/^[A-Z]/);
  expect(r[1]).not.toContain("Viernes");
});
