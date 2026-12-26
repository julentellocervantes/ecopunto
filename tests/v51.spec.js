// v51: la app, más clara para empresas y comercios
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { vigilar, abrirEmpresa, cambiaPlan, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");

const AHORA = new Date("2026-03-17T19:00:00+01:00"), DIA = 864e5; // martes por la tarde
const TIENDA = { v: 1, tp: "emp", nombre: "Frutería Carmen", sec: "tienda", neg: "fruteria", ex: ["madera"], off: ["toner", "quimicos"], zonas: ["Local"], grupos: ["Equipo"] };
const HOTEL = { v: 1, tp: "emp", nombre: "Hotel Miramar", sec: "hosteleria", neg: "hotel", ex: ["aceite"], off: [], zonas: ["Cocina", "Plantas"], grupos: ["Cocina", "Pisos"] };
const DE_TIENDA = [["organico", 9], ["papel", 6], ["resto", 3]].map(([t, kg]) => [t, kg, "Equipo", "Local"]);
/** Lo mismo cada día que se abre (todos menos el domingo), desde hace `dias` hasta ayer */
const rutina = (dias, reglas = DE_TIENDA, { falta = [], est = false } = {}) => {
  const L = [];
  for (let i = 1; i <= dias; i++) {
    const t = +AHORA - i * DIA; if (new Date(t + 36e5).getUTCDay() === 0 || falta.includes(i)) continue;
    reglas.forEach(([tipo, kg, clase, zona], j) => L.push({ id: `r${i}x${j}`, ts: t + j, tipo, kg, clase, zona, reuse: false, est }));
  }
  return L;
};
const abrir = async (page, { cfg = TIENDA, R = rutina(20), extra = {} } = {}) => {
  await page.clock.setFixedTime(AHORA);
  await abrirEmpresa(page, { extra: { ep_cfg: cfg, ep_recs: R, ep_biz: { pers: cfg === TIENDA ? 3 : 45 }, ep_goal: 400, ep_plan: { id: "empresa", ini: "2026-01-01" }, ...extra } });
};
const hoy = page => page.evaluate(() => recs.filter(r => r.ts >= new Date(Date.now()).setHours(0, 0, 0, 0)).map(r => [r.tipo, r.kg, r.est]).sort());
const cierre = page => page.locator('#wg>.w[data-w="dia"]');
// con el reloj parado, el tope de recolocaciones por segundo (TBN, js/24) no se vacía nunca: aquí se vacía a mano
const ve = (page, v) => page.evaluate(v => (TBN = []) && ["carp", "ges", "inf", "esg"].includes(v) ? cpAbre(v) : (tab(3), setView(v)), v);

/* ---------- Cierre del día ---------- */

test("cierre del día: lo de siempre sale puesto, se corrige, se cierra con un toque y se puede deshacer", async ({ page }) => {
  const err = vigilar(page); await abrir(page); const w = cierre(page);
  await expect(w.locator("#tktot")).toHaveText("18 kg");
  await w.locator('li[data-k="organico"] .tkq input').fill("12,5");
  await w.locator('li[data-k="resto"] input[type=checkbox]').uncheck();
  await expect(w.locator("#tktot")).toHaveText("18,5 kg");
  await w.getByRole("button", { name: "Cerrar el día" }).click();
  await expect(w).toContainText("Hoy está anotado");
  // lo escrito a mano es un peso; lo que nadie ha tocado es un cálculo, y se guarda como tal
  expect(await hoy(page)).toEqual([["organico", 12.5, false], ["papel", 6, true]]);
  await expect(page.locator("#p1 h1")).toContainText("18,5 kg");
  await w.getByRole("button", { name: "Deshacer" }).click();
  await expect(w.getByRole("button", { name: "Cerrar el día" })).toBeVisible();
  expect(await hoy(page)).toEqual([]); await sinErrores(err);
});

test("un día olvidado se ve en el calendario y se cierra desde ahí, con su fecha", async ({ page }) => {
  await abrir(page, { R: rutina(20, DE_TIENDA, { falta: [4] }) }); const w = cierre(page); // el viernes 13
  await w.getByRole("button", { name: "Viernes 13: sin anotar" }).click();
  await expect(w.getByRole("heading")).toHaveText("Cierre del viernes 13");
  await w.getByRole("button", { name: "Cerrar el día" }).click();
  await expect(w.getByRole("button", { name: "Viernes 13: anotado" })).toBeVisible();
  expect(await page.evaluate(() => recs.filter(r => new Date(r.ts).getDate() === 13).map(r => r.tipo).sort())).toEqual(["organico", "papel", "resto"]);
  expect(await hoy(page)).toEqual([]);
  // un día que no se abre no cuenta como olvidado
  await w.getByRole("button", { name: "Hoy no abrimos" }).click();
  await expect(w).toContainText("Hoy no abrís"); await w.getByRole("button", { name: "Sí abrimos" }).click();
  await expect(w.getByRole("button", { name: "Cerrar el día" })).toBeVisible();
});

test("sin costumbre todavía no se inventa nada: dice cuántos días faltan", async ({ page }) => {
  await abrir(page, { R: rutina(3) }); const w = cierre(page); // sábado, lunes: dos días
  await expect(w).toContainText("Con 5 días anotados, aquí saldrá lo de siempre"); await expect(w).toContainText("Lleváis 2.");
  await expect(w.locator("#tkok")).toHaveCount(0);
});

test("con departamentos, cada uno cierra lo suyo", async ({ page }) => {
  const R = rutina(20, [["organico", 30, "Cocina", "Cocina"], ["resto", 14, "Pisos", "Plantas"]]);
  await abrir(page, { cfg: HOTEL, R }); const w = cierre(page), chip = n => w.locator(".tkg button", { hasText: n });
  await expect(chip("Cocina")).toHaveAttribute("aria-pressed", "true"); await expect(w.locator("#tktot")).toHaveText("30 kg");
  await w.locator("#tkok").click();
  await expect(chip("Cocina")).toHaveClass("ok"); // y pasa al que falta
  await expect(page.locator("#h0s")).toHaveText("Falta por anotar: Pisos.");
  await expect(chip("Pisos")).toHaveAttribute("aria-pressed", "true"); await expect(w.locator("#tktot")).toHaveText("14 kg");
  await w.locator("#tkok").click(); await expect(w).toContainText("Hoy está anotado"); await expect(page.locator("#h0s")).toHaveText("No falta nadie por anotar.");
  expect(await page.evaluate(() => recs.slice(0, 2).map(r => r.clase + " " + r.kg).sort())).toEqual(["Cocina 30", "Pisos 14"]);
});

test("el titular no da por pendiente a quien solo anota de vez en cuando", async ({ page }) => {
  // Mantenimiento anotó dos veces en un mes: no se le espera a diario
  const R = rutina(25, [["organico", 30, "Cocina", "Cocina"], ["resto", 14, "Pisos", "Plantas"], ["vidrio", 9, "Sala", "Cocina"], ["envases", 4, "Bar", "Cocina"]])
    .concat([5, 19].map(d => ({ id: "m" + d, ts: +AHORA - d * DIA, tipo: "metal", kg: 8, clase: "Mantenimiento", zona: "Plantas", reuse: false, est: false })));
  await abrir(page, { cfg: { ...HOTEL, grupos: ["Cocina", "Pisos", "Sala", "Bar", "Mantenimiento"] }, R }); const s = page.locator("#h0s"), w = cierre(page);
  await expect(s).toHaveText("Última recogida: ayer.");
  await w.locator("#tkok").click(); await expect(s).toHaveText("Faltan 3 departamentos por anotar.");
  await w.locator("#tkok").click(); await expect(s).toHaveText("Faltan por anotar: Sala, Bar.");
  await w.locator("#tkok").click(); await expect(s).toHaveText("Falta por anotar: Bar.");
  await w.locator("#tkok").click(); await expect(s).toHaveText("No falta nadie por anotar.");
});

/* ---------- El primer día ---------- */

test("sin nada anotado, cada pantalla dice lo suyo una vez y no enseña cajas vacías", async ({ page }) => {
  const err = vigilar(page); await abrir(page, { R: [] }); const n = page.locator("#balvac");
  await ve(page, "res"); await expect(n).toBeVisible(); await expect(n).not.toContainText("liga"); await expect(page.locator("#tor")).toBeHidden(); // un informe vacío no se ofrece
  for (const v of ["carp", "ges", "inf"]) { await ve(page, v); await expect(n).toBeHidden(); }
  // el cuadre con el gestor espera a la primera entrega
  await ve(page, "ges"); const c = page.locator("#p4 .dash>.box", { has: page.locator("#gcuab") }); await expect(c).toBeHidden();
  await page.fill("#gk", "120"); await page.fill("#gg", "Gestor Ejemplo"); await page.locator("#gadd").click();
  await expect(c).toBeVisible(); await expect(c).toContainText("120"); await sinErrores(err);
});

/* ---------- Bienvenida, ejemplos y alta ---------- */

test("los ejemplos abren la app con un negocio como el vuestro", async ({ page }) => {
  const err = vigilar(page);
  await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); } catch (e) {} });
  await page.goto("/index.html"); await page.evaluate(() => startDemo("hotel"));
  await expect(page.locator("#demob")).toContainText("Un hotel con 45 personas. Los datos son inventados.");
  expect(await page.evaluate(() => ({ n: CFG.nombre, muchas: recs.length > 200, ids: recs.every(r => r.id[0] === "s"), carpeta: cpData().tot > 3 }))).toEqual({ n: "Hotel (demo)", muchas: true, ids: true, carpeta: true });
  await page.click("#demoot"); await page.locator('[role=dialog] .ej', { hasText: "Tienda" }).click();
  await expect(page.locator("#demob")).toContainText("Una frutería con 3 personas");
  expect(await page.evaluate(() => CLASES.length)).toBe(1); await sinErrores(err);
});

