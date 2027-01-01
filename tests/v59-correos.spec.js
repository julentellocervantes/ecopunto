// v59 · Avisos y resúmenes por correo: que digan lo mismo que la app, no se repitan y cada uno elija los suyos
const { test, expect } = require("@playwright/test");
const fs = require("fs"), path = require("path");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");
const DIR = "../supabase/functions/correo-avisos/", D = 864e5;
const calculo = () => import(DIR + "calculo.mjs"), rep = () => import(DIR + "reparto.mjs");
const unaVez = info => test.skip(info.project.name !== "escritorio", "no depende de la pantalla");

/** Una organización con la forma que devuelve ep_correo_trabajo */
const org = (o = {}) => ({ tipo: "dia", org: "o1", nombre: "Hotel Ejemplo", grupos: ["Cocina", "Pisos"], zonas: ["Cocina", "Pisos", "Bar"], plural: "Departamentos",
  gente: [{ id: "u1", email: "jefa@ejemplo.com", token: "11111111-1111-4111-8111-111111111111", avisos: true, semana: true, mes: true }],
  xs: {}, mapa: [], recs: [], ges: [], biz: {}, equipos: [], inc: [], ...o });
/** Azar repetible */
const dado = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9E3779B9 | 0, (s >>> 0) / 4294967296);
function alAzar(n, ahora) {
  const r = dado(n + 7), de = L => L[Math.floor(r() * L.length)], T = ["papel", "envases", "vidrio", "organico", "resto", "pilas", "electronica", "bombillas", "aceite"], Z = ["Cocina", "Pisos", "Bar"], recs = [], iso = t => new Date(t).toISOString().slice(0, 10);
  const largo = de([5, 20, 60, 200]), quieto = de([0, 0, 1, 4, 12]);
  for (const t of T) { if (r() < .25) continue; const cada = de([1, 1, 2, 7, 10, 30]); for (let d = quieto + r() * cada; d < largo; d += cada * (.7 + r() * .6)) recs.push([Math.round((ahora - d * D) / 1000), de(["Cocina", "Pisos"]), de(Z), t, 1 + Math.round(r() * 90) / 10, false]); }
  const f = d => iso(ahora + d * D), ges = Array.from({ length: Math.floor(r() * 4) }, (_, i) => ({ id: "g" + i, f: f(-Math.floor(r() * 300)), t: de(T), kg: 10, g: de(["Reciclajes Ñu", "Gestora 2"]), n: r() < .6 ? "A" + i : "" }));
  return org({ recs, ges, xs: { neg: { s: de(["hosteleria", "tienda", "oficina", ""]), n: de(["hotel", "panaderia", ""]), off: [] }, ex: r() < .5 ? ["aceite"] : [], cf: r() < .3 ? { dias: 6 } : {} },
    biz: { aud: { q: de(["", "gestor", "ayto", "mixto"]), f: r() < .5 ? f(Math.floor(r() * 45)) : "", tasa: r() < .5 ? new Date(ahora).getFullYear() : 0, gs: r() < .6 ? { "gestora 2": { n: "Gestora 2", a: r() < .5 ? "G-1" : "", v: f(Math.floor(r() * 130) - 80) } } : {}, ...(r() < .5 ? { des: { f: f(-Math.floor(r() * 400)), m: ["compra"] } } : {}) } },
    mapa: r() < .6 ? [{ id: "p0", n: "Planta baja", it: T.slice(0, 5).map((t, i) => ({ id: "b" + i, t, n: "Cubo " + i, z: r() < .5 ? de(Z) : "", e: r() < .3 ? 3 : 0 })) }] : [],
    equipos: r() < .5 ? [{ tipo: "portatil", bor: r() < .5 }] : [], inc: Array.from({ length: Math.floor(r() * 3) }, (_, i) => ({ id: "inc" + i, ts: Math.round((ahora - r() * 9 * D) / 1000), kind: de(["lleno", "roto", "mal"]), tipo: de(T.slice(0, 5)), bin: r() < .5 ? "Cubo " + Math.floor(r() * 5) : "", zona: de(Z) })) });
}
/** Los mismos datos, dentro de la app: qué avisa la campana y cómo está la carpeta */
const enLaApp = o => {
  CFG.sec = o.xs.neg.s; CFG.neg = o.xs.neg.n; CFG.dias = (o.xs.cf || {}).dias || 0; EXTRA.forEach(k => { if (TON.includes(k) && !o.xs.ex.includes(k)) TON.splice(TON.indexOf(k), 1); }); tonAdd(o.xs.ex);
  recs = o.recs.map(([ts, clase, zona, tipo, kg], i) => ({ id: "r" + i, ts: ts * 1000, clase, zona, tipo, kg })).sort((a, b) => b.ts - a.ts); CLASES = o.grupos; ZONAS = o.zonas; DIASQ.k = CERQ.k = "";
  GES = o.ges; BIZ = Object.assign({}, BIZ0, o.biz); INV = o.equipos.map((e, i) => ({ id: "e" + i, ...e })); mapLoad(); MAP = mpFix({ pl: o.mapa }); incLoad(); INC = o.inc.map(x => ({ ...x, cid: x.id, ts: x.ts * 1000, closed: 0, note: "" }));
  parado(); const L = avList().filter(x => ["full", "inc", "parado"].includes(x.k) || x.k === "carpeta" && !/^etq:/.test(x.id));
  return { av: L.flatMap(x => /^ts:/.test(x.id) ? x.id.slice(3).split(",") : [x.k === "parado" ? "parado" : x.id]).sort(), carpeta: cpData().L.map(x => x.id + ":" + x.e) };
};

