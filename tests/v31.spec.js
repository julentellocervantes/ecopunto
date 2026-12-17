// v31: aviso de recogida duplicada.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

async function anotar(page, kg) { await page.fill("#rk", String(kg)); await page.click("#radd"); }

test("anotar lo mismo dos veces seguidas pregunta antes de guardar", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  const n0 = await page.evaluate(() => recs.length);
  await anotar(page, 2.5);
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n0 + 1);
  await expect(page.locator("#rdup")).toBeHidden();
  await anotar(page, "2,5");
  await expect(page.locator("#rdup")).toBeVisible();
  await expect(page.locator("#rdupt")).toContainText("Hace un momento ya se anotó lo mismo: 2,5 kg");
  await expect(page.locator("#rdupsi")).toBeFocused();
  expect(await page.evaluate(() => recs.length)).toBe(n0 + 1);
  // «No, es la misma»: no guarda y limpia los kilos
  await page.click("#rdupno");
  await expect(page.locator("#rdup")).toBeHidden();
  await expect(page.locator("#rk")).toHaveValue("");
  expect(await page.evaluate(() => recs.length)).toBe(n0 + 1);
  // «Guardar otra»: guarda
  await anotar(page, 2.5);
  await expect(page.locator("#rdup")).toBeVisible();
  await page.click("#rdupsi");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n0 + 2);
  await expect(page.locator("#rdup")).toBeHidden();
  await sinErrores(err);
});

test("con otros kilos, otro tipo o fecha pasada no pregunta", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  const n0 = await page.evaluate(() => recs.length);
  await anotar(page, 3);
  await anotar(page, 3.5);
  await expect(page.locator("#rdup")).toBeHidden();
  await page.locator("#rt button").nth(2).click();
  await anotar(page, 3);
  await expect(page.locator("#rdup")).toBeHidden();
  await page.locator("#rt button").nth(2).click();
  await page.locator("#rdt button", { hasText: "Ayer" }).click();
  await anotar(page, 3);
  await anotar(page, 3);
  await expect(page.locator("#rdup")).toBeHidden();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n0 + 5);
  await sinErrores(err);
});

test("cambiar el formulario o pulsar Escape descarta la pregunta", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await anotar(page, 4);
  await anotar(page, 4);
  await expect(page.locator("#rdup")).toBeVisible();
  await page.fill("#rk", "5");
  await expect(page.locator("#rdup")).toBeHidden();
  await anotar(page, 4);
  await expect(page.locator("#rdup")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#rdup")).toBeHidden();
  // Enter en kilos también pasa por la comprobación
  await page.fill("#rk", "4");
  await page.press("#rk", "Enter");
  await expect(page.locator("#rdup")).toBeVisible();
});
