// v36: fecha en «Últimos registros» y «Como la última» en Anotar.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("«Últimos registros» dice de cuándo es cada uno", async ({ page }) => {
  const err = vigilar(page);
  const now = Date.now();
  const R = [0, 1, 40].map((d, i) => ({ id: "f" + i, ts: now - d * 864e5, clase: "IT", zona: "Planta baja", tipo: "papel", kg: 1 + i, reuse: false, est: false }));
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  await page.evaluate(() => { tab(3); setView("inf"); });
  await expect(page.locator("#rl .rlf")).toHaveText(["hoy", "ayer", /^\d{1,2} [a-z]{3}/]);
  await page.evaluate(() => panel());
  await expect(page.locator("#rl .rec").first().locator(".rlf")).toHaveCount(1);
  await sinErrores(err);
});

test("«Como la última» deja el formulario como la última recogida", async ({ page }) => {
  const err = vigilar(page);
  const R = [{ id: "a", ts: Date.now() - 36e5, clase: "Comercial", zona: "Almacén", tipo: "vidrio", kg: 4.5, reuse: false, est: false }];
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  await page.evaluate(() => tab(1));
  const b = page.locator("#cuw button");
  await expect(b).toBeVisible();
  await expect(b).toContainText("Vidrio");
  await b.click();
  await expect(page.locator("#rt [aria-checked=true]")).toContainText("Vidrio");
  await expect(page.locator("#rc [aria-checked=true]")).toHaveText("Comercial");
  await expect(page.locator("#rz [aria-checked=true]")).toHaveText("Almacén");
  await expect(page.locator("#rk")).toBeFocused();
  await expect(page.locator("#rk")).toHaveAttribute("placeholder", "La última vez: 4,5 kg");
  // Ya coincide: el atajo se esconde
  await expect(page.locator("#cuw")).toBeHidden();
  await page.fill("#rk", "3");
  await page.click("#radd");
  await expect.poll(() => page.evaluate(() => recs[0].tipo + "|" + recs[0].clase + "|" + recs[0].zona)).toBe("vidrio|Comercial|Almacén");
  await sinErrores(err);
});

test("sin registros no aparece", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await expect(page.locator("#cuw")).toBeHidden();
});
