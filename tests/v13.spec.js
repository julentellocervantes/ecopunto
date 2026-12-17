// v13: modo sencillo por defecto, modo avanzado, aviso de errores y precios de la web.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, abrirAjustes, sinErrores } = require("./ayuda");

test("por defecto se ve lo esencial y el modo avanzado lo enseña todo", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true, extra: { ep_adv: false } });
  await expect(page.locator("html")).toHaveClass(/epbasic/);
  // Edificio sigue en el muelle (mapa y contenedores son esenciales), pero los equipos se esconden
  await page.evaluate(() => tab(2));
  await expect(page.locator("#prhero")).toBeVisible();
  await expect(page.locator("#p2 .subtabs")).toBeHidden();
  await expect(page.locator("#p2 .prbasic")).toBeVisible();
  await page.evaluate(() => tab(3));
  await expect(page.locator('#p4 .subtabs [data-v="inf"]')).toBeVisible();
  await expect(page.locator('#p4 .subtabs [data-v="ges"]')).toBeHidden();
  await abrirAjustes(page);
  await page.locator("#sadv button", { hasText: "Avanzado" }).click();
  await expect(page.locator("html")).not.toHaveClass(/epbasic/);
  expect(await page.evaluate(() => localStorage.getItem("ep_adv"))).toBe("true");
  await page.keyboard.press("Escape");
  await page.evaluate(() => tab(3));
  await expect(page.locator('#p4 .subtabs [data-v="ges"]')).toBeVisible();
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
