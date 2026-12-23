// v53 · Los límites de cada plan. Al acabar el mes gratis se puede ver y descargar todo, pero no anotar; y el Esencial no abre lo que es de Empresa
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, cambiaPlan, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");

const DIA = 864e5, iso = n => new Date(Date.now() - n * DIA).toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" }); // el día de aquí, no el de Greenwich
const FIN = { id: "piloto", ini: iso(40) };
/** n recogidas, una al día: la última, hace doce días, que es cuando aún duraba el mes gratis */
const recogidas = (n, desde = 12) => Array.from({ length: n }, (_, i) => ({ id: "a" + i, ts: Date.now() - (desde + i) * DIA, clase: ["IT", "Comercial"][i % 2], zona: "Planta 1", tipo: ["papel", "envases", "resto"][i % 3], kg: 4 + (i % 3), reuse: false, est: false }));
const ENTREGA = { id: "g1", f: iso(12), t: "papel", kg: 60, g: "Gestora Ejemplo", n: "DI-1", o: "" };
const datos = page => page.evaluate(() => [recs.length, GES.length, INV.length]);
/** Un hotel que comparte la organización, con el mes gratis terminado hace diez días */
const CUENTA = { email: "ana@ejemplo.com", password: "clave-larga-1" };
const nube = (org = {}, xs = { v: 1, sedes: [], retos: [], pil: iso(40) }) => ({ cuentas: [CUENTA], xs: { HTLEJ1: xs },
  orgs: [{ code: "HTLEJ1", name: "Hotel Ejemplo", duenos: [CUENTA.email], groups: ["Cocina", "Pisos"], zones: ["Cocina", "Plantas"], goal: 900, plan: "piloto", plan_status: "piloto", ...org }],
  recs: { HTLEJ1: Array.from({ length: 12 }, (_, i) => ({ id: "00000000-0000-4000-8000-0000000004" + String(i).padStart(2, "0"), client_id: "h" + i, ts: new Date(Date.now() - (12 + i) * DIA).toISOString(), grp: "Cocina", zona: "Cocina", tipo: "organico", kg: 12, reuse: false, est: false })) } });
const limpio = page => page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
const lista = (page, n = 1) => page.waitForFunction(n => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && ORG.acc && XSOK === ORG.code && recs.length >= n, n);
/** Entra quien lleva la organización, con su cuenta */
const entra = async (page, n = 1) => { await limpio(page); await page.goto("/index.html?entrar=1"); await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub"); await lista(page, n); };
/** Entra quien solo anota, con el código */
const anota = async page => { await limpio(page); await page.goto("/index.html?org=HTLEJ1"); await lista(page); };
/** Otro dispositivo contra el mismo servidor */
const otro = async (browser, N, base) => { const c = await browser.newContext({ baseURL: base, serviceWorkers: "block", locale: "es-ES", timezoneId: "Europe/Madrid" }); await N.en(c); return c.newPage(); };
const nada = page => page.evaluate(() => { try { xDlgClose(true); } catch (e) {} });

/* ---------- 1. Al acabar el mes gratis: ver y descargar, sí; anotar, no ---------- */
test("al acabar el mes gratis, Inicio, Anotar y Gestores dicen cómo seguir en vez de dejar anotar", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: FIN, ep_recs: recogidas(12), ep_ges: [ENTREGA] } });
  // Inicio: ni «Anotar ahora» ni el cierre del día; en su sitio, lo que ha pasado y cómo seguir
  const c = page.locator("#pilfin");
  await expect(c).toContainText("Vuestro mes gratis ha terminado"); await expect(c).toContainText("Todo lo anotado sigue aquí");
  await expect(c.locator(".x")).toHaveCount(0);
  for (const w of ["quick", "dia"]) await expect(page.locator(`#wg>.w[data-w="${w}"]`)).toBeHidden();
  await expect(page.locator('#wg>.w[data-w="mes"]')).toBeVisible();
  await expect(page.locator("#h0")).not.toContainText("sin anotar");
  // Anotar
  await page.evaluate(() => tab(1));
  await expect(page.locator("#p3 .lmc")).toContainText("Vuestro mes gratis ha terminado"); await expect(page.locator("#radd")).toBeHidden(); await expect(page.locator("#rsc")).toBeHidden();
  // Gestores: la lista y su CSV siguen; el formulario, no
  await page.evaluate(() => cpAbre("ges"));
  await expect(page.locator("#gadd")).toBeHidden(); await expect(page.locator("#gl .rec")).toHaveCount(1); await expect(page.locator("#gcsv")).toBeVisible();
  await expect(page.locator("#p4 .lmc:visible")).toHaveCount(1);
  await page.locator("#p4 .lmc:visible button", { hasText: "Elegir plan" }).click(); await expect(page.locator("#pldlg .pgplan")).toHaveCount(2);
  await sinErrores(err);
});

