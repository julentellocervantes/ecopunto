// v50 · Varios dispositivos y varias empresas: los mismos ajustes para todo el equipo y una cuenta que lleva a varios clientes
const { test, expect } = require("@playwright/test");
const { vigilar, sinErrores, datosAlta } = require("./ayuda");
const { nubeFalsa } = require("./nube");

const CUENTA = { email: "luis@ejemplo.com", password: "clave-larga-1" };
const EX = ["metal", "neumaticos", "ler130208", "ler160107", "ler160504", "ler120113"];
const TALLER = { code: "TALLR1", name: "Taller Ejemplo", duenos: [CUENTA.email], groups: ["Taller", "Recepción"], zones: ["Taller", "Almacén"], goal: 600, plan: "empresa", plan_status: "active" };
const AJUSTES = () => ({ v: 1, sedes: [], retos: [], ex: EX.slice(), mis: [{ c: "120113", n: "Restos de soldadura", p: 0, o: "rec" }], neg: { s: "taller", n: "coches", off: ["vidrio"] } });
const filas = () => [["papel", 6, 3], ["ler130208", 40, 170], ["resto", 5, 1]].map(([tipo, kg, d], i) => ({ id: "00000000-0000-4000-8000-00000000020" + i, client_id: "t" + i, ts: new Date(Date.now() - d * 864e5).toISOString(), grp: "Taller", zona: "Taller", tipo, kg, reuse: false, est: false }));
const limpio = page => page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
const listo = page => page.waitForFunction(() => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && ORG.acc && XS.neg && TON.includes("ler130208") && recs.length > 0);
const jefe = async page => {
  await limpio(page); await page.goto("/index.html?entrar=1");
  await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub"); await listo(page);
};
/** Otro dispositivo contra el mismo servidor */
const otro = async (browser, N, base, opciones = {}) => { const c = await browser.newContext({ baseURL: base, serviceWorkers: "block", locale: "es-ES", timezoneId: "Europe/Madrid", ...opciones }); await N.en(c); return c.newPage(); };

test("guardar Ajustes desde un segundo ordenador no borra los residuos, y lo que pone vale en todos", async ({ page, context, browser, baseURL }) => {
  const err = vigilar(page), N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...TALLER }], xs: { TALLR1: AJUSTES() }, recs: { TALLR1: filas() } });
  await jefe(page); await page.evaluate(() => openCfg());
  // el segundo ordenador ve lo de la empresa, no lo de serie
  await expect(page.locator('#cftl input[type=checkbox][data-k="ler130208"]')).toBeChecked();
  await expect(page.locator('#cftl input[type=checkbox][data-k="ler120113"]')).toHaveCount(1);
  await page.evaluate(() => { W.bins.push({ t: "ler130208", n: "Bidón de aceite", z: "Taller", l: 200 }); document.querySelector("#tk_ler130208").value = "30"; });
  await Promise.all([page.waitForEvent("load"), page.click("#cfsv")]); await listo(page);
  const D = () => N.xs.TALLR1.data;
  expect(D().ex).toEqual(expect.arrayContaining(EX)); expect(D().mis.map(m => m.c)).toEqual(["120113"]); expect(D().neg.off).toEqual(["vidrio"]);
  await expect.poll(() => (D().cf || {}).bins && D().cf.bins.length).toBe(1);
  // y el móvil de quien anota recibe el contenedor y lo que pesa una bolsa llena
  const m = await otro(browser, N, baseURL); await limpio(m); await m.goto("/index.html?org=TALLR1"); await listo(m);
  await m.waitForFunction(() => CFG.bins.length === 1); expect(await m.evaluate(() => [CFG.bins[0].n, CFG.cal.ler130208, TON.includes("vidrio")])).toEqual(["Bidón de aceite", await page.evaluate(() => CFG.cal.ler130208), false]);
  expect(await m.evaluate(() => CFG.cal.ler130208)).toBeGreaterThan(0);
  await m.context().close(); await sinErrores(err);
});

test("dos cambios seguidos se guardan los dos, sin decir que los ha hecho otra persona", async ({ page, context }) => {
  const N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...TALLER }], xs: { TALLR1: AJUSTES() }, recs: { TALLR1: filas() } });
  await jefe(page); await page.waitForTimeout(400);
  await page.evaluate(() => { window.AVISOS = []; const t0 = toast; toast = function (t) { AVISOS.push(t); return t0.apply(this, arguments); }; XS.cf = Object.assign({}, XS.cf, { tag: "uno" }); xsSave(); XS.pil = "2026-06-15"; xsSave(); });
  await expect.poll(() => { const d = N.xs.TALLR1.data; return [(d.cf || {}).tag, d.pil]; }).toEqual(["uno", "2026-06-15"]);
  expect((await page.evaluate(() => AVISOS)).filter(t => /Otra persona/.test(t))).toEqual([]);
});

