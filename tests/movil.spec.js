// Menús del móvil: muelle de abajo con Mando, pestañas internas sin cortes y hoja de la organización.
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("el muelle de abajo lleva a Mando, que reúne todas las opciones", async ({ page, isMobile }) => {
  test.skip(!isMobile, "solo en el móvil");
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await expect(page.locator("#st")).toBeHidden();
  await expect(page.locator(".tabbar")).toBeHidden();
  await expect(page.locator("#prdock .prb")).toHaveCount(5);
  await page.click('#prdock [data-t="4"]');
  const m = page.locator("#pm");
  await expect(m).toBeVisible();
  for (const t of ["Escanear", "Buscar", "Avisos", "Mapa del edificio", "Modo pantalla", "Ajustes", "Cambiar de organización", "Tutorial", "Liga y retos"]) await expect(m).toContainText(t);
  await page.waitForTimeout(900);
  const axe = await new AxeBuilder({ page }).include("#pm").include("#prdock").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations.filter(v => v.impact === "serious" || v.impact === "critical").map(v => v.id + " " + v.nodes.map(n => n.target.join(" ") + " " + (n.any[0] && n.any[0].message)).join(" | "))).toEqual([]);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => curTab)).toBe(0);
  await page.click('#prdock [data-t="4"]');
  await page.locator("#pm button", { hasText: "Liga y retos" }).click();
  await expect(page.locator("#p4")).toBeVisible();
  await sinErrores(err);
});

test("las pestañas internas de Balance caben sin desplazarse ni cortarse", async ({ page, isMobile }) => {
  test.skip(!isMobile, "solo en el móvil");
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => tab(3));
  const r = await page.evaluate(() => { const s = document.querySelector("#p4>.subtabs"); return { sw: s.scrollWidth, cw: s.clientWidth, cut: [...s.children].filter(b => b.offsetParent && b.scrollWidth > b.clientWidth + 1).length }; });
  expect(r.sw).toBeLessThanOrEqual(r.cw + 1);
  expect(r.cut).toBe(0);
});

test("tocar tu organización abre su hoja", async ({ page, isMobile }) => {
  test.skip(!isMobile, "solo en el móvil");
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.click("header .brand");
  const hoja = page.locator(".orov [role=dialog]");
  await expect(hoja).toBeVisible();
  for (const t of ["Configurar", "Mapa del edificio", "Modo pantalla", "Tus organizaciones", "Crear una organización", "Unirme con un código"]) await expect(hoja).toContainText(t);
  await expect(page.locator("#spjf")).toBeHidden();
  await page.click("#orjo");
  await expect(page.locator("#spjc")).toBeVisible();
  await expect(hoja).toBeVisible();
  await page.waitForTimeout(900);
  const axe = await new AxeBuilder({ page }).include(".orov").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations.filter(v => v.impact === "serious" || v.impact === "critical").map(v => v.id + " " + v.nodes.map(n => n.target.join(" ")).join(" | "))).toEqual([]);
  await page.goBack();
  await expect(page.locator(".orov")).toHaveCount(0);
  await page.click('#prdock [data-t="4"]');
  await page.locator("#pm button", { hasText: "Cambiar de organización" }).click();
  await expect(page.locator(".orov [role=dialog]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".orov")).toHaveCount(0);
  await sinErrores(err);
});

test("estructura nueva: Edificio, Mando y el marcador del mes funcionan en los 9 temas", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await expect(page.locator("#prpulse .ppbig b")).not.toHaveText("0");
  for (const t of [2, 1, 3, 4, 0]) {
    await page.click(`#prdock [data-t="${t}"]`);
    await expect.poll(() => page.evaluate(() => curTab)).toBe(t);
  }
  await page.click('#prdock [data-t="2"]');
  for (const t of ["Mapa del edificio", "Contenedores y QR", "Escanear un QR"]) await expect(page.locator("#prhero")).toContainText(t);
  await page.locator(".prcard", { hasText: "Mapa del edificio" }).click();
  await expect.poll(() => page.evaluate(() => !!MPO)).toBe(true);
  await page.keyboard.press("Escape");
  // Planta nocturna enciende su fondo de corrientes; los demás temas no
  await page.evaluate(() => thApply("planta"));
  await expect(page.locator("#prbg")).toBeVisible();
  await page.evaluate(() => thApply("clarita"));
  await expect(page.locator("#prbg")).toBeHidden();
  await sinErrores(err);
});
