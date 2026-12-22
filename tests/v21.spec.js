// v21: deshacer tras guardar, aviso de kilos fuera de lo normal e Inicio centrado.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

async function anotar(page, kg) {
  await page.evaluate(() => tab(1));
  await page.locator("#rt button").first().click();
  await page.fill("#rk", kg);
  await page.click("#radd");
}

test("tras guardar se puede deshacer", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await anotar(page, "3,5");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(1);
  const bar = page.locator("#epundo");
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("3,5 kg");
  await bar.getByRole("button", { name: "Deshacer" }).click();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem(SP.key("ep_recs"))).length)).toBe(0);
  await expect(bar).toBeHidden();
  await sinErrores(err);
});

test("avisa si los kilos son mucho más de lo habitual", async ({ page }) => {
  const err = vigilar(page);
  const ahora = Date.now(), d = 864e5;
  // Seis registros antiguos de papel de unos 4 kg
  const previos = [4, 3.5, 4.5, 4, 5, 3].map((kg, i) => ({ id: "p" + i, ts: ahora - (i + 1) * d, clase: "IT", zona: "Planta baja", tipo: "papel", kg, reuse: false, est: false }));
  await abrirEmpresa(page, { extra: { ep_recs: previos } });
  await page.evaluate(() => tab(1));
  await page.locator("#rt button", { hasText: "Papel" }).click();
  await page.fill("#rk", "45");
  await page.click("#radd");
  const bar = page.locator("#epundo");
  await expect(bar).toBeVisible();
  await expect(bar).toHaveClass(/warn/);
  await expect(bar).toContainText("mucho más de lo habitual");
  await bar.getByRole("button", { name: "Cerrar aviso" }).click();
  await expect(bar).toBeHidden();
  expect(await page.evaluate(() => recs.length)).toBe(7);
  await sinErrores(err);
});

test("en un dispositivo nuevo el Inicio enseña lo esencial y el resto está en Personalizar", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  for (const k of ["app", "tip", "ahorro", "aten"]) await expect(page.locator(`#wg>.w[data-w="${k}"]`)).toBeHidden();
  for (const k of ["dia", "quick", "mes", "find", "cumple"]) await expect(page.locator(`#wg>.w[data-w="${k}"]`)).toBeVisible();
  await page.click("#wedit");
  await expect(page.locator("#wtrc [data-wa=app]")).toBeVisible();
  await sinErrores(err);
});
