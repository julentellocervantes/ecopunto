// v50 · Residuos por su código LER, residuos peligrosos (plazo y etiqueta) y papeles que dan todos la misma cifra
const { test, expect } = require("@playwright/test");
const fs = require("fs"), path = require("path");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

const DIA = 864e5, hace = d => new Date(Date.now() - d * DIA), iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const EX = ["metal", "neumaticos", "ler130208", "ler160107", "ler150202", "ler160504"];
const TALLER = { v: 1, tp: "emp", nombre: "Taller Prueba", sec: "taller", neg: "coches", ex: EX, zonas: ["Taller", "Almacén"], grupos: ["Taller", "Recepción"] };
const rec = (id, d, tipo, kg, mas) => ({ id: id + "x", ts: hace(d).setHours(11, 0, 0, 0), tipo, kg, clase: "Taller", zona: "Taller", ...mas });
const taller = (page, extra = {}) => abrirEmpresa(page, { extra: { ep_cfg: TALLER, ep_plan: { id: "empresa", ini: iso(hace(200)) }, ep_biz: { pers: 14, aud: { q: "gestor" } }, ...extra } });

test("el alta de un taller trae sus residuos con código, y se anotan con el mismo gesto", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page);
  await page.evaluate(() => openOnb()); await page.fill("#obn", "Talleres Ruiz");
  await page.locator("#obsec button", { hasText: "Taller" }).click(); await page.selectOption("#obneg", "coches");
  await page.click("#obf"); await page.click("#obf"); await page.click("#obf");
  await page.waitForFunction(() => typeof TON !== "undefined" && CFG.nombre === "Talleres Ruiz");
  expect(await page.evaluate(() => TON)).toEqual(expect.arrayContaining(["ler130208", "ler160107", "ler160601", "neumaticos"]));
  // «Resto» sigue siendo el último, y el buscador pone ejemplos del taller y sabe dónde van
  expect(await page.evaluate(() => TON[TON.length - 1])).toBe("resto");
  await expect(page.locator("#ex .chip").first()).toHaveText("aceite de motor");
  expect(await page.evaluate(() => EJ.map(x => classify(x)).filter(r => r && !r.amb && !TON.includes(r.id)))).toEqual([]);
  await page.locator('#w-quick .qt button[data-k="ler130208"]').click();
  await page.locator("#w-quick .qkg").fill("18"); await page.locator("#w-quick .qsv").click();
  await expect.poll(() => page.evaluate(() => recs.length && [recs[0].tipo, recs[0].kg])).toEqual(["ler130208", 18]);
  await sinErrores(err);
});

test("un residuo que no está se añade por su nombre o su código, y ahí se queda", async ({ page }) => {
  const err = vigilar(page); await taller(page);
  await page.evaluate(() => openCfg());
  await page.fill("#cfmq", "trapos con aceite");
  await expect(page.locator("#cfmr [data-c]").first()).toContainText("15 02 02*");
  await page.fill("#cfmq", "12 01 13"); await page.locator('#cfmr [data-c="120113"]').click();
  await page.fill("#cfmn", "Restos de soldadura"); await page.selectOption("#cfmd", "rec"); await page.click("#cfmok");
  await Promise.all([page.waitForEvent("load"), page.click("#cfsv")]);
  await page.waitForFunction(() => typeof TON !== "undefined" && TON.includes("ler120113"));
  expect(await page.evaluate(() => [T.ler120113.n, ESG.ler120113[0], ESG.ler120113[2], EXTRA.includes("ler120113")])).toEqual(["Restos de soldadura", "12 01 13", "rec", true]);
  await expect(page.locator('#w-quick .qt button[data-k="ler120113"]')).toHaveCount(1);
  await sinErrores(err);
});