test("alta: el negocio se elige con botones y salen sus contenedores; departamentos y zonas, con un toque", async ({ page }) => {
  const err = vigilar(page);
  await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); } catch (e) {} });
  await page.goto("/index.html"); await page.click("#enter2"); await expect(page.locator("#obn")).toBeFocused();
  await expect(page.locator("#alcub")).toBeHidden(); await page.fill("#obn", "Bar Lolita"); await expect(page.locator("#alrot")).toHaveText("Bar Lolita");
  await page.locator("#obsec button").first().click(); await page.locator('#alneg [data-n="restaurante"]').click(); await page.fill("#obpe", "9");
  const cubos = page.locator("#alcub li"); await expect(cubos.filter({ hasText: "Aceite" })).toHaveCount(1); await expect(cubos.filter({ hasText: "Tóner" })).toHaveCount(0);
  await expect(page.locator("#almeta")).toContainText("separar el 80 %"); await page.click("#obf");
  const g = page.locator('.alq[data-k="g"]'), z = page.locator('.alq[data-k="z"]'), n = await g.locator(".alcl li").count(), quitado = await g.locator(".alcl li span").nth(1).innerText();
  await g.locator(".alcl button").nth(1).click(); await expect(g.locator(".alcl li")).toHaveCount(n - 1);
  await expect(g.locator(".alsug button").first()).toHaveText("+ " + quitado); // lo quitado se recupera con un toque
  await z.locator(".aladd input").fill("Sótano"); await z.locator(".aladd input").press("Enter"); await expect(z.locator(".alcl li").last()).toContainText("Sótano");
  await page.click("#obf"); await Promise.all([page.waitForEvent("load"), page.click("#obf")]);
  await page.waitForFunction(() => typeof CFG !== "undefined" && CFG.nombre === "Bar Lolita" && typeof TON !== "undefined");
  const c = await page.evaluate(() => ({ g: CFG.grupos.length, z: CFG.zonas.slice(-1)[0], neg: CFG.neg, aceite: TON.includes("aceite"), toner: TON.includes("toner"), pers: BIZ.pers }));
  expect(c).toEqual({ g: n - 1, z: "Sótano", neg: "restaurante", aceite: true, toner: false, pers: 9 }); await sinErrores(err);
});

/* ---------- Balance y carpeta ---------- */

