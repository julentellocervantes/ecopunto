// v27: fecha al anotar (Hoy · Ayer · Otro día).
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

async function anotar(page, kg) {
  await page.locator("#rk").fill(String(kg));
  await page.click("#radd");
}
const ultimo = (page, kg) => page.evaluate((kg) => { const r = recs.find(r => r.kg === kg && /^r/.test(r.id)); return r && { d: isoD(r.ts), ts: r.ts, i: recs.indexOf(r) }; }, kg);

test("por defecto se anota con la hora actual", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await expect(page.locator("#rdt [aria-checked=true]")).toHaveText("Hoy");
  await expect(page.locator("#rdn")).toBeHidden();
  const t0 = Date.now();
  await anotar(page, 1.25);
  const r = await ultimo(page, 1.25);
  expect(Math.abs(r.ts - t0)).toBeLessThan(5000);
  await sinErrores(err);
});

test("«Ayer» guarda con la fecha de ayer, avisa y se ordena en su sitio", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => tab(1));
  await page.locator("#rdt button", { hasText: "Ayer" }).click();
  await expect(page.locator("#rdn")).toBeVisible();
  await expect(page.locator("#rdn")).toContainText("Se guardará con fecha");
  await anotar(page, 1.75);
  const ayer = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 1); return isoD(d); });
  const r = await ultimo(page, 1.75);
  expect(r.d).toBe(ayer);
  // Si hoy hay registros de la demo, el de ayer no va el primero
  const hoy = await page.evaluate(() => recs.filter(r => isoD(r.ts) === isoD()).length);
  if (hoy) expect(r.i).toBeGreaterThan(0);
  await expect(page.locator("#toast")).toContainText("(");
  // La elección se mantiene para la siguiente
  await expect(page.locator("#rdt [aria-checked=true]")).toHaveText("Ayer");
  await sinErrores(err);
});

test("«Otro día» usa el calendario, no admite el futuro y vuelve a «Hoy» al salir", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await page.locator("#rdt button", { hasText: "Otro día" }).click();
  await expect(page.locator("#rdd")).toBeVisible();
  const max = await page.locator("#rdd").getAttribute("max");
  expect(max).toBe(await page.evaluate(() => isoD()));
  const dia = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 10); return isoD(d); });
  await page.locator("#rdd").fill(dia);
  await anotar(page, 3.5);
  expect((await ultimo(page, 3.5)).d).toBe(dia);
  // Un día futuro escrito a mano se queda en hoy
  const fut = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 5); return isoD(d); });
  await page.locator("#rdd").fill(fut);
  await page.locator("#rdd").dispatchEvent("change");
  await anotar(page, 4.5);
  const r = await ultimo(page, 4.5);
  expect(r.ts).toBeLessThanOrEqual(Date.now());
  // Al ir a otra sección vuelve a «Hoy»
  await page.evaluate(() => tab(0));
  await page.evaluate(() => tab(1));
  await expect(page.locator("#rdt [aria-checked=true]")).toHaveText("Hoy");
  await expect(page.locator("#rdd")).toBeHidden();
  await sinErrores(err);
});

test("en una organización compartida la fecha elegida viaja al servidor", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(async () => {
    window.__A = [];
    sb = { rpc: async (f, a) => { if (f === "ep_add") window.__A.push(a); return { data: f === "ep_records" ? [] : null, error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } };
    ORG = { code: "TEST", is_admin: true, groups: CLASES.slice(), zones: ZONAS.slice(), group_label: GL };
    tab(1);
  });
  await page.locator("#rdt button", { hasText: "Ayer" }).click();
  await anotar(page, 2.5);
  await expect.poll(() => page.evaluate(() => window.__A.length)).toBe(1);
  const d = await page.evaluate(() => isoD(Date.parse(window.__A[0].p_ts)));
  const ayer = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 1); return isoD(d); });
  expect(d).toBe(ayer);
  await sinErrores(err);
});

// ---------- v28: CSV del historial filtrado ----------
test("v28 · el historial descarga en CSV solo lo filtrado", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("inf"); });
  await page.click("#hisv");
  await expect(page.locator("#hiscsv")).toHaveText("Descargar CSV");
  await page.selectOption("#hist", "vidrio");
  const nv = await page.evaluate(() => recs.filter(r => r.tipo === "vidrio").length);
  await expect(page.locator("#hiscsv")).toHaveText(`Descargar CSV (${nv})`);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#hiscsv")]);
  expect(dl.suggestedFilename()).toMatch(/_historial_vidrio\.csv$/);
  const txt = require("fs").readFileSync(await dl.path(), "utf8").split("\n");
  expect(txt[0]).toContain("fecha,");
  expect(txt.length - 1).toBe(nv);
  expect(txt.slice(1).every(l => l.includes('"Vidrio"'))).toBe(true);
  // Sin resultados no hay botón
  await page.fill("#hisq", "zzzz");
  await expect(page.locator("#hiscsv")).toBeHidden();
  await sinErrores(err);
});