test("sin plan no se anota por ningún camino, y cada uno explica por qué", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: FIN, ep_recs: recogidas(12), ep_ges: [ENTREGA] } });
  const antes = await datos(page), d = page.locator(".xdlg", { hasText: "Vuestro mes gratis ha terminado" });
  const intenta = async (que, hace) => {
    await nada(page); await page.evaluate(hace); await expect(d, que).toBeVisible(); expect(await datos(page), que).toEqual(antes);
  };
  await intenta("formulario de Anotar", () => { tab(1); document.querySelector("#rk").value = "3"; add(); });
  await intenta("Intro en los kilos", () => { const k = document.querySelector("#rk"); k.value = "3"; k.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  await intenta("tarjeta de Inicio", () => { tab(0); const b = document.querySelector("#w-quick"); b.querySelector(".qkg").value = "3"; b.querySelector(".qsv").click(); });
  await intenta("cierre del día", () => cdCierra());
  await intenta("QR del contenedor", () => openQL({ t: "papel", z: "Planta 1", l: 120, n: "C1", k: 0 }));
  await expect(page.locator("#ql")).toBeHidden();
  await intenta("escáner", () => document.querySelector("#rsc").click());
  await intenta("entrega al gestor", () => { cpAbre("ges"); document.querySelector("#gk").value = "20"; document.querySelector("#gg").value = "Gestora Ejemplo"; document.querySelector("#gadd").click(); });
  await intenta("importar del gestor", () => gImpAbrir());
  await intenta("histórico en CSV", () => v9Import(v9CsvRecs("fecha;grupo;zona;tipo;kg\n2026-10-02;IT;Planta 1;papel;5")));
  await intenta("equipo del inventario", () => { document.querySelector("#imod").value = "ThinkPad"; document.querySelector("#iadd").click(); });
  await intenta("cualquier otro que use addRec", () => addRec({ id: rid(), ts: Date.now(), clase: "IT", zona: "Planta 1", tipo: "papel", kg: 2, reuse: false }));
  await sinErrores(err);
});

test("todo lo anotado se sigue pudiendo descargar", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: FIN, ep_recs: recogidas(12), ep_ges: [ENTREGA] } });
  const baja = async hace => { const [f] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), hace()]); return f.suggestedFilename(); };
  await page.evaluate(() => cpAbre("inf")); await page.selectOption("#mper", "todo");
  expect(await baja(() => page.click("#dpdf"))).toMatch(/\.pdf$/); expect(await baja(() => page.click("#dcsv"))).toMatch(/\.csv$/);
  await page.evaluate(() => cpAbre("ges")); expect(await baja(() => page.click("#gcsv"))).toBe("entregas-gestor.csv");
  expect(await baja(() => page.evaluate(() => v9Backup()))).toMatch(/^EcoPunto_copia_/);
  await page.evaluate(() => tab(0));
  expect(await baja(() => page.locator("#pilfin button", { hasText: "Informe del piloto" }).click())).toContain("informe_del_piloto");
  await sinErrores(err);
});

test("sin plan se puede borrar una recogida y deshacerlo", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_plan: FIN, ep_recs: recogidas(6) } });
  await page.evaluate(() => delRec("a2")); expect((await datos(page))[0]).toBe(5);
  await page.locator("button", { hasText: "Deshacer" }).locator("visible=true").first().click(); await expect.poll(async () => (await datos(page))[0]).toBe(6);
  await expect(page.locator(".xdlg")).toHaveCount(0);
});

