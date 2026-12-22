// v48: lo que falló al simular cinco empresas
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const rec = (o) => Object.assign({ id: "r" + Math.random().toString(36).slice(2), clase: "IT", zona: "Planta 1", tipo: "papel", kg: 5, reuse: false, est: false }, o);
const en = (y, m, d, h = 9) => new Date(y, m, d, h).getTime();

test("la electrónica se guarda como reciclada salvo que se diga lo contrario", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await expect(page.locator("#w-quick .qre")).toBeHidden();
  await page.click('#w-quick .qt [data-k="electronica"]');
  await expect(page.locator("#w-quick .qre")).toBeVisible();
  await page.fill("#w-quick .qkg", "10");
  await page.click("#w-quick .qsv");
  expect(await page.evaluate(() => recs[0].reuse)).toBe(false);
  await page.click('#w-quick [data-re="1"]');
  await page.fill("#w-quick .qkg", "3");
  await page.click("#w-quick .qsv");
  expect(await page.evaluate(() => recs[0].reuse)).toBe(true);
  // La siguiente vuelve a empezar en «Se recicla»
  await expect(page.locator('#w-quick [data-re="0"]')).toHaveAttribute("aria-checked", "true");
  await sinErrores(err);
});

test("un QR sin código en un móvil sin organización avisa de que la empresa no lo verá", async ({ page }) => {
  const err = vigilar(page);
  await page.goto("/index.html?t=organico&z=Cocina&l=100");
  await expect(page.locator("#qsolo")).toBeVisible();
  await expect(page.locator("#qg")).toBeHidden();
  await expect(page.locator("#qok")).toHaveText("Guardar solo en este móvil");
  await page.click("#qf button:nth-child(4)");
  await page.click("#qok");
  await expect(page.locator("#toast")).toContainText("solo en este móvil");
  await sinErrores(err);
});

test("un QR con código no guarda en el móvil si aún no hay conexión con la organización", async ({ page }) => {
  await page.route(/supabase\.co/, (r) => r.abort());
  await page.goto("/index.html?t=organico&z=Cocina&l=100&o=K7P3QX");
  await expect(page.locator("#qsolo")).toBeHidden();
  await page.click("#qf button:nth-child(4)");
  await page.selectOption("#qg", { index: 1 });
  await page.click("#qok");
  await expect(page.locator("#qerr")).toContainText("Aún no he conectado");
  expect(await page.evaluate(() => recs.length)).toBe(0);
});

test("en una empresa ya configurada, el QR se guarda como siempre", async ({ page }) => {
  await abrirEmpresa(page);
  await page.goto("/index.html?t=papel&z=Almac%C3%A9n&l=30");
  await expect(page.locator("#qsolo")).toBeHidden();
  await expect(page.locator("#qok")).toHaveText("2. Guardar");
});

test("imprimir QR sin compartir avisa y lleva a compartir sin perder los contenedores", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => openCfg());
  await page.fill("#bnn", "Papelera 1");
  await page.click("#badd");
  await page.click("#bprint");
  await page.click("#bpshare");
  await expect(page.locator('[data-ob="2"]')).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => CFG.bins.map((b) => b.n))).toEqual(["Papelera 1"]);
  await sinErrores(err);
});

test("Para dirección no se abre a cero el día 1: mes anterior o todo el piloto", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 1, 9));
  const R = [3, 10, 17].map((d) => rec({ ts: en(2026, 10, d) }));
  await abrirEmpresa(page, { extra: { ep_recs: R, ep_plan: { id: "empresa", ini: "2026-10-01" } } });
  await page.evaluate(() => { tab(3); setView("dir"); });
  await expect(page.locator("#dirper")).toHaveValue("pmes");
  await expect(page.locator("#dirsum .dirkt").first()).toContainText("15 kg");
  await abrirEmpresa(page, { extra: { ep_recs: R, ep_plan: { id: "piloto", ini: "2026-11-02" } } });
  await page.evaluate(() => { tab(3); setView("dir"); });
  await expect(page.locator("#dirper")).toHaveValue("pil");
  await expect(page.locator("#dirsum .dirkt").first()).toContainText("15 kg");
});

test("los lunes no hay recogidas atrasadas falsas, pero las de verdad sí avisan", async ({ page }) => {
  const dias = [9, 10, 11, 12, 13]; // lunes a viernes
  const R = dias.map((d) => rec({ ts: en(2026, 10, d), tipo: "organico" })).reverse();
  const t = () => page.evaluate(() => avList().filter((x) => x.k === "full").length);
  await page.clock.setFixedTime(new Date(2026, 10, 16, 9)); // lunes
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  expect(await t()).toBe(0);
  await page.clock.setFixedTime(new Date(2026, 10, 18, 9)); // miércoles, sin anotar lunes ni martes
  expect(await t()).toBe(1);
  // Si abren todos los días, el lunes sí es tarde
  await page.clock.setFixedTime(new Date(2026, 10, 16, 9));
  expect(await page.evaluate(() => { CFG.dias = 7; return avList().filter((x) => x.k === "full").length; })).toBe(1);
});

