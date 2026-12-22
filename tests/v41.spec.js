// v41: piloto de un mes, con lo principal; sin plan Hogar
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, cambiaPlan, sinErrores } = require("./ayuda");

test("el piloto dura 30 días y no hay plan Hogar", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_cfg: { v: 1, tp: "otr", nombre: "Asociación", zonas: ["Sala"], grupos: ["Socios"] } } });
  expect(await page.evaluate(() => [planGet().id, PLAN_PIL_DIAS, "hogar" in PLANES])).toEqual(["piloto", 30, false]);
});

test("en el piloto, ESG, equipos, cumplimiento, informe anual y panel se activan al contratar", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true, extra: { ep_plan: { id: "piloto", ini: new Date().toISOString().slice(0, 10) } } });
  await page.evaluate(() => { tab(3); setView("esg"); });
  await expect(page.locator("#plnb")).toContainText("Se activa al contratar el plan Empresa");
  await expect(page.locator('#p4 .box[data-s="esg"]')).toBeHidden();
  await page.evaluate(() => setView("dir"));
  await expect(page.locator("#dirsum")).toBeVisible();
  await page.evaluate(() => cpAbre("carp"));
  // v50 · La carpeta de auditoría se ve también en el piloto: lo que se activa al contratar es descargarla
  await expect(page.locator("#dircum [data-cp]").first()).toBeVisible();
  await expect(page.locator("#cpside .cpno")).toContainText("Empresa");
  await expect(page.locator("#cpside .cpdet")).toHaveCount(0);
  await page.evaluate(() => setView("res"));
  await expect(page.locator("#p4 .dash")).toBeVisible();
  await page.evaluate(() => tab(2));
  await expect(page.locator("#plne")).toContainText("Se activa al contratar");
  await page.evaluate(() => anPDF(2026));
  await expect(page.locator("#pldlg")).toBeVisible();
  await page.evaluate(() => xDlgClose(true)); await cambiaPlan(page, "empresa"); await page.evaluate(() => { tab(3); setView("esg"); });
  await expect(page.locator('#p4 .box[data-s="esg"]')).toBeVisible();
  await expect(page.locator("#plnb")).toHaveCount(0);
  await sinErrores(err);
});