test("los avisos, las listas vacías y la copia de seguridad no piden anotar cuando no se puede", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_plan: FIN, ep_recs: recogidas(14) } });
  await page.evaluate(() => cpAbre("ges")); await expect(page.locator("#gl .empty")).toHaveText("No hay entregas anotadas.");
  await page.evaluate(() => v9Data()); await expect(page.locator("#v9bk")).toBeVisible(); await expect(page.locator(".xdlg", { hasText: "Importar histórico" })).toHaveCount(0); await nada(page);
  const A = await page.evaluate(() => avList().map(x => [x.k, x.t]));
  expect(A.filter(x => ["full", "idle", "zona", "parado"].includes(x[0]))).toEqual([]);
  expect(A.filter(x => x[0] === "plan").length).toBe(1);
});

test("con el plan pedido se sigue anotando mientras llega la respuesta, y a los 15 días vuelve a cerrarse", async ({ page }) => {
  const pide = n => ({ ep_plan: FIN, ep_recs: recogidas(12), ep_pide: { k: "empresa", f: iso(n), e: "ana@ejemplo.com" } }), quick = page.locator('#wg>.w[data-w="quick"]');
  await abrirEmpresa(page, { extra: pide(3) });
  await expect(quick).toBeVisible(); await expect(page.locator("#pilfin")).toContainText("Plan Empresa pedido");
  await page.evaluate(() => { tab(1); document.querySelector("#rk").value = "3"; add(); }); expect((await datos(page))[0]).toBe(13);
  await abrirEmpresa(page, { extra: pide(16) }); await expect(quick).toBeHidden(); await expect(page.locator("#pilfin")).toContainText("Vuestro mes gratis ha terminado");
});

test("al activarse el plan vuelve todo sin recargar", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: FIN, ep_recs: recogidas(12) } });
  await expect(page.locator("#pilfin")).toBeVisible(); await cambiaPlan(page, "esencial");
  await expect(page.locator("#pilfin")).toHaveCount(0); await expect(page.locator('#wg>.w[data-w="quick"]')).toBeVisible();
  await page.evaluate(() => { tab(1); document.querySelector("#rk").value = "3"; add(); }); expect((await datos(page))[0]).toBe(13);
  await expect(page.locator("#radd")).toBeVisible(); await expect(page.locator(".lmc:visible")).toHaveCount(0);
  await page.evaluate(() => cpAbre("ges")); await expect(page.locator("#gadd")).toBeVisible();
  await sinErrores(err);
});

test("con el plan cancelado también queda como archivo, y el informe es el de renovar", async ({ page }) => {
  const err = vigilar(page), N = await nubeFalsa(page.context(), nube({ plan: "empresa", plan_status: "canceled" }));
  await entra(page); const c = page.locator("#pilfin");
  await expect(c).toContainText("Vuestro plan ha terminado"); await expect(c.locator("button", { hasText: "Informe para renovar" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Vuestro mes gratis"); await page.evaluate(() => { openQL({ t: "papel", z: "Cocina", l: 120, n: "", k: 0 }); });
  await expect(page.locator(".xdlg")).toContainText("Vuestro plan ha terminado"); expect(N.pedidas("ep_add")).toEqual([]);
  // «Tu plan» y los avisos tampoco hablan de un piloto
  await cierra(page); await page.evaluate(() => planAbre()); await expect(page.locator("#pldlg .plup")).toContainText("Vuestro plan ha terminado"); await expect(page.locator("#pldlg .pldias")).toHaveCount(0);
  expect(await page.evaluate(() => avList().find(x => x.k === "plan").t)).toBe("Vuestro plan ha terminado");
  await sinErrores(err);
});

/* ---------- 2. Cuándo empieza el mes gratis ---------- */
const quedan = page => page.evaluate(() => [planPiloto().quedan, !!planVer()]);
test("el mes gratis empieza con la primera recogida, no el día en que se abre la app", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_plan: { id: "piloto", ini: iso(50) } } });
  expect(await quedan(page)).toEqual([30, false]); await expect(page.locator('#wg>.w[data-w="quick"]')).toBeVisible();
  // traer lo del año pasado es empezar hoy, no hace un año
  await page.evaluate(() => v9Import(v9CsvRecs("fecha;grupo;zona;tipo;kg\n2025-10-02;IT;Planta 1;papel;5"))); await expect.poll(async () => (await datos(page))[0]).toBe(1);
  expect(await quedan(page)).toEqual([30, false]);
  // y desde ahí corre, aunque después se borre todo
  await page.evaluate(() => { const p = S.get("ep_plan", null); p.ini = isoD(new Date(Date.now() - 10 * 864e5)); S.set("ep_plan", p); S.set("ep_recs", []); }); await page.reload();
  await page.waitForFunction(() => document.readyState === "complete" && typeof planPiloto === "function"); expect(await quedan(page)).toEqual([20, false]);
});

