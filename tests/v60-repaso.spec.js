// v60: repaso general. Kilos con punto, textos legales sin errores, CSV, arranque y copia guardada.
const { test, expect } = require("@playwright/test");
const { abrirEmpresa, vigilar, sinErrores } = require("./ayuda");

test("«1.200» no se guarda como 1,2 kilos: se pregunta", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page);
  expect(await page.evaluate(() => ["1.200", "2.500", "0.500", "2.5", "2,5", "1200", "1.200,5", "1,200", "12.50"].map(kgRaw))).toEqual(["?", "?", "0.500", "2.5", "2.5", "1200", "1200.5", "1.200", "12.50"]);
  await page.evaluate(() => tab(1)); await page.fill("#rk", "1.200"); await page.evaluate(() => add());
  await expect(page.locator("#rerr")).toHaveText("¿Son 1200 o 1,2 kilos? Escríbelo sin separar los miles."); expect(await page.evaluate(() => recs.length)).toBe(0);
  await page.fill("#rk", "1200"); await page.evaluate(() => add()); await expect(page.locator("#rerr")).toHaveText("");
  expect(await page.evaluate(() => recs.map(r => r.kg))).toEqual([1200]); await sinErrores(err);
});

test("en inglés tampoco se adivina «1,200», y el aviso está traducido", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ep_lang", "en")); await abrirEmpresa(page); await page.waitForFunction(() => document.documentElement.lang === "en");
  expect(await page.evaluate(() => ["1,200", "1,2", "1.2"].map(kgRaw))).toEqual(["?", "1.2", "1.2"]);
  await page.evaluate(() => tab(1)); await page.fill("#rk", "1,200"); await page.evaluate(() => add());
  await expect(page.locator("#rerr")).toContainText("Enter it without a thousands separator");
});

test("al salir del campo, los kilos dudosos se dejan como están y el resto se ordena", async ({ page }) => {
  await abrirEmpresa(page);
  expect(await page.evaluate(() => ["1.200", "1.200 kg", "1.200,5 kg", "1.200 g", "2.5 kg", "500 g", "12.5", "0.500"].map(kgTexto))).toEqual(["1.200", "1.200", "1200,5", "1,2", "2,5", "0,5", "12,5", "0,5"]);
});

test("una entrega al gestor de «1.200» son 1200 kilos", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => { gesInit(); $("#gf").value = isoD(); $("#gk").value = "1.200"; $("#gg").value = "Gestor Norte"; $("#gadd").onclick(); });
  expect(await page.evaluate(() => GES[0].kg)).toBe(1200);
});

test("el CSV de datos aguanta un residuo con coma en el nombre", async ({ page }) => {
  await abrirEmpresa(page);
  const f = await page.evaluate(() => { T.papel.n = "Papel, limpio"; recs.unshift({ id: "a", ts: Date.now(), clase: CLASES[0], zona: ZONAS[0], tipo: "papel", kg: 3 }); return csvText().split("\n").pop(); });
  expect(f).toContain(',"Papel, limpio",3,');
});

test("los textos legales no dan errores al bajar hasta el pie", async ({ page }) => {
  for (const f of ["privacidad", "condiciones", "encargo-tratamiento", "accesibilidad"]) {
    const err = vigilar(page); await page.goto(`/legal/${f}.html`);
    await page.evaluate(async () => { for (let y = 0; y <= document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } }); await page.waitForTimeout(300);
    expect(await page.evaluate(() => typeof VIDA3)).toBe("object"); await sinErrores(err); page.removeAllListeners("pageerror"); page.removeAllListeners("console");
  }
});

test("al abrir, Inicio no se recoloca con cada archivo que llega", async ({ page }) => {
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { window.ALCARGAR = window.TBCOUNT || 0; }, { capture: true }));
  const err = vigilar(page); await abrirEmpresa(page, { demo: true });
  expect(await page.evaluate(() => window.ALCARGAR)).toBeLessThanOrEqual(2);
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll("#wg>.w")].filter(e => e.offsetParent && !e.style.getPropertyValue("--gr")).length)).toBe(0); await sinErrores(err);
});

test("la segunda vez que se abre, el código sale de la copia guardada", async ({ playwright }, info) => {
  test.skip(info.project.name === "movil", "es el mismo service worker en los dos");
  const b = await playwright.chromium.launch({ args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost"] });
  try {
    const c = await b.newContext({ baseURL: info.project.use.baseURL, serviceWorkers: "allow", locale: "es-ES" }), p = await c.newPage(); await abrirEmpresa(p);
    await p.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => p.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 20000 }).toBe(true);
    const red = []; c.on("request", r => { if (r.serviceWorker() && /\.(js|css)\?v=/.test(r.url())) red.push(r.url()); });
    await p.reload(); await p.waitForFunction(() => document.readyState === "complete" && typeof setView === "function"); expect(red).toEqual([]);
  } finally { await b.close(); }
});
