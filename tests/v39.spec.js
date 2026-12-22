// v39: tu plan de EcoPunto (los mismos planes que la web)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, abrirAjustes, cambiaPlan, sinErrores } = require("./ayuda");

// desde la v53 el mes empieza con lo primero que se anota
const UNA = [{ id: "r1", ts: Date.now() - 864e5, clase: "IT", zona: "Planta 1", tipo: "papel", kg: 5, reuse: false, est: false }];

test("una organización nueva empieza en el piloto gratuito y ve los días que le quedan", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  expect(await page.evaluate(() => planGet().id)).toBe("piloto");
  await abrirAjustes(page);
  await expect(page.locator("#plaj")).toContainText("Piloto gratuito");
  await expect(page.locator("#plaj")).toContainText("Quedan 30 días");
  await page.click("#plaj");
  await expect(page.locator("#pldlg")).toContainText("Día 1 de 30");
  // desde la v50 el contrato de datos (RGPD) va también con el piloto: lo pide la ley para cualquier cliente
  await expect(page.locator("#pldlg .plinc li")).toHaveCount(9);
  await expect(page.locator("#pldlg .plinc")).toContainText("Contrato de encargo de tratamiento (RGPD)");
  await expect(page.locator("#pldlg .plno li")).toHaveCount(5);
  await expect(page.locator('#pldlg a[href$="#planes"]')).toBeVisible();
  await sinErrores(err);
});

test("el piloto terminado avisa y recomienda un plan según el uso", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_plan: { id: "piloto", ini: "2026-01-01" }, ep_recs: UNA } });
  await page.evaluate(() => planAbre());
  await expect(page.locator("#pldlg .plest.fin")).toBeVisible();
  await expect(page.locator("#pldlg .plup")).toContainText("ha terminado");
  // v51 · la recomendación está en la propia tarjeta del plan
  await expect(page.locator("#pldlg .pgplan", { hasText: "El que os encaja" }).locator(".pgnom")).toHaveText("Esencial");
});

test("con Esencial se ve su precio, límites y lo que no incluye; la cuota de Coste y retorno lo sigue", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { BIZ.pers = 150; delete BIZ.cuota; S.set("ep_biz", BIZ); });
  await cambiaPlan(page, "esencial"); await page.evaluate(() => planAbre());
  await expect(page.locator("#pldlg .plnom")).toHaveText("Esencial");
  await expect(page.locator("#pldlg .plpre")).toHaveText("29 €/mes");
  await expect(page.locator("#pldlg .pluso")).toContainText("150 de 100");
  await expect(page.locator("#pldlg .plav")).toContainText("Sois 150 personas");
  await expect(page.locator("#pldlg .plno")).toContainText("Indicadores ESG");
  expect(await page.evaluate(() => dirBiz().cuota)).toBe(29);
  await cambiaPlan(page, "empresa");
  expect(await page.evaluate(() => dirBiz().cuota)).toBe(79);
  await sinErrores(err);
});

test("el plan está en el buscador de acciones", async ({ page }) => {
  await abrirEmpresa(page);
  expect(await page.evaluate(() => v9Acts().some(a => a[0] === "Tu plan"))).toBe(true);
});

test("con los datos de ejemplo se enseña el plan Empresa", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  expect(await page.evaluate(() => planGet().id)).toBe("empresa");
});