test("en una organización compartida el mes empieza con lo primero que se anota y es el mismo para todos", async ({ page, context, browser, baseURL }) => {
  // una versión anterior lo puso en marcha al crear la organización, hace dos meses y sin nada anotado
  const N = await nubeFalsa(context, { ...nube({}, { v: 1, sedes: [], retos: [], pil: iso(60) }), recs: { HTLEJ1: [] } });
  await entra(page, 0); expect(await quedan(page)).toEqual([30, false]);
  await page.evaluate(() => { tab(1); document.querySelector("#rk").value = "3"; add(); });
  await expect.poll(() => N.xs.HTLEJ1.data.pil).toBe(iso(0)); expect(await quedan(page)).toEqual([30, false]);
  // otro móvil, diez días después: el mes que cuenta es el de la organización
  N.xs.HTLEJ1.data.pil = iso(10); N.xs.HTLEJ1.ver++;
  const m = await otro(browser, N, baseURL); await anota(m); await expect.poll(() => quedan(m)).toEqual([20, false]); await m.context().close();
});

test("al salir de una organización con el mes terminado, quien empieza por su cuenta tiene el suyo", async ({ page, context }) => {
  await nubeFalsa(context, nube()); await anota(page); await expect.poll(() => quedan(page)).toEqual([0, true]);
  await page.evaluate(() => leaveOrg()); expect(await quedan(page)).toEqual([30, false]);
  await expect(page.locator('#wg>.w[data-w="quick"]')).toBeVisible();
});

/* ---------- 3. En una organización compartida ---------- */
test("a quien anota se le dice que un responsable tiene que elegir plan, y lo que quedó por enviar se envía", async ({ page, context }) => {
  const err = vigilar(page), N = await nubeFalsa(context, nube());
  await limpio(page); await page.addInitScript(d => { if (!localStorage.getItem("ep_q")) localStorage.setItem("ep_q", JSON.stringify([{ cid: "sincobertura", code: "HTLEJ1", ts: Date.now() - 12 * d, clase: "Cocina", zona: "Cocina", tipo: "papel", kg: 5, reuse: false, est: false }])); }, DIA);
  await page.goto("/index.html?org=HTLEJ1"); await lista(page);
  const c = page.locator("#pilfin"); await expect(c).toContainText("un responsable tiene que elegir un plan");
  await expect(c.locator("button", { hasText: "Elegir plan" })).toHaveCount(0);
  await expect.poll(() => N.pedidas("ep_add").map(x => x.p_client_id)).toEqual(["sincobertura"]);
  await c.locator("button", { hasText: "Entrar con mi cuenta" }).click(); await expect(page.locator("#cue")).toBeVisible();
  await sinErrores(err);
});

test("el QR de un contenedor explica que el mes ha terminado en vez de abrir el formulario", async ({ page, context }) => {
  const N = await nubeFalsa(context, nube()); await limpio(page); await page.goto("/index.html?t=papel&z=Cocina&l=120&o=HTLEJ1"); await lista(page);
  await expect(page.locator(".xdlg")).toContainText("Vuestro mes gratis ha terminado"); await expect(page.locator("#ql")).toBeHidden(); expect(N.pedidas("ep_add")).toEqual([]);
});

test("sin respuesta del servidor no se cierra nada: un cliente que paga no se queda sin anotar", async ({ page, context }) => {
  await nubeFalsa(context, { ...nube(), falla: { ep_access: { status: 500, code: "XX000", message: "error" } } });
  await limpio(page); await page.goto("/index.html?org=HTLEJ1"); await page.waitForFunction(() => document.readyState === "complete" && ORG && recs.length > 0); await page.waitForTimeout(600);
  expect(await page.evaluate(() => planVer())).toBe(""); await expect(page.locator('#wg>.w[data-w="quick"]')).toBeVisible();
});

