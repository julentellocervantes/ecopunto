// v43: para empresas (importar del gestor, cuadre, sedes, CSRD, equipo y pagos)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

const SEDES = { v: 1, sedes: [{ id: "mad", n: "Madrid", p: 40, c: "Madrid", z: ["Planta baja", "Planta 1"] }, { id: "bil", n: "Bilbao", p: 10, c: "Bilbao", z: ["Almacén"] }], retos: [] };

test("importar un CSV del gestor: detecta columnas, toneladas y LER, y no duplica", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_plan: { id: "empresa", ini: "2026-01-01" } } });
  await page.evaluate(() => { tab(3); setView("ges"); });
  await expect(page.locator("#gimpbtn")).toBeVisible();
  await page.click("#gimpbtn");
  const csv = "Fecha;Código LER;Descripción;Cantidad (t);Nº DI;Gestor\n03/02/2026;20 01 01;Papel y cartón;0,12;DI-001;Recicla Norte\n10/02/2026;160213;Equipos informáticos;0,05;DI-002;RAEE Sur\n15/02/2026;;Sin datos;;;\n";
  await page.setInputFiles("#gimpf", { name: "gestor.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.locator(".gimpres")).toContainText("3 filas leídas");
  await expect(page.locator(".gimpres .gi-ok")).toHaveText("2 nuevas");
  await expect(page.locator("#gimpok")).toHaveText("Añadir 2 entregas");
  await page.click("#gimpok");
  const ges = await page.evaluate(() => GES.map(g => [g.f, g.t, g.kg, g.n, g.g, g.l]));
  expect(ges).toEqual([["2026-02-10", "electronica", 50, "DI-002", "RAEE Sur", "16 02 13*"], ["2026-02-03", "papel", 120, "DI-001", "Recicla Norte", "20 01 01"]]);
  // La misma importación otra vez: todo «ya estaba»
  await page.click("#gimpbtn");
  await page.setInputFiles("#gimpf", { name: "gestor.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.locator(".gimpres .gi-dup")).toHaveText("2 ya estaban");
  await expect(page.locator("#gimpok")).toBeDisabled();
  await sinErrores(err);
});

test("importar un Excel y un PDF del gestor", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => pdfLoad());
  const r = await page.evaluate(async () => {
    // Excel hecho con el mismo generador de la app; la fecha va como número de serie de Excel
    const b = xlsx([{ n: "Retiradas", rows: [["Fecha", "Residuo", "Kg", "Albarán", "Transportista"], [46100, "Tóner y cartuchos", 8.5, "A-77", "Tonerlimp"], ["2026-03-05", "Pilas y baterías", 2, "A-78", "Tonerlimp"]] }]);
    const x = gImpRows(await gImpXlsx(await b.arrayBuffer()), "x");
    // PDF de un certificado (una página por retirada)
    const d = new window.jspdf.jsPDF();
    d.text("Certificado de entrega", 20, 20); d.text("Fecha: 12/03/2026", 20, 30); d.text("Codigo LER: 20 01 01", 20, 40); d.text("Peso neto: 140 kg", 20, 50);
    d.addPage(); d.text("Fecha: 20/03/2026", 20, 30); d.text("LER 15 01 07", 20, 40); d.text("Peso neto: 1,2 t", 20, 50);
    const p = gImpPdfRows(await gImpPdf(d.output("arraybuffer")), "p");
    return { x: x.map(o => [o.f, o.t, o.kg, o.n, o.g]), p: p.map(o => [o.f, o.t, o.kg]) };
  });
  expect(r.x).toEqual([["2026-03-19", "toner", 8.5, "A-77", "Tonerlimp"], ["2026-03-05", "pilas", 2, "A-78", "Tonerlimp"]]);
  expect(r.p).toEqual([["2026-03-12", "papel", 140], ["2026-03-20", "vidrio", 1200]]);
  await sinErrores(err);
});