/* La app cuenta el día de la última recogida en hora universal y el correo, en la de aquí: solo cambia el número del final */
const sinDia = L => L.map(x => x.replace(/^([bt]:.*):\d+$/, "$1")).sort();

test("los avisos y la carpeta del correo son los de la app, con organizaciones muy distintas", async ({ page }, info) => {
  unaVez(info); test.setTimeout(120000); const { prepara, avisos, carpeta } = await calculo(), vistos = new Set();
  await abrirEmpresa(page, { extra: { ep_plan: { id: "corporativo", ini: "2026-01-01" }, ep_al: { full: true, idle: false, reto: false } } });
  for (let i = 0; i < 60; i++) {
    const ahora = Date.now(), o = alAzar(i, ahora), app = await page.evaluate(enLaApp, o), C = prepara(o, ahora);
    // Lo que el correo hace a propósito distinto: un segundo aviso de los contratos la última semana, dos fechas más y callar tras un mes sin anotar
    const mios = avisos(C, true).filter(x => !x.id.startsWith("fe:")).map(x => x.k === "parado" ? "parado" : x.id.replace(/^(cp:con:.*:\d{4}-\d\d-\d\d):7$/, "$1")).sort(), d = o.recs.length ? (ahora / 1000 - Math.max(...o.recs.map(r => r[0]))) / 86400 : 0;
    expect(sinDia(mios), `organización ${i}`).toEqual(sinDia(app.av.filter(x => x !== "parado" || d <= 28))); expect(carpeta(C).L.map(x => x.id + ":" + x.e), `carpeta ${i}`).toEqual(app.carpeta); mios.forEach(x => vistos.add(x.split(":")[0]));
  }
  expect([...vistos].sort()).toEqual(["b", "cp", "i", "parado", "pel", "t"]); // y se han probado todos
});

test("lo que sabe de cada residuo es lo de la app", async ({ page }, info) => {
  unaVez(info); const { saca, texto, ARCHIVO } = require("../scripts/correo-datos.js"); await page.goto("/index.html"); await page.waitForFunction(() => document.readyState === "complete");
  expect(fs.readFileSync(ARCHIVO, "utf8"), "Ejecuta: node scripts/correo-datos.js").toBe(texto(await page.evaluate(saca)));
});

test("cada resumen sale su día, de semana y mes completos y a la hora de España", async ({}, info) => {
  unaVez(info); const { reparto } = await rep(), { prepara, resumen, local } = await calculo(), s = t => Date.parse(t) / 1000;
  expect(new Date(local(Date.parse("2026-07-01T22:30:00Z"))).toISOString()).toBe("2026-07-02T00:30:00.000Z"); expect(new Date(local(Date.parse("2026-12-01T22:30:00Z"))).toISOString()).toBe("2026-12-01T23:30:00.000Z");
  const recs = [["2026-11-20T10:00+01:00", 5], ["2026-12-13T23:50+01:00", 4], ["2026-12-14T00:10+01:00", 10], ["2026-12-20T23:50+01:00", 30], ["2026-12-21T00:10+01:00", 7], ["2026-12-31T23:50+01:00", 1], ["2027-01-01T00:10+01:00", 9]].map(([t, kg], i) => [s(t), "Cocina", "Cocina", i === 2 ? "resto" : "papel", kg, false]);
  const claves = (dia, o = {}) => reparto(org({ recs: recs.filter(r => r[0] < s(dia)), ...o }), Date.parse(dia)).flatMap(m => m.claves).filter(c => /^(sem|mes):/.test(c));
  expect(claves("2026-12-21T08:05+01:00")).toEqual(["sem:2026-12-14"]); expect(claves("2026-12-24T08:05+01:00")).toEqual([]); // el jueves ya no
  expect(claves("2027-01-01T08:05+01:00")).toEqual(["mes:2026-12"]); expect(claves("2027-01-04T08:05+01:00")).toEqual(["sem:2026-12-28", "mes:2026-12"]);
  expect(claves("2026-12-21T08:05+01:00", { gente: [{ id: "u", email: "a@b.es", token: "t", avisos: true, semana: false, mes: true }] })).toEqual([]);
  expect(claves("2027-02-15T08:05+01:00")).toEqual([]); // más de un mes sin anotar: no se insiste
  const C = prepara(org({ recs }), Date.parse("2026-12-21T08:05+01:00")), S = resumen({ ...C, recs: C.recs.filter(r => r.ts < C.ya) }, "semana");
  expect([S.kg, S.n, S.sep, S.periodo]).toEqual([40, 2, 75, "del 14 al 20 de diciembre"]);
  const M = resumen(prepara(org({ recs }), Date.parse("2027-01-01T08:05+01:00")), "mes"); expect([M.kg, M.periodo]).toEqual([52, "diciembre de 2026"]);
});

