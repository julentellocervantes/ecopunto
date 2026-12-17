// v29: recordatorio de copia de seguridad y almacenamiento persistente.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const DIA = 864e5;
const viejos = (n, dias) => Array.from({ length: n }, (_, i) => ({ id: "o" + i, ts: Date.now() - (dias - i) * DIA, clase: "IT", zona: "Planta baja", tipo: "papel", kg: 1, reuse: false, est: false }));

test("sin copia y con registros de hace semanas, la campana avisa y «Descargar» la hace", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_recs: viejos(8, 20) } });
  const av = await page.evaluate(() => avList().filter(x => x.k === "bk"));
  expect(av.length).toBe(1);
  expect(av[0].d).toContain("8 registros");
  await page.evaluate(() => avOpen());
  const li = page.locator(".avl li", { hasText: "Copia de seguridad" });
  await expect(li).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent("download"), li.locator("button").click()]);
  expect(dl.suggestedFilename()).toMatch(/^EcoPunto_copia_\d{4}-\d{2}-\d{2}\.json$/);
  // Hecha la copia, el aviso desaparece
  expect(await page.evaluate(() => avList().some(x => x.k === "bk"))).toBe(false);
  expect(await page.evaluate(() => Date.now() - S.get("ep_bklast", 0))).toBeLessThan(10000);
  await sinErrores(err);
});

test("con una copia reciente o pocos registros no se avisa; a los 30 días, sí", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: viejos(8, 60), ep_bklast: Date.now() - 5 * DIA } });
  expect(await page.evaluate(() => avList().some(x => x.k === "bk"))).toBe(false);
  await page.evaluate(() => S.set("ep_bklast", Date.now() - 31 * DAY));
  const d = await page.evaluate(() => avList().find(x => x.k === "bk").d);
  expect(d).toContain("hace 31 días");
  // Registros recientes y sin copia: aún no
  await page.evaluate(() => { S.set("ep_bklast", 0); recs = recs.map(r => Object.assign({}, r, { ts: Date.now() - DAY })); });
  expect(await page.evaluate(() => avList().some(x => x.k === "bk"))).toBe(false);
});

test("en una organización compartida no se avisa (los datos están en la nube)", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: viejos(8, 60) } });
  const n = await page.evaluate(() => { sb = { rpc: async () => ({ data: null, error: null }) }; ORG = { code: "T", is_admin: true }; return avList().filter(x => x.k === "bk").length; });
  expect(n).toBe(0);
});

test("la ventana de copia dice cuándo fue la última", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => v9Data());
  await expect(page.locator("#bkult")).toHaveText("Todavía no has hecho ninguna copia en este dispositivo.");
  await page.evaluate(() => { xDlgClose(true); S.set("ep_bklast", Date.now() - 3 * DAY); v9Data(); });
  await expect(page.locator("#bkult")).toContainText("(hace 3 días)");
  await sinErrores(err);
});

test("tras las primeras recogidas se pide almacenamiento persistente una sola vez", async ({ page }) => {
  await page.addInitScript(() => {
    window.__persist = 0;
    if (navigator.storage) { navigator.storage.persist = async () => { window.__persist++; return true; }; navigator.storage.persisted = async () => false; }
  });
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  for (const kg of ["1", "2", "3", "4"]) { await page.fill("#rk", kg); await page.click("#radd"); }
  await expect.poll(() => page.evaluate(() => window.__persist)).toBe(1);
  expect(await page.evaluate(() => S.get("ep_persist", 0))).toBe(1);
});

// ---------- v30: textos que se quedaban en castellano con la app en inglés ----------
test("v30 · en inglés: fecha de Inicio, etiquetas de mover, historial y corrección traducidos", async ({ page }) => {
  const err = vigilar(page);
  await page.addInitScript(() => { try { localStorage.setItem("ep_lang", "en"); } catch (e) {} });
  await abrirEmpresa(page, { demo: true });
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("en");
  const hg = await page.locator("#hg").textContent();
  expect(hg).toMatch(/Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/);
  const al = await page.locator(".tbh[aria-label]").first().getAttribute("aria-label");
  expect(al).toMatch(/^Drag the light or use the arrow keys to move: /);
  await page.evaluate(() => { tab(3); setView("inf"); });
  await page.click("#hisv");
  await expect(page.locator("#hisq")).toHaveAttribute("placeholder", "Type, department or area");
  await expect(page.locator("#hiscsv")).toHaveText("Download CSV");
  await expect.poll(() => page.locator("#hisl button.hised").first().getAttribute("aria-label")).toMatch(/^Correct record: /);
  await page.locator("#hisl button.hised").first().click();
  await expect(page.locator("#heok")).toHaveText("Save correction");
  await sinErrores(err);
});