test("el cuadre con el gestor compara lo anotado con lo certificado", async ({ page }) => {
  const err = vigilar(page);
  const y = new Date().getFullYear();
  const ts = new Date(y, 0, 15, 12).getTime();
  await abrirEmpresa(page, { extra: {
    ep_recs: [{ id: "a1", ts, clase: "IT", zona: "Planta 1", tipo: "papel", kg: 100 }, { id: "a2", ts, clase: "IT", zona: "Planta 1", tipo: "envases", kg: 40 }],
    ep_ges: [{ id: "g1", f: `${y}-01-20`, t: "papel", kg: 104, g: "Recicla", n: "1" }, { id: "g2", f: `${y}-01-21`, t: "envases", kg: 20, g: "Recicla", n: "2" }],
    ep_plan: { id: "empresa", ini: "2026-01-01" } } });
  await page.evaluate(() => { tab(3); setView("ges"); });
  await expect(page.locator(".gcut tbody tr")).toHaveCount(2);
  await expect(page.locator(".gcut tr.gc-ok")).toContainText("Cuadra");
  await expect(page.locator(".gcut tr.gc-dif")).toContainText("-50 %");
  await sinErrores(err);
});

test("sedes: ranking con puesto anterior, alertas por sede en la vista y en Avisos, y CSV", async ({ page }) => {
  const err = vigilar(page);
  const now = Date.now(), D = 864e5;
  const R = [];
  // Madrid separa bien y anota a diario; Bilbao lleva 10 días sin anotar y separa mal
  for (let i = 0; i < 20; i++) R.push({ id: "m" + i, ts: now - i * D, clase: "IT", zona: "Planta 1", tipo: "papel", kg: 5 });
  R.push({ id: "b1", ts: now - 10 * D, clase: "IT", zona: "Almacén", tipo: "resto", kg: 30 }, { id: "b2", ts: now - 11 * D, clase: "IT", zona: "Almacén", tipo: "papel", kg: 5 });
  await abrirEmpresa(page, { extra: { ep_recs: R, ep_xs: SEDES, ep_plan: { id: "empresa", ini: "2026-01-01" } } });
  await page.evaluate(() => { tab(3); setView("sed"); });
  await expect(page.locator(".sdrk li.sdrow")).toHaveCount(2);
  await expect(page.locator(".sdrk li.sdrow").first()).toContainText("Madrid");
  // las alertas van en la fila de su sede
  const bilbao = page.locator(".sdrk li.sdrow", { hasText: "Bilbao" });
  await expect(bilbao.locator(".sdal")).toContainText("días sin registrar");
  await expect(bilbao.locator(".sdal")).toContainText("por debajo del objetivo");
  await expect(page.locator(".sdrk li.sdrow").first().locator(".sdal")).toHaveCount(0);
  expect(await page.evaluate(() => avList().filter(x => x.k === "sede").length)).toBe(2);
  await page.selectOption("#sedrks", "kgp");
  expect(await page.evaluate(() => S.get("ep_sedrk"))).toBe("kgp");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#sedcsv")]);
  expect(dl.suggestedFilename()).toMatch(/^Sedes_.*\.csv$/);
  expect(await page.evaluate(() => sedTexto())).toContain("La que mejor separa es Madrid");
  await sinErrores(err);
});

test("informe CSRD (ESRS E5-5): cifras coherentes, PDF y Excel; en el piloto se activa al contratar", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const y = new Date().getFullYear();
  const D = await page.evaluate(y => { const d = csrdData(y); return { tot: d.E.tot, div: d.E.div, eli: d.E.by.eli, mx: d.mx, noRec: d.noRec, filas: csrdFilas(d).length }; }, y);
  expect(Math.abs(D.div + D.eli - D.tot)).toBeLessThan(0.01);
  const sum = o => o.reu + o.rec + o.val + o.eli;
  expect(Math.abs(sum(D.mx.haz) + sum(D.mx.no) - D.tot)).toBeLessThan(0.01);
  expect(D.filas).toBe(14);
  await page.evaluate(() => { tab(3); setView("esg"); });
  await expect(page.locator("#csrdpdf")).toBeVisible();
  const [pdf] = await Promise.all([page.waitForEvent("download"), page.click("#csrdpdf")]);
  expect(pdf.suggestedFilename()).toBe(`ecopunto-csrd-esrs-e5-${y}.pdf`);
  const [xl] = await Promise.all([page.waitForEvent("download"), page.click("#csrdxls")]);
  expect(xl.suggestedFilename()).toBe(`ecopunto-csrd-esrs-e5-${y}.xlsx`);
  await page.evaluate(() => { S.set("ep_plan", { id: "piloto", ini: new Date().toISOString().slice(0, 10) }); csrdPDF(new Date().getFullYear()); });
  await expect(page.locator("#pldlg")).toBeVisible();
  await sinErrores(err);
});

