// v44: menos cosas y más claras (sin modo educativo, diplomas, logros ni página pública; 3 temas; sin cifras repetidas; un solo menú)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, abrirAjustes, sinErrores } = require("./ayuda");

test("una organización antigua de centro educativo pasa a empresa y conserva sus nombres", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_cfg: { v: 1, tp: "edu", nombre: "IES Norte", gL: "Clase", gP: "clases", zonas: ["Aulas"], grupos: ["1A"] } } });
  expect(await page.evaluate(() => CFG.tp)).toBe("emp");
  expect(await page.evaluate(() => [CFG.nombre, GL, CLASES[0]])).toEqual(["IES Norte", "Clase", "1A"]);
  await sinErrores(err);
});

test("el alta no pregunta el tipo y guarda la plantilla", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => openOnb());
  await expect(page.locator("#obtp")).toBeHidden();
  await page.fill("#obn", "Oficinas Sur");
  await page.fill("#obpe", "45");
  await page.evaluate(() => obSave());
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ep_biz")).pers)).toBe(45);
  await sinErrores(err);
});

test("la bienvenida ofrece una sola demo, de empresa", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/index.html");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/index.html");
  await expect(page.locator("[data-demo]")).toHaveCount(0);
  await expect(page.locator("#wdm")).toHaveCount(0);
  await sinErrores(err);
});

test("sin diplomas, logros ni página pública", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("cla"); });
  await expect(page.locator("#v9dip")).toHaveCount(0);
  await expect(page.locator("#bd")).toHaveCount(0);
  const nombres = await page.evaluate(() => v9Acts().map(a => a[0]));
  expect(nombres).not.toContain("Diploma del mes");
  expect(nombres).not.toContain("Página pública de impacto");
  await abrirAjustes(page);
  await expect(page.locator("#sv9pub")).toHaveCount(0);
  await expect(page.locator("#thg [data-th]")).toHaveCount(3);
  await sinErrores(err);
});

test("Inicio no repite cifras y Balance tiene un solo menú", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  for (const k of ["meta", "part", "dir"]) await expect(page.locator(`#wg>.w[data-w="${k}"]`)).toBeHidden();
  await expect(page.locator("#sst")).toBeHidden();
  await expect(page.locator("#w-inf .wrep-k")).toBeHidden();
  await expect(page.locator("#sbsub")).toHaveCount(0);
  // quien quiera un widget oculto lo recupera en «Personalizar»
  await page.evaluate(() => wEditMode(true));
  await expect(page.locator('#wtrc [data-wa="meta"]')).toHaveCount(1);
  await sinErrores(err);
});
