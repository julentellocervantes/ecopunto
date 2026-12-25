// v56.0.1: fallos encontrados al repasar la app entera: datos que se perdían al enviarse, permisos y archivos del gestor.
const { test, expect } = require("@playwright/test");
const { nubeFalsa } = require("./nube"), { abrirEmpresa, vigilar, sinErrores } = require("./ayuda");
const JEFA = { email: "marta@hotel.es", password: "clave-larga-1" }, LEO = { email: "leo@correo.es", password: "clave-larga-2" };
const HOTEL = (mas = {}) => ({ code: "HOTEL234", name: "Hotel Prueba", duenos: [JEFA.email], plan: "empresa", plan_status: "active", ...mas });
const listo = page => page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.code && ORG.acc);
const entra = async (page, q) => {
  await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
  await page.goto("/index.html?entrar=1");
  if (q) { await page.fill("#cue", q.email); await page.fill("#cup", q.password); await page.click("#cub"); }
  else { await page.fill("#cuc", "HOTEL234"); await page.press("#cuc", "Enter"); }
  await listo(page); await page.waitForTimeout(400);
};
/** Una llamada del servidor que tarda, o que falla, las veces que se diga */
const tarda = (page, fn, ms, veces = 99) => page.route(`**/rpc/${fn}`, async r => { if (r.request().method() !== "OPTIONS" && veces-- > 0) await new Promise(o => setTimeout(o, ms)); await r.fallback(); });
const falla = (page, fn, status, json, veces = 1) => page.route(`**/rpc/${fn}`, r => r.request().method() !== "OPTIONS" && veces-- > 0
  ? r.fulfill({ status, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(json) }) : r.fallback());
const anota = (page, kg) => page.evaluate(kg => cloudAdd({ ts: Date.now(), clase: "Cocina", zona: "Planta baja", tipo: "papel", kg }), kg);