test("el correo no deja pasar lo que escribe quien solo tiene el código, ni lo ya mandado", async ({}, info) => {
  unaVez(info); const { reparto } = await rep(), ahora = Date.parse("2026-12-30T12:00+01:00"), ts = ahora / 1000 - 600;
  const o = org({ tipo: "incidencia", nombre: 'Bar <b>"Ñ"</b>', mapa: [{ id: "p", n: "Planta", it: [{ id: "b", t: "papel", n: "Azul <1>", z: "" }] }], recs: [[ts - 90000, "Cocina", "Cocina", "papel", 3, false]],
    inc: [{ id: "a", ts, kind: "lleno", tipo: "papel", bin: "Entra en http://malo.example", zona: "http://malo.example" }, { id: "b", ts, kind: "roto", tipo: "papel", bin: "Azul <1>", zona: "Cocina" }] });
  const [m] = reparto(o, ahora); expect(m.claves).toEqual(["i:a", "i:b"]); const c = m.escribe(m.claves);
  expect(c.html + c.text + c.asunto).not.toContain("malo.example"); expect(c.html).toContain("Azul &lt;1&gt;, roto"); expect(c.html).not.toContain("<b>"); expect(c.text).toContain("Papel y cartón, lleno");
  const uno = m.escribe(["i:b"]); expect(uno.asunto).toBe('Azul <1>, roto · Bar <b>"Ñ"</b>'); expect(uno.html).not.toContain("Papel y cartón"); expect(uno.html).toContain("correos.html?t=11111111-1111-4111-8111-111111111111");
  // el número del aviso también lo pone quien avisa: solo se enlaza si tiene la forma de los nuestros
  const lleno = id => reparto({ ...o, inc: [{ ...o.inc[0], id }] }, ahora)[0].escribe(["i:" + id]).text; expect(lleno("imx3k9a1bc")).toContain("Anotar que está vaciado: https://julentellocervantes.github.io/ecopunto/?aviso=i%3Aimx3k9a1bc"); expect(lleno("llama al 600")).toContain("?avisos=1");
  // si ya se ha recogido, no hay de qué avisar
  expect(reparto({ ...o, inc: [o.inc[0]].map(i => ({ ...i, zona: "Cocina" })), recs: [[ts + 60, "Cocina", "Cocina", "papel", 3, false]] }, ahora)).toEqual([]);
});

test("el resumen es corto y empieza por lo urgente, y el primer correo se presenta", async ({}, info) => {
  unaVez(info); const { reparto } = await rep(), ahora = Date.parse("2026-12-28T09:00+01:00"), h = d => Math.round((ahora - d * D) / 1000), recs = Array.from({ length: 30 }, (_, d) => [h(d + 1), "Cocina", "Cocina", "papel", 5, false]);
  recs.push([h(200), "Cocina", "Cocina", "pilas", 1, false]);
  const o = org({ recs, inc: [{ id: "imx3k9a1bc", ts: h(0) - 600, kind: "lleno", tipo: "papel", bin: "", zona: "Cocina" }], biz: { aud: { q: "gestor", f: "2027-01-15" } } }), m = reparto(o, ahora).find(x => x.claves[0].startsWith("sem:")), c = m.escribe(m.claves, true), en = t => { const i = c.text.indexOf(t); expect(i, t).toBeGreaterThan(-1); return i; };
  expect(en("Por atender")).toBeLessThan(en("kg en 7 recogidas")); expect(en("kg en 7 recogidas")).toBeLessThan(en("El objetivo es"));
  en("días guardado. El máximo son 6 meses"); // un plazo pasado ya no sale en las fechas: tiene que estar arriba
  expect(c.html).toContain("Es tu primer correo de EcoPunto"); expect(c.text).toContain("No es spam"); expect(m.escribe(m.claves, false).html).not.toContain("primer correo");
});