test("si un responsable pide el plan, todo el equipo sigue anotando mientras tanto", async ({ page, context, browser, baseURL }) => {
  const N = await nubeFalsa(context, nube()); await entra(page); await expect.poll(() => page.evaluate(() => planVer())).toBe("fin");
  await page.evaluate(() => planPide("empresa", "mes")); await page.fill("#ppn", "Ana"); await page.check("#ppok"); await page.click("#ppgo"); await expect(page.locator("#ppfin")).toBeVisible();
  await expect.poll(() => page.evaluate(() => planVer())).toBe(""); await expect(page.locator("#pilfin")).toContainText("Plan Empresa pedido");
  // el correo de quien lo pide no viaja a los demás
  await expect.poll(() => N.xs.HTLEJ1.data.ped).toEqual({ k: "empresa", f: iso(0) });
  const m = await otro(browser, N, baseURL); await anota(m); await expect.poll(() => quedan(m)).toEqual([0, false]);
  await m.evaluate(() => { tab(1); document.querySelector("#rk").value = "3"; add(); }); await expect.poll(() => N.pedidas("ep_add").length).toBe(1);
  await m.context().close();
});

/* ---------- 2. El Esencial no abre lo que es de Empresa ---------- */
const ESENCIAL = { id: "esencial", ini: "2026-10-01" }, EQUIPO = { id: "i1", tipo: "portatil", mod: "ThinkPad T480", ser: "SN-1", gr: "IT", zo: "Planta 1", kg: 2, dec: "Reciclar", ts: Date.now() - 20 * DIA };
const SEDES = { v: 1, retos: [], sedes: [{ id: "s1", n: "Centro", p: 10, c: "", z: ["Planta baja"] }, { id: "s2", n: "Puerto", p: 8, c: "", z: ["Planta 1"] }] };
const cierra = page => page.evaluate(() => { try { xDlgClose(true); } catch (e) {} });

test("en el Esencial, lo de Empresa enseña qué es y cómo activarlo, y con Empresa se abre", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: ESENCIAL, ep_recs: recogidas(12, 1), ep_ges: [ENTREGA] } });
  const c = page.locator("#plnb");
  for (const [v, t] of [["esg", "GRI 306"], ["dir", "retorno"], ["cla", "Retos"]]) {
    await page.evaluate(v => { tab(3); setView(v); }, v);
    await expect(c, v).toContainText("Se activa al contratar el plan Empresa"); await expect(c, v).toContainText(t); await expect(page.locator("#p4 .dash"), v).toBeHidden();
  }
  await page.evaluate(() => tab(2));
  await expect(page.locator("#plne")).toContainText("Se activa al contratar el plan Empresa"); await expect(page.locator("#p2 .subtabs")).toBeHidden(); await expect(page.locator("#dtipo")).toBeHidden();
  // lo suyo sigue igual: el resumen, las entregas y el informe en PDF
  for (const v of ["res", "ges", "inf"]) { await page.evaluate(v => { tab(3); setView(v); }, v); await expect(c, v).toHaveCount(0); await expect(page.locator("#p4 .dash"), v).toBeVisible(); }
  await cambiaPlan(page, "empresa");
  for (const v of ["esg", "dir", "cla"]) { await page.evaluate(v => setView(v), v); await expect(c, v).toHaveCount(0); await expect(page.locator("#p4 .dash"), v).toBeVisible(); }
  await page.evaluate(() => tab(2)); await expect(page.locator("#dtipo")).toBeVisible();
  await sinErrores(err);
});

test("en el Esencial la carpeta se ve entera, y descargarla es de Empresa", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: ESENCIAL, ep_recs: recogidas(12, 1), ep_ges: [ENTREGA] } });
  await page.evaluate(() => cpAbre("carp"));
  await expect(page.locator("#dircum [data-cp]").first()).toBeVisible(); await expect(page.locator("#plnb")).toHaveCount(0);
  await expect(page.locator("#cpside .cpno")).toContainText("Empresa");
  await page.click("#cpzip"); await expect(page.locator("#pldlg")).toBeVisible();
  await sinErrores(err);
});

