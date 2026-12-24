// v49: comercios de muchos tipos
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const rec = (o) => Object.assign({ id: "r" + Math.random().toString(36).slice(2), clase: "IT", zona: "Planta 1", tipo: "papel", kg: 5, reuse: false, est: false }, o);
const en = (y, m, d, h = 9) => new Date(y, m, d, h).getTime();
const alta = async (page, sector, negocio, personas) => {
  await page.evaluate(() => { localStorage.setItem("ep_cfg", "null"); });
  await page.reload();
  await page.waitForFunction(() => typeof negNotas !== "undefined");
  await page.evaluate(() => openOnb());
  await expect(page.locator("#obn")).toBeFocused(); // el foco llega 60 ms después y se llevaría lo que se escriba
  await page.fill("#obn", "Prueba");
  await page.locator("#obsec button", { hasText: sector }).click();
  await page.selectOption("#obneg", negocio);
  await page.fill("#obpe", String(personas));
};

test("una carnicería de 3 personas se da de alta sin grupos ni zonas y anota sin báscula", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await alta(page, "Tienda", "carniceria", 3);
  await expect(page.locator("#almeta")).toContainText("separar el 80 %");
  await expect(page.locator("#obmini")).toBeVisible();
  await page.click("#obf");
  await expect(page.locator('[data-ob="2"]')).toBeVisible(); // se salta «Grupos y zonas»
  await page.click("#obb");
  await expect(page.locator('[data-ob="0"]')).toBeVisible();
  await page.click("#obf");
  await Promise.all([page.waitForNavigation(), page.click("#obf")]);
  await page.waitForFunction(() => typeof negNotas !== "undefined" && !document.getElementById("app").inert);
  expect(await page.evaluate(() => [CLASES, ZONAS, TON.includes("animal"), TON.includes("toner")])).toEqual([["Equipo"], ["Local"], true, false]);
  await page.evaluate(() => { document.querySelectorAll(".tour,.mvov").forEach((x) => x.remove()); });
  await expect(page.locator("#w-quick .qsel")).toBeHidden();
  await page.click('#w-quick .qt [data-k="animal"]');
  await page.locator("#w-quick [data-qb]").first().click();
  await page.locator("#w-quick [data-qb]").first().click();
  await expect(page.locator("#w-quick .qkg")).toHaveValue("36");
  await page.click("#w-quick .qsv");
  expect(await page.evaluate(() => [recs[0].tipo, recs[0].kg, recs[0].est, recs[0].clase])).toEqual(["animal", 36, true, "Equipo"]);
  expect(await page.evaluate(() => [classify("huesos de vaca").id, negNotas().includes("subproductos animales"), negNotas().includes("1.300 m²")])).toEqual(["animal", true, true]);
  await sinErrores(err);
});

test("con más personas se proponen los grupos del negocio y se puede cambiar de idea", async ({ page }) => {
  await abrirEmpresa(page);
  await alta(page, "Hotel", "restaurante", 22);
  await expect(page.locator("#obgr")).toHaveValue("Cocina\nSala\nBarra");
  await page.locator("#obsec button", { hasText: "Taller" }).click();
  await page.selectOption("#obneg", "coches");
  await expect(page.locator("#obgr")).toHaveValue("Taller\nRecepción");
  // v50 · y, en un taller, cada residuo peligroso con su código en vez de todo en «Productos químicos»
  expect(await page.evaluate(() => obCfg().ex)).toEqual(expect.arrayContaining(["metal", "neumaticos", "ler130208", "ler160107", "ler160601", "ler150202"]));
  await page.fill("#obpe", "2");
  await expect(page.locator("#obgr")).toHaveValue("Equipo");
  await page.locator("#obsec button", { hasText: "Oficina" }).click();
  await expect(page.locator("#obnegw")).toBeHidden();
  await page.fill("#obpe", "9");
  await expect(page.locator("#obgr")).toHaveValue("Oficina\nAtención al público");
});

test("escribir los kilos a mano quita la marca de estimado", async ({ page }) => {
  await abrirEmpresa(page);
  await page.click('#w-quick .qt [data-k="papel"]');
  await page.locator("#w-quick [data-qb]").first().click();
  await page.fill("#w-quick .qkg", "4");
  await page.click("#w-quick .qsv");
  expect(await page.evaluate(() => [recs[0].kg, recs[0].est])).toEqual([4, false]);
  // Al cambiar de residuo no se arrastra la estimación del anterior
  await page.locator("#w-quick [data-qb]").nth(1).click();
  await page.click('#w-quick .qt [data-k="vidrio"]');
  await expect(page.locator("#w-quick .qkg")).toHaveValue("");
});

test("un bar que cierra los lunes no tiene avisos los martes, pero sí si de verdad se retrasa", async ({ page }) => {
  const R = [];
  for (let d = 3; d <= 22; d++) if (new Date(2026, 10, d).getDay() !== 1) R.unshift(rec({ ts: en(2026, 10, d, 20), tipo: "organico" }));
  await page.clock.setFixedTime(new Date(2026, 10, 24, 10)); // martes
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  const n = () => page.evaluate(() => avList().filter((x) => x.k === "full").length);
  expect(await n()).toBe(0);
  await page.clock.setFixedTime(new Date(2026, 10, 26, 10)); // jueves, sin anotar martes ni miércoles
  expect(await n()).toBe(1);
});

test("cumplimiento: lo ocasional no resta y el listado del gestor reconoce los tipos nuevos", async ({ page }) => {
  const now = Date.now();
  await abrirEmpresa(page, { extra: { ep_plan: { id: "empresa", ini: "2026-01-10" }, ep_recs: [rec({ ts: now - 1e6 }), rec({ ts: now - 2e6, tipo: "envases" })] } });
  await page.evaluate(() => cpAbre("carp"));
  await page.locator("#cpside .cpdet summary").click();
  await expect(page.locator("#cpside .dirok2")).toContainText("2 de 4 fracciones");
  await expect(page.locator("#cpside li.oc").first()).toContainText("solo si se genera");
  expect(await page.evaluate(() => [gImpTipo("160103", "Neumáticos fuera de uso"), gImpTipo("180103", ""), gImpTipo("", "Escombros limpios"), gImpTipo("020202", "Tejidos animales")])).toEqual(["neumaticos", "sanitario", "escombros", "animal"]);
});

test("el buscador conoce palabras de comercios y plurales en medio", async ({ page }) => {
  await abrirEmpresa(page);
  expect(await page.evaluate(() => ["cajas de zapatos", "neumáticos", "tinte de pelo", "jeringuilla", "pan duro", "trapos con grasa", "huesos de pollo", "parabrisas", "sacos de harina"].map((w) => classify(w).id)))
    .toEqual(["papel", "neumaticos", "quimicos", "sanitario", "organico", "quimicos", "organico", "cristal_plano", "papel"]);
});
