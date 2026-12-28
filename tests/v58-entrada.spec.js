// v58.4 · La entrada en 3D y la web más corta
const fs = require("fs"), path = require("path");
const { test, expect } = require("@playwright/test");
const { vigilar, sinErrores, con3d } = require("./ayuda");
test.use({ deviceScaleFactor: 1 });
const RAIZ = path.join(__dirname, "..");
const abre = async page => { await page.addInitScript(() => sessionStorage.setItem("ep_intro", "1")); await page.goto("/index.html"); };

test("la entrada enseña la calle en 3D, pasa de un negocio a otro y se para con el alta abierta", async ({ page }) => {
  await con3d(page); const err = vigilar(page); await abre(page);
  await expect(page.locator("#bvc.on canvas")).toBeVisible({ timeout: 30000 });
  expect(await page.evaluate(() => ENT.a.conts.map(c => c.k).join(" ") === ENT.L[0].c)).toBe(true);
  await page.evaluate(() => { ENT.i = 1; ENT.a.pon(entDatos(ENT.L[1])); });
  expect(await page.evaluate(() => ENT.a.conts.map(c => c.k).join(" ") === ENT.L[1].c)).toBe(true);
  // todos los negocios y residuos que se enseñan tienen su modelo
  expect(await page.evaluate(() => ENT.L.filter(s => !NEG3[s.neg] || s.c.split(" ").some(k => !T[k]) || [...s.cae, ...s.va].some(k => !s.c.split(" ").includes(k))).length)).toBe(0);
  await page.click("#enter2"); await expect(page.locator("#onb")).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!ENT.a)).toBe(false);
  await sinErrores(err);
});

test("sin tarjeta gráfica quedan los contenedores dibujados y los botones funcionan", async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; });
  const err = vigilar(page); await abre(page);
  await expect(page.locator("#bvc .bvd .o3")).toHaveCount(5); await expect(page.locator("#bvc canvas")).toHaveCount(0);
  await page.click("#wcu"); await expect(page.locator("#cuc")).toBeVisible();
  await sinErrores(err);
});

test("los botones de la entrada se ven sin desplazar y nada se sale de la pantalla", async ({ page }) => {
  await abre(page);
  for (const [w, h] of [[360, 640], [390, 664], [820, 1180], [844, 390], [1024, 700], [1366, 768]]) {
    await page.setViewportSize({ width: w, height: h });
    const r = await page.evaluate(() => { const b = s => document.querySelector(s).getBoundingClientRect(); return [b("#wcu").bottom - innerHeight, wl.scrollWidth - innerWidth, b(".bvh p").bottom - b("#enter2").top]; });
    expect(r[0], `${w}×${h}: «Entrar» no se ve`).toBeLessThanOrEqual(0); expect(r[1], `${w}×${h}: se sale`).toBeLessThanOrEqual(0);
    if (w !== 844) expect(r[2], `${w}×${h}: el texto pisa los botones`).toBeLessThanOrEqual(0);
  }
});

for (const [l, t] of [["en", ["What EcoPunto is", "Your hotel"]], ["ca", ["Què és EcoPunto", "El vostre hotel"]], ["eu", ["Zer da EcoPunto", "Zuen hotela"]]]) {
  test(`la entrada está entera en ${l}, también el rótulo`, async ({ page }) => {
    await page.addInitScript(l => localStorage.setItem("ep_lang", l), l); await abre(page);
    await expect(page.locator("#wl .bvf a")).toHaveText(t[0]);
    expect(await page.evaluate(() => cpTr(ENT.L[0].t))).toBe(t[1]);
    const es = ["Pedir el piloto gratis", "Con el código del equipo, su QR o vuestra cuenta.", "30 días, sin tarjeta. Uno por empresa."];
    for (const x of es) await expect(page.locator("#wl")).not.toContainText(x);
  });
}

test("web: ningún vídeo se repite en la portada y no sobra ninguno en la carpeta", async ({ page }) => {
  await page.goto("/web/");
  const v = await page.$$eval("video", V => V.map(x => x.getAttribute("src").replace("video/", "")));
  expect(new Set(v).size).toBe(v.length);
  expect(fs.readdirSync(path.join(RAIZ, "web/video")).filter(f => f.endsWith(".mp4")).sort()).toEqual([...v].sort());
});

test("web: la calculadora está cerrada y un enlace a ella la abre", async ({ page }) => {
  await page.goto("/web/"); await expect(page.locator("#cp")).toBeHidden();
  await page.goto("/web/#calcula"); await page.evaluate(() => { location.hash = "#planes"; location.hash = "#calcula"; });
  await expect(page.locator("#cp")).toBeVisible();
  for (const w of [360, 390, 820, 1366]) { await page.setViewportSize({ width: w, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(w)).toBeLessThanOrEqual(0); }
});