test("en el Esencial, ningún otro camino abre lo de Empresa", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: ESENCIAL, ep_recs: recogidas(12, 1) } });
  let bajadas = 0; page.on("download", () => bajadas++);
  for (const [que, hace] of [["informe anual", () => anPDF(2026)], ["Excel anual", () => anXLSX(2026)], ["CSRD en PDF", () => csrdPDF(2026)], ["CSRD en Excel", () => csrdXLSX(2026)], ["carpeta", () => cpZip()], ["PDF para dirección", () => dirPdf(dirData("mes"))], ["piloto automático", () => auOpen()]]) {
    await cierra(page); await page.evaluate(hace); await expect(page.locator("#pldlg"), que).toBeVisible();
  }
  expect(bajadas).toBe(0);
  await sinErrores(err);
});

test("en el Esencial, Inicio y Avisos no llevan a lo que está cerrado, ni se crean retos solos", async ({ page }) => {
  const err = vigilar(page); await page.clock.setFixedTime(new Date("2026-12-10T10:00:00+01:00"));
  const R = Array.from({ length: 12 }, (_, i) => ({ id: "b" + i, ts: new Date("2026-12-09T10:00:00+01:00").getTime() - i * 4 * DIA, clase: ["IT", "Comercial"][i % 2], zona: "Planta 1", tipo: ["papel", "resto"][i % 2], kg: 9, reuse: false, est: false }));
  await abrirEmpresa(page, { extra: { ep_plan: ESENCIAL, ep_recs: R } });
  await page.evaluate(() => { auRun(); wPreset("all"); });
  expect(await page.evaluate(() => XS.retos.length)).toBe(0);
  for (const w of ["liga", "reto", "part", "auto", "dir", "valor", "tend", "cal", "inv"]) await expect(page.locator(`#wg>.w[data-w="${w}"]`), w).toBeHidden();
  for (const w of ["quick", "mes", "last"]) await expect(page.locator(`#wg>.w[data-w="${w}"]`), w).toBeVisible();
  expect(await page.evaluate(() => avList().filter(x => ["auto", "reto"].includes(x.k) && !/^meta:/.test(x.id)).map(x => x.id))).toEqual([]);
  // en la pantalla de la entrada, lo recogido por tipo en vez de la liga
  await page.evaluate(() => kioOpen()); await expect(page.locator(".kio .klg")).toContainText("Residuos de"); await page.evaluate(() => kioClose());
  // y al personalizar no se ofrecen
  await page.evaluate(() => { wPreset("rec"); wEditMode(true); });
  await expect(page.locator('#wtrc [data-wa="dir"]')).toBeHidden(); await expect(page.locator('#wpre [data-wp="dir"]')).toBeHidden(); await expect(page.locator('#wpre [data-wp="op"]')).toBeVisible();
  await page.evaluate(() => wEditMode(false)); await cambiaPlan(page, "empresa");
  await page.evaluate(() => { wPreset("all"); auRun(); });
  await expect(page.locator('#wg>.w[data-w="dir"]')).toBeVisible(); expect(await page.evaluate(() => XS.retos.length)).toBe(1);
  await sinErrores(err);
});

test("los equipos que ya estaban dados de alta se siguen viendo y descargando sin el plan que los incluye", async ({ page }) => {
  const err = vigilar(page);
  for (const plan of [ESENCIAL, { ...FIN, src: "cancelado" }]) {
    await abrirEmpresa(page, { extra: { ep_plan: plan, ep_recs: recogidas(12), ep_inv: [EQUIPO] } }); page.conPlan = plan === ESENCIAL;
    await page.evaluate(() => tab(2));
    await expect(page.locator("#plne")).toContainText("Empresa"); await expect(page.locator("#ilist")).toContainText("ThinkPad T480"); await expect(page.locator("#iadd")).toBeHidden(); await expect(page.locator("#p2 .subtabs")).toBeHidden();
    const [f] = await Promise.all([page.waitForEvent("download"), page.click("#icsv")]); expect(f.suggestedFilename()).toMatch(/\.csv$/);
  }
  await sinErrores(err);
});