test("Balance: se toca un mes y las cifras pasan a ser de ese mes", async ({ page }) => {
  await abrir(page, { R: rutina(60) }); await ve(page, "res");
  const m = page.locator("#bm .bmb"); await expect(m).toHaveCount(3); // de enero a marzo: antes no hay nada
  const kg = () => page.evaluate(() => new Promise(r => setTimeout(() => r($("#s1").textContent), 900)));
  await expect(page.locator("#btodo")).toBeHidden(); const todo = await kg();
  await m.nth(1).click(); await expect(m.nth(1)).toHaveAttribute("aria-pressed", "true"); await expect(page.locator("#bper")).toHaveText(/Febrero de 2026/);
  expect(await kg()).toBe("432"); // 24 días abiertos de 18 kg
  await page.click("#btodo"); await expect(m.nth(1)).toHaveAttribute("aria-pressed", "false"); expect(await kg()).toBe(todo);
});

test("la liga cuenta lo que se separa: quien más resto hace no va primero", async ({ page }) => {
  await abrir(page, { cfg: HOTEL, R: rutina(15, [["resto", 60, "Pisos", "Plantas"], ["papel", 4, "Pisos", "Plantas"], ["organico", 20, "Cocina", "Cocina"]]) });
  await ve(page, "cla"); await expect(page.locator("#lg .lgrow, #lg .rec").first()).toContainText("Cocina");
});

test("cada vista de Balance y de Carpeta enseña solo lo suyo", async ({ page }) => {
  await abrir(page, { cfg: HOTEL, R: rutina(40, [["organico", 30, "Cocina", "Cocina"], ["resto", 14, "Pisos", "Plantas"]]) });
  for (const v of ["res", "dir", "cla", "carp", "ges", "inf", "esg"]) {
    await ve(page, v);
    const mal = await page.evaluate(v => [...document.querySelectorAll("#p4 [data-s]")].filter(x => x.checkVisibility() && !x.dataset.s.split(/\s+/).includes(v)).map(x => x.id || x.className), v);
    expect(mal, "de más en " + v).toEqual([]);
  }
  await expect(page.locator("#pv")).toBeHidden(); await ve(page, "inf"); await expect(page.locator("#pv")).toBeVisible();
});

test("la carpeta se pone al día al anotar, sin recargar", async ({ page }) => {
  await abrir(page, { R: [] }); await ve(page, "carp"); const b = page.locator("#dircum");
  await expect(b).toContainText("Aún no hay recogidas de los últimos 12 meses");
  await page.evaluate(() => { tab(1); recs.unshift({ id: "n1", ts: Date.now(), tipo: "papel", kg: 4, clase: "Equipo", zona: "Local" }); saveLocal(); home(); });
  await ve(page, "carp"); await expect(b).not.toContainText("Aún no hay recogidas");
});

test("con una cuenta, la carpeta es la de la organización; a quien solo anota no le estorba en Inicio", async ({ page, context, browser, baseURL }) => {
  const err = vigilar(page), CU = { email: "ana@ejemplo.com", password: "clave-larga-1" }, R = rutina(20, [["organico", 30, "Cocina", "Cocina"], ["resto", 14, "Pisos", "Plantas"]]);
  const filas = R.map((r, i) => ({ id: "00000000-0000-4000-8000-" + String(i).padStart(12, "0"), client_id: r.id, ts: new Date(r.ts + (Date.now() - AHORA)).toISOString(), grp: r.clase, zona: r.zona, tipo: r.tipo, kg: r.kg, reuse: false, est: false }));
  const N = await nubeFalsa(context, { cuentas: [CU], orgs: [{ code: "HOTEL1", name: "Hotel Miramar", duenos: [CU.email], groups: HOTEL.grupos, zones: HOTEL.zonas, goal: 900, plan: "empresa", plan_status: "active" }], xs: { HOTEL1: { v: 1, sedes: [], retos: [], ex: ["aceite"], mis: [], neg: { s: "hosteleria", n: "hotel", off: [] } } }, recs: { HOTEL1: filas } });
  const limpio = p => p.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
  const listo = p => p.waitForFunction(() => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && ORG.acc && recs.length > 0);
  await limpio(page); await page.goto("/index.html?entrar=1"); await page.fill("#cue", CU.email); await page.fill("#cup", CU.password); await page.click("#cub"); await listo(page);
  await ve(page, "carp"); await expect(page.locator("#dircum")).toContainText("Recogidas de los últimos 12 meses"); await expect(page.locator("#dircum")).not.toContainText("Aún no hay recogidas");
  const c = await browser.newContext({ baseURL, serviceWorkers: "block", locale: "es-ES", timezoneId: "Europe/Madrid" }); await N.en(c); const m = await c.newPage(); await limpio(m);
  await m.goto("/index.html?org=HOTEL1"); await listo(m);
  await expect(cierre(m)).toBeVisible(); await expect(m.locator('#wg>.w[data-w="cumple"]')).toBeHidden(); await expect(m.locator(".sidenav [data-cp], .tabbar [data-cp]").locator("visible=true")).toHaveCount(1); // v58.1 · el plan es de todo el equipo
  await ve(m, "res"); await c.close(); await sinErrores(err);
});

test("una entrega borrada se recupera", async ({ page }) => {
  await abrir(page, { cfg: HOTEL, extra: { ep_ges: [{ id: "g1", f: "2026-03-10", t: "organico", kg: 210, g: "Gestor Ejemplo", n: "DI-1", o: "" }] } });
  await ve(page, "ges"); await page.locator("#gl [data-gid]").click(); await expect(page.locator("#gl [data-gid]")).toHaveCount(0);
  await page.getByRole("button", { name: "Deshacer" }).click(); await expect(page.locator("#gl .rec")).toContainText("DI-1");
  expect(await page.evaluate(() => S.get("ep_ges", []).map(x => x.kg))).toEqual([210]);
});

/* ---------- Un comercio pequeño ---------- */

test("sin departamentos no se habla de ligas ni de tablas de una fila", async ({ page }) => {
  await abrir(page, { R: rutina(40) });
  await expect(page.locator('#wg>.w[data-w="liga"]')).toBeHidden(); await ve(page, "inf");
  const s = await page.locator("#pv").innerText(); expect(s).not.toMatch(/Liga|Kilos por zona/); expect(s).toContain("Kilos por tipo de residuo");
  await page.evaluate(() => kioOpen()); await expect(page.locator(".kio .klg")).toContainText("Residuos de marzo"); await expect(page.locator(".kio .klg")).toContainText("Orgánico");
});

