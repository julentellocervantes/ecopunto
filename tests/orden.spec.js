// v38.1: cada widget en su sitio (sin huecos, sin tarjetas a cero, cifras de empresa en un solo sitio)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

/* Huecos verticales dentro del tablero de Balance: espacio libre entre una caja y la siguiente que tiene debajo */
async function huecos(page) {
  return page.evaluate(() => {
    const bx = [...document.querySelectorAll("#p4 .dash>*")].filter(e => e.getClientRects().length && e.offsetHeight > 0)
      .map(e => e.getBoundingClientRect());
    let peor = 0;
    for (const a of bx) {
      const debajo = bx.filter(b => b !== a && b.top >= a.bottom - 2 && b.left < a.right - 4 && b.right > a.left + 4);
      if (!debajo.length) continue;
      const g = Math.min(...debajo.map(b => b.top)) - a.bottom;
      peor = Math.max(peor, g);
    }
    return Math.round(peor);
  });
}

test("Resumen sin recogidas: nada de tarjetas a cero, solo el objetivo y cómo empezar", async ({ page, isMobile }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => { tab(3); setView("res"); });
  await expect(page.locator("#p4")).toHaveClass(/vacio/);
  await expect(page.locator("#s1")).toBeHidden();
  await expect(page.locator("#co2b")).toBeHidden();
  await expect(page.locator("#bt")).toBeHidden();
  await expect(page.locator("#goal")).toBeVisible();
  await page.evaluate(() => setView("dir"));
  await expect(page.locator("#dircost")).toBeVisible();
  await expect(page.locator("#dirsum")).toBeHidden();
  await sinErrores(err);
});

test("con datos vuelve todo y el tablero de Balance no deja huecos sueltos", async ({ page, isMobile }) => {
  test.skip(isMobile, "en móvil los widgets van en una sola columna");
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  for (const v of ["res", "cla", "ges", "dir"]) {
    await page.evaluate(v => { tab(3); setView(v); }, v);
    await page.waitForTimeout(700);
    if (v === "res") { await expect(page.locator("#s1")).toBeVisible(); await expect(page.locator(".ordcap")).toBeVisible(); }
    // las cajas entran con una animación: se mide cuando ya están en su sitio
    await expect.poll(() => huecos(page), { message: "hueco en Balance › " + v, timeout: 5000 }).toBeLessThan(40);
  }
  await sinErrores(err);
});

test("las cifras de la empresa están solo en Para dirección, con los € por kilo", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("ges"); });
  await expect(page.locator("#bizk")).toBeHidden();
  await page.click("#gcifrasb");
  await expect(page.locator("#p4")).toHaveAttribute("data-v", "dir");
  await expect(page.locator("#dirtasa")).toBeVisible();
  await page.fill("#dirtasa", "0,2");
  await page.locator("#dirtasa").blur();
  await expect.poll(() => page.evaluate(() => BIZ.tasa)).toBe(0.2);
  await sinErrores(err);
});
