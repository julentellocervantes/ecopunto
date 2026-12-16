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
