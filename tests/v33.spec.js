// v33: atajos de teclado.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test.describe("atajos (ordenador)", () => {
  test.skip(({ isMobile }) => isMobile, "Atajos de teclado: solo en ordenador");

  test("N, /, 1–4, H y ? hacen lo suyo", async ({ page }) => {
    const err = vigilar(page);
    await abrirEmpresa(page, { demo: true });
    await page.locator("body").click({ position: { x: 5, y: 5 } }).catch(() => {});
    await page.keyboard.press("n");
    await expect.poll(() => page.evaluate(() => curTab)).toBe(1);
    await expect.poll(() => page.evaluate(() => !!document.activeElement.closest("#rt"))).toBe(true);
    await page.keyboard.press("4");
    await expect.poll(() => page.evaluate(() => curTab)).toBe(3);
    await page.keyboard.press("/");
    await expect.poll(() => page.evaluate(() => curTab)).toBe(0);
    await expect(page.locator("#q")).toBeFocused();
    // Escribiendo en un campo no actúan
    await page.keyboard.type("n1h");
    await expect(page.locator("#q")).toHaveValue("n1h");
    expect(await page.evaluate(() => curTab)).toBe(0);
    await page.locator("#q").fill("");
    await page.locator("#q").blur();
    await page.keyboard.press("h");
    await expect(page.getByRole("dialog", { name: "Historial de registros" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => curTab)).toBe(3); // H también lleva a Balance
    // Con una ventana abierta no actúan
    await page.locator("#hisq").blur();
    await page.keyboard.press("2");
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => curTab)).toBe(3);
    await page.keyboard.press("Escape");
    await page.keyboard.press("?");
    await expect(page.getByRole("dialog", { name: "Atajos de teclado" })).toBeVisible();
    await expect(page.locator(".atj kbd").first()).toHaveText("N");
    await sinErrores(err);
  });

  test("con Ctrl o Alt no se disparan", async ({ page }) => {
    await abrirEmpresa(page);
    await page.keyboard.press("Alt+2");
    await page.keyboard.press("Control+1");
    expect(await page.evaluate(() => curTab)).toBe(0);
  });
});
