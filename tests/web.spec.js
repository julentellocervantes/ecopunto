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

test("la web pide los datos de la demo antes de enviar", async ({ page }) => {
  await page.goto("/web/#demo");
  await page.click("#dsend");
  await expect(page.locator("#derr")).not.toBeEmpty();
  await page.fill("#dn", "Ana");
  await page.fill("#do", "Oficinas Sur");
  await page.fill("#de", "ana@example.com");
  await page.check("#dok");
  await page.route("**/rest/v1/rpc/ep_demo_request", r => r.fulfill({ status: 200, contentType: "application/json", body: "null" }));
  await page.click("#dsend");
  await expect(page.locator("#dokm")).toBeVisible();
});

test("el juego de la portada reconoce el contenedor bueno y el malo", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/web/");
  const sitio = { "Lata de refresco": "env", "Botella de agua": "env", "Brik de leche": "env", "Periódico": "pap", "Caja de cartón": "pap", "Tarro de mermelada": "vid", "Botella de vino": "vid", "Corazón de manzana": "org", "Piel de plátano": "org", "Pila": "pun", "Móvil viejo": "pun" };
  const bueno = sitio[(await page.textContent("#stname")).trim()];
  expect(bueno).toBeTruthy();
  await page.click(`.bin[data-b="${bueno === "env" ? "pap" : "env"}"]`);
  await expect(page.locator("#stmsg")).toHaveClass(/bad/);
  await page.waitForTimeout(600);
  await page.click(`.bin[data-b="${bueno}"]`);
  await expect(page.locator("#stmsg")).toHaveClass(/ok/);
  await expect(page.locator("#stok")).toHaveText("1");
  await sinErrores(err);
});