/* Organización compartida simulada: un servidor falso con las funciones de v43 */
async function conServidor(page, { role = "empleado", account = true, anotar = "todos", acc = {} } = {}) {
  await page.evaluate(({ role, account, anotar, acc }) => {
    window.__rpc = []; window.__acc = acc; // lo que contesta ep_access: se cambia a mitad de la prueba con «servidor()»
    const members = [
      { user_id: "u1", email: "ana@empresa.es", role: "responsable", since: "2026-01-02", last_seen: "2026-12-01", me: true, records: 12 },
      { user_id: "u2", email: "luis@empresa.es", role: "empleado", since: "2026-02-02", last_seen: "2026-12-02", me: false, records: 30 },
    ];
    const org = { id: "o1", code: "ABC234", name: "Pruebas S. L.", kind: "empresa", group_label: "Departamento", group_plural: "Departamentos", groups: ["IT", "Comercial"], zones: ["Planta 1"], goal: 60, authors: "", perms: { anotar, inventario: "todos", mapa: "todos" }, is_admin: role === "responsable", admin_code: role === "responsable" ? "XYZ" : null };
    sb = { auth: { getSession: async () => ({ data: { session: account ? { user: { email: "ana@empresa.es" } } : null } }), onAuthStateChange() {}, signOut: async () => ({}) },
      rpc: async (fn, a) => { window.__rpc.push([fn, a]);
        if (fn === "ep_org") return { data: org, error: null };
        if (fn === "ep_records" || fn === "ep_inv_list" || fn === "ep_inc_list") return { data: [], error: null };
        if (fn === "ep_access") return { data: Object.assign({ role, account, plan: "piloto", plan_status: "piloto", perms: org.perms }, window.__acc), error: null };
        if (fn === "ep_members") return { data: members, error: null };
        if (fn === "ep_member_set") { const m = members.find(x => x.user_id === a.p_user); if (m) m.role = a.p_role; return { data: members.filter(x => x.role !== "fuera"), error: null }; }
        if (fn === "ep_admin_perms") { org.perms = a.p_perms; return { data: org, error: null }; }
        return { data: null, error: { message: "no simulado: " + fn, code: "X" } }; } };
  }, { role, account, anotar, acc });
  await page.evaluate(() => connect("ABC234", true));
  await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc);
}
/** El servidor cambia de respuesta y la app la recibe */
const servidor = (page, acc) => page.evaluate(async acc => { window.__acc = acc; planServidor(await eqAccess()); }, acc);

