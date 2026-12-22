// v31: aviso de recogida duplicada.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

async function anotar(page, kg) { await page.fill("#rk", String(kg)); await page.click("#radd"); }

test("anotar lo mismo dos veces seguidas pregunta antes de guardar", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  const n0 = await page.evaluate(() => recs.length);
  await anotar(page, 2.5);
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n0 + 1);
  await expect(page.locator("#rdup")).toBeHidden();
  await anotar(page, "2,5");
  await expect(page.locator("#rdup")).toBeVisible();
  await expect(page.locator("#rdupt")).toContainText("Hace un momento ya se anotó lo mismo: 2,5 kg");
  await expect(page.locator("#rdupsi")).toBeFocused();
  expect(await page.evaluate(() => recs.length)).toBe(n0 + 1);
  // «No, es la misma»: no guarda y limpia los kilos
  await page.click("#rdupno");
  await expect(page.locator("#rdup")).toBeHidden();
  await expect(page.locator("#rk")).toHaveValue("");
  expect(await page.evaluate(() => recs.length)).toBe(n0 + 1);
  // «Guardar otra»: guarda
  await anotar(page, 2.5);
  await expect(page.locator("#rdup")).toBeVisible();
  await page.click("#rdupsi");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n0 + 2);
  await expect(page.locator("#rdup")).toBeHidden();
  await sinErrores(err);
});

test("con otros kilos, otro tipo o fecha pasada no pregunta", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  const n0 = await page.evaluate(() => recs.length);
  await anotar(page, 3);
  await anotar(page, 3.5);
  await expect(page.locator("#rdup")).toBeHidden();
  await page.locator("#rt button").nth(2).click();
  await anotar(page, 3);
  await expect(page.locator("#rdup")).toBeHidden();
  await page.locator("#rt button").nth(2).click();
  await page.locator("#rdt button", { hasText: "Ayer" }).click();
  await anotar(page, 3);
  await anotar(page, 3);
  await expect(page.locator("#rdup")).toBeHidden();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n0 + 5);
  await sinErrores(err);
});

test("cambiar el formulario o pulsar Escape descarta la pregunta", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await anotar(page, 4);
  await anotar(page, 4);
  await expect(page.locator("#rdup")).toBeVisible();
  await page.fill("#rk", "5");
  await expect(page.locator("#rdup")).toBeHidden();
  await anotar(page, 4);
  await expect(page.locator("#rdup")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#rdup")).toBeHidden();
  // Enter en kilos también pasa por la comprobación
  await page.fill("#rk", "4");
  await page.press("#rk", "Enter");
  await expect(page.locator("#rdup")).toBeVisible();
});

// ---------- v32: todo lo que carga la app funciona sin conexión ----------
test("v32 · cada script, estilo y librería que usa la app está en la caché sin conexión", async () => {
  const fs = require("fs"), path = require("path"), raiz = path.join(__dirname, "..");
  const h = fs.readFileSync(path.join(raiz, "index.html"), "utf8"), sw = fs.readFileSync(path.join(raiz, "sw.js"), "utf8");
  const locales = [...h.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)="([^"]+)"/g)].map(m => m[1].split("?")[0]).filter(u => !/^(https?:|data:|#)/.test(u));
  // Librerías que se cargan bajo demanda desde el código
  const js = fs.readdirSync(path.join(raiz, "js")).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(raiz, "js", f), "utf8")).join("\n");
  const bajoDemanda = [...js.matchAll(/["'](vendor\/[^"']+\.js)["']/g)].map(m => m[1]);
  const todo = [...new Set(locales.concat(bajoDemanda))].map(u => u.replace(/^\.\//, ""));
  expect(todo.length).toBeGreaterThan(40);
  // Lo que carga la página y el PDF, en la caché desde la instalación. zxing y el OCR pesan
  // mucho: el service worker los guarda la primera vez que se usan.
  const precache = locales.map(u => u.replace(/^\.\//, "")).concat(["vendor/jspdf.umd.min.js"]);
  const faltan = precache.filter(u => !sw.includes(`"${u}"`) && !sw.includes(`"./${u}"`));
  expect(faltan).toEqual([]);
  // Y existen de verdad
  expect(todo.filter(u => !fs.existsSync(path.join(raiz, u.split("?")[0])))).toEqual([]);
});

test("v32 · un departamento con nombre largo se lee entero en Anotar", async ({ page }) => {
  const G = ["Departamento de Administración y Finanzas Corporativas", "Recursos Humanos y Prevención de Riesgos", "IT"];
  await abrirEmpresa(page, { extra: { ep_cfg: { v: 1, tp: "emp", nombre: "P", zonas: ["Almacén logístico exterior junto al muelle de carga", "Recepción"], grupos: G } } });
  await page.evaluate(() => tab(1));
  const cortados = await page.evaluate(() => [...document.querySelectorAll("#rc button,#rz button")].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent));
  expect(cortados).toEqual([]);
});