test("el modo pantalla cabe en un móvil, en un monitor y en una tele", async ({ page }) => {
  await abrir(page, { cfg: HOTEL, R: rutina(40, [["organico", 60, "Cocina", "Cocina"], ["resto", 24, "Pisos", "Plantas"], ["vidrio", 19, "Sala", "Comedor"], ["papel", 6, "Mantenimiento", "Plantas"], ["envases", 5, "Pisos", "Plantas"]]) });
  await page.evaluate(() => { document.documentElement.requestFullscreen = async () => {}; kioOpen(); }); // a pantalla completa no se puede cambiar el tamaño
  // el texto que se queda fuera de su tarjeta o de la pantalla: antes, en un portátil, la liga y la gráfica salían cortadas
  const cortado = () => page.evaluate(() => { const W = innerWidth, o = [];
    document.querySelectorAll(".kio .kc").forEach(c => { const R = c.getBoundingClientRect(), t = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n;
      while (n = t.nextNode()) { if (!n.data.trim() || n.parentElement.closest("svg")) continue; const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); if (q.width && !n.parentElement.matches("b,span") && (q.bottom > R.bottom + 1 || q.right > Math.min(R.right, W) + 1 || q.left < R.left - 1)) o.push(n.data.trim()); else if (q.bottom > R.bottom + 1) o.push(n.data.trim()); } });
    return o; });
  for (const mapa of [false, true]) {
    if (mapa) await page.evaluate(() => { MAP.pl = [{ id: "pb", n: "Planta baja", W: 40, H: 24, bg: "", bo: .35, rs: [{ id: "a", n: "Cocina", x: 0, y: 0, w: 20, h: 24, z: "", g: "", za: false }, { id: "b", n: "Sala", x: 20, y: 0, w: 20, h: 24, z: "", g: "", za: false }], it: [{ id: "c", n: "C1", t: "papel", x: 5, y: 5, z: "", l: 120, k: 0, e: 0 }] }]; S.set("ep_map", MAP); kioRender(); });
    for (const [width, height] of [[360, 740], [844, 390], [1024, 768], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width, height }); await page.waitForTimeout(400);
      await expect.poll(cortado, { message: `${width}×${height}${mapa ? " con mapa" : ""}` }).toEqual([]); // se recoloca al dejar de cambiar el tamaño
      expect(await page.locator(".kio .klg .kr").count(), `${width}×${height}: la liga, entera`).toBe(4);
    }
  }
});

test("el modo pantalla se abre también sin ninguna recogida", async ({ page }) => {
  const err = vigilar(page); await abrir(page, { R: [] });
  await page.evaluate(() => { document.documentElement.requestFullscreen = async () => {}; kioOpen(); kioRender(); });
  await expect(page.locator(".kio")).toBeVisible(); await expect(page.locator(".kio")).toContainText("Frutería Carmen");
  // en vez de tres cajas vacías, qué va en cada contenedor; y cabe entero
  const c = page.locator(".kio .kdv"); await expect(c).toContainText("Papel y cartón"); await expect(c).toContainText("Contenedor azul"); expect(await c.locator("li").count()).toBeGreaterThan(5);
  await expect(page.locator(".kio .klg, .kio .klast, .kio .kch")).toHaveCount(0);
  // casilla a casilla: el dibujo que se mueve (vida3d) sobresale un poco de la suya mientras dura, y eso no es que no quepa
  expect(await c.evaluate(x => { const u = x.querySelector("ul"), b = u.getBoundingClientRect().bottom; return Math.max(...[...u.children].map(l => l.getBoundingClientRect().bottom - b)); })).toBeLessThanOrEqual(2);
  await page.evaluate(() => { recs.unshift({ id: "x1", ts: Date.now(), clase: "Equipo", zona: "Local", tipo: "papel", kg: 3, reuse: false }); kioRender(); });
  await expect(page.locator(".kio .klast")).toContainText("3 kg"); await expect(c).toHaveCount(0);
  await page.keyboard.press("Escape"); await expect(page.locator(".kio")).toHaveCount(0); await sinErrores(err);
});

test("con el teclado, el foco no se sale de la ventana abierta", async ({ page }) => {
  test.setTimeout(60000); await abrir(page, { cfg: HOTEL, R: rutina(10, [["organico", 30, "Cocina", "Cocina"]]) });
  await page.evaluate(() => { document.documentElement.requestFullscreen = async () => {}; });
  for (const [abre, d] of [["openSheet()", "#sheet"], ["openOnb()", "#onb"], ["mapOpen()", "#mpov"], ["kioOpen()", ".kio"], ["openCfg()", "#cfg"]]) {
    await page.evaluate(x => { new Function(x)(); }, abre); await expect(page.locator(d)).toBeVisible();
    for (const t of ["Tab", "Shift+Tab"]) for (let i = 0; i < (t === "Tab" ? 34 : 6); i++) {
      await page.keyboard.press(t);
      expect(await page.evaluate(d => { const a = document.activeElement; return a === document.body || document.querySelector(d).contains(a) ? "" : a.id || a.className || a.tagName; }, d), `${d}, ${t} ${i + 1}`).toBe("");
    }
    await page.keyboard.press("Escape"); await expect(page.locator(d)).toBeHidden();
  }
});

test("los avisos no se repiten ni se contradicen", async ({ page }) => {
  await abrir(page, { R: rutina(28), extra: { ep_goal: 150 } }); // el objetivo ya está cumplido
  const L = await page.evaluate(() => avList().map(x => x.t)); expect(new Set(L).size).toBe(L.length);
  expect(L.filter(t => /copia|dispositivo/i.test(t)).length).toBeLessThan(2); expect(L.join(" ")).not.toMatch(/por detrás|gestor/i);
});

/* ---------- «¿Dónde va?», plan y aspecto ---------- */