test("equipo: dirección no puede anotar y el responsable cambia papeles y permisos", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await conServidor(page, { role: "direccion" });
  expect(await page.evaluate(() => eqRole())).toBe("direccion");
  await page.evaluate(() => tab(2));
  await expect(page.locator("#eqnota")).toContainText("Tu acceso es de consulta");
  const n0 = await page.evaluate(() => recs.length);
  await page.evaluate(() => addRec({ ts: Date.now(), clase: "IT", zona: "Planta 1", tipo: "papel", kg: 3 }));
  expect(await page.evaluate(() => recs.length)).toBe(n0);
  expect(await page.evaluate(() => window.__rpc.some(c => c[0] === "ep_add"))).toBe(false);

  await page.reload();
  await page.waitForFunction(() => typeof recs !== "undefined" && document.getElementById("app") && !document.getElementById("app").inert);
  await conServidor(page, { role: "responsable" });
  await page.evaluate(() => eqAbrir());
  await expect(page.locator(".eqt tbody tr")).toHaveCount(2);
  await expect(page.locator('.eqt select[data-u="u1"]')).toBeDisabled();
  await page.selectOption('.eqt select[data-u="u2"]', "direccion");
  await expect.poll(() => page.evaluate(() => window.__rpc.filter(c => c[0] === "ep_member_set").map(c => c[1].p_role))).toEqual(["direccion"]);
  await page.selectOption("#eqan", "cuenta");
  await expect.poll(() => page.evaluate(() => ORG.perms.anotar)).toBe("cuenta");
  await sinErrores(err);
});

test("con «solo con cuenta», quien entra solo con el código no puede anotar", async ({ page }) => {
  await abrirEmpresa(page);
  await conServidor(page, { role: null, account: false, anotar: "cuenta" });
  expect(await page.evaluate(() => eqPuedeAnotar())).toContain("hay que entrar con una cuenta");
});

test("pagos: con enlaces de Stripe, «Tu plan» ofrece pagar con el código de la organización; el plan pagado llega del servidor", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  // Sin enlaces de verdad no se ofrece la tarjeta: el plan se pide desde el mismo sitio (v50)
  await page.evaluate(() => { for (const k of ["esencial", "empresa"]) PAGOS_APP[k] = { mes: "", ano: "" }; PAGOS_APP.portal = ""; planAbre(); });
  await expect(page.locator('#pgw a[href*="stripe.com"]')).toHaveCount(0);
  await expect(page.locator('#pgw [data-pide="empresa:mes"]')).toHaveText("Contratar 79 €/mes");
  // Un enlace de prueba rechaza las tarjetas de verdad: tampoco sale
  await page.evaluate(() => { xDlgClose(true); PAGOS_APP.empresa.mes = "https://buy.stripe.com/test_empresa"; planAbre(); });
  await expect(page.locator('#pgw a[href*="stripe.com"]')).toHaveCount(0);
  await page.evaluate(() => xDlgClose(true));
  await conServidor(page, { role: "responsable" });
  await page.evaluate(() => { PAGOS_APP.empresa.mes = "https://buy.stripe.com/empresa"; PAGOS_APP.empresa.ano = "https://buy.stripe.com/empresa_ano"; PAGOS_APP.portal = "https://billing.stripe.com/p/login/test"; planAbre(); });
  await expect(page.locator('#pgw [data-pg="empresa:mes"]')).toHaveAttribute("href", "https://buy.stripe.com/empresa?client_reference_id=ABC234");
  await expect(page.locator('#pgw [data-pg="empresa:ano"]')).toHaveText("790 €/año");
  await page.evaluate(() => xDlgClose(true));
  // El webhook ha guardado el plan: la app lo adopta (que no se pueda poner a mano, en v51-plan.spec.js)
  await servidor(page, { plan: "empresa", plan_status: "active", plan_since: "2026-12-01T10:00:00Z", plan_until: "2027-01-01T10:00:00Z" });
  expect(await page.evaluate(() => [planGet().id, planGet().src])).toEqual(["empresa", "pago"]);
  await page.evaluate(() => planAbre());
  await expect(page.locator("#pldlg .pgok")).toContainText("Pagado con tarjeta");
  await expect(page.locator("#pldlg .pgok")).toContainText("se renueva el 1 de enero de 2027");
  await expect(page.locator("#pgportal")).toBeVisible();
  await expect(page.locator("#pldlg .plcfg")).toHaveCount(0);
  // Pago fallido: aviso
  await servidor(page, { plan: "empresa", plan_status: "past_due", plan_since: "2026-12-01T10:00:00Z", plan_until: "2027-01-01T10:00:00Z" });
  expect(await page.evaluate(() => avList().some(x => x.t === "Pago del plan"))).toBe(true);
  // Cancelado: vuelve al piloto terminado
  await servidor(page, { plan: "empresa", plan_status: "canceled" });
  expect(await page.evaluate(() => [planGet().id, planPiloto().acabado])).toEqual(["piloto", true]);
  await sinErrores(err);
});

