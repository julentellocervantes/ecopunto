const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, abrirAjustes, sinErrores } = require("./ayuda");

test("la app abre por primera vez sin errores", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/index.html");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  // v51 · la portada se va sola y deja la bienvenida, y desde la v54 dice cómo se entra
  await expect(page.locator("#wl")).toBeVisible();
  await expect(page.locator("#wl .bvf a")).toHaveAttribute("href", "web/index.html");
  await expect(page.locator("#intro")).toHaveCount(0);
  await sinErrores(err);
});

test("la demo de empresa se abre con ?demo=emp", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/index.html");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/index.html?demo=emp");
  await page.waitForFunction(() => typeof CFG !== "undefined" && /\(demo\)$/.test(CFG.nombre), null, { timeout: 15000 });
  expect(await page.evaluate(() => recs.length)).toBeGreaterThan(20);
  await expect(page.locator("#demob")).toBeVisible();
  await sinErrores(err);
});

test("anotar una recogida suma en el balance", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await page.locator("#rt button").first().click();
  await page.fill("#rk", "3,5");
  await page.click("#radd");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(1);
  expect(await page.evaluate(() => recs[0].kg)).toBe(3.5);
  await page.evaluate(() => tab(3));
  await expect(page.locator("#s1")).toHaveText(/3,5/);
  await sinErrores(err);
});

test("no deja guardar sin kilos", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await page.fill("#rk", "");
  await page.click("#radd");
  await expect(page.locator("#rerr")).not.toBeEmpty();
  expect(await page.evaluate(() => recs.length)).toBe(0);
});

test("todas las secciones se abren sin errores", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  for (const i of [0, 1, 2, 3]) {
    await page.evaluate(i => tab(i), i);
    await expect(page.locator(".pane.on")).toHaveCount(1);
  }
  for (const v of ["res", "cla", "inf", "ges"]) await page.evaluate(v => setView(v), v);
  await sinErrores(err);
});

test("el buscador dice dónde va cada residuo", async ({ page }) => {
  await abrirEmpresa(page);
  await page.fill("#q", "pila");
  await page.press("#q", "Enter");
  await expect(page.locator("#out")).toContainText(/Pilas/i);
});

test("ajustes se abre y se cierra con Escape", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await abrirAjustes(page);
  await expect(page.locator("#sheet")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#sheet")).toBeHidden();
  await sinErrores(err);
});

test("descarga el informe PDF y el CSV", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("inf"); });
  const [pdf] = await Promise.all([page.waitForEvent("download"), page.click("#dpdf")]);
  expect(pdf.suggestedFilename()).toMatch(/\.pdf$/);
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("#dcsv")]);
  expect(csv.suggestedFilename()).toMatch(/\.csv$/);
  await sinErrores(err);
});

test("las fechas exportadas son las de España, no las de UTC", async ({ page }) => {
  await abrirEmpresa(page);
  // 1 de marzo a las 00:30 en Madrid es todavía 28 de febrero en UTC
  const d = await page.evaluate(() => isoD(new Date(2026, 2, 1, 0, 30)));
  expect(d).toBe("2026-03-01");
});

test("un logo importado con código dentro se descarta", async ({ page }) => {
  await abrirEmpresa(page);
  const r = await page.evaluate(() => [
    fixCfg({ logo: 'data:image/png;base64,"><img src=x onerror=alert(1)>' }).logo,
    fixCfg({ logo: "data:image/png;base64,iVBORw0KGgo=" }).logo]);
  expect(r).toEqual(["", "data:image/png;base64,iVBORw0KGgo="]);
});

test("el panel de administración carga", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/admin.html");
  await expect(page.locator("h1").first()).toBeVisible();
  await sinErrores(err);
});