test("«¿Dónde va?» responde con el contenedor, a la vista y con tildes", async ({ page }) => {
  await abrir(page); await page.fill("#q", "plat"); const s = page.locator("#sug button");
  await expect(s.filter({ hasText: "plátano" })).toHaveCount(1);
  const w = page.locator('#wg>.w[data-w="find"]'), x0 = (await w.boundingBox()).x;
  await page.fill("#q", "lata"); await page.press("#q", "Enter"); const r = page.locator("#out .res").first();
  // también lo que se busca y no se anota: medicamentos, cristal de ventana…
  expect(await page.evaluate(() => Object.keys(CAT).filter(k => { try { return !/<svg/.test(card(k)); } catch (e) { return true; } }))).toEqual([]);
  await expect(r).toContainText("Contenedor amarillo"); await expect(r.locator(".rcab svg.bin")).toBeVisible(); await expect(r).toBeInViewport({ ratio: .5 });
  // la tarjeta no salta a otro sitio, y el consejo sale entero
  await page.waitForTimeout(500); expect((await w.boundingBox()).x).toBe(x0); await expect(r).toContainText("Vacía y aplasta el envase");
});

test("«Tu plan» enseña los 30 días del piloto y recomienda el plan que encaja", async ({ page }) => {
  await abrir(page, { extra: { ep_plan: { id: "piloto", ini: "2026-03-01" } } }); await page.evaluate(() => planAbre());
  const d = page.locator("#pldlg"); await expect(d.locator(".pldias i")).toHaveCount(30); await expect(d.locator(".pldias i.on")).toHaveCount(17);
  await expect(d.locator(".pgplan", { hasText: "El que os encaja" })).toContainText("Esencial");
  // con un plan ya elegido no se vuelve a vender el mismo
  await page.evaluate(() => xDlgClose()); await cambiaPlan(page, "empresa"); await page.evaluate(() => planAbre());
  await expect(page.locator("#pldlg .pgrec")).toHaveCount(0);
});

test("en ninguna pantalla sale un hueco del código, ni se corta nada en un móvil de 320", async ({ page }) => {
  test.setTimeout(90000); const err = vigilar(page);
  await page.setViewportSize({ width: 320, height: 640 });
  for (const lang of ["es", "eu"]) {
    await abrir(page, { cfg: HOTEL, R: rutina(40, [["organico", 30, "Cocina", "Cocina"], ["resto", 14, "Pisos", "Plantas"]]) });
    await page.evaluate(l => localStorage.setItem("ep_lang", l), lang); await page.reload(); await page.waitForFunction(() => typeof LANG !== "undefined" && !document.getElementById("app").inert && recs.length);
    const mira = async n => {
      await page.waitForTimeout(120);
      expect(await page.evaluate(() => {
        const o = [], W = innerWidth, t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let x;
        while ((x = t.nextNode())) if (/\bundefined\b|\bNaN\b|\[object/.test(x.nodeValue) && !/SCRIPT|STYLE/.test(x.parentElement.tagName)) o.push("hueco: " + x.nodeValue.trim().slice(0, 40));
        if (document.documentElement.scrollWidth > W + 1) o.push("página de " + document.documentElement.scrollWidth);
        document.querySelectorAll("#p4 .subtabs button, .tabbar button span:last-child").forEach(b => { if (b.checkVisibility() && b.scrollWidth > b.clientWidth + 1 && b.clientWidth) o.push("cortado: " + b.textContent); });
        return o;
      }), lang + " · " + n).toEqual([]);
    };
    for (const i of [0, 1, 2]) { await page.evaluate(i => tab(i), i); await mira("sección " + i); }
    for (const v of ["res", "dir", "cla", "sed", "carp", "ges", "inf", "esg"]) { await ve(page, v); await mira(v); }
    await page.evaluate(() => mvOpen()); await mira("más"); await page.keyboard.press("Escape");
    await page.evaluate(() => planAbre()); await mira("plan"); await page.evaluate(() => xDlgClose());
  }
  await sinErrores(err);
});

test("el tema oscuro se lee: plan, menú y carpeta", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await abrir(page, { extra: { ep_th: "noche", ep_plan: { id: "piloto", ini: "2026-02-20" } } });
  for (const f of ["cpAbre('carp')", "planAbre()"]) {
    await page.evaluate(f => { (0, eval)(f); }, f); await page.waitForTimeout(500);
    const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    expect(violations.flatMap(v => v.nodes.map(n => n.target.join(" "))), f).toEqual([]);
  }
});

test("la página no salta hacia arriba al recolocar las tarjetas (el iPhone no guarda el sitio por su cuenta)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await abrir(page);
  for (const v of ["inicio", "dir", "inf"]) {
    if (v !== "inicio") await ve(page, v);
    await page.waitForTimeout(300);
    const [antes, ahora] = await page.evaluate(async () => {
      const M = document.getElementById("main"); M.style.overflowAnchor = "none"; M.style.scrollBehavior = "auto";
      M.scrollTop = M.scrollHeight - M.clientHeight - 150; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const antes = M.scrollTop;
      TBD.forEach(d => { const g = d.el(); if (g && g.getClientRects().length) tbLayout(d.id); });
      return [antes, M.scrollTop];
    });
    expect(antes, v).toBeGreaterThan(500); expect(Math.abs(ahora - antes), v).toBeLessThan(2);
  }
});

test("alta: «Siguiente» no se esconde y a un bar no se le ofrece lo de un hotel", async ({ page }) => {
  await page.addInitScript(() => { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); });
  await page.goto("/index.html"); await page.locator("#enter2").click();
  await expect(page.locator("#onb")).toBeVisible();
  const cabe = () => page.locator("#obf").evaluate(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
  await page.fill("#obn", "Bar Ejemplo"); await page.locator('#obsec [data-k="hosteleria"]').click(); await page.locator('#alneg [data-n="restaurante"]').click(); await page.fill("#obpe", "9");
  for (const [w, h] of [[1366, 768], [390, 700]]) { await page.setViewportSize({ width: w, height: h }); expect(await cabe(), w + " paso 1").toBe(true); }
  await page.locator("#obf").click();
  for (const [w, h] of [[390, 700], [1366, 768]]) { await page.setViewportSize({ width: w, height: h }); expect(await cabe(), w + " paso 2").toBe(true); }
  const ofrece = await page.locator('.alq[data-k="g"] .alsug button').allTextContents();
  expect(ofrece.join()).toContain("Terraza"); expect(ofrece.join()).not.toMatch(/Pisos|Lavandería/);
});

