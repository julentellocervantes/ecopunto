// v54.5: el día a día de quien anota
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

const H = 36e5, rec = (i, tipo, kg, clase, zona) => ({ id: "x" + i, ts: Date.now() - i * 5 * H, tipo, kg, clase, zona });
/** Doce de vidrio (casi siempre Comercial, en el almacén) y cinco de papel, con los kilos parecidos cada vez */
const RECS = [...Array(17)].map((_, i) => i % 3 === 1 && i < 15 ? rec(i + 1, "papel", 4, "IT", "Planta 1") : rec(i + 1, "vidrio", 12, i < 2 ? "Dirección" : "Comercial", "Almacén"));
const BIN = { t: "vidrio", z: "Almacén", l: 30, n: "Vidrio del almacén", k: 12, o: "" };

test("al guardar desde un QR se puede escanear el siguiente, y el departamento de esa zona ya está puesto", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_recs: RECS } });
  await page.evaluate(b => { window.__esc = 0; openScan = () => { window.__esc++; }; openQL(b); }, BIN);
  await expect(page.locator("#qg")).toHaveValue("Comercial");
  await page.locator("#qf button").nth(3).click();
  await page.click("#qok");
  const barra = page.locator("#epundo.on");
  await expect(barra).toContainText("Guardado");
  await expect(barra.locator("[data-u='1']")).toBeVisible();
  await barra.getByRole("button", { name: "Escanear otro" }).click();
  expect(await page.evaluate(() => window.__esc)).toBe(1);
  await expect(page.locator("#epundo.on")).toHaveCount(0);
  await sinErrores(err);
});

test("sin un departamento claro en esa zona, se pregunta; y el elegido en este móvil manda", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: RECS } });
  await page.evaluate(b => openQL({ ...b, z: "Planta baja" }), BIN);
  await expect(page.locator("#qg")).toHaveValue("");
  await page.evaluate(b => { closeQL(); S.set("ep_rc", "Dirección"); openQL(b); }, BIN);
  await expect(page.locator("#qg")).toHaveValue("Dirección");
});

test("Anotar: lo que más se recoge va delante y elegido, y sus kilos se ponen de un toque", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_recs: RECS } });
  await page.evaluate(() => tab(1));
  await expect(page.locator("#rt button").first()).toContainText("Vidrio");
  await expect(page.locator("#rt button").nth(1)).toContainText("Papel");
  await expect(page.locator("#rt [aria-checked=true]")).toContainText("Vidrio");
  await expect(page.locator("#rqp button")).toHaveText(["5", "10", "15", "20", "30"]);
  await page.locator("#rt button", { hasText: "Papel" }).click();
  await expect(page.locator("#rqp button")).toHaveText(["1", "2", "5", "10", "20"]);
  await page.locator("#rqp button").nth(2).click();
  await expect(page.locator("#rk")).toHaveValue("5");
  await page.click("#radd");
  expect(await page.evaluate(() => [recs[0].tipo, recs[0].kg, !!recs[0].est])).toEqual(["papel", 5, false]);
  // al anotar a mano no hay nada que escanear
  await expect(page.locator("#epundo.on")).toBeVisible();
  await expect(page.getByRole("button", { name: "Escanear otro" })).toHaveCount(0);
  await sinErrores(err);
});

test("la barra de «Guardado» no tapa la ventana que se abre después", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: RECS } });
  await page.evaluate(() => tab(1));
  await page.locator("#rqp button").first().click();
  await page.click("#radd");
  await expect(page.locator("#epundo.on")).toBeVisible();
  await page.locator(await page.locator("#tbmas").isVisible() ? "#tbmas" : "#st").click();
  await expect(page.locator("#epundo.on")).toHaveCount(0, { timeout: 1500 });
});

test("el dibujo de un botón de descarga no pisa su texto aunque ocupe dos líneas", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: RECS } });
  await page.evaluate(() => { tab(3); setView("dir"); });
  const b = page.locator("#dirpdf");
  await expect(b).toBeVisible();
  const r = await b.evaluate(e => {
    e.style.width = "150px"; e.style.flex = "none";
    const g = document.createRange(); g.selectNodeContents(e);
    const t = g.getBoundingClientRect(), c = e.getBoundingClientRect(), p = parseFloat(getComputedStyle(e).paddingLeft);
    return { hueco: t.left - c.left - p, alto: t.height };
  });
  expect(r.hueco).toBeGreaterThanOrEqual(30);
  expect(r.alto).toBeGreaterThan(30);
});

test("Últimas recogidas llena su tarjeta, sin pasarse ni moverla", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: RECS } });
  const mide = () => page.evaluate(() => {
    const w = document.querySelector('#wg>.w[data-w="last"]'), L = w.querySelectorAll(".rec"), a = w.getBoundingClientRect(), u = L[L.length - 1].getBoundingClientRect();
    return { n: L.length, alto: Math.round(a.height), libre: Math.round(a.bottom - u.bottom), fila: Math.round(u.height) };
  });
  await expect.poll(async () => { const m = await mide(); return m.n >= 12 || m.libre < m.fila + 40; }).toBe(true);
  await page.waitForTimeout(3500); // la app recoloca el tablero varias veces al abrir
  const a = await mide();
  expect(a.libre).toBeGreaterThanOrEqual(0);
  await page.evaluate(() => { home(); tbLayout("ini"); });
  await page.waitForTimeout(400);
  expect(await mide()).toEqual(a);
});