test.describe("en una organización compartida", () => {
  test("lo recién anotado no desaparece si se estaba actualizando la lista", async ({ page, context }) => {
    const err = vigilar(page); await nubeFalsa(context, { orgs: [HOTEL()] }); await entra(page);
    // la respuesta sale del servidor antes de guardar la recogida y llega después
    let n = 0; await page.route("**/rpc/ep_records", async r => { if (r.request().method() === "OPTIONS" || n++) return r.fallback(); await new Promise(o => setTimeout(o, 900)); await r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: "[]" }); });
    await page.evaluate(() => { window.VISTO = []; const r = refreshViews; refreshViews = function () { VISTO.push(recs.length); return r.apply(this, arguments); }; });
    await page.evaluate(() => { pull(); }); await anota(page, 7);
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => recs.map(r => r.kg))).toEqual([7]); expect(await page.evaluate(() => VISTO.includes(0))).toBe(false); await sinErrores(err);
  });

  test("dos recogidas seguidas se envían las dos", async ({ page, context }) => {
    const N = await nubeFalsa(context, { orgs: [HOTEL()] }); await entra(page); await tarda(page, "ep_add", 500);
    await page.evaluate(() => { const it = kg => ({ ts: Date.now(), clase: "Cocina", zona: "Planta baja", tipo: "papel", kg }); return Promise.all([cloudAdd(it(1)), new Promise(o => setTimeout(o, 150)).then(() => cloudAdd(it(2)))]); });
    expect(await page.evaluate(() => Q().length)).toBe(0);
    expect(N.recs.HOTEL234.map(r => r.kg).sort()).toEqual([1, 2]);
  });

  test("si el servidor falla un momento, la recogida espera y no se tira", async ({ page, context }) => {
    const N = await nubeFalsa(context, { orgs: [HOTEL()] }); await entra(page);
    await falla(page, "ep_add", 500, { code: "57014", message: "canceling statement due to statement timeout" });
    await anota(page, 3); expect(await page.evaluate(() => Q().length)).toBe(1);
    await page.evaluate(() => flush()); expect(await page.evaluate(() => Q().length)).toBe(0); expect(N.recs.HOTEL234.map(r => r.kg)).toEqual([3]);
  });

  test("lo que el servidor no admite sí se quita de la cola, y se dice", async ({ page, context }) => {
    await nubeFalsa(context, { orgs: [HOTEL()] }); await entra(page);
    await falla(page, "ep_add", 400, { code: "22023", message: "Zona no válida: Sótano" });
    await page.evaluate(() => { window.AV = []; const t = toast; toast = m => { AV.push(m); t(m); }; }); await anota(page, 3);
    expect(await page.evaluate(() => Q().length)).toBe(0); expect(await page.evaluate(() => AV.join("|"))).toContain("Zona no válida");
    expect(await page.evaluate(() => AV.join("|"))).not.toContain("Guardado para todos");
  });

  test("deshacer mientras se envía también lo borra en el servidor", async ({ page, context }) => {
    const N = await nubeFalsa(context, { cuentas: [JEFA], orgs: [HOTEL()] }); await entra(page, JEFA); await tarda(page, "ep_add", 500);
    await page.route("**/rpc/ep_delete", async r => { if (r.request().method() !== "OPTIONS") { const id = JSON.parse(r.request().postData()).p_id; N.recs.HOTEL234 = N.recs.HOTEL234.filter(x => x.id !== id); } await r.fallback(); });
    await page.evaluate(async () => { cloudAdd({ ts: Date.now(), clase: "Cocina", zona: "Planta baja", tipo: "papel", kg: 8 }); await new Promise(o => setTimeout(o, 150)); await enfUndo(); await pull(); });
    await page.waitForTimeout(300); expect(N.recs.HOTEL234).toEqual([]); expect(await page.evaluate(() => [recs.length, Q().length])).toEqual([0, 0]);
  });

  test("sin conexión, quien no es responsable puede deshacer lo que acaba de anotar", async ({ page, context }) => {
    await nubeFalsa(context, { orgs: [HOTEL()] }); await entra(page); await page.route("**/rpc/ep_add", r => r.abort());
    await anota(page, 9); await page.click("#epundo .euu"); await page.waitForTimeout(200);
    expect(await page.evaluate(() => [recs.length, Q().length])).toEqual([0, 0]);
    // con conexión ya está en el servidor: se dice quién puede borrarla, sin un botón que no hace nada
    await page.unroute("**/rpc/ep_add"); await anota(page, 4); await expect(page.locator("#epundo")).toContainText("pide a quien lleva"); await expect(page.locator("#epundo .euu")).toHaveCount(0);
  });

  test("un equipo cambiado mientras se enviaba conserva el último cambio", async ({ page, context }) => {
    const N = await nubeFalsa(context, { cuentas: [JEFA], orgs: [HOTEL()] }); await entra(page, JEFA); await tarda(page, "ep_inv_put", 400);
    await page.evaluate(async () => { const it = { id: "i1", mod: "Portátil" }; invSave(it); await new Promise(o => setTimeout(o, 100)); it.mod = "Portátil de caja"; invSave(it); await new Promise(o => setTimeout(o, 1500)); await invFlush(); });
    expect(N.pedidas("ep_inv_put").map(d => d.p_data.mod)).toEqual(["Portátil", "Portátil de caja"]); expect(await page.evaluate(() => IQ().length)).toBe(0);
  });

  test("una cifra cambiada mientras se guardaba también llega", async ({ page, context }) => {
    const N = await nubeFalsa(context, { cuentas: [JEFA], orgs: [HOTEL()] }); await entra(page, JEFA); await page.waitForFunction(() => ITM.ok.biz && !ITM.busy); await tarda(page, "ep_items_put", 500);
    await page.evaluate(async () => { BIZ.pers = 11; const p = itmPush("biz"); await new Promise(o => setTimeout(o, 150)); BIZ.pers = 12; await p; await itmPush("biz"); });
    expect(N.items.HOTEL234.biz.biz.pers).toBe(12);
  });

  test("quien no puede anotar lo sabe, y no se le dice que está guardado", async ({ page, context }) => {
    const N = await nubeFalsa(context, { orgs: [HOTEL({ perms: { anotar: "responsables" } })] }); await entra(page);
    await page.evaluate(() => { window.AV = []; const t = toast; toast = m => { AV.push(m); t(m); }; });
    // con el QR de un contenedor, con el formulario de Anotar, con el de Inicio y al cerrar el día
    await page.evaluate(() => { openQL({ t: "papel", z: "Planta baja", l: 30, n: "Papelera" }); QF = 1; document.querySelector("#qg").value = "Cocina"; document.querySelector("#qok").click(); closeQL(); });
    await page.evaluate(() => { tab(1); document.querySelector("#rk").value = "4"; document.querySelector("#radd").click(); });
    await page.evaluate(() => { tab(0); const f = document.querySelector("#w-quick"); f.querySelector(".qkg").value = "5"; f.querySelector(".qsv").click(); });
    await page.evaluate(() => { CD.k = cdClave(cd0(Date.now()), "Cocina"); CD.L = [{ k: "papel", kg: 6, on: true, z: "Planta baja" }]; return cdCierra(); });
    await page.waitForTimeout(300); const av = await page.evaluate(() => AV);
    expect(av.filter(x => /Guardado|cerrado/.test(x))).toEqual([]); expect(av.filter(x => /solo los responsables/.test(x)).length).toBe(4);
    expect(await page.evaluate(() => [recs.length, Q().length, cdMarca(cd0(Date.now()), "Cocina")])).toEqual([0, 0, 0]); expect(N.pedidas("ep_add")).toEqual([]);
  });

  test("sin conexión al abrir, quien tiene cuenta sigue pudiendo anotar", async ({ page, context }) => {
    await nubeFalsa(context, { cuentas: [JEFA, LEO], orgs: [HOTEL({ equipo: [LEO.email], perms: { anotar: "cuenta" } })] }); await entra(page, JEFA);
    expect(await page.evaluate(() => eqPuedeAnotar())).toBe(true);
    await page.route("**/rest/v1/**", r => r.abort()); await page.reload(); await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && syncOff);
    expect(await page.evaluate(() => eqPuedeAnotar())).toBe(true);
  });
});