test("en el ordenador, las tarjetas de Inicio encajan y cada zona dice cuánto separa", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 860 });
  await abrir(page, { cfg: HOTEL, R: rutina(40, [["organico", 30, "Cocina", "Cocina"], ["resto", 14, "Pisos", "Plantas"], ["papel", 6, "Pisos", "Plantas"]]) });
  await page.waitForTimeout(400);
  // el tique acaba donde acaba lo que dice: nada de un palmo en blanco debajo
  expect(await page.evaluate(() => { const M = TBM[tbBk(tbDef("ini"))], d = M.L.find(i => i.k === "dia"); return (d.h - d.h0) * (TBU + TBG); })).toBeLessThan(120);
  await ve(page, "res");
  await expect(page.locator("#bz .bar").filter({ hasText: "Cocina" })).toContainText("100 % separado del resto");
  await expect(page.locator("#bz .bar").filter({ hasText: "Plantas" })).toContainText("30 % separado del resto");
});

test("inventario de equipos: alta, borrado con certificado, salida que suma a las recogidas, y eliminar se deshace", async ({ page }) => {
  await abrir(page, { cfg: HOTEL, R: rutina(5, [["organico", 30, "Cocina", "Cocina"]]) });
  await page.evaluate(() => { tab(2); eView("inv"); });
  await expect(page.locator("#ist")).toBeHidden(); // sin aparatos no hay resumen a cero
  await page.fill("#imod", "Portátil de recepción"); await page.fill("#ikg", "2,1"); await page.locator("#iadd").click();
  const it = page.locator("#ilist details").first();
  await expect(it.locator(".nm")).toHaveText("Portátil de recepción"); await expect(it.locator(".tag")).toHaveText("Pendiente de borrado");
  // el nombre se lee de seguido: antes, en el móvil, salía una palabra por línea
  expect(await it.locator(".nm").evaluate(e => e.getBoundingClientRect().width)).toBeGreaterThan(150);
  // y la lista va antes que el formulario
  expect(await page.evaluate(() => document.querySelector("#ilist").getBoundingClientRect().top < document.querySelector("#iadd").getBoundingClientRect().top)).toBe(true);
  await it.locator('[data-act="bor"]').click(); await expect(it.locator(".err")).toHaveText("Escribe quién ha hecho el borrado.");
  await it.locator('input[id^="br-"]').fill("Mantenimiento"); await it.locator('input[id^="bk-"]').check(); await it.locator('[data-act="bor"]').click();
  await expect(it.locator(".tag")).toHaveText("Datos borrados"); await expect(it.locator(".ivd")).not.toContainText("Hay que borrarlos");
  const [d] = await Promise.all([page.waitForEvent("download"), it.locator('[data-act="cert"]').click()]);
  expect(d.suggestedFilename()).toMatch(/^Certificado_borrado_EQ-\d{4}-001\.pdf$/);
  const n = await page.evaluate(() => recs.length);
  await it.locator('[data-act="sal"]').click(); await expect(it.locator(".tag")).toHaveText("Salida registrada");
  expect(await page.evaluate(() => [recs.length, recs[0].tipo, recs[0].kg])).toEqual([n + 1, "electronica", 2.1]);
  await it.locator('[data-act="del"]').click(); await expect(page.locator("#ilist details")).toHaveCount(0);
  await page.locator('#epdel [data-u="1"]').click(); await expect(page.locator("#ilist details")).toHaveCount(1);
  expect(await page.evaluate(() => S.get("ep_inv", []).length)).toBe(1);
});

test("inventario de equipos: traducido entero", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ep_lang", "en"));
  await abrir(page, { cfg: { ...HOTEL, nombre: "Hotel X" } });
  await page.evaluate(() => { const D = Date.now(); INV = [{ id: "a", cod: "EQ-1", ts: D, tipo: "portatil", mod: "", ser: "", grupo: "Cocina", zona: "Cocina", kg: 2, dec: "Reparar", bor: null, sal: null }, { id: "b", cod: "EQ-2", ts: D, tipo: "monitor", mod: "", ser: "", grupo: "Cocina", zona: "Cocina", kg: 5, dec: "Reciclar", bor: null, sal: null }]; tab(2); eView("inv"); document.querySelectorAll("#ilist details").forEach(d => d.open = true); });
  await expect(page.locator("#ilist .tag").first()).toHaveText("Wipe pending");
  await expect.poll(() => page.locator("#ilist").innerText()).not.toMatch(/[áéíóúñ]|\b(borrado|salida|equipo|datos|guardar|eliminar|fecha)\b/i);
});

/* ---------- Varias sedes ---------- */

const CADENA = { v: 1, tp: "emp", nombre: "Cafés del Norte", sec: "hosteleria", neg: "cafeteria", ex: [], off: [], grupos: ["Cocina", "Sala"], zonas: ["Cocina", "Barra", "Cocina · Estación", "Barra · Estación", "Cocina · Playa", "Barra · Playa"] };
const LOCALES = [["cen", "Centro", 9, ""], ["est", "Estación", 6, " · Estación"], ["pla", "Playa", 4, " · Playa"]];
const SEDES3 = (retos = []) => ({ v: 1, retos, sedes: LOCALES.map(([id, n, p, z]) => ({ id, n, p, c: "Gijón", z: ["Cocina" + z, "Barra" + z] })) });
// Centro separa el 90 %, Estación el 60 % y Playa lleva nueve días sin anotar
const RUTINA3 = [...rutina(25, [["organico", 18, "Cocina", "Cocina"], ["resto", 2, "Sala", "Barra"]]), ...rutina(25, [["organico", 6, "Cocina", "Cocina · Estación"], ["resto", 4, "Sala", "Barra · Estación"]]).map(r => ({ ...r, id: r.id + "e" })),
  ...rutina(25, [["organico", 3, "Cocina", "Cocina · Playa"], ["resto", 1, "Sala", "Barra · Playa"]]).filter(r => r.ts < +AHORA - 9.5 * DIA).map(r => ({ ...r, id: r.id + "p" }))].sort((a, b) => b.ts - a.ts);