test("el Esencial es de una sede: la segunda se crea con Empresa, y quien ya tenía varias sigue anotando en ellas", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_plan: ESENCIAL, ep_recs: recogidas(12, 1), ep_biz: { nsed: 2 } } });
  await page.evaluate(() => sedesEdit()); await expect(page.locator("#pldlg")).toBeVisible(); await expect(page.locator("#sdl")).toHaveCount(0);
  await abrirEmpresa(page, { extra: { ep_plan: ESENCIAL, ep_recs: recogidas(12, 1), ep_xs: SEDES } });
  await page.evaluate(() => { tab(3); setView("sed"); });
  await expect(page.locator("#plnb")).toContainText("Se activa al contratar el plan Empresa"); await expect(page.locator("#p4 .dash")).toBeHidden();
  await page.evaluate(() => sedesEdit()); await expect(page.locator("#sdl .sdc")).toHaveCount(2); await expect(page.locator("#sdadd")).toBeHidden(); await expect(page.locator("#sdpl")).toContainText("Empresa");
  await cierra(page); const n = (await datos(page))[0];
  await page.evaluate(() => addRec({ id: rid(), ts: Date.now(), clase: "IT", zona: "Planta 1", tipo: "papel", kg: 2, reuse: false })); expect((await datos(page))[0]).toBe(n + 1);
  await sinErrores(err);
});

test("a quien solo anota, en el Esencial no se le enseñan pestañas ni tarjetas cerradas", async ({ page, context }) => {
  const err = vigilar(page); await nubeFalsa(context, nube({ plan: "esencial", plan_status: "active" }));
  await anota(page); await page.waitForFunction(() => planGet().id === "esencial");
  await page.evaluate(() => { tab(3); setView("cla"); });
  expect(await page.evaluate(() => vistaP4())).toBe("res"); await expect(page.locator('#p4 .subtabs [data-v="cla"]')).toBeHidden(); await expect(page.locator("#plnb")).toHaveCount(0);
  for (const w of ["liga", "reto"]) await expect(page.locator(`#wg>.w[data-w="${w}"]`)).toBeHidden();
  expect(await page.evaluate(() => v9Acts().map(a => a[0]).filter(t => ["Liga y retos", "Equipos e inventario"].includes(t)))).toEqual([]);
  await sinErrores(err);
});

for (const [l, fin, cerrado, vacio] of [["en", "Your free month has ended", "Challenges and a league between departments", "No handovers logged."], ["ca", "El vostre mes gratuït ha acabat", "Reptes i lliga entre departaments", "No hi ha lliuraments anotats."], ["eu", "Zuen doako hilabetea amaitu da", "Sailen arteko erronkak eta liga", "Ez dago entregarik idatzita."]])
  test(`los límites se explican también en ${l}`, async ({ page }) => {
    const err = vigilar(page); await page.addInitScript(l => localStorage.setItem("ep_lang", l), l);
    await abrirEmpresa(page, { extra: { ep_lang: l, ep_plan: FIN, ep_recs: recogidas(12) } });
    // nada de la tarjeta se queda en castellano
    const c = page.locator("#pilfin"); await expect(c).toContainText(fin); await expect(c).not.toContainText(/habéis|anotado|descargar|separado|elegid/);
    await page.evaluate(() => cpAbre("ges")); await expect(page.locator("#gl")).toContainText(vacio);
    await page.evaluate(() => planAbre()); await expect(page.locator("#pldlg")).not.toContainText(/Todo lo anotado|Precios sin IVA|Sin fecha de fin/); await cierra(page);
    await abrirEmpresa(page, { extra: { ep_lang: l, ep_plan: ESENCIAL, ep_recs: recogidas(12, 1) } });
    await page.evaluate(() => { tab(3); setView("cla"); }); await expect(page.locator("#plnb")).toContainText(cerrado); await expect(page.locator("#plnb")).not.toContainText(/Se activa|Ver tu plan/);
    await sinErrores(err);
  });

test("lo que se escribe nada más abrir Gestores no se borra al terminar de cargar", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: recogidas(3, 1) } });
  await page.evaluate(() => { document.querySelector("#gg").value = "Gestor Ejemplo"; cpAbre("ges"); });
  await expect(page.locator("#gl")).toContainText("Aún no hay entregas"); await expect(page.locator("#gg")).toHaveValue("Gestor Ejemplo");
});

test("al cerrar el alta, el foco no se va a la página de detrás si ya se ha abierto otra ventana", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => { document.querySelector("#st").focus(); openOnb(); });
  await expect(page.locator("#obn")).toBeFocused();
  await page.evaluate(() => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); mapOpen(); window.FOC = []; document.addEventListener("focusin", e => FOC.push(!!e.target.closest("#mpov"))); });
  await page.waitForTimeout(300); expect(await page.evaluate(() => FOC)).toEqual([true]);
});
