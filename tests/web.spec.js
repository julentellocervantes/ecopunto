const { test, expect } = require("@playwright/test");
const { vigilar, sinErrores } = require("./ayuda");

const paginas = ["/web/", "/legal/privacidad.html", "/legal/condiciones.html", "/legal/encargo-tratamiento.html", "/legal/accesibilidad.html"];

for (const url of paginas) {
  test("la página " + url + " carga y sus enlaces existen", async ({ page, request }) => {
    const err = vigilar(page);
    await page.goto(url);
    await expect(page.locator("h1")).toBeVisible();
    const hrefs = await page.$$eval("a[href]", as => as.map(a => a.href).filter(h => h.startsWith(location.origin)));
    for (const h of [...new Set(hrefs.map(h => h.split("#")[0].split("?")[0]))]) {
      const r = await request.get(h);
      expect(r.status(), h).toBe(200);
    }
    await sinErrores(err);
  });
}

test("la web pide los datos de contacto antes de enviar", async ({ page }) => {
  await page.goto("/web/#contacto");
  await page.hover("#dsend"); // el ratón llega antes que el clic, como en una persona: si van en el mismo milisegundo se pierde
  await page.click("#dsend");
  await expect(page.locator("#derr")).not.toBeEmpty();
  await page.fill("#dn", "Ana");
  await page.fill("#do", "Oficinas Sur");
  await page.fill("#de", "ana@example.com");
  await page.check("#dok");
  await page.route("**/rest/v1/rpc/ep_demo_request", r => r.fulfill({ status: 200, contentType: "application/json", body: "null" }));
  await page.hover("#dsend"); // el ratón llega antes que el clic, como en una persona: si van en el mismo milisegundo se pierde
  await page.click("#dsend");
  await expect(page.locator("#dokm")).toBeVisible();
});

test("la portada enseña capturas reales, sin demo ni juego", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/web/");
  /* Portada 3D: la maqueta del edificio con una captura real de respaldo, y en la galería vídeos de la app de verdad */
  await expect(page.locator("#recorrido .x3-poster")).toHaveAttribute("src", /^img\//);
  await expect(page.locator(".x3-hero h1")).toBeVisible();
  expect(await page.locator("#recorrido .x3-media").count()).toBeGreaterThan(0);
  expect(await page.locator(".gal-g video").count()).toBeGreaterThan(0);
  await expect(page.locator("#sorter")).toHaveCount(0);
  expect(await page.$$eval("a[href]", as => as.filter(a => a.getAttribute("href").includes("demo=")).length)).toBe(0);
  const rotas = await page.$$eval("img", is => is.filter(i => !i.loading || i.complete).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
  expect(rotas).toEqual([]);
  await sinErrores(err);
});

test("la maqueta 3D de la web se puede girar, cambiar de planta y tocar", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/web/");
  const gl = await page.evaluate(() => { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")) });
  test.skip(!gl, "sin WebGL");
  await page.locator("#m3live").scrollIntoViewIfNeeded();
  await expect(page.locator("#m3live.on canvas")).toBeVisible({ timeout: 20000 });
  await page.click('.m3-floors [data-f="1"]');
  await expect(page.locator('.m3-floors [data-f="1"]')).toHaveAttribute("aria-pressed", "true");
  await page.click('.m3-zoom [data-z="+"]');
  await page.click('.m3-floors [data-f="all"]');
  await sinErrores(err);
});

test("la galería y el recorrido de la portada son todo vídeos de la app, con su póster", async ({ page, request }) => {
  await page.goto("/web/");
  expect(await page.locator(".gal-g img, #recorrido .x3-act img").count()).toBe(0);
  const vids = await page.$$eval("video", vs => vs.map(v => [v.getAttribute("src"), v.getAttribute("poster")]));
  expect(vids.length).toBeGreaterThanOrEqual(8);
  for (const [src, poster] of vids) {
    expect(poster, src + " sin póster").toBeTruthy();
    for (const u of [src, poster]) expect((await request.get("/web/" + u)).ok(), u).toBeTruthy();
  }
});