test("sedes: una fila por local, con su reparto, el objetivo y sus avisos, sin repetir cifras", async ({ page }) => {
  const err = vigilar(page); await abrir(page, { cfg: CADENA, R: RUTINA3, extra: { ep_xs: SEDES3() } }); await ve(page, "sed");
  const F = page.locator(".sdrk .sdrow"); await expect(F).toHaveCount(3);
  await expect(F.locator(".sdh b")).toHaveText(["Centro", "Playa", "Estación"]); await expect(F.locator(".sdv b")).toHaveText(["90 %", "75 %", "60 %"]);
  // el resto va al final de la barra: donde acaba el color está lo que separa, y la raya es el objetivo
  expect(await F.first().locator(".sdbar").evaluate(b => { const r = b.getBoundingClientRect(), f = b.querySelector(".mmb i:last-child").getBoundingClientRect(), o = b.querySelector("s").getBoundingClientRect(); return [(f.left - r.left) / r.width, (o.left - r.left) / r.width].map(x => Math.round(x * 20) * 5) })).toEqual([90, 80]);
  await expect(F.first().locator(".sdbar")).toHaveAttribute("aria-label", "Orgánico 90 %, Resto 10 %");
  await expect(F.first().locator(".sdal")).toHaveCount(0); await expect(F.nth(1).locator(".sdal")).toContainText("Lleva 9 días sin registrar"); await expect(F.nth(2).locator(".sdal")).toContainText("por debajo del objetivo");
  expect((await page.locator("#sedb").innerText()).match(/90 %/g)).toHaveLength(1);
  await page.selectOption("#sedrks", "kgp"); await expect(F.locator(".sdh b")).toHaveText(["Centro", "Estación", "Playa"]); await expect(F.first().locator(".sdk")).toContainText("90 % separado");
  await sinErrores(err);
});

test("reto entre locales: gana quien mejor separa, no quien más kilos hace", async ({ page }) => {
  const err = vigilar(page); await abrir(page, { cfg: CADENA, R: RUTINA3, extra: { ep_xs: SEDES3() } }); await ve(page, "cla");
  await page.evaluate(() => { XS.retos = []; auSave(Object.assign(auCfg(), { reto: 0 })); retView(); }); await page.click("#retnew");
  // se propone la mejor separación, que es de todos los residuos: no pregunta de cuál
  await expect(page.locator("#rtm")).toHaveValue("sep"); await expect(page.locator("#rttw")).toBeHidden();
  await page.selectOption("#rtm", "kg"); await expect(page.locator("#rttw")).toBeVisible(); await page.selectOption("#rtt", "organico"); await page.selectOption("#rtm", "sep");
  await page.fill("#rtn", "Marzo sin resto"); await page.selectOption("#rtse", "1"); await page.fill("#rt0", "2026-03-01"); await page.fill("#rt1", "2026-03-31"); await page.click("#rtok");
  await expect(page.locator("#retb .rtl .nm")).toHaveText(["Centro", "Playa", "Estación"]); await expect(page.locator("#retb .rtl b")).toHaveText(["90 %", "75 %", "60 %"]);
  expect(await page.evaluate(() => [XS.retos[0].m, XS.retos[0].t])).toEqual(["sep", "all"]);
  // con cuatro kilos no se gana nada
  await page.evaluate(() => { recs = recs.filter(r => !/Playa/.test(r.zona)); recs.unshift({ id: "uno", ts: Date.now() - 1000, tipo: "papel", kg: 4, clase: "Sala", zona: "Barra · Playa" }); retView(); });
  await expect(page.locator("#retb .rtl li").last()).toContainText("Playa"); await expect(page.locator("#retb .rtl b").last()).toHaveText("—");
  // recién empezado no hay ni primero ni lista de ceros
  await page.evaluate(() => { Object.assign(XS.retos[0], { m: "kg", d0: "2026-03-17" }); recs = recs.filter(r => r.ts < Date.now() - 864e5); retView(); });
  await expect(page.locator("#retb .rtl")).toHaveCount(0); await expect(page.locator("#retb .rtc")).toContainText("Todavía no suma nadie. Cuenta lo que se anote desde el 17 de marzo.");
  await sinErrores(err);
});

test("Gestores: el cuadre no se corta en el móvil y en el ordenador va a lo ancho, debajo de las entregas", async ({ page }, info) => {
  const err = vigilar(page); await abrir(page, { cfg: CADENA, R: RUTINA3, extra: { ep_xs: SEDES3(), ep_ges: [{ id: "g1", f: "2026-03-13", t: "organico", kg: 90, g: "Gestor Ejemplo", n: "DI-1", o: "" }, { id: "g2", f: "2026-02-27", t: "vidrio", kg: 1250, g: "Gestor Ejemplo", n: "DI-2", o: "" }] } });
  for (const w of info.project.name === "movil" ? [390, 320] : [1366]) {
    await page.setViewportSize({ width: w, height: 850 }); await ve(page, "ges"); await expect(page.locator(".gcut tbody tr").first()).toBeVisible(); await page.waitForTimeout(400);
    // el tablero coloca las cajas un momento después de pintarlas: se espera a que la del cuadre tenga su sitio
    if (w >= 900) await expect(page.locator(".tbw:has(#gcuab)")).toHaveAttribute("style", /--gc/);
    expect(await page.evaluate(() => { const t = document.querySelector(".gcut"), R = t.closest(".gimpw").getBoundingClientRect(); return [...t.querySelectorAll("tbody td")].filter(c => { if (!c.getClientRects().length) return false; const g = document.createRange(); g.selectNodeContents(c); return [...g.getClientRects()].some(r => r.right > R.right + 1) }).map(c => c.textContent.trim()) }), "a " + w + " px").toEqual([]);
  }
  if (info.project.name !== "movil") {
    const [f, a, c] = await page.evaluate(() => ["#gform", "#gl", "#gcuab"].map(s => { const r = document.querySelector(s).closest(".tbw").getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, b: r.bottom } }));
    expect(c.y).toBeGreaterThan(Math.max(f.b, a.b)); expect(Math.abs(c.w - (a.x + a.w - f.x))).toBeLessThan(3); expect(Math.abs(f.b - a.b)).toBeLessThan(3);
    // los dos atajos, a la misma altura
    expect(await page.evaluate(() => { const [a, b] = [...document.querySelectorAll(".albh>.qa")].slice(0, 2).map(x => x.getBoundingClientRect().top); return Math.round(a - b) })).toBe(0);
  }
  await sinErrores(err);
});

