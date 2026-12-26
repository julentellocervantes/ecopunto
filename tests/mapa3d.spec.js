// El mapa del edificio se convierte en maqueta 3D al terminar de editarlo.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("al pulsar Listo el mapa se levanta en 3D y se puede tocar un contenedor", async ({ page }) => {
  const errores = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_m3soft: true } });  // en las pruebas WebGL va por software
  test.skip(!(await page.evaluate(() => m3Ok())), "Este navegador no tiene WebGL");
  await page.evaluate(() => {
    mapLoad(); const p = mpTpl("pasillo"); p.n = "Planta baja";
    p.it = p.rs.slice(0, 3).map((r, i) => ({ id: "b" + i, x: r.x + r.w / 2, y: r.y + r.h / 2, t: "papel", n: "C" + i, z: "", l: 120, k: .5, e: 7 }));
    MAP.pl = [p]; mapSave(); mapOpen(0);
  });
  await page.click("#mped");            // Editar
  await expect(page.locator("#mp3h")).toHaveCount(0);
  await page.click("#mped");            // Listo -> maqueta
  await expect(page.locator("#mp3h canvas")).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#mp3s [data-v="3"]')).toHaveAttribute("aria-checked", "true");
  await page.waitForTimeout(2500);
  const pt = await page.evaluate(() => { const V = M3.view, g = V.m.bins[0], v = new V.L.Vector3(); g.getWorldPosition(v); v.y += .7; v.project(V.cam); const r = V.r.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; });
  await page.mouse.click(pt.x, pt.y);
  await expect.poll(() => page.evaluate(() => MPO.sel && MPO.sel.id)).toBe("b0");
  await page.click('#mp3s [data-v="2"]');
  await expect(page.locator("#mp3h")).toHaveCount(0);
  await page.evaluate(() => mapClose());
  await sinErrores(errores);
});

test("en el modo pantalla la maqueta sigue nítida al pasar a otra planta", async ({ page }) => {
  const errores = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_m3soft: true } });
  test.skip(!(await page.evaluate(() => m3Ok())), "Este navegador no tiene WebGL");
  await page.evaluate(() => {
    mapLoad(); const a = mpTpl("pasillo"), b = mpTpl("diafana"); a.n = "Planta baja"; b.n = "Planta 1";
    MAP.pl = [a, b]; mapSave(); document.documentElement.requestFullscreen = () => Promise.resolve(); kioOpen();
  });
  await expect.poll(() => page.evaluate(() => !!(M3.tv && M3.tv.r.domElement.isConnected)), { timeout: 20000 }).toBe(true);
  await page.evaluate(() => { TIPI += 3; kioRender(); });  // v58.2 · el edificio sale cada tres turnos, con otra planta
  const t = await page.evaluate(() => { const c = M3.tv.r.domElement; return { fi: M3.tv.fi, w: c.width, hw: c.parentElement.clientWidth }; });
  expect(t.fi).toBe(1);
  expect(t.w).toBeGreaterThanOrEqual(t.hw);  // el lienzo a tamaño real (no 10 px estirados)
  await page.evaluate(() => kioClose());
  await sinErrores(errores);
});
