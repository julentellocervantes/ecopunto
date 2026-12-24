// v38: Dirección, widgets nuevos, vistas preparadas, menús y cierre de mes
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("Balance › Dirección: indicadores, periodo, tendencia, acciones y exportaciones", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("dir"); });
  await expect(page.locator("#dirsum .dirkt")).toHaveCount(6);
  await expect(page.locator("#dirsum .dirkt").first()).toContainText("kg");
  expect(await page.evaluate(() => dirFrase(dirData("mes")))).toContain("Pruebas S. L.");
  // v51 · la gráfica empieza en el primer mes con registros, no en meses vacíos
  const meses = await page.evaluate(() => { const a = new Date(Math.min(...recs.map(r => r.ts))), n = new Date(); return (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth() + 1; });
  await expect(page.locator("#dirtr .dirm")).toHaveCount(Math.min(12, meses));
  // v51 · Las fracciones están en la carpeta de auditoría, que tiene su sección, en un desplegable
  await page.evaluate(() => cpAbre("carp"));
  await expect(page.locator("#dircum [data-cp]").first()).toBeVisible();
  await page.locator("#cpside .cpdet summary").click();
  await expect(page.locator("#cpside .dircu li").first()).toBeVisible();
  await page.evaluate(() => { tab(3); setView("dir"); });
  await expect(page.locator("#dircal .dircal>b")).toHaveText(/^[ABCD]$/);
  await page.selectOption("#dirper", "12m");
  // v50 · solo se compara con periodos completos: los datos de ejemplo empiezan hace tres meses
  await expect(page.locator(".dircmp")).toHaveText("Aún no hay un periodo anterior completo con el que comparar");
  expect(await page.evaluate(() => S.get("ep_dirp", ""))).toBe("12m");
  await page.evaluate(() => { const d = 864e5, r = recs[0]; recs.push({ ...r, id: "s9001", ts: Date.now() - 900 * d }); dirView(); });
  await expect(page.locator(".dircmp")).toContainText("12 meses anteriores");
  await page.evaluate(() => { recs = recs.filter(r => r.id !== "s9001"); dirView(); });
  const [pdf] = await Promise.all([page.waitForEvent("download"), page.click("#dirpdf")]);
  expect(pdf.suggestedFilename()).toMatch(/direccion.*\.pdf$/);
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click("#dircsv")]);
  const txt = require("fs").readFileSync(await csv.path(), "utf8");
  expect(txt.split("\n")).toHaveLength(13);
  await sinErrores(err);
});

test("las ventanas de periodo comparan con el periodo anterior equivalente", async ({ page }) => {
  await abrirEmpresa(page);
  const r = await page.evaluate(() => {
    const n = new Date(2026, 11, 18, 12), w = dirWin("mes", n), p = dirWin("pmes", n), y = dirWin("ytd", n);
    const d = x => isoD(x);
    return [d(w.a), d(w.pa), d(w.pb), d(p.a), d(p.b), d(p.pa), d(y.a), d(y.pa), d(y.pb)];
  });
  expect(r).toEqual(["2026-12-01", "2026-11-01", "2026-11-18", "2026-11-01", "2026-12-01", "2026-10-01", "2026-01-01", "2025-01-01", "2025-12-18"]);
});

test("coste y retorno se calculan con las cifras de la empresa", async ({ page }) => {
  const now = Date.now();
  const R = [{ id: "a", ts: now - 36e5, clase: "IT", zona: "Planta baja", tipo: "papel", kg: 100, reuse: false, est: false }];
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  await page.evaluate(() => { tab(3); setView("dir"); });
  await page.fill("#dirpers", "50");
  await page.locator("#dirpers").dispatchEvent("change");
  await expect.poll(() => page.evaluate(() => BIZ.pers)).toBe(50);
  await expect(page.locator("#dirsum")).toContainText("Kilos por persona");
  await page.fill("#dircuota", "10");
  await page.locator("#dircuota").dispatchEvent("change");
  await expect(page.locator("#dircost")).toContainText("Retorno de EcoPunto");
});

test("vistas preparadas y catálogo de widgets en Personalizar", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => wEditMode(true));
  await expect(page.locator("#wpre [data-wp]")).toHaveCount(4);
  await expect(page.locator("#wtrc .wcat small").first()).not.toBeEmpty();
  await page.click('#wpre [data-wp="dir"]');
  await expect(page.locator('#wg>.w[data-w="dir"]')).toBeVisible();
  await expect(page.locator('#wg>.w[data-w="quick"]')).toBeHidden();
  await expect(page.locator("#w-valor .wval li")).toHaveCount(4);
  await page.click('#wpre [data-wp="op"]');
  await expect(page.locator('#wg>.w[data-w="quick"]')).toBeVisible();
  await expect(page.locator('#wg>.w[data-w="dir"]')).toBeHidden();
  await sinErrores(err);
});

test("enlace directo a una vista de Balance y atajo D", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  await page.goto("/index.html#resultados/esg");
  await page.waitForFunction(() => typeof recs !== "undefined");
  await expect(page.locator("#p4")).toHaveAttribute("data-v", "esg");
  await page.evaluate(() => { tab(0); document.activeElement && document.activeElement.blur(); });
  await page.keyboard.press("d");
  await expect(page.locator("#p4")).toHaveAttribute("data-v", "dir");
  await expect(page).toHaveURL(/#resultados\/dir$/);
});

test("cierre de mes los primeros días con datos del mes anterior", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 3, 10));
  const R = [{ id: "a", ts: new Date(2026, 10, 20).getTime(), clase: "IT", zona: "Planta baja", tipo: "papel", kg: 12, reuse: false, est: false }];
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  await expect(page.locator("#cierre")).toContainText("Cierre de noviembre");
  await expect(page.locator("#cierre")).toContainText("12 kg");
  await page.click("#cierrex");
  await expect(page.locator("#cierre")).toHaveCount(0);
  expect(await page.evaluate(() => S.get("ep_cierre", ""))).toBe("2026-11");
});