/* ---------- Quien ya usaba la versión 50 ---------- */

test("quien tenía el Inicio a su gusto pasa una vez al nuevo y puede volver al suyo", async ({ page }) => {
  const err = vigilar(page), serie = ["app", "tip", "mes", "ahorro", "valor", "tend", "cumple", "cal", "meta", "part", "dir"], W = k => page.locator(`#wg>.w[data-w="${k}"]`);
  const casa = h => ({ ep_w38: 1, ep_home: { q8: 1, q9: 1, q44: 1, o: [], h } });
  // tal como venía de serie no hay nada que recuperar
  await abrir(page, { cfg: HOTEL, extra: casa(serie) }); await expect(W("mes")).toBeVisible(); await page.click("#wedit"); await expect(page.locator("#wtray")).toBeVisible(); await expect(page.locator("#wantes")).toHaveCount(0);
  // con una tarjeta quitada y otra puesta, sí
  await abrir(page, { cfg: HOTEL, extra: casa([...serie.filter(k => k !== "tip"), "quick"]) }); await expect(W("quick")).toBeVisible(); await expect(W("tip")).toBeHidden();
  await page.click("#wedit"); await page.getByRole("button", { name: "Volver al Inicio que teníais antes" }).click();
  for (const vez of [1, 2]) {
    await expect(W("quick"), `vez ${vez}`).toBeHidden(); await expect(W("tip"), `vez ${vez}`).toBeVisible(); await expect(page.locator("#wantes")).toHaveCount(0);
    if (vez === 1) { await page.reload(); await page.waitForFunction(() => typeof wState === "function" && !document.getElementById("app").inert); }
  }
  await sinErrores(err);
});

/* ---------- Publicar una versión nueva ---------- */

/** Un servidor que, como GitHub Pages, deja guardar los archivos diez minutos. Con `v` distinta de la actual sirve la misma app como si fuera
 *  esa versión, con una función nueva que está en un archivo y se usa en otro: si se mezclan los de dos versiones, da error. */
const servidor = () => new Promise(ok => {
  const fs = require("fs"), path = require("path"), raiz = path.join(__dirname, ".."), v0 = require("../scripts/version.js").actual(), s = { v: v0, v0, lenta: false };
  const TIPO = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", woff2: "font/woff2", webmanifest: "application/manifest+json", png: "image/png" };
  const h = require("http").createServer(async (q, r) => {
    let u = decodeURIComponent(new URL(q.url, "http://x").pathname); if (u.endsWith("/")) u += "index.html";
    const f = path.join(raiz, u); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let b = fs.readFileSync(f); const v = s.v;
    if (v !== v0 && /\.(html|js)$/.test(f)) { b = b.toString().split(v0).join(v); if (u === "/js/01-base.js") b += "\nconst deLaNueva=()=>1;"; if (u === "/js/69-cierre-dia.js") b += "\ndeLaNueva();"; }
    if (s.lenta && u === "/index.html") await new Promise(z => setTimeout(z, 6000));
    r.writeHead(200, { "content-type": TIPO[f.split(".").pop()] || "application/octet-stream", "cache-control": "max-age=600" }); r.end(b);
  });
  h.listen(0, "localhost", () => ok(Object.assign(s, { url: `http://localhost:${h.address().port}`, cierra: () => { h.close(); h.closeAllConnections(); } })));
});

test("al publicar una versión, la app la carga entera: sin mezclar archivos, sin recargarse sola y también sin conexión", async ({ playwright }, info) => {
  test.skip(info.project.name === "movil", "es el mismo service worker en los dos"); test.setTimeout(90000);
  // con su propio navegador: cortar la salida a internet con «route» le quitaría también la caché, que es lo que se prueba
  const s = await servidor(), b = await playwright.chromium.launch({ args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost"] });
  try {
    const c = await b.newContext({ baseURL: s.url, serviceWorkers: "allow", locale: "es-ES", timezoneId: "Europe/Madrid" });
    const p = await c.newPage(), err = vigilar(p); let cargas = 0; p.on("framenavigated", f => { if (f === p.mainFrame()) cargas++; });
    const ver = () => p.evaluate(() => window.EP_VER), copias = () => p.evaluate(async () => (await caches.keys()).filter(k => /^ecopunto-v\d/.test(k)).join());
    const lista = () => p.waitForFunction(() => document.readyState === "complete" && typeof setView === "function" && !document.getElementById("app").inert);
    await abrirEmpresa(p); await p.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => p.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true); await p.reload(); await lista(); expect(await ver()).toBe(s.v0);

    // se publica la 99 y se recarga enseguida, con los archivos de la anterior todavía guardados en el navegador
    s.v = "99.0.0"; cargas = 0; await p.reload(); await lista(); expect(await ver()).toBe("99.0.0");
    await expect.poll(copias, { timeout: 20000 }).toBe("ecopunto-v99.0.0"); await p.waitForTimeout(700); expect(cargas).toBe(1);
    await c.setOffline(true); await p.reload(); await lista(); expect(await ver()).toBe("99.0.0"); await c.setOffline(false);

    // se publica la 100 y la red va tan lenta que la página sale de la copia guardada: sus archivos también, aunque los nuevos lleguen antes
    s.v = "100.0.0"; s.lenta = true; await p.reload(); await lista(); expect(await ver()).toBe("99.0.0"); s.lenta = false;
    // cuando termina de llegar, se recarga sola y ya es la nueva
    await expect.poll(() => ver().catch(() => ""), { timeout: 20000 }).toBe("100.0.0"); await lista(); expect(await copias()).toBe("ecopunto-v100.0.0");
    await sinErrores(err);
  } finally { await b.close(); s.cierra(); }
});
