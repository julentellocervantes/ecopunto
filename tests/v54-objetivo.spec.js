// v54.6: el objetivo del mes es separar, no juntar kilos
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

const AHORA = new Date(2026, 10, 24, 12), DIA = 864e5;
let N = 0;
const rec = (d, tipo, kg, clase = "IT", zona = "Oficina") => ({ id: "o" + N++, ts: +AHORA - d * DIA, tipo, kg, clase, zona, reuse: false, est: false });
const abre = async (page, R, extra = {}) => { await page.clock.setFixedTime(AHORA); await abrirEmpresa(page, { extra: { ep_recs: R, ...extra } }); };

test("tirar más basura no cumple el objetivo; separar, sí", async ({ page }) => {
  const err = vigilar(page);
  await abre(page, [rec(1, "papel", 70), rec(2, "resto", 30)]);
  expect(await page.evaluate(() => { const m = mesSep(); return [Math.round(m.sep), m.ok, m.falta]; })).toEqual([70, false, 10]);
  await page.evaluate(() => { tab(3); setView("res"); });
  await expect(page.locator("#rpct")).toHaveText("70 %");
  await expect(page.locator("#rfal")).toContainText("10 kg más");
  // mucha más basura: antes el objetivo subía, ahora se aleja
  expect(await page.evaluate(() => { recs.push({ ...recs[1], id: "mas", kg: 500 }); const m = mesSep(); recs.pop(); return m.sep < 70 && m.falta > 10; })).toBe(true);
  // pasar esos 10 kg de resto a papel lo cumple justo
  await page.evaluate(() => { recs[0].kg = 80; recs[1].kg = 20; panel(); });
  await expect(page.locator("#rfal")).toContainText("cumplido");
  // cambiarlo aquí lo cambia en «Para dirección»
  await page.fill("#goal", "90"); await page.locator("#goal").dispatchEvent("change");
  await expect(page.locator("#rfal")).toContainText("90 %");
  await page.evaluate(() => setView("dir"));
  await expect(page.locator("#dirsepm")).toHaveValue("90");
  await sinErrores(err);
});

test("Inicio: cuánto falta por separar y el resto frente al mes pasado, sin objetivo de kilos", async ({ page }) => {
  const err = vigilar(page);
  await abre(page, [rec(1, "papel", 70), rec(2, "resto", 30), rec(31, "papel", 50), rec(33, "resto", 40), rec(60, "papel", 5)], { ep_goal: 60 });
  const w = page.locator("#w-mes");
  await expect(w).toContainText("Con 10 kg más separados, el 80 %");
  await expect(w).toContainText("25 % menos que en octubre");
  await expect(w).not.toContainText("Objetivo del mes");
  await sinErrores(err);
});

test("dirección sabe cuánto falta y por qué zona empezar", async ({ page }) => {
  const err = vigilar(page);
  await abre(page, [rec(1, "papel", 60), rec(2, "resto", 30, "IT", "Cocina"), rec(3, "resto", 10)], { ep_cfg: undefined });
  await page.evaluate(() => { ZONAS = ["Oficina", "Cocina"]; tab(3); setView("dir"); });
  await expect(page.locator("#diracc")).toContainText("separar 20 kg más");
  await expect(page.locator("#diracc")).toContainText("Cocina");
  await page.locator("#diracc button", { hasText: "Ver por zona" }).click();
  await expect(page.locator("#bzq")).toContainText("Cocina: el 75 %");
  await sinErrores(err);
});

test("objetivos por departamento: avisa de quien separa peor que su media, no de quien genera menos", async ({ page }) => {
  const R = [30, 35, 40].flatMap(d => ["IT", "Comercial"].flatMap(g => [rec(d, "papel", 70, g), rec(d, "resto", 30, g)]))
    .concat([rec(2, "papel", 7, "IT"), rec(3, "resto", 3, "IT"), rec(2, "papel", 50, "Comercial"), rec(3, "resto", 50, "Comercial")]);
  await abre(page, R);
  expect(await page.evaluate(() => auObj().map(o => [o.g, o.v, o.t]).sort())).toEqual([["Comercial", 50, 80], ["IT", 70, 80]]);
  expect(await page.evaluate(() => auBehind(auObj()).map(o => o.g))).toEqual(["Comercial"]);
});

test("el resumen semanal habla de separar y el archivo de entregas enseña las seis últimas", async ({ page }) => {
  await abre(page, [rec(1, "papel", 70), rec(2, "resto", 30)], { ep_ges: Array.from({ length: 9 }, (_, i) => ({ id: "g" + i, f: `2026-11-1${i}`, t: "papel", kg: 10, g: "Gestor", n: "D" + i })) });
  const t = await page.evaluate(() => v9WeekText());
  expect(t).toContain("Este mes separamos el 70 %. El objetivo es el 80 %."); expect(t).not.toMatch(/de \d+ kg/);
  await page.evaluate(() => cpAbre("ges"));
  await expect(page.locator("#gl .rec")).toHaveCount(6);
  await page.click("#glm"); await expect(page.locator("#gl .rec")).toHaveCount(9);
});
