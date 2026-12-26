// v9: previsión, rachas, avisos desde el QR, ESG, resumen semanal, diploma, calendario, copia, CSV y Ctrl+K
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("objetivo del mes y rachas en Balance", async ({ page }) => {
  const errores = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("res"); });
  await expect(page.locator("#rfal")).toBeVisible();
  // Racha: un grupo que anota tres semanas seguidas
  const n = await page.evaluate(() => {
    const g = CLASES[0], now = Date.now();
    recs = recs.filter(r => r.clase !== g).concat([0, 7, 14].map((d, i) => ({ id: "t" + i, ts: now - d * DAY, clase: g, zona: ZONAS[0], tipo: "papel", kg: 2 })));
    return v9Streak(g);
  });
  expect(n).toBeGreaterThanOrEqual(3);
  await page.evaluate(() => setView("cla"));
  await expect(page.locator("#v9dip")).toHaveCount(0);
  sinErrores(errores);
});

test("aviso de contenedor lleno desde el QR: sale en la campana y se resuelve al anotar", async ({ page }) => {
  const errores = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => openQL({ t: "papel", z: "Planta 1", l: 60, n: "Azul P1", k: 0 }));
  await page.locator('#v9qi [data-ik="lleno"]').click();
  await page.fill("#v9inn", "Desborda");
  await page.locator("#v9ins").click();
  await expect.poll(() => page.evaluate(() => incOpen().length)).toBe(1);
  const items = await page.evaluate(() => avList().filter(x => x.k === "inc").map(x => x.t));
  expect(items[0]).toContain("Azul P1");
  // Al anotar una recogida de ese contenedor, el aviso de «lleno» queda resuelto
  await page.evaluate(() => { addRec({ id: "r" + Date.now(), ts: Date.now() + 1000, clase: CLASES[0], zona: "Planta 1", tipo: "papel", kg: 3, bn: "Azul P1" }); });
  expect(await page.evaluate(() => incOpen().length)).toBe(0);
  sinErrores(errores);
});

test("indicadores ESG, resumen semanal y calendario", async ({ page }) => {
  const errores = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("esg"); });
  await expect(page.locator("#v9esg .v9kp")).toContainText("GRI 306-3");
  const E = await page.evaluate(() => { const e = v9Esg(String(new Date().getFullYear())); return { tot: e.tot, suma: e.by.reu + e.by.rec + e.by.val + e.by.eli }; });
  expect(Math.abs(E.tot - E.suma)).toBeLessThan(0.01);
  const [csv] = await Promise.all([page.waitForEvent("download"), page.locator("#v9ecsv").click()]);
  expect(csv.suggestedFilename()).toMatch(/^ESG_GRI306_.*\.csv$/);
  await page.evaluate(() => v9Week());
  await expect(page.locator("#v9wt")).toHaveValue(/resumen de la semana/);
  await page.evaluate(() => xDlgClose());
  const [ics] = await Promise.all([page.waitForEvent("download"), page.evaluate(() => v9Ics())]);
  expect(ics.suggestedFilename()).toMatch(/\.ics$/);
  sinErrores(errores);
});

test("importar histórico CSV y copia de seguridad", async ({ page }) => {
  const errores = vigilar(page);
  await abrirEmpresa(page);
  const R = await page.evaluate(() => v9CsvRecs("fecha,departamento,zona,tipo,kg\n2025-03-02,IT,Planta 1,Papel y cartón,4.5\n03/04/2025;x;y;z;1\n2025-05-01,Dirección,Almacén,vidrio,\"2,5\"\n2025-06-01,IT,Almacén,lo que sea,3"));
  expect(R.ok.length).toBe(2);
  expect(R.bad.length).toBe(2);
  await page.evaluate(r => v9Import(r), R);
  expect(await page.evaluate(() => recs.length)).toBe(2);
  const [b] = await Promise.all([page.waitForEvent("download"), page.evaluate(() => v9Backup())]);
  expect(b.suggestedFilename()).toMatch(/^EcoPunto_copia_.*\.json$/);
  sinErrores(errores);
});