test("el plazo del residuo peligroso avisa a quien es responsable, no al móvil de quien anota", async ({ page, context, browser, baseURL }) => {
  const N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...TALLER }], xs: { TALLR1: AJUSTES() }, recs: { TALLR1: filas() } });
  const pel = p => p.evaluate(() => avList().filter(a => /^(pel|etq):/.test(a.id)).length);
  await jefe(page); await expect.poll(() => pel(page)).toBe(1);
  const m = await otro(browser, N, baseURL); await limpio(m); await m.goto("/index.html?org=TALLR1"); await listo(m);
  expect(await m.evaluate(() => esEquipo())).toBe(true); expect(await pel(m)).toBe(0); await m.context().close();
});

test("al entrar por primera vez se ve también lo anotado de un residuo propio, y al volver a abrir cada cosa se pide una vez", async ({ page, context, browser, baseURL }) => {
  const err = vigilar(page), F = filas(); F[1].tipo = "ler120113";
  const N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...TALLER }], xs: { TALLR1: AJUSTES() }, recs: { TALLR1: F } });
  const kilos = p => p.evaluate(() => recs.filter(r => r.tipo === "ler120113").reduce((a, r) => a + r.kg, 0));
  const m = await otro(browser, N, baseURL); await limpio(m); await m.goto("/index.html?org=TALLR1"); await listo(m); await expect.poll(() => kilos(m)).toBe(40); await m.context().close();
  await jefe(page); await expect.poll(() => kilos(page)).toBe(40);
  // un ordenador recién entrado no impone sus ajustes de serie: los de la empresa siguen como estaban
  await page.waitForTimeout(1500); expect(N.xs.TALLR1.data.cf).toBeUndefined();
  expect(await page.evaluate(() => [CFG.ex.includes("ler120113"), CFG.mis.map(x => x.c), CFG.off])).toEqual([true, ["120113"], ["vidrio"]]);
  const cuenta = f => N.pedidas(f).length, antes = ["ep_org", "ep_records", "ep_xs_get", "ep_access"].map(cuenta);
  await page.reload(); await listo(page); await page.waitForTimeout(1500);
  expect(["ep_org", "ep_records", "ep_xs_get", "ep_access"].map((f, i) => cuenta(f) - antes[i])).toEqual([1, 1, 1, 1]);
  await sinErrores(err);
});

test("una cuenta, varias empresas: la segunda se crea sin contraseña y el menú dice cómo va cada carpeta", async ({ page, context }) => {
  const err = vigilar(page), HOTEL = { ...TALLER, code: "HOTEL1", name: "Hotel Ejemplo", groups: ["Cocina"], zones: ["Cocina"] };
  const N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...TALLER }, HOTEL], xs: { TALLR1: AJUSTES() }, recs: { TALLR1: filas(), HOTEL1: [] } });
  await limpio(page); await page.goto("/index.html?entrar=1");
  await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub");
  await page.locator("[data-cu]", { hasText: "Taller Ejemplo" }).click(); await listo(page);
  const menu = () => page.locator(".brand").locator("visible=true").first().click();
  // la otra empresa de la cuenta sale en el menú aunque este dispositivo no la conociera
  await menu(); await page.locator("[data-spo]", { hasText: "Hotel Ejemplo" }).click();
  await page.waitForFunction(() => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && ORG.name === "Hotel Ejemplo");
  await menu(); await expect(page.locator(".spr[data-sp]", { hasText: "Taller Ejemplo" }).locator(".spcp")).toHaveText(/Carpeta de auditoría: \d de \d/);
  await expect(page.locator("[data-spo]")).toHaveCount(0);
  // y la tercera se crea con la sesión abierta
  await page.locator("#spnew, #ornew").click(); await expect(page.locator("#onb")).toBeVisible();
  await page.fill("#obn", "Clínica Ejemplo"); await page.click("#obf"); await page.click("#obf");
  await expect(page.locator("#obya")).toContainText(CUENTA.email); await expect(page.locator("#obe")).toBeHidden(); await datosAlta(page); await page.click("#obcr");
  await expect.poll(() => N.orgs.map(o => o.name)).toContain("Clínica Ejemplo"); expect(N.pedidas("signup")).toEqual([]);
  await sinErrores(err);
});