test("el listado del gestor con códigos que la app no conocía crea sus residuos", async ({ page }) => {
  const err = vigilar(page); await taller(page);
  await page.evaluate(() => { tab(3); setView("ges"); gImpAbrir(); });
  const csv = "Fecha;Código LER;Descripción;Kg;Nº DI;Gestor\n03/02/2026;13 05 02*;LODOS DEL SEPARADOR;340;DI-1;Residuos Centro\n04/02/2026;130208;Aceite usado;410;DI-2;Residuos Centro\n";
  await page.setInputFiles("#gimpf", { name: "gestor.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.locator(".gimpres .gi-ok")).toHaveText("2 nuevas"); await page.click("#gimpok");
  expect(await page.evaluate(() => GES.map(g => [g.t, T[g.t].n, g.l, g.kg]))).toEqual([["ler130208", "Aceite de motor usado", "13 02 08*", 410], ["ler130502", "Lodos del separador", "13 05 02*", 340]]);
  expect(await page.evaluate(() => DIR_PEL.includes("ler130502"))).toBe(true);
  await sinErrores(err);
});

test("un código que ya no existe lo dice al registrar la entrega, con el que lo sustituye", async ({ page }) => {
  await taller(page); await page.evaluate(() => { tab(3); setView("ges"); });
  await page.fill("#gf", "2026-12-15"); await page.fill("#gler", "20 01 33"); await page.locator("#gler").blur();
  await expect(page.locator("#glerh")).toContainText("20 01 42*");
  await page.fill("#gler", "160107"); await page.locator("#gler").blur();
  await expect(page.locator("#glerh")).toContainText("Peligroso"); await expect(page.locator("#gler")).toHaveValue("16 01 07*"); await expect(page.locator("#gt")).toHaveValue("ler160107");
});

test("residuo peligroso: avisa antes de los seis meses, se entrega desde el aviso y la carpeta queda al día", async ({ page }) => {
  const err = vigilar(page);
  await taller(page, { ep_recs: [rec("a", 2, "resto", 4), rec("b", 40, "ler160107", 9), rec("c", 165, "ler160107", 12)] });
  const avisos = () => page.evaluate(() => avList().filter(a => /^pel:/.test(a.id)).map(a => a.t + " " + a.d));
  expect(await avisos()).toEqual([expect.stringMatching(/^Filtros de aceite Hay que entregarlo al gestor antes del /)]);
  await page.evaluate(() => { tab(3); setView("dir"); });
  await expect(page.locator('[data-cp="pel"]')).toHaveClass(/cp-ojo/);
  // lo que ya dice la carpeta no se repite en «Qué hacer ahora», que está al lado
  await expect(page.locator("#diracc")).not.toContainText("Filtros de aceite");
  await page.evaluate(() => auAct({ au: "pel", t: "ler160107" }));
  await expect(page.locator("#gt")).toHaveValue("ler160107");
  await page.fill("#gk", "21"); await page.fill("#gg", "Aceites Ejemplo S. L."); await page.fill("#gn", "DI-7"); await page.click("#gadd");
  expect(await avisos()).toEqual([]);
  await page.evaluate(() => setView("dir")); await expect(page.locator('[data-cp="pel"]')).toHaveClass(/cp-ok/);
  await sinErrores(err);
});

test("pasados los seis meses lo dice, y la fecha tope es la misma en el aviso, la carpeta y el calendario", async ({ page }) => {
  await taller(page, { ep_recs: [rec("a", 200, "ler150202", 6), rec("b", 170, "ler130208", 60)] });
  const r = await page.evaluate(() => { const P = cpPelig(), f = d => d.toLocaleDateString("es-ES"); return { av: avList().filter(a => /^pel:/.test(a.id)).map(a => a.d), P: P.map(x => [x.n, f(x.b)]), fe: cpFechas().filter(x => /^pel-/.test(x.id)).map(x => f(x.d)), e: cpData().L.find(x => x.id === "pel").e }; });
  expect(r.av[0]).toMatch(/^Lleva \d+ días guardado/); expect(r.e).toBe("falta");
  expect(r.P.map(x => x[0])).toEqual(["Trapos y absorbentes sucios", "Aceite de motor usado"]);
  // la vencida ya no es una fecha futura del calendario; la otra coincide
  expect(r.fe).toEqual([r.P[1][1]]);
  // del 31 de agosto al 28 de febrero, no al 3 de marzo
  expect(await page.evaluate(() => { const d = pelTope(new Date(2026, 7, 31, 18)); return [d.getMonth(), d.getDate()]; })).toEqual([1, 28]);
});

test("con el ayuntamiento y residuos peligrosos, la carpeta pide también el gestor autorizado", async ({ page }) => {
  const CL = { v: 1, tp: "emp", nombre: "Clínica Ejemplo", sec: "clinica", neg: "dental", ex: ["sanitario"], zonas: ["Consulta"], grupos: ["Consulta"] };
  await abrirEmpresa(page, { extra: { ep_cfg: CL, ep_plan: { id: "empresa", ini: iso(hace(60)) }, ep_biz: { pers: 6, aud: { q: "ayto" } }, ep_recs: [rec("a", 20, "sanitario", 2), rec("b", 3, "papel", 4)] } });
  const ids = () => page.evaluate(() => cpData().L.map(x => x.id));
  expect(await ids()).toEqual(expect.arrayContaining(["gst", "tas", "pro", "etq", "pel"])); expect(await ids()).not.toContain("ent");
  // y una oficina que solo separa lo de siempre, no
  await page.evaluate(() => { recs = recs.filter(r => r.tipo === "papel"); tonQuita(["sanitario"]); }); expect(await ids()).not.toContain("gst");
});

test("la etiqueta de cada bidón sale con su código, sus peligros y desde cuándo se guarda", async ({ page }) => {
  const err = vigilar(page); await page.addInitScript(() => { window.print = () => { window.IMPRESO = document.getElementById("printv").innerHTML; }; });
  await taller(page, { ep_recs: [rec("a", 30, "ler130208", 90), rec("b", 12, "ler160107", 9)] });
  await page.evaluate(() => { tab(3); setView("dir"); });
  await expect(page.locator('[data-cp="etq"]')).not.toHaveClass(/cp-ok/); await page.locator('[data-cp="etq"] button').click();
  await expect(page.locator(".rpl > li").filter({ hasText: "Aceite de motor usado" }).locator("[data-on]")).toBeChecked();
  await page.fill("#rprs", "Taller Prueba S. L."); await page.fill("#rpdi", "Calle Mayor 1, Getafe"); await page.fill("#rpte", "910000000"); await page.click("#rpok");
  await expect.poll(() => page.evaluate(() => (window.IMPRESO || "").split('class="rpe"').length - 1)).toBe(2);
  const h = await page.evaluate(() => window.IMPRESO); for (const t of ["13 02 08*", "16 01 07*", "Taller Prueba S. L.", "HP"]) expect(h).toContain(t);
  await page.evaluate(() => { try { xDlgClose(true); } catch (e) {} setView("dir"); }); await expect(page.locator('[data-cp="etq"]')).toHaveClass(/cp-ok/);
  await sinErrores(err);
});

test("el informe anual, ESG y el cuadre con el gestor cuentan lo mismo", async ({ page }) => {
  const err = vigilar(page), y = new Date().getFullYear(), en = (m, d) => new Date(y, m, d, 11).getTime(), f = (m, d) => iso(new Date(y, m, d, 11)), R = (id, ts, tipo, kg) => ({ id: id + "x", ts, tipo, kg, clase: "Taller", zona: "Taller" });
  // en enero hay que poder pasar esta prueba: todo cabe en los primeros días del año
  await taller(page, {
    ep_recs: [R("a", en(0, 1), "ler130208", 100), R("b", en(0, 1), "ler150202", 20), R("c", en(0, 1), "papel", 50), R("d", en(0, 1), "resto", 30)].concat(new Date() > new Date(y, 0, 4) ? [R("e", en(0, 3), "ler130208", 40)] : []),
    ep_ges: [{ id: "g1", f: f(0, 2), t: "ler130208", kg: 104, g: "Aceites Ejemplo", n: "DI-1", o: "" }]
  });
  const r = await page.evaluate(y => { const G = anGri(y), E = v9Esg(String(y)); return { G, E: [E.div, E.by.eli, E.haz], F: gCuFilas(String(y), v => v, v => Math.round(v)) }; }, y);
  // un trapo con aceite va aparte del resto, pero se elimina
  expect([r.G.div, r.G.eli, r.G.haz]).toEqual(r.E); expect(r.G.eli).toBe(50); expect(r.G.he).toBe(20);
  const c = Object.fromEntries(r.F[0].map((k, i) => [k, r.F.find(x => x[0] === "Aceite de motor usado")[i]]));
  expect([c["Anotado hasta la última entrega (kg)"], c["Según el gestor (kg)"], c["Diferencia (kg)"], c["Diferencia (%)"], c.Estado]).toEqual([100, 104, 4, 4, "Cuadra"]);
  const [x] = await Promise.all([page.waitForEvent("download"), page.evaluate(y => anXLSX(y), y)]);
  const t = fs.readFileSync(await x.path(), "utf8"); for (const s of ["Peligrosos destinados a eliminación (kg)", "13 02 08*"]) expect(t).toContain(s);
  await sinErrores(err);
});

test("sin báscula, los kilos por bolsa se ajustan con lo que certifica el gestor", async ({ page }) => {
  const err = vigilar(page), R = (id, d, tipo, kg, est) => rec(id, d, tipo, kg, { est }), g = (id, d, t, kg) => ({ id, f: iso(hace(d)), t, kg, g: "Residuos Centro", n: "DI-" + id, o: "" });
  // papel: a ojo y se queda corto (40 → 60). envases: pesado, así que la diferencia no es de la estimación. vidrio: solo hay una entrega
  await taller(page, {
    ep_recs: [R("a", 70, "papel", 25, true), R("b", 40, "papel", 20, true), R("c", 30, "papel", 20, true), R("d", 70, "envases", 10), R("e", 40, "envases", 40), R("f", 40, "vidrio", 30, true)],
    ep_ges: [g("1", 60, "papel", 90), g("2", 20, "papel", 60), g("3", 60, "envases", 10), g("4", 20, "envases", 70), g("5", 20, "vidrio", 90)]
  });
  const bolsa = () => page.evaluate(() => qBolsas("papel").map(b => b[1])), antes = await bolsa();
  await page.evaluate(() => { tab(3); setView("ges"); });
  await expect(page.locator(".gcuaj li")).toHaveCount(1); await expect(page.locator(".gcuaj li")).toContainText("+50 %");
  await page.click("#gcuajb"); await expect(page.locator(".gcuaj")).toHaveCount(0);
  const ahora = await bolsa(); antes.forEach((k, i) => expect(ahora[i] / k).toBeCloseTo(1.5, 1));
  // lo anotado no cambia, y con esas mismas entregas no se vuelve a corregir
  expect(await page.evaluate(() => [recs.filter(r => r.tipo === "papel").reduce((a, r) => a + r.kg, 0), gCuAj("papel")])).toEqual([65, 0]);
  await page.reload(); await page.waitForFunction(() => typeof qBolsas === "function" && typeof TON !== "undefined"); expect(await bolsa()).toEqual(ahora);
  await sinErrores(err);
});

test("al volver a abrir la app en Gestores o ESG, la vista sale completa", async ({ page }) => {
  const err = vigilar(page); await taller(page, { ep_recs: [rec("a", 2, "papel", 4), rec("b", 3, "ler130208", 30)] });
  const lee = v => page.evaluate(v => [document.querySelector("#p4").dataset.v === v, v !== "ges" || document.querySelectorAll("#gt option").length > 6 && !!document.querySelector("#gf").value, [...document.querySelectorAll("#p4 button")].filter(b => b.offsetParent).map(b => b.textContent.trim())], v);
  for (const v of ["ges", "esg"]) {
    await page.evaluate(v => { tab(3); setView(v); }, v); await page.waitForTimeout(150); const antes = await lee(v);
    await page.reload(); await page.waitForFunction(() => document.readyState === "complete");
    await expect.poll(() => lee(v)).toEqual(antes); expect(antes.slice(0, 2)).toEqual([true, true]);
  }
  await sinErrores(err);
});

test("el reto automático del mes no pide generar más residuos peligrosos", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-03T10:00:00") });
  const R = (id, tipo, kg, clase = "Taller") => ({ id: id + "x", ts: new Date("2026-11-17T11:00:00").getTime(), tipo, kg, clase, zona: "Taller" });
  await taller(page, { ep_recs: [R("a", "ler160504", 1), R("b", "neumaticos", 8), R("c", "envases", 12), R("d", "papel", 30, "Recepción"), R("e", "resto", 50)] });
  await page.evaluate(() => { XS.retos = []; auSave(Object.assign(auCfg(), { reto: 1, rm: "" })); auReto(); });
  expect(await page.evaluate(() => XS.retos.map(r => r.t))).toEqual(["envases"]);
});

test("la base de datos acepta todos los tipos de la app y cualquier código LER", () => {
  const sql = fs.readFileSync(path.join(__dirname, "../supabase/v50_residuos_ler.sql"), "utf8"), base = fs.readFileSync(path.join(__dirname, "../supabase/ecopunto_supabase.sql"), "utf8");
  for (const s of [sql, base]) { expect(s).toContain("^ler[0-9]{6}$"); for (const t of ["papel", "sanitario", "escombros", "neumaticos", "animal", "aceite", "resto"]) expect(s).toContain(`'${t}'`); }
});
