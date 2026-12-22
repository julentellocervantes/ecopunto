const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const fs = require("fs");
const os = require("os");
const path = require("path");

test("crear sedes y compararlas en Balance", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("sed"); });
  await page.click("#sedcfg");
  await page.fill("#sdn0", "Madrid");
  await page.fill("#sdp0", "20");
  await page.click("#sdadd");
  await page.fill("#sdn1", "Bilbao");
  await page.click("#sdok");
  await expect.poll(() => page.evaluate(() => XS.sedes.map(s => s.n).join(","))).toBe("Madrid,Bilbao");
  // la primera se queda con las zonas de siempre y la segunda nace con las suyas
  expect(await page.evaluate(() => XS.sedes.map(s => s.z.join()))).toEqual(["Planta baja,Planta 1,Almacén", "Planta baja · Bilbao,Planta 1 · Bilbao,Almacén · Bilbao"]);
  expect(await page.evaluate(() => ZONAS.length)).toBe(6);
  await expect(page.locator("#sedb .sdrow")).toHaveCount(2);
  // una zona que cambia de sede: se quita de una y se le da a la otra, sin perder lo anotado en ella
  await page.click("#sedcfg");
  await page.locator("#sdl .sdc").nth(0).locator("summary").click();
  await page.locator('#sdl .sdc').nth(0).locator('[data-zq="Almacén"]').click();
  await page.locator('.sdsin [data-zs="Almacén"]').selectOption({ label: "Bilbao" });
  await page.click("#sdok");
  await expect.poll(() => page.evaluate(() => XS.sedes[1].z.includes("Almacén") && !XS.sedes[0].z.includes("Almacén"))).toBe(true);
  expect(await page.evaluate(() => ZONAS.length)).toBe(6);
  await sinErrores(err);
});

test("crear un reto con premio y verlo en Inicio", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  /* el piloto automático crea el reto del mes: se apaga para crear uno a mano */
  await page.evaluate(() => { auSave(Object.assign(auCfg(), { reto: false })); XS.retos = XS.retos.filter(r => !r.auto); retEdit(); });
  await page.fill("#rtn", "Reto de papel");
  await page.selectOption("#rtm", "kg"); // de entrada propone la mejor separación, que es de todos los residuos
  await page.selectOption("#rtt", "papel");
  await page.fill("#rtp", "Desayuno");
  await page.click("#rtok");
  await expect.poll(() => page.evaluate(() => XS.retos.length)).toBe(1);
  await page.evaluate(() => tab(0));
  await expect(page.locator("#w-reto")).toContainText("Reto de papel");
  await expect(page.locator("#w-reto")).toContainText("Desayuno");
  await sinErrores(err);
});

test("avisos: campana con contador y diálogo accesible", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => avRun());
  await expect(page.locator("#hav")).toHaveClass(/has/);
  await page.click("#hav");
  const dlg = page.locator(".xdlg");
  await expect(dlg).toBeVisible();
  await expect(dlg).toHaveAttribute("aria-modal", "true");
  await page.keyboard.press("Escape");
  await expect(dlg).toHaveCount(0);
  await expect(page.locator("#hav")).toBeFocused();
  await sinErrores(err);
});

test("lee los datos de distintos albaranes", async ({ page }) => {
  await abrirEmpresa(page);
  const r = await page.evaluate(() => [
    albParse("TRANSPORTES Y RECICLAJES LEVANTE SA\nDocumento de identificación nº DI-46-2026-001234\nFecha de entrega: 15-11-26\nCódigo LER: 16 02 14\nCantidad: 0,35 t"),
    albParse("Gestor: Tóner Verde S.L.U.\nAlbarán 7781\n2 de diciembre de 2026\nCartuchos de tóner 080318\nPeso 12,5 kg"),
    albParse("Recogido por: Ecopilas\nRef. 99-AB\n01/10/2026\nPilas y acumuladores LER 20 01 33*\nPeso bruto 9 kg\nPeso neto 7,2 kg")
  ]);
  expect(r[0]).toMatchObject({ f: "2026-11-15", kg: 350, ler: "16 02 14", t: "electronica", n: "DI-46-2026-001234" });
  expect(r[1]).toMatchObject({ f: "2026-12-02", kg: 12.5, t: "toner", n: "7781", g: "Tóner Verde S.L.U." });
  expect(r[2]).toMatchObject({ f: "2026-10-01", kg: 7.2, t: "pilas", n: "99-AB", g: "Ecopilas" });
});

test("foto del albarán: rellena la entrega", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio", "La lectura real se prueba una vez");
  test.setTimeout(120000);
  const err = vigilar(page);
  await abrirEmpresa(page);
  const png = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 1200; c.height = 800; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 1200, 800); x.fillStyle = "#111"; x.font = "32px Arial";
    ["Gestor autorizado: Reciclajes del Norte S.L.", "Albarán Nº: ALB-2026/0457", "Fecha: 03/12/2026", "Residuo: Papel y cartón LER 20 01 01", "Peso neto: 1.200 kg"].forEach((l, i) => x.fillText(l, 60, 120 + i * 80)); return c.toDataURL("image/png"); });
  const foto = path.join(os.tmpdir(), "ecopunto-albaran-" + Date.now() + ".png");
  fs.writeFileSync(foto, Buffer.from(png.split(",")[1], "base64"));
  await page.evaluate(() => { tab(3); setView("ges"); });
  await page.waitForSelector("#albph", { state: "attached" });
  await page.setInputFiles("#albph", foto);
  await expect(page.locator("#albst")).toContainText(/rellenado/, { timeout: 100000 });
  expect(await page.inputValue("#gk")).toBe("1200");
  expect(await page.inputValue("#gf")).toBe("2026-12-03");
  expect(await page.inputValue("#gler")).toBe("20 01 01");
  // el aviso dice que lo leído queda «en verde»: tiene que verse, también en la lista de residuos
  const borde = (q) => page.locator(q).evaluate((e) => { const x = document.createElement("canvas").getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 1, 1); x.fillStyle = getComputedStyle(e).borderTopColor; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; });
  await page.evaluate(() => document.activeElement.blur());
  for (const q of ["#gk", "#gler", "#gt"]) await expect.poll(async () => { const [r, g, b] = await borde(q); return g > r + 40 && g > b + 25; }, q).toBe(true);
  await page.click("#gadd");
  expect(await page.evaluate(() => [GES.length, GES[0].l, GES[0].g])).toEqual([1, "20 01 01", "Reciclajes del Norte S.L."]);
  await sinErrores(err);
});

test("informe anual en PDF y Excel", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("inf"); });
  await page.waitForTimeout(300); await page.evaluate(() => tbReveal("#anpdf")); // los widgets van por páginas en ordenador
  const [pdf] = await Promise.all([page.waitForEvent("download"), page.click("#anpdf")]);
  expect(pdf.suggestedFilename()).toMatch(/informe-anual-\d{4}\.pdf$/);
  const [xl] = await Promise.all([page.waitForEvent("download"), page.click("#anxls")]);
  expect(xl.suggestedFilename()).toMatch(/\.xlsx$/);
  const buf = fs.readFileSync(await xl.path());
  expect(buf.slice(0, 2).toString()).toBe("PK");
  expect(buf.includes(Buffer.from("xl/worksheets/sheet1.xml"))).toBe(true);
  await sinErrores(err);
});
