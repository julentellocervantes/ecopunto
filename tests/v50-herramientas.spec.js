// v50 · Las dos herramientas gratuitas de la web: buscador de códigos LER y etiqueta de residuo peligroso
const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const { vigilar, sinErrores } = require("./ayuda");

const LISTA = "/web/codigos-ler.html", ETIQUETA = "/web/etiqueta-residuo-peligroso.html";
const cabe = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const accesible = async page => { const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze(); expect(r.violations.map(v => v.id + ": " + v.nodes[0].html.slice(0, 120))).toEqual([]); };

test("el código de un residuo sale por su nombre de cada día, por su número o desde un enlace", async ({ page }) => {
  const err = vigilar(page); await page.goto(LISTA);
  const primero = page.locator("#lr li b").first();
  for (const [q, c] of [["trapos con aceite", "15 02 02*"], ["palés", "15 01 03"], ["aceite de freír", "20 01 25"], ["16 01 07", "16 01 07*"], ["TÓNER", "08 03 18"]]) { await page.fill("#lq", q); await expect(primero, q).toHaveText(c); }
  await page.fill("#lq", "zzzz"); await expect(page.locator("#lr")).toContainText("no sale");
  // los códigos de pilas cambiaron el 9 de diciembre de 2026
  await page.fill("#lq", "20 01 33"); await expect(page.locator("#lr .av")).toContainText("se retiró"); await expect(primero).toHaveText("20 01 42*");
  await page.goto(LISTA + "?q=disolvente"); await expect(page.locator("#lq")).toHaveValue("disolvente"); await expect(primero).toBeVisible();
  await page.goto(LISTA + "#c130208"); await expect(page.locator("#c130208")).toBeInViewport();
  expect(await cabe(page)).toBe(true); await sinErrores(err);
});

test("la lista entera está en la página para quien llega desde un buscador", async ({ request }) => {
  const t = await (await request.get(LISTA)).text();
  expect((t.match(/ id="c\d{6}"/g) || []).length).toBe(880);
  expect(t).toContain('<link rel="canonical"'); expect(await (await request.get("/sitemap.xml")).text()).toContain("codigos-ler.html");
});

test("la etiqueta se rellena, se ve antes de imprimir y sale tantas veces como bidones", async ({ page }) => {
  const err = vigilar(page); await page.addInitScript(() => { window.print = () => { window.IMPRESO = document.getElementById("printv").innerHTML; }; });
  await page.goto(ETIQUETA);
  await page.fill("#eq", "aceite de motor"); await page.locator("#er [data-c]").first().click();
  await expect(page.locator("#eq")).toHaveValue(/^13 02 0\d\*$/); expect(await page.locator("[name=hp]:checked").count()).toBeGreaterThan(0);
  await page.fill("#ep", "Taller Ejemplo S. L."); await page.fill("#ed", "2026-08-31");
  await expect(page.locator("#ev")).toContainText("Taller Ejemplo S. L."); await expect(page.locator("#ev")).toContainText("28/02/2027");
  await page.selectOption("#ec", "4").catch(() => page.fill("#ec", "4")); await page.click("#eo");
  expect(await page.evaluate(() => IMPRESO.split('class="rpe"').length - 1)).toBe(4);
  // los datos de la empresa se quedan en este navegador para la próxima; borrarlos es un botón
  await page.goto(ETIQUETA + "?ler=160107"); await expect(page.locator("#ep")).toHaveValue("Taller Ejemplo S. L."); await expect(page.locator("#eq")).toHaveValue("16 01 07*");
  await page.click("#eb"); await expect(page.locator("#ep")).toHaveValue(""); expect(await page.evaluate(() => localStorage.getItem("ecopunto_etiqueta"))).toBeNull();
  expect(await cabe(page)).toBe(true); await sinErrores(err);
});

test("las dos se pueden usar con teclado y lector de pantalla", async ({ page }) => {
  await page.goto(LISTA + "?q=pilas"); await accesible(page); await page.goto(ETIQUETA + "?ler=130208"); await accesible(page);
});