test("si el mismo día tocan avisos y resumen, llega un solo correo", async ({}, info) => {
  unaVez(info); const { reparto } = await rep(), h = (t, d) => Math.round((Date.parse(t) - d * D) / 1000), G = org().gente[0];
  const o = (t, g = {}) => org({ recs: Array.from({ length: 70 }, (_, d) => [h(t, d + 1), "Cocina", "Cocina", "papel", 5, false]), gente: [{ ...G, ...g }], inc: [{ id: "imx3k9a1bc", ts: h(t, 0) - 600, kind: "lleno", tipo: "papel", bin: "", zona: "Cocina" }],
    biz: { aud: { q: "gestor", f: "2027-01-10", gs: { "gestora nu": { n: "Gestora Ñu", a: "1", v: "2027-01-12" } } } } });
  const L = "2026-12-28T09:00+01:00", avisos = ["i:imx3k9a1bc", "cp:aud:2027-01-10:30", "cp:con:gestora nu:2027-01-12"]; let M = reparto(o(L), Date.parse(L)); expect(M.map(m => m.claves)).toEqual([["sem:2026-12-21", ...avisos]]);
  const c = M[0].escribe(M[0].claves); for (const x of ["Papel y cartón, lleno", "Auditoría de residuos", "Contrato con Gestora Ñu"]) expect(c.text.split(x).length, x).toBe(2); expect(c.text).not.toContain("Próximas fechas"); expect(c.asunto).toContain("Vuestra semana");
  // un aviso ya mandado sigue por atender si no se ha resuelto; un papel ya avisado vuelve a las fechas
  const c2 = M[0].escribe(["sem:2026-12-21"]).text; expect(c2).toContain("Papel y cartón, lleno"); expect(c2.indexOf("Auditoría de residuos")).toBeGreaterThan(c2.indexOf("Próximas fechas"));
  // con el resumen ya mandado, solo los avisos; y sin querer avisos, solo el resumen
  expect(M[0].escribe(["i:imx3k9a1bc"]).asunto).toBe("Papel y cartón, lleno · Hotel Ejemplo"); expect(reparto(o(L, { ya: ["sem:2026-12-21"] }), Date.parse(L)).map(m => m.claves)).toEqual([avisos]); expect(reparto(o(L, { avisos: false }), Date.parse(L)).map(m => m.claves)).toEqual([["sem:2026-12-21"]]);
  // el día 1 con el de la semana ya mandado: los avisos van en el del mes
  const V = "2027-01-01T09:00+01:00"; M = reparto(o(V, { ya: ["sem:2026-12-21"] }), Date.parse(V)); expect(M.length).toBe(1); expect(M[0].claves.slice(0, 2)).toEqual(["mes:2026-12", "i:imx3k9a1bc"]);
});

const JEFA = { email: "jefa@ejemplo.com", password: "clave-larga-1" }, ANA = { email: "ana@ejemplo.com", password: "clave-larga-2" };
const nube = context => nubeFalsa(context, { cuentas: [JEFA, ANA], orgs: [{ code: "HOTEL1", name: "Hotel Ejemplo", duenos: [JEFA.email], equipo: [ANA.email], plan: "empresa", plan_status: "active" }] });
const entra = async (page, c) => { await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} }); await page.goto("/index.html?org=HOTEL1"); await page.waitForFunction(() => document.readyState === "complete" && ORG && ORG.acc);
  if (c) { await page.evaluate(() => cuEntrar({ cta: true })); await page.fill("#cue", c.email); await page.fill("#cup", c.password); await page.click("#cub"); await page.waitForFunction(() => ORG && ORG.role); } };

const jefa = async page => { await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} }); await page.goto("/index.html?entrar=1"); await page.fill("#cue", JEFA.email); await page.fill("#cup", JEFA.password); await page.click("#cub");
  await page.waitForFunction(() => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && ORG.role === "responsable" && !document.querySelector(".xdlg")); };