test("Ctrl+K abre el buscador de acciones y lleva a la sección", async ({ page, isMobile }) => {
  test.skip(isMobile, "atajo de teclado de ordenador");
  const errores = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.keyboard.press("Control+k");
  await expect(page.locator(".v9pal")).toBeVisible();
  await page.keyboard.type("esg");
  await page.keyboard.press("Enter");
  await expect(page.locator(".v9pal")).toHaveCount(0);
  await expect(page.locator("#p4")).toHaveAttribute("data-v", "esg");
  sinErrores(errores);
});

test("página pública de impacto con datos simulados y en modo insignia", async ({ page }) => {
  const errores = vigilar(page);
  const datos = { name: "Pruebas S. L.", kind: "empresa", fac: {}, since: "2026-01-10T10:00:00Z", n: 3, groups: 3, tot: { papel: 10, reuso: 2 }, mes: { papel: 4 }, months: [{ m: "2026-12", kg: 4 }] };
  await page.route("**/rest/v1/rpc/ep_public_stats", r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(datos) }));
  await page.goto("/impacto.html?p=abc123def456");
  await expect(page.locator("h1")).toHaveText("Pruebas S. L.");
  await expect(page.locator(".big")).toContainText("79"); // 10×3,9 + 2×20 = 79 kg CO2e
  await page.goto("/impacto.html?p=abc123def456&badge=1");
  await expect(page.locator(".bd")).toContainText("kg separados");
  sinErrores(errores);
});

test("los widgets se mueven agarrando la luz y no cortan el texto", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  // v51 · la luz de mover sale al personalizar: en el uso normal, las tarjetas no llevan tiradores
  await expect(page.locator("#wg .tbh:visible")).toHaveCount(0);
  await page.click("#wedit");
  await page.waitForTimeout(1200);
  // Ningún widget visible tiene contenido escondido
  const cortados = await page.evaluate(() => [...document.querySelectorAll("#wg>.tbw")].filter(e => e.offsetParent && !e.closest(".tbscroll") && e.scrollHeight > e.clientHeight + 2).map(e => e.dataset.tk));
  expect(cortados).toEqual([]);
  const antes = await page.evaluate(() => { const it = TBM.ini.L.filter(i => !i.e.classList.contains("off") && (TBM.ini.C === 1 || i.w < TBM.ini.C)).slice(1).sort((a, b) => a.e.offsetHeight - b.e.offsetHeight)[0]; return { k: it.k, y: it.y, x: it.x }; });
  const h = page.locator(`#wg>.tbw[data-tk="${antes.k}"]>.tbh`);
  await h.evaluate(e => e.closest(".tbw").scrollIntoView({ block: "end" }));
  let b = null; // espera a que el widget deje de moverse (animación de entrada)
  await expect.poll(async () => { const a = await h.boundingBox(); await page.waitForTimeout(150); const c = await h.boundingBox(); b = c; return !!a && !!c && Math.abs(a.x - c.x) + Math.abs(a.y - c.y) < 0.5; }).toBe(true);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(b.x + b.width / 2 - i * 4, b.y + b.height / 2 - i * 50); await page.waitForTimeout(20); }
  // Mientras se arrastra se ve dónde va a caer, con línea discontinua
  await expect(page.locator(".tbtgt")).toBeVisible();
  await page.mouse.up();
  await expect(page.locator(".tbtgt")).toHaveCount(0);
  const despues = await page.evaluate(k => { const it = TBM.ini.L.find(i => i.k === k); return { y: it.y, x: it.x }; }, antes.k);
  expect(despues).not.toEqual({ y: antes.y, x: antes.x });
  expect(Object.keys(JSON.parse(await page.evaluate(() => localStorage.getItem("ep_tb")) || "{}")).length).toBeGreaterThan(0);
  await sinErrores(err);
});
