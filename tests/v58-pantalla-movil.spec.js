// v58.3 · El mapa de Inicio gira, y el modo pantalla aguanta en móviles y tabletas: el edificio no desaparece al refrescarse los datos.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const bins = [["papel", "Planta baja"], ["vidrio", "Planta 1"], ["resto", "Almacén"]].map(([t, z], i) => ({ t, z, n: "C" + (i + 1), l: 120, k: 0 }));
const CFG = { v: 1, tp: "emp", nombre: "Pruebas S. L.", zonas: ["Planta baja", "Planta 1", "Almacén"], grupos: ["Dirección", "IT"], bins };
const abre = async page => { await abrirEmpresa(page, { extra: { ep_cfg: CFG, ep_recs: [{ id: "r1", ts: Date.now(), clase: "IT", zona: "Almacén", tipo: "resto", kg: 5 }], ep_m3soft: true } }); test.skip(!(await page.evaluate(() => m3Ok())), "Este navegador no tiene WebGL"); await page.evaluate(() => { mpMonta(); mapClose(); }); };
const tele = page => page.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.resolve(); kioOpen(); });
/* ¿se está dibujando? cuenta fotogramas de esa maqueta */
const dibuja = (page, k) => page.evaluate(k => new Promise(ok => { const V = M3[k]; if (!V) return ok(false); const r = V.r.render, a = V.cur.az; let n = 0; V.r.render = function () { n++; return r.apply(this, arguments); }; setTimeout(() => { V.r.render = r; ok(n > 1 && V.cur.az !== a); }, 1500); }), k);

test("en Inicio la maqueta gira sola, sigue al repintarse la tarjeta y cambia de planta", async ({ page }) => {
  test.setTimeout(60000); const err = vigilar(page); await abre(page); await page.locator("#w-mapa").scrollIntoViewIfNeeded();
  await expect(page.locator("#w-mapa .mpwm canvas.on")).toBeVisible({ timeout: 20000 }); expect(await dibuja(page, "ini")).toBe(true);
  await page.evaluate(() => wMapa()); await page.waitForTimeout(400); expect(await dibuja(page, "ini")).toBe(true);
  await page.locator("#w-mapa [data-f='1']").click(); expect(await page.evaluate(() => [M3.ini.fi, document.querySelectorAll("#w-mapa canvas").length])).toEqual([1, 1]);
  // al abrir el mapa se suelta, y al cerrarlo vuelve
  await page.locator("#w-mapa .mpwm").click(); await expect(page.locator("#mpov")).toBeVisible(); expect(await page.evaluate(() => M3.ini)).toBeNull();
  await page.evaluate(() => mapClose()); await page.locator("#w-mapa").scrollIntoViewIfNeeded(); await expect(page.locator("#w-mapa .mpwm canvas.on")).toBeVisible({ timeout: 20000 }); await sinErrores(err);
});

test("con «reducir movimiento», en Inicio se queda la foto fija", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await abre(page); await page.locator("#w-mapa").scrollIntoViewIfNeeded();
  await expect(page.locator("#w-mapa img.m3i.on")).toBeVisible({ timeout: 20000 }); await expect(page.locator("#w-mapa canvas")).toHaveCount(0);
});

test("modo pantalla: el edificio se sigue dibujando al refrescarse los datos y vuelve si el móvil le quita el lienzo", async ({ page }) => {
  test.setTimeout(90000); const err = vigilar(page); await abre(page); await tele(page);
  await expect(page.locator(".kio.kedi .kmpv canvas")).toBeVisible({ timeout: 30000 });
  for (let i = 0; i < 2; i++) { await page.evaluate(() => kioRender()); await page.waitForTimeout(500); expect(await dibuja(page, "tv")).toBe(true); }
  expect(await page.evaluate(() => { const c = KIO.querySelector(".kc.ve"); return getComputedStyle(c).animationName; })).toBe("none"); // no vuelve a entrar
  // el navegador quita el lienzo y no lo devuelve: se monta otro
  await page.evaluate(() => { window.V0 = M3.tv; M3.tv.r.forceContextLoss(); }); await page.waitForFunction(() => M3.tv && M3.tv !== V0, null, { timeout: 20000 });
  await expect(page.locator(".kio .kmpv canvas")).toHaveCount(1); await page.evaluate(() => { TIPI = TLE.t0; kioRender(); }); await page.waitForTimeout(500); expect(await dibuja(page, "tv")).toBe(true);
  await page.evaluate(() => kioClose()); expect(await page.evaluate(() => M3.tv)).toBeNull(); expect(err.filter(e => !/context/i.test(e))).toEqual([]);
});

test("modo pantalla: tocar pasa, deslizar vuelve y arrastrar el edificio lo gira", async ({ page }) => {
  test.setTimeout(60000); const err = vigilar(page); await abre(page); await tele(page); await page.waitForFunction(() => M3.tv && TLE.edi, null, { timeout: 30000 });
  const { width: w, height: h } = page.viewportSize(), T = () => page.evaluate(() => TIPI - TLE.t0), c = await page.locator(".kmpv canvas").boundingBox(), y = c.y + c.height / 2, x = c.x + c.width / 2;
  await page.evaluate(() => { window.A = M3.tv.goal.az; }); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - 90, y, { steps: 6 }); await page.mouse.up(); expect(await page.evaluate(() => M3.tv.goal.az - A)).toBeGreaterThan(.5); expect(await T()).toBe(0);
  await page.mouse.click(x, y); expect(await T()).toBe(1); await page.keyboard.press("ArrowRight"); expect(await T()).toBe(2);
  await page.mouse.move(w * .3, h * .6); await page.mouse.down(); await page.mouse.move(w * .7, h * .6, { steps: 5 }); await page.mouse.up(); expect(await T()).toBe(1);
  await page.locator(".kx").click(); await expect(page.locator(".kio")).toHaveCount(0); await sinErrores(err);
});
