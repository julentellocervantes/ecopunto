// v40: contratar con confianza («Incluido en el plan…», aviso de fin de piloto, web)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, cambiaPlan, sinErrores } = require("./ayuda");

// desde la v53 el mes empieza con lo primero que se anota
const UNA = [{ id: "r1", ts: Date.now() - 864e5, clase: "IT", zona: "Planta 1", tipo: "papel", kg: 5, reuse: false, est: false }];

test("cada vista dice en qué plan está si el vuestro no la incluye", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true, extra: { ep_plan: { id: "esencial", ini: "2026-10-01" } } });
  await page.evaluate(() => { tab(3); setView("esg"); });
  await expect(page.locator("#plnb")).toContainText("Empresa");
  await expect(page.locator("#plnb")).toContainText("Indicadores GRI 306");
  await page.evaluate(() => setView("res"));
  await expect(page.locator("#plnb")).toHaveCount(0);
  await page.evaluate(() => tab(2));
  await expect(page.locator("#plne")).toBeVisible();
  await cambiaPlan(page, "empresa");
  await expect(page.locator("#plne")).toHaveCount(0);
  await page.evaluate(() => { tab(3); setView("esg"); });
  await expect(page.locator("#plnb")).toHaveCount(0);
  await sinErrores(err);
});

test("el piloto avisa en Avisos la última semana y el botón abre el plan", async ({ page }) => {
  const err = vigilar(page);
  const ini = new Date(Date.now() - 26 * 864e5).toISOString().slice(0, 10);
  await abrirEmpresa(page, { extra: { ep_plan: { id: "piloto", ini }, ep_recs: UNA } });
  const av = await page.evaluate(() => avList().find(x => x.a && x.a.plan));
  expect(av.d).toMatch(/Termina en \d días/);
  await page.evaluate(() => avOpen());
  await page.locator(".xdlg button", { hasText: "Ver plan" }).click();
  await expect(page.locator("#pldlg")).toBeVisible();
  await sinErrores(err);
});

test("web: la calculadora recomienda plan y el formulario lo recoge", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/web/");
  await page.click("#calcula > summary");
  await page.fill("#cp", "40");
  await page.fill("#cs", "1");
  await expect(page.locator("#cpl")).toHaveText("Esencial");
  await expect(page.locator("#cpp")).toContainText("por persona al mes");
  await page.fill("#cp", "300");
  await page.fill("#cs", "3");
  await expect(page.locator("#cpl")).toHaveText("Empresa");
  await page.fill("#cs", "12");
  await expect(page.locator("#cpl")).toHaveText("Corporativo");
  await page.click("#cgo");
  await expect(page.locator("#dpl")).toHaveValue("corporativo");
  let enviado = null;
  await page.route("**/rest/v1/rpc/ep_demo_request", r => { enviado = JSON.parse(r.request().postData()); r.fulfill({ status: 200, contentType: "application/json", body: "null" }); });
  await page.fill("#dn", "Ana");
  await page.fill("#do", "Red Sur");
  await page.fill("#de", "ana@example.com");
  await page.check("#dok");
  await page.hover("#dsend"); // el ratón llega antes que el clic, como en una persona: si van en el mismo milisegundo se pierde
  await page.click("#dsend");
  await expect(page.locator("#dokm")).toBeVisible();
  expect(enviado.p_data.msg).toContain("[Plan: Corporativo]");
  await expect(page.locator("#ley h2")).toBeVisible();
  await expect(page.locator("#casa")).toContainText("Un edificio, un plan");
  await sinErrores(err);
});
