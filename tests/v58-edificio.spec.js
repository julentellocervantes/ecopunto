// v58.2 · El edificio, a la vista: a toda la tele en el modo pantalla, arriba en Inicio, en el menú, y montado de un toque con las zonas.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const DIA = 864e5, bins = [["papel", "Planta baja"], ["vidrio", "Planta 1"], ["resto", "Almacén"], ["envases", "Almacén"]].map(([t, z], i) => ({ t, z, n: "C" + (i + 1), l: 120, k: 0 }));
const CFG = { v: 1, tp: "emp", nombre: "Pruebas S. L.", zonas: ["Planta baja", "Planta 1", "Almacén"], grupos: ["Dirección", "IT"], bins };
const REC = (tipo, zona, dias) => ({ id: "r" + tipo + dias, ts: Date.now() - dias * DIA, clase: "IT", zona, tipo, kg: 5 });
const RECS = [REC("vidrio", "Planta 1", 60), REC("resto", "Almacén", 0)];
const abre = (page, extra = {}) => abrirEmpresa(page, { extra: { ep_cfg: CFG, ep_recs: RECS, ep_m3soft: true, ...extra } });
const tele = page => page.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.resolve(); kioOpen(); });
const pasa = page => page.evaluate(() => { TIPI++; kioRender(); });

test("sin mapa, Inicio lo monta de un toque: plantas, salas y cada contenedor en su zona", async ({ page }) => {
  const err = vigilar(page); await abre(page);
  await page.getByRole("button", { name: "Montar el mapa" }).click(); await expect(page.locator("#mpov")).toBeVisible();
  const m = await page.evaluate(() => MAP.pl.map(p => [p.n, p.rs.map(r => r.n), p.it.map(b => { const r = p.rs.find(r => b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h); return [b.t, r && r.n]; })]));
  expect(m).toEqual([["Planta baja", ["Planta baja", "Almacén"], [["papel", "Planta baja"], ["resto", "Almacén"], ["envases", "Almacén"]]], ["Planta 1", ["Planta 1"], [["vidrio", "Planta 1"]]]]);
  await page.evaluate(() => mapClose());
  // la tarjeta dice qué toca vaciar, de cualquier planta, y al tocarlo se abre ese contenedor
  await page.locator("#w-mapa .edl li button", { hasText: "Vidrio" }).click(); await expect(page.locator("#mpside .mpcard h3")).toHaveText("C2"); expect(await page.evaluate(() => MPO.f)).toBe(1);
  await sinErrores(err);
});

test("con muchas zonas, ninguna sala se monta encima de otra y ningún contenedor se sale de la suya", async ({ page }) => {
  await abre(page, { ep_cfg: { ...CFG, zonas: Array.from({ length: 11 }, (_, i) => "Sala " + (i + 1)), bins: Array.from({ length: 40 }, (_, i) => ({ t: "papel", z: "Sala " + (i % 4 + 1), n: "C" + i, l: 60, k: 0 })) } });
  const r = await page.evaluate(() => { const P = mpFix({ v: 1, pl: mpZonas() }).pl[0], a = P.rs; return { n: a.length, it: P.it.length, pisa: a.some((x, i) => a.some((y, j) => j > i && x.x < y.x + y.w && y.x < x.x + x.w && x.y < y.y + y.h && y.y < x.y + x.h)), fuera: P.it.filter(b => { const s = a.find(s => s.z === b.z); return b.x < s.x || b.x > s.x + s.w || b.y < s.y || b.y > s.y + s.h; }).length }; });
  expect(r).toEqual({ n: 12, it: 40, pisa: false, fuera: 0 });
});

test("el mapa está en el menú, y en Inicio va antes que la carpeta y el mes", async ({ page, isMobile }) => {
  const err = vigilar(page); await abre(page); await page.evaluate(() => { mpMonta(); mapClose(); });
  if (isMobile) { await page.click("#tbmas"); await expect(page.locator(".mvov .mvt").first()).toContainText("Mapa del edificio"); await page.locator(".mvov .mvt").first().click(); } else await page.locator(".sidenav [data-mapa]").click();
  await expect(page.locator("#mpov")).toBeVisible(); await page.evaluate(() => mapClose());
  const y = await page.evaluate(() => ["mapa", "cumple", "mes"].map(k => document.querySelector(`#wg>.w[data-w="${k}"]`).getBoundingClientRect().top)); expect(y[0]).toBeLessThan(y[1]); expect(y[0]).toBeLessThan(y[2]);
  await sinErrores(err);
});

test("modo pantalla: el edificio sale el primero, a toda la tele, y vuelve cada dos datos con otra planta", async ({ page }) => {
  test.setTimeout(90000); const err = vigilar(page); await abre(page); test.skip(!(await page.evaluate(() => m3Ok())), "Este navegador no tiene WebGL"); await page.evaluate(() => { mpMonta(); mapClose(); }); await tele(page);
  await expect(page.locator(".kio.kedi .kmp.ve .kmpv canvas")).toBeVisible({ timeout: 30000 }); await expect(page.locator(".kmn b")).toHaveText("Planta baja");
  const c = await page.locator(".kmpv canvas").boundingBox(), v = page.viewportSize(); expect(c.width * c.height).toBeGreaterThan(v.width * v.height * .4);
  const ve = []; for (let i = 0; i < 3; i++) { await pasa(page); ve.push(await page.evaluate(() => KIO.dataset.ve)); } expect(ve[0]).not.toBe("kmp"); expect(ve[1]).not.toBe("kmp"); expect(ve[2]).toBe("kmp");
  await expect(page.locator(".kmn b")).toHaveText("Planta 1"); await expect(page.locator(".kml li")).toContainText(["Vidrio"]); expect(await page.evaluate(() => M3.tv.fi)).toBe(1);
  // alguien anota: se ve caer en la calle
  await page.waitForFunction(() => !!TLE.a); await page.evaluate(() => { kioRender(); recs.unshift({ id: "nuevo", ts: Date.now(), clase: "IT", zona: "Almacén", tipo: "papel", kg: 7 }); kioRender(); });
  await expect(page.locator(".kio.kedi")).toHaveCount(0); await expect(page.locator(".tle.on canvas")).toBeInViewport(); await page.evaluate(() => kioClose()); await sinErrores(err);
});

test("modo pantalla: con salas dibujadas y ningún contenedor, el edificio también sale", async ({ page }) => {
  await abre(page, { ep_cfg: { ...CFG, bins: [] } }); test.skip(!(await page.evaluate(() => m3Ok())), "Este navegador no tiene WebGL"); await page.evaluate(() => { mpMonta(); mapClose(); }); await tele(page);
  await expect(page.locator(".kio.kedi .kmps")).toContainText("Sin contenedores colocados"); await page.evaluate(() => kioClose());
});
