// v51.1 · Un plan de pago sale de la cuenta de la organización en el servidor. Lo que diga el dispositivo por su cuenta no vale
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");

const DIA = 864e5, iso = n => new Date(Date.now() - n * DIA).toISOString().slice(0, 10);
const CUENTA = { email: "ana@ejemplo.com", password: "clave-larga-1" };
const HOTEL = { code: "HTLEJ1", name: "Hotel Ejemplo", duenos: [CUENTA.email], groups: ["Cocina", "Pisos"], zones: ["Cocina", "Plantas"], goal: 900 };
const anotado = n => Array.from({ length: n }, (_, i) => ({ id: "00000000-0000-4000-8000-0000000003" + String(i).padStart(2, "0"), client_id: "p" + i, ts: new Date(Date.now() - (i + 1) * DIA).toISOString(), grp: "Cocina", zona: "Cocina", tipo: "organico", kg: 12, reuse: false, est: false }));
const plan = page => page.evaluate(() => { const p = planGet(); return [p.id, p.src || ""]; });
const conectada = page => page.waitForFunction(() => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && ORG.acc && recs.length > 0);
/** Entra como responsable de la organización */
async function entra(page) {
  await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
  await page.goto("/index.html?entrar=1");
  await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub"); await conectada(page);
}

test("«Tu plan» no deja ponerse un plan de pago: dice dónde se activa y lleva hasta allí", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page);
  await page.evaluate(() => planAbre()); const d = page.locator("#pldlg");
  await expect(d.locator("select")).toHaveCount(0);
  await d.locator(".plcfg summary").click();
  await expect(d.locator(".plcfg")).toContainText("El plan se activa en la cuenta de vuestra organización");
  await d.locator(".plcfg button", { hasText: "Entrar" }).click();
  await expect(page.locator("#cuc")).toBeVisible();
  // y quien aún no la tiene la crea con lo que ya ha puesto en este dispositivo
  await page.evaluate(() => { xDlgClose(); planAbre(); }); await d.locator(".plcfg summary").click();
  await d.locator(".plcfg button", { hasText: "Crear la cuenta" }).click();
  await expect(page.locator("#obe")).toBeVisible(); await expect(page.locator("#pldlg")).toHaveCount(0);
  expect(await page.evaluate(() => document.querySelector("#obn").value)).toBe("Pruebas S. L.");
  await sinErrores(err);
});

for (const [caso, guardado] of [["marcado a mano en una versión anterior", { id: "empresa", ini: iso(3), prev: "piloto" }], ["traído por una copia de seguridad", { id: "empresa", ini: iso(3), src: "pago", st: "active" }]])
  test("un plan " + caso + " no vale sin la cuenta: sigue el piloto desde la primera recogida", async ({ page }) => {
    const err = vigilar(page), R = [2, 7, 12].map(n => ({ id: "a" + n, ts: Date.now() - n * DIA, clase: "IT", zona: "Planta 1", tipo: "papel", kg: 4, reuse: false, est: false }));
    await abrirEmpresa(page, { extra: { ep_recs: R } });
    await page.evaluate(p => localStorage.setItem("ep_plan", JSON.stringify(p)), guardado); await page.reload();
    await page.waitForFunction(() => document.readyState === "complete" && typeof planGet === "function");
    expect(await plan(page)).toEqual(["piloto", ""]);
    expect(await page.evaluate(() => planPiloto().quedan)).toBe(18);
    await page.evaluate(() => { tab(3); setView("esg"); });
    await expect(page.locator('#p4 .box[data-s="esg"]')).toBeHidden(); await expect(page.locator("#plnb")).toContainText("Se activa al contratar el plan Empresa");
    await sinErrores(err);
  });

test("el plan contratado llega de la cuenta, vale sin conexión y se va si el servidor lo quita", async ({ page, context }) => {
  const err = vigilar(page), N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...HOTEL, plan: "empresa", plan_status: "active", plan_since: "2026-12-01T10:00:00Z" }], recs: { HTLEJ1: anotado(6) } });
  await entra(page); await expect.poll(() => plan(page)).toEqual(["empresa", "pago"]);
  await page.evaluate(() => { tab(3); setView("esg"); }); await expect(page.locator('#p4 .box[data-s="esg"]')).toBeVisible();
  await page.evaluate(() => planAbre()); await expect(page.locator("#pldlg .pgok")).toContainText("Plan activo"); await expect(page.locator("#pldlg .plcfg")).toHaveCount(0);
  // sin cobertura, la última respuesta del servidor sigue valiendo
  const corta = r => r.abort(); await context.route("https://*.supabase.co/**", corta); await page.reload();
  await page.waitForFunction(() => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && syncOff); expect(await plan(page)).toEqual(["empresa", "pago"]);
  // el servidor dice que ya no está contratado
  await context.unroute("https://*.supabase.co/**", corta); Object.assign(N.orgs[0], { plan: "piloto", plan_status: "piloto" });
  await page.reload(); await conectada(page); await expect.poll(() => plan(page)).toEqual(["piloto", ""]);
  await sinErrores(err);
});

test("al desconectarse de la organización, su plan no se queda en el dispositivo", async ({ page, context }) => {
  await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...HOTEL, plan: "empresa", plan_status: "active", plan_since: "2026-01-01T10:00:00Z" }], recs: { HTLEJ1: anotado(6) } });
  await entra(page); await expect.poll(() => plan(page)).toEqual(["empresa", "pago"]);
  await page.evaluate(() => leaveOrg()); expect(await plan(page)).toEqual(["piloto", ""]);
  // quien empieza aquí por su cuenta tiene su mes entero: el plan de la otra organización no le resta días
  expect(await page.evaluate(() => planPiloto().quedan)).toBe(30);
});

