// v13: aviso de errores y precios de la web. v19: todas las funciones siempre visibles.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, abrirAjustes, sinErrores } = require("./ayuda");

test("todas las funciones se ven siempre, también con el antiguo modo sencillo guardado", async ({ page, isMobile }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true, extra: { ep_adv: false } });
  await expect(page.locator("html")).not.toHaveClass(/epbasic/);
  expect(await page.evaluate(() => localStorage.getItem("ep_adv"))).toBeNull();
  // v51 · en el móvil, «Equipos» está en «Más»: su sitio en la barra es de la carpeta
  if (isMobile) { await page.click("#tbmas"); await expect(page.locator(".mvov")).toContainText("Equipos"); await page.keyboard.press("Escape"); }
  else await expect(page.locator('.nv [data-t="2"]:visible').first()).toBeVisible();
  await page.evaluate(() => tab(3));
  for (const v of ["res", "dir", "cla", "sed"]) await expect(page.locator(`#p4 .subtabs [data-v="${v}"]`)).toBeVisible();
  await page.evaluate(() => cpAbre("carp"));
  for (const v of ["carp", "ges", "inf", "esg"]) await expect(page.locator(`#p4 .subtabs [data-v="${v}"]`)).toBeVisible();
  await abrirAjustes(page);
  await expect(page.locator("#sheet")).toBeVisible();
  await expect(page.locator("#sheet")).not.toContainText("Modo avanzado");
  await sinErrores(err);
});

test("los errores de JavaScript se apuntan sin datos personales", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => setTimeout(() => { throw new Error("fallo de prueba") }, 0));
  await page.waitForFunction(() => window.EP_ERRS.length > 0);
  const e = await page.evaluate(() => window.EP_ERRS[0]);
  expect(e.msg).toContain("fallo de prueba");
  expect(e.page).toBe("/index.html");
  expect(Object.keys(e).sort()).toEqual(["line", "msg", "page", "src", "ua", "ver"]);
});

test("la web enseña los precios y cambia a pago anual", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/web/#planes");
  await expect(page.locator("#planes .plan")).toHaveCount(4);
  await expect(page.locator('[data-pr="esencial"]')).toHaveText("29 €");
  await page.click('[data-bill="ano"]');
  await expect(page.locator('[data-pr="esencial"]')).toHaveText("290 €");
  await expect(page.locator('[data-bill="ano"]')).toHaveAttribute("aria-checked", "true");
  await sinErrores(err);
});