test("quien es responsable elige sus correos desde la campana y pide uno de muestra", async ({ page, context }) => {
  const err = vigilar(page), N = await nube(context); await jefa(page);
  await page.evaluate(() => avOpen()); await page.click("#avco"); const d = page.locator(".xdlg"); await expect(d).toContainText(JEFA.email);
  for (const k of ["avisos", "semana", "mes"]) await expect(d.locator("#co-" + k)).toBeChecked();
  await d.locator("#co-semana").uncheck(); await expect.poll(() => N.pedidas("ep_correo_set")).toEqual([{ p_code: "HOTEL1", p_avisos: true, p_semana: false, p_mes: true }]);
  await d.locator("#coya").click(); await expect.poll(() => N.pedidas("ep_correo_prueba").length).toBe(1); await expect(d.locator("#coya")).toBeDisabled();
  expect(await d.evaluate(x => x.scrollWidth - x.clientWidth)).toBeLessThanOrEqual(0);
  // y desde el enlace del correo se llega aquí, con lo elegido
  await page.goto("/index.html?correos=1"); await expect(page.locator("#co-avisos")).toBeChecked(); await expect(page.locator("#co-semana")).not.toBeChecked(); expect(page.url()).not.toContain("correos"); await sinErrores(err);
});

test("el botón del aviso abre ese contenedor, listo para anotarlo", async ({ page, context }) => {
  const err = vigilar(page), N = await nube(context), ts = new Date(Date.now() - 6e5).toISOString(), inc = (cid, x) => ({ id: cid, cid, ts, kind: "lleno", tipo: "papel", bin: "Azul", zona: "Pisos", note: "", closed: null, ...x });
  N.mapa = { pl: [{ id: "p0", n: "Planta baja", it: [{ id: "b1", t: "papel", n: "Azul", z: "Pisos", x: 10, y: 10 }] }] }; N.inc = [inc("iaaaaaaa"), inc("ibbbbbbb", { closed: ts }), inc("iccccccc", { kind: "roto" })];
  // sin haber entrado: se pide la cuenta y después se llega al contenedor
  await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
  await page.goto("/index.html?aviso=i%3Aiaaaaaaa"); await page.waitForFunction(() => document.readyState === "complete"); await page.goto("/index.html?entrar=1"); await page.fill("#cue", JEFA.email); await page.fill("#cup", JEFA.password); await page.click("#cub");
  await expect(page.locator("#ql")).toBeVisible({ timeout: 20000 }); await expect(page.locator("#qz")).toHaveText("Azul · Pisos"); expect(page.url()).not.toContain("aviso");
  await page.goto("/index.html?aviso=b%3Ap0%3Ab1%3A20000"); await expect(page.locator("#qz")).toHaveText("Azul · Pisos"); await expect(page.locator("#ql")).toBeVisible();
  // resuelto por otra persona, y lo que no es un «lleno»
  await page.goto("/index.html?aviso=i%3Aibbbbbbb"); await expect(page.locator("body")).toContainText("Ese contenedor ya está al día"); await expect(page.locator("#ql")).toBeHidden();
  await page.goto("/index.html?aviso=i%3Aiccccccc"); await expect(page.locator(".xdlg")).toContainText("Avisos"); await sinErrores(err);
});

test("a quien anota no se le ofrecen, y sin cuenta se explica", async ({ page, context }) => {
  const err = vigilar(page); await nube(context); await entra(page);
  await page.evaluate(() => { avOpen(); }); await expect(page.locator(".xdlg")).toBeVisible(); await expect(page.locator("#avco")).toHaveCount(0);
  await page.evaluate(() => coOpen()); await expect(page.locator("#cob")).toHaveText("Entrar con mi cuenta"); await page.evaluate(() => xDlgClose(true));
  await entra(page, ANA); await page.evaluate(() => coOpen()); await expect(page.locator("#coz")).toContainText("quien es responsable"); await sinErrores(err);
});

test("la baja desde el correo pide confirmar y dice si el enlace no vale", async ({ page, context }) => {
  const err = vigilar(page), N = await nube(context), T = "22222222-2222-4222-8222-222222222222"; N.baja = T;
  await page.goto("/correos.html?t=" + T); expect(N.pedidas("ep_correo_baja")).toEqual([]); await page.click("#baja"); await expect(page.locator("#tit")).toHaveText("Hecho"); expect(N.pedidas("ep_correo_baja")).toEqual([{ p_token: T }]);
  await page.goto("/correos.html?t=33333333-3333-4333-8333-333333333333"); await page.click("#baja"); await expect(page.locator("#tit")).toHaveText("Ese enlace ya no vale");
  await page.goto("/correos.html"); await expect(page.locator("#baja")).toBeHidden(); await expect(page.locator("#tit")).toHaveText("Ese enlace no está completo"); await sinErrores(err);
});