test("al volver de pagar, «Tu plan» se pone al día solo", async ({ page, context }) => {
  const N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...HOTEL, plan: "piloto", plan_status: "piloto" }], recs: { HTLEJ1: anotado(6) } });
  await entra(page); await page.evaluate(() => planAbre()); const d = page.locator("#pldlg");
  await expect(d.locator(".pgplan").first()).toBeVisible();
  await d.locator(".plcfg summary").click(); await expect(d.locator(".plcfg")).toContainText("HTLEJ1");
  // el pago entra mientras se está en la otra pestaña
  Object.assign(N.orgs[0], { plan: "empresa", plan_status: "active", plan_since: new Date().toISOString() });
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(d.locator(".plnom")).toHaveText("Empresa"); await expect(d.locator(".pgplan")).toHaveCount(0);
  await expect(page.locator("#toast")).toContainText("Plan Empresa activado");
});

test("el panel de control tampoco entra en el piloto desde el menú de la organización", async ({ page, context }) => {
  await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...HOTEL, plan: "piloto", plan_status: "piloto" }], recs: { HTLEJ1: anotado(6) } });
  await entra(page); await page.evaluate(() => orTiles().find(t => t[0] === "orpanel")[2]());
  await expect(page.locator("#pldlg")).toBeVisible(); expect(page.url()).not.toContain("admin.html");
});

test("pedir un plan sin cuenta dice que se activa en ella y ofrece crearla", async ({ page }) => {
  await abrirEmpresa(page); let enviado = null;
  await page.route("**/rest/v1/rpc/ep_demo_request", r => { enviado = JSON.parse(r.request().postData()); r.fulfill({ status: 200, contentType: "application/json", body: "null" }); });
  await page.evaluate(() => planPide("empresa", "mes"));
  await page.fill("#ppn", "Ana"); await page.fill("#ppe", "ana@ejemplo.com"); await page.check("#ppok"); await page.click("#ppgo");
  await expect(page.locator("#ppfin")).toBeVisible(); expect(enviado.p_data.msg).toContain("Aún sin cuenta en la app");
  await page.locator(".xdlg button", { hasText: "Crear la cuenta" }).click(); await expect(page.locator("#obe")).toHaveValue("ana@ejemplo.com");
});

/* ---------- El aviso de pago de Stripe (supabase/functions/stripe-webhook) ---------- */
test("un pago de prueba de Stripe no activa ningún plan, salvo en la organización que se apunta para probar", async ({}, info) => {
  test.skip(info.project.name === "movil", "no abre ninguna página");
  const crypto = require("crypto"), pedidos = [], f0 = globalThis.fetch; let atiende;
  const secretos = { SUPABASE_URL: "https://servidor.ejemplo", SUPABASE_SERVICE_ROLE_KEY: "clave", STRIPE_WEBHOOK_SECRET: "whsec_ejemplo", STRIPE_PRUEBAS: "prueba1, PRUEB2" };
  globalThis.Deno = { env: { get: k => secretos[k] }, serve: f => { atiende = f; } };
  globalThis.fetch = async (u, o) => { pedidos.push(JSON.parse(o.body)); return new Response("{}", { status: 200 }); };
  try {
    require("../supabase/functions/stripe-webhook/index.ts");
    const llega = async (type, object, livemode) => {
      const cuerpo = JSON.stringify({ id: "evt_1", type, livemode, data: { object } }), t = Math.floor(Date.now() / 1000), v1 = crypto.createHmac("sha256", "whsec_ejemplo").update(t + "." + cuerpo).digest("hex");
      pedidos.length = 0; const r = await atiende(new Request("https://servidor.ejemplo/stripe", { method: "POST", body: cuerpo, headers: { "stripe-signature": `t=${t},v1=${v1}` } }));
      expect(r.status).toBe(200); return pedidos.map(p => [p.p_code, p.p_plan, p.p_status]);
    };
    const pago = code => ({ client_reference_id: code, subscription: "sub_1", customer: "cus_1", amount_subtotal: 7900 });
    expect(await llega("checkout.session.completed", pago("HTLEJ1"), false)).toEqual([]);
    expect(await llega("checkout.session.completed", pago("prueba1"), false)).toEqual([["PRUEBA1", "empresa", "active"]]);
    expect(await llega("checkout.session.completed", pago("HTLEJ1"), true)).toEqual([["HTLEJ1", "empresa", "active"]]);
    // las renovaciones llegan sin código: se buscan por su suscripción. Con un código dentro, vale la misma regla
    const sub = { id: "sub_1", status: "active", customer: "cus_1", metadata: { org: "HTLEJ1" }, items: { data: [{ price: { unit_amount: 7900 } }] } };
    expect(await llega("customer.subscription.updated", sub, false)).toEqual([]);
    expect(await llega("customer.subscription.updated", sub, true)).toEqual([["HTLEJ1", "empresa", "active"]]);
    expect(await llega("customer.subscription.updated", { ...sub, metadata: {} }, false)).toEqual([[null, "empresa", "active"]]);
  } finally { globalThis.fetch = f0; delete globalThis.Deno; }
});