test.describe("archivos del gestor y del histórico", () => {
  const lee = (page, f) => page.evaluate(f);
  test("en un Excel, 1.234 toneladas son 1.234 kg", async ({ page }) => {
    await abrirEmpresa(page);
    const r = await lee(page, async () => { const b = xlsx([{ n: "R", rows: [["Fecha", "Residuo", "Toneladas"], [46100, "Papel y cartón", 1.234], [46101, "Vidrio", 12.5]] }]); return (await gImpLeer(new File([b], "r.xlsx"))).map(x => x.kg); });
    expect(r).toEqual([1234, 12500]);
    const k = await lee(page, async () => { const b = xlsx([{ n: "R", rows: [["Fecha", "Residuo", "Kg"], [46100, "Papel y cartón", 1.234], [46101, "Vidrio", 1234], [46102, "Vidrio", "1.234,5"]] }]); return (await gImpLeer(new File([b], "r.xlsx"))).map(x => x.kg); });
    expect(k).toEqual([1.23, 1234, 1234.5]);
  });

  test("un CSV guardado por Excel en Windows se lee con sus tildes", async ({ page }) => {
    await abrirEmpresa(page);
    const r = await lee(page, async () => { const u = s => Uint8Array.from(s, c => c.charCodeAt(0)); const t = "Fecha;Descripción;Kilos;Nº albarán\r\n03/02/2026;Tóner;1.234,5;A-1\r\n"; return (await gImpLeer(new File([u(t)], "r.csv"))).map(x => [x.f, x.t, x.desc, x.kg, x.n]); });
    expect(r).toEqual([["2026-02-03", "toner", "Tóner", 1234.5, "A-1"]]);
  });

  test("al importar el histórico, «1.234,5» son mil doscientos kilos y «3.500» son tres y medio", async ({ page }) => {
    await abrirEmpresa(page);
    const r = await lee(page, () => v9CsvRecs("fecha;departamento;zona;tipo;kg\n2026-02-03;IT;Planta 1;Papel y cartón;1.234,5\n2026-02-04;IT;Planta 1;Papel y cartón;3,5\n").ok.map(x => x.kg));
    expect(r).toEqual([1234.5, 3.5]);
    expect(await lee(page, () => v9CsvRecs("fecha,departamento,zona,tipo,kg\n2026-02-03,IT,Planta 1,Papel y cartón,3.500\n").ok.map(x => x.kg))).toEqual([3.5]);
  });

  test("el histórico también admite tildes de Windows y una fecha imposible no pasa", async ({ page }) => {
    await abrirEmpresa(page);
    await page.evaluate(() => v9Data());
    await page.setInputFiles("#v9csv", { name: "h.csv", mimeType: "text/csv", buffer: Buffer.from("fecha;departamento;zona;tipo;kg\n2026-02-03;IT;Almacén;Papel y cartón;2\n31/02/2026;IT;Almacén;Vidrio;2\n", "latin1") });
    await expect(page.locator("#v9csvo")).toContainText("1 registros listos"); await page.click("#v9csvgo");
    await page.waitForFunction(() => recs.length === 1); expect(await page.evaluate(() => [recs[0].zona, recs[0].tipo])).toEqual(["Almacén", "papel"]);
    expect(await page.evaluate(() => [gImpDate("31/13/2026"), gImpDate("30/02/2026"), gImpDate("28/02/2026")])).toEqual(["", "", "2026-02-28"]);
  });

  test("un CSV con tabuladores también se lee", async ({ page }) => {
    await abrirEmpresa(page);
    expect(await lee(page, () => v9CsvParse("Fecha\tResiduo\tKg\n2026-02-03\tPapel, cartón\t3,5\n"))).toEqual([["Fecha", "Residuo", "Kg"], ["2026-02-03", "Papel, cartón", "3,5"]]);
  });
});

test("en el panel, quien lleva varias organizaciones puede pasar a la que tiene el plan", async ({ page, context }) => {
  await nubeFalsa(context, { cuentas: [JEFA], orgs: [HOTEL({ code: "TIENDA23", name: "Tienda" }), HOTEL()] });
  await page.route("**/rpc/ep_admin_overview", r => { if (r.request().method() === "OPTIONS") return r.fallback(); const c = JSON.parse(r.request().postData()).p_code, h = { "access-control-allow-origin": "*" };
    return c === "TIENDA23" ? r.fulfill({ status: 402, headers: h, contentType: "application/json", body: JSON.stringify({ code: "PT402", message: "El panel entra con el plan Empresa" }) })
      : r.fulfill({ status: 200, headers: h, contentType: "application/json", body: JSON.stringify({ org: { code: c, name: "Hotel Prueba", perms: {} }, records: 3, kg: 12, devices: 0, admins: [] }) }); });
  await page.goto("/admin.html"); await page.fill("#le", JEFA.email); await page.fill("#lp", JEFA.password); await page.click("#lgo");
  await expect(page.locator("#noorg h1")).toContainText("plan Empresa"); await page.click('[data-otra="HOTEL234"]');
  await expect(page.locator("#panel")).toBeVisible(); await expect(page.locator("#noorg")).toBeHidden(); await expect(page.locator("#ocode")).toHaveText("HOTEL234");
});