test("web: los botones de pago con tarjeta solo salen con enlace de Stripe y siguen al pago mensual o anual", async ({ page }) => {
  // v50 · Con enlaces de prueba, los clientes no ven el botón; solo con ?pago=prueba
  await page.goto("/web/");
  await expect(page.locator('[data-pay="empresa"]')).toBeHidden();
  await page.goto("/web/?pago=prueba");
  await expect(page.locator('[data-pay="empresa"]')).toHaveAttribute("href", /^https:\/\/buy\.stripe\.com\//);
  await expect(page.locator('[data-pay="empresa"]')).toBeVisible();
  await page.evaluate(() => { PAGOS.esencial.mes = ""; PAGOS.esencial.ano = ""; });
  await page.click('[data-bill="ano"]');
  await expect(page.locator('[data-pay="esencial"]')).toBeHidden();
  await page.evaluate(() => { PAGOS.empresa.mes = "https://buy.stripe.com/m"; PAGOS.empresa.ano = "https://buy.stripe.com/a"; });
  await page.click('[data-bill="ano"]');
  await expect(page.locator('[data-pay="empresa"]')).toHaveAttribute("href", "https://buy.stripe.com/a");
  await page.click('[data-bill="mes"]');
  await expect(page.locator('[data-pay="empresa"]')).toHaveAttribute("href", "https://buy.stripe.com/m");
  await expect(page.locator('[data-pay="esencial"]')).toBeHidden();
});

test("«Tu plan» anima a subir: aviso del piloto, Empresa destacado con el ahorro anual y lo que se desbloquea", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  // desde la v53 el mes empieza con lo primero que se anota
  await page.evaluate(() => { recs.push({ id: "r1", ts: Date.now() - 864e5, clase: "IT", zona: "Planta 1", tipo: "papel", kg: 5, reuse: false, est: false }); S.set("ep_plan", { id: "piloto", ini: isoD(new Date(Date.now() - 20 * 864e5)) }); planAbre(); });
  await expect(page.locator("#pldlg .plup")).toContainText("Os quedan 10 días de piloto");
  await expect(page.locator("#pgw .pgrec .pgnom")).toHaveText("Empresa");
  await expect(page.locator("#pgw .pgrec")).toContainText("ahorráis 158 €");
  await expect(page.locator("#pldlg .plnoh")).toHaveText("Lo que desbloqueáis con Empresa");
  // solo de Corporativo: la formación en cada sede (el contrato de datos va con todos desde la v50)
  await expect(page.locator("#pldlg .plno li.plcorp")).toHaveCount(1);
  // v51 · los 30 días del piloto, a la vista: van 21
  await expect(page.locator("#pldlg .pldias i")).toHaveCount(30);
  await expect(page.locator("#pldlg .pldias i.on")).toHaveCount(21);
  await expect(page.locator("#pgw")).toBeInViewport();
  await sinErrores(err);
});

test("al pulsar una tarjeta de plan se ven sus ventajas y lo que desbloquea", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => planAbre());
  await page.locator('#pgw .pgplan[data-k="empresa"] .pgnom').click();
  await expect(page.locator("#pgdet")).toBeVisible();
  await expect(page.locator("#pgdet .pgdnew")).toContainText("Indicadores ESG");
  await expect(page.locator('#pgw .pgplan[data-k="empresa"] .pgver')).toHaveAttribute("aria-expanded", "true");
  await page.locator('#pgw .pgplan[data-k="esencial"] .pgver').click();
  await expect(page.locator("#pgdet")).toContainText("Plan Esencial");
  await page.locator("#pgdet .pgdx").click();
  await expect(page.locator("#pgdet")).toBeHidden();
  await sinErrores(err);
});
