// v58.5 · La barra de arriba en el móvil y la tableta
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
test.use({ deviceScaleFactor: 1 });
const cfg = nombre => ({ v: 1, tp: "emp", nombre, zonas: ["Local"], grupos: ["Equipo"] });
const tono = page => page.evaluate(() => document.querySelector('meta[name="theme-color"]').content);

test("el nombre de la organización se lee entero y nada se pisa ni se sale", async ({ page }) => {
  const err = vigilar(page); await page.setViewportSize({ width: 390, height: 760 });
  await abrirEmpresa(page, { extra: { ep_cfg: cfg("Hotel Miramar Costa") } });
  for (const w of [320, 390, 820]) {
    await page.setViewportSize({ width: w, height: 760 });
    const r = await page.evaluate(() => { const c = s => document.querySelector("header " + s), b = s => c(s).getBoundingClientRect(), n = c(".spn");
      return { corta: n.scrollWidth - n.clientWidth, pisa: b(".spc").right - b("#hav").left, sale: b("#hav").right - innerWidth, encima: b(".wm").bottom - b(".spn").top, alto: b(".brand").height }; });
    if (w > 320) expect(r.corta, `${w}: se corta`).toBeLessThanOrEqual(0);
    expect(r.pisa, `${w}: pisa la campana`).toBeLessThanOrEqual(0); expect(r.sale, `${w}: se sale`).toBeLessThanOrEqual(0);
    expect(r.encima, `${w}: el rótulo pisa el nombre`).toBeLessThanOrEqual(1); expect(r.alto).toBeGreaterThanOrEqual(44);
  }
  await sinErrores(err);
});

test("una organización que se llama EcoPunto no repite el nombre", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 }); await abrirEmpresa(page, { extra: { ep_cfg: cfg("EcoPunto") } });
  const r = await page.evaluate(() => [document.querySelector(".col>header .spn").getBoundingClientRect().width, document.querySelector(".col>header .wm").getBoundingClientRect().width]);
  expect(r[0]).toBeLessThanOrEqual(1); expect(r[1]).toBeGreaterThan(80);
  await page.click(".col>header .brand"); await expect(page.locator(".orov")).toBeVisible();
});

test("la conexión solo se señala cuando falta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 }); await abrirEmpresa(page);
  const pon = off => page.evaluate(off => { ORG = { name: "Pruebas S. L.", code: "PRUEBA12" }; syncOff = off; relabel(); }, off);
  const aviso = page.locator("header .hst");
  await pon(false); await expect(aviso).toBeHidden(); await expect(page.locator("#sync")).toBeHidden(); await expect(page.locator("header .wm")).toBeVisible();
  await pon(true); await expect(aviso).toBeVisible(); await expect(aviso).toHaveText("Sin conexión");
  await pon(false); await expect(aviso).toBeHidden();
});

test("la barra y la franja del móvil van del papel de cada tema; en la entrada y el ordenador, la franja es la del fondo", async ({ page }) => {
  const papel = () => page.evaluate(() => { const i = document.createElement("i"); i.style.color = document.querySelector('meta[name="theme-color"]').content; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c === getComputedStyle(document.querySelector(".col>header")).backgroundColor; });
  await page.setViewportSize({ width: 390, height: 760 });
  await page.addInitScript(() => sessionStorage.setItem("ep_intro", "1")); await page.goto("/index.html");
  await expect(page.locator("#wl")).toBeVisible(); expect(await tono(page)).toBe("#EEF2ED");
  await abrirEmpresa(page);
  for (const t of ["clarita", "noche", "contraste"]) { await page.evaluate(t => thApply(t), t); await expect.poll(papel, t).toBe(true); }
  await page.evaluate(() => thApply("clarita")); await page.setViewportSize({ width: 1366, height: 760 }); await expect.poll(() => tono(page)).toBe("#EEF2ED");
});
