// v55: la app y la web comparten marca (css/marca.css): mismo logo, cabeceras con tapa y botones con el mismo canto.
const { test, expect } = require("@playwright/test");
const { abrirEmpresa, vigilar } = require("./ayuda");

const logo = (page, sel) => page.locator(sel).first().evaluate(b => ({ svg: b.querySelector("svg.lgm").innerHTML, rotulo: b.querySelector(".wm").textContent }));
const contraste = (page, sel, texto) => page.evaluate(([sel, texto]) => {
  const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const luz = c => { x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const [r, g, b] = [...x.getImageData(0, 0, 1, 1).data].map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const b = document.querySelector(sel), t = texto ? document.querySelector(texto) : b, [a, c] = [luz(getComputedStyle(b).backgroundColor), luz(getComputedStyle(t).color)].sort((p, q) => q - p);
  return (a + .05) / (c + .05);
}, [sel, texto]);

test("la app y la web llevan el mismo logo", async ({ page }) => {
  await abrirEmpresa(page); const app = await logo(page, "aside .brand");
  for (const u of ["/web/index.html", "/web/hoteles.html", "/web/codigos-ler.html", "/legal/privacidad.html"]) {
    await page.goto(u); expect(await logo(page, ".logo"), u).toEqual(app);
    await expect(page.locator('link[href*="css/marca.css"]')).toHaveCount(1);
  }
});

for (const tema of ["clarita", "noche", "contraste"]) test(`cada sección lleva su tapa y se lee bien (${tema})`, async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_th: tema } }); const colores = new Set();
  for (const [ir, sel, texto] of [["tab(0)", "#p1 .tapa", "#h0"], ["tab(1)", "#h3r"], ["tab(2)", "#h2e"], ["tab(3)", "#h4p"], ["cpAbre('carp')", "#h4p"]]) {
    await page.evaluate(ir); await expect(page.locator(sel)).toBeVisible(); await page.waitForTimeout(400);
    expect(await contraste(page, sel, texto), `${tema} ${ir}`).toBeGreaterThanOrEqual(4.5);
    colores.add(await page.locator(sel).evaluate(e => getComputedStyle(e).backgroundColor));
  }
  expect(colores.size).toBe(tema === "contraste" ? 1 : 5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(err).toEqual([]);
});

test("sin 3D, en el ordenador, el recorrido de la web pone el vídeo al lado del texto", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio");
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/web/index.html"); await expect(page.locator(".x3.no3d")).toHaveCount(1);
  for (const k of [1, 2, 3, 4, 5]) {
    const t = await page.locator(`.x3-act[data-k="${k}"] h3`).boundingBox(), v = await page.locator(`.x3-act[data-k="${k}"] .x3-media`).boundingBox();
    expect(v.x, `paso ${k}`).toBeGreaterThan(t.x + t.width - 1); expect(v.y).toBeLessThan(t.y + 400);
  }
});