test("si nadie anota en una semana, un solo aviso", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 30, 9));
  const R = ["papel", "resto", "organico", "envases"].flatMap((tipo) => [9, 10, 11, 12].map((d) => rec({ tipo, ts: en(2026, 10, d) })));
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  const L = await page.evaluate(() => avList().filter((x) => ["full", "idle", "parado"].includes(x.k) || /^ped:/.test(x.id)).map((x) => x.t));
  expect(L).toEqual(["Lleváis 18 días sin anotar"]);
});

test("el objetivo se propone en el alta y se corrige con los datos reales", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 24, 9));
  await abrirEmpresa(page);
  await page.evaluate(() => openOnb());
  await expect(page.locator("#obn")).toBeFocused(); // el foco llega 60 ms después y se llevaría lo que se escriba
  await page.fill("#obpe", "60");
  await page.locator("#obsec button", { hasText: "Hotel" }).click();
  await expect(page.locator("#obg")).toHaveValue("3000");
  await expect(page.locator("#obgr")).toHaveValue("Dirección\nIT\nComercial"); // sus grupos no se tocan
  await page.fill("#obg", "500");
  await page.fill("#obpe", "80");
  await expect(page.locator("#obg")).toHaveValue("500");
  expect(await page.evaluate(() => obCfg().ex)).toEqual(["aceite", "textil"]);
  const R = Array.from({ length: 20 }, (_, i) => rec({ ts: en(2026, 10, 3 + i), kg: 50 }));
  await abrirEmpresa(page, { extra: { ep_recs: R, ep_goal: 60 } });
  expect(await page.evaluate(() => avList().some((x) => x.t === "El objetivo del mes no encaja"))).toBe(true);
  await page.evaluate(() => auAct({ au: "meta" }));
  await page.click("#metok");
  expect(await page.evaluate(() => goal)).toBeGreaterThan(1000);
  expect(await page.evaluate(() => metaSug())).toBe(null);
});

test("los tipos opcionales no salen si no se activan, y el listado del gestor los activa", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await expect(page.locator("#w-quick .qt button")).toHaveCount(10);
  const t = await page.evaluate(() => [gImpTipo("120101", "Virutas férreas"), gImpTipo("150103", "Envases de madera"), gImpTipo("120109", "Taladrina"), gImpTipo("150202", "Trapos"), gImpTipo("", "Palets de madera")]);
  // v50 · la taladrina y los trapos con aceite tienen su propio código, y ahora su propio residuo
  expect(t).toEqual(["metal", "madera", "ler120109", "ler150202", "madera"]);
  await page.evaluate(() => { GIMP = [{ f: "2026-11-05", t: "metal", l: "12 01 01", kg: 1850, g: "Norte", n: "1", o: "x", sel: true }]; gImpAnadir(); });
  await expect(page.locator("#w-quick .qt button")).toHaveCount(11);
  await page.reload();
  await page.waitForFunction(() => typeof recs !== "undefined" && !document.getElementById("app").inert);
  await page.click('#w-quick .qt [data-k="metal"]');
  await page.fill("#w-quick .qkg", "90");
  await page.click("#w-quick .qsv");
  expect(await page.evaluate(() => [recs[0].tipo, co2(recs[0])])).toEqual(["metal", 180]);
  // En Ajustes se puede quitar
  await page.evaluate(() => openCfg());
  await expect(page.locator('#cfty input[type=checkbox][data-k="metal"]')).toBeChecked();
  await expect(page.locator('#cfty input[type=checkbox][data-k="madera"]')).not.toBeChecked();
  await sinErrores(err);
});

test("el buscador pregunta cuando solo se parece y conoce palabras de taller y hostelería", async ({ page }) => {
  await abrirEmpresa(page);
  const c = await page.evaluate(() => ["palet", "film de palet", "taladrina", "trapo con aceite", "caja de vino de madera", "tubo de hierro", "sábana vieja", "sartén"].map((w) => classify(w).id));
  expect(c).toEqual(["madera", "envases", "quimicos", "quimicos", "madera", "metal", "textil", "varios"]);
  // Una errata clara se resuelve; un parecido dudoso se pregunta sin dar destino
  await page.fill("#q", "portatli"); await page.press("#q", "Enter");
  await expect(page.locator("#out")).toContainText("Electrónica");
  await page.fill("#q", "pecina"); await page.press("#q", "Enter");
  const r = await page.evaluate(() => { const x = classify("pecina"); return x && x.fz && !fzClaro(x, "pecina"); });
  if (r) { await expect(page.locator("#out")).toContainText("¿Querías decir"); await page.click('[data-fz="0"]'); }
  await expect(page.locator("#out")).toContainText("No lo reconozco");
});
