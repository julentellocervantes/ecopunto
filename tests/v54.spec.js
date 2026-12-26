// v54 · Nadie entra en la app sin cuenta o código, el piloto pide los datos de la empresa y el mes gratis lo cuenta el servidor.
// La puerta no está en localhost: aquí se abre la app como si estuviera publicada.
const { test, expect } = require("@playwright/test");
const { vigilar, datosAlta, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");
const URLP = "http://ecopunto.localhost:8123";
const CUENTA = { email: "ana@ejemplo.com", password: "clave-larga-1" };
const HOTEL = { code: "MARSOL23", name: "Hotel Sol", duenos: [CUENTA.email], perms: { anotar: "todos" } };
const limpio = page => page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (e) {} });
const fuera = async page => { await page.waitForFunction(() => typeof accOk === "function" && typeof altaLee === "function"); await expect(page.locator("#wl")).toBeVisible(); await expect(page.locator("#app")).toBeHidden(); expect(await page.evaluate(() => document.getElementById("app").inert)).toBe(true); };
const entra = async page => { await page.goto(URLP + "/index.html?org=MARSOL23"); await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc && !document.getElementById("app").inert); };

test.describe("La puerta", () => {
  test("ningún enlace de la web ni de un QR abre la app sin cuenta o código", async ({ page, context }) => {
    const err = vigilar(page); await nubeFalsa(context); await limpio(page);
    for (const q of ["", "?t=organico&z=Cocina&l=100", "?scan=1", "?demo=emp", "?avisos=1", "?t=papel&o=NOEXISTE"]) { await page.goto(URLP + "/index.html" + q); await fuera(page); }
    // ni con lo que dejaba puesto una versión anterior, ni con una organización inventada
    await page.evaluate(() => { localStorage.setItem("ep_seen", "1"); sessionStorage.setItem("ep_skip", "1"); localStorage.setItem("ep_cfg", JSON.stringify({ v: 1, tp: "emp", nombre: "Bar", zonas: ["Barra"], grupos: ["Sala"] })); localStorage.setItem("ep_recs", JSON.stringify([{ id: "r1", ts: Date.now(), clase: "Sala", zona: "Barra", tipo: "papel", kg: 2 }])); });
    await page.goto(URLP + "/index.html"); await fuera(page);
    // lo que ya había anotado no se pierde: se puede descargar
    await expect(page.locator("#wav")).toContainText("1 recogida anotada");
    const [d] = await Promise.all([page.waitForEvent("download"), page.locator("#wav button").click()]); expect(d.suggestedFilename()).toMatch(/json$/);
    await page.evaluate(() => localStorage.setItem("ep_org", JSON.stringify("INVENTAD"))); await page.goto(URLP + "/index.html"); await fuera(page);
    // las teclas rápidas tampoco
    await page.evaluate(() => document.activeElement && document.activeElement.blur()); for (const k of ["s", "2", "Control+k", "n"]) await page.keyboard.press(k); await fuera(page);
    await expect(page.locator(".v9pal,.xdlg,#sheet:not([hidden])")).toHaveCount(0); await sinErrores(err);
  });

  test("con el código del equipo se entra, y al salir se cierra", async ({ page, context }) => {
    const err = vigilar(page); await nubeFalsa(context, { orgs: [HOTEL] }); await limpio(page);
    await page.goto(URLP + "/index.html"); await page.click("#wcu"); await page.fill("#cuc", "marsol23"); await page.click("#cucb");
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.name === "Hotel Sol" && !document.getElementById("app").inert);
    await expect(page.locator("#wl")).toHaveCount(0); await expect(page.locator("#app")).toBeVisible();
    await page.reload(); await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && !document.getElementById("app").inert);
    await Promise.all([page.waitForEvent("load"), page.evaluate(() => { leaveOrg(); })]); await fuera(page); await sinErrores(err);
  });

  test("el QR de un contenedor de la empresa entra y abre su ficha", async ({ page, context }) => {
    const err = vigilar(page); await nubeFalsa(context, { orgs: [HOTEL] }); await limpio(page);
    await page.goto(URLP + "/index.html?t=organico&z=Planta%20baja&l=100&o=MARSOL23");
    await expect(page.locator("#ql")).toBeVisible({ timeout: 15000 }); await expect(page.locator("#wl")).toHaveCount(0); await sinErrores(err);
  });

  test("si el servidor falla un momento, quien ya estaba dentro sigue dentro", async ({ page, context }) => {
    await nubeFalsa(context, { orgs: [HOTEL] }); await limpio(page); await entra(page);
    await context.unroute("https://*.supabase.co/**"); await nubeFalsa(context, { falla: { ep_org: { status: 500, code: "XX000", message: "fallo interno" } } });
    await page.goto(URLP + "/index.html"); await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.name === "Hotel Sol" && !document.getElementById("app").inert);
  });
});

test.describe("El piloto", () => {
  const hastaDatos = async (page, q = "?alta=1&neg=hotel&pers=45") => { await page.goto(URLP + "/index.html" + q); await page.fill("#obn", "Hotel Miramar"); await page.click("#obf"); await page.click("#obf"); await expect(page.locator("#obnif")).toBeVisible(); };

  test("pide los datos, dice qué falta y no deja seguir sin cuenta", async ({ page, context }) => {
    const err = vigilar(page), N = await nubeFalsa(context); await limpio(page); await hastaDatos(page);
    await expect(page.locator("#obf")).toBeHidden(); await expect(page.locator("#obl")).toBeHidden();
    const pide = async (sel, txt) => { await page.click("#obcr"); await expect(page.locator("#obm")).toHaveText(txt); await expect(page.locator(sel)).toBeFocused(); };
    await page.fill("#obnif", "B12345678"); await pide("#obnif", "Ese NIF no es válido: revisa las cifras y la letra.");
    await page.fill("#obnif", "b-1234567-4"); await pide("#obnom", "Escribe tu nombre y apellidos.");
    await page.fill("#obnom", "Ana Ruiz"); await page.fill("#obtel", "123"); await pide("#obtel", "Escribe un teléfono válido.");
    await page.fill("#obtel", "612 345 678"); await page.fill("#obe", CUENTA.email); await page.fill("#obp", CUENTA.password); await pide("#obok", "Marca la casilla para aceptar las condiciones.");
    await page.locator("#obok").check(); await page.click("#obcr");
    await expect(page.locator("#obesp")).toContainText("Hasta que lo abras no se puede entrar"); expect(N.pedidas("signup")).toHaveLength(1);
    expect(N.pedidas("signup")[0].data.alta.p_alta).toEqual({ nif: "B12345674", tel: "+34612345678", nom: "Ana Ruiz", ok: true });
    await page.click("#obre"); await expect.poll(() => N.correos.length).toBe(2);
    await page.goto(URLP + "/index.html"); await fuera(page); await expect(page.locator("#wav")).toContainText("Falta confirmar el correo");
    await page.goto("/icons/icon-192.png"); await page.goto(URLP + N.enlace(CUENTA.email)); await page.click("#etsno");
    await expect(page.locator(".cucod")).toBeVisible({ timeout: 15000 }); await expect(page.locator("#wl")).toHaveCount(0);
    expect(N.pedidas("ep_create_org")[0].p_alta.nif).toBe("B12345674"); await sinErrores(err);
  });

  test("con un NIF que ya tuvo piloto no se crea otro, y se explica en el mismo formulario", async ({ page, context }) => {
    const err = vigilar(page), N = await nubeFalsa(context, { nifs: ["B12345674"] }); await limpio(page); await hastaDatos(page); await datosAlta(page);
    await page.fill("#obe", CUENTA.email); await page.fill("#obp", CUENTA.password); await page.click("#obcr"); await expect(page.locator("#obesp")).toBeVisible();
    await page.goto("/icons/icon-192.png"); await page.goto(URLP + N.enlace(CUENTA.email));
    await expect(page.locator("#obm")).toContainText("Con estos datos ya se ha pedido un piloto", { timeout: 15000 });
    await expect(page.locator("#obnif")).toHaveValue("B12345674"); await expect(page.locator("#obn")).toHaveValue("Hotel Miramar"); await expect(page.locator("#app")).toBeHidden(); expect(N.orgs).toHaveLength(0);
    // con la cuenta ya confirmada, se corrige y se crea sin otro correo
    await page.fill("#obnif", "12345678Z"); await page.locator("#obok").check(); await page.click("#obcr"); await page.click("#etsno"); await expect(page.locator(".cucod")).toBeVisible({ timeout: 15000 }); expect(N.orgs).toHaveLength(1); await sinErrores(err);
  });

  test("NIF y teléfono: las mismas reglas que el servidor", async ({ page }) => {
    await page.goto("/index.html"); const r = await page.evaluate(() => ({ bien: ["B12345674", "ES B-12345674", "12345678z", "X1234567L", "Q2826000H", "G28029643"].map(altaNif), mal: ["", "B12345678", "12345678A", "00000000T", "B00000000", "K0000000T", "<b>"].map(altaNif), tel: ["612345678", "0034 612 345 678", "+351 912 345 678", "34912345678"].map(altaTel), telmal: ["123", "666666666", "+34512345678", "abc"].map(altaTel) }));
    expect(r.bien).toEqual(["B12345674", "B12345674", "12345678Z", "X1234567L", "Q2826000H", "G28029643"]); expect(r.mal.join("")).toBe("");
    expect(r.tel).toEqual(["+34612345678", "+34612345678", "+351912345678", "+34912345678"]); expect(r.telmal.join("")).toBe("");
  });

  test("el mes lo cuenta el servidor: ni borrar los datos ni cambiar la fecha lo alargan, y pedir un plan da 15 días", async ({ page, context }) => {
    const err = vigilar(page), hace = d => new Date(Date.now() - d * 864e5).toISOString(), srv = { plan: "piloto", plan_status: "active", abierto: false, cierre: hace(5), pil_ini: hace(35) };
    const N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...HOTEL, srv }] }); await limpio(page);
    await page.goto(URLP + "/index.html"); await page.click("#wcu"); await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub");
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc && ORG.is_admin); expect(await page.evaluate(() => planVer())).toBe("fin");
    await page.evaluate(() => { S.set("ep_plan", { id: "piloto", ini: isoD(), r: ORG.code }); planTodo(); plnTodo(); }); expect(await page.evaluate(() => [planVer(), planPiloto().acabado])).toEqual(["fin", true]);
    await page.evaluate(() => planPide("esencial")); await page.fill("#ppn", "Ana Ruiz"); await page.fill("#ppe", CUENTA.email); await page.locator("#ppok").check(); await page.click("#ppgo"); await expect(page.locator("#ppfin")).toBeVisible();
    expect(N.pedidas("ep_plan_pide")).toHaveLength(1); expect(await page.evaluate(() => planVer())).toBe(""); await sinErrores(err);
  });

  test("una recogida que el servidor rechaza por el plan se queda en la cola, no se tira", async ({ page, context }) => {
    await nubeFalsa(context, { orgs: [HOTEL], falla: { ep_add: { status: 402, code: "PT402", message: "El mes gratis ha terminado: para seguir anotando, elegid un plan" } } }); await limpio(page); await entra(page);
    await page.evaluate(() => cloudAdd({ ts: Date.now(), clase: "Cocina", zona: "Planta baja", tipo: "papel", kg: 3, reuse: false, est: false }));
    await expect(page.locator("#toast")).toContainText("El mes gratis ha terminado"); expect(await page.evaluate(() => Q().length)).toBe(1);
  });
});

test("cambiar el código de la organización desde «Equipo y papeles»", async ({ page, context }) => {
  const err = vigilar(page), N = await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ ...HOTEL }] }); await limpio(page);
  await page.goto(URLP + "/index.html"); await page.click("#wcu"); await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub");
  await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc && ORG.is_admin && !document.getElementById("app").inert); await page.evaluate(() => eqAbrir());
  await page.click("#eqcod"); await page.click("#eqcod"); await expect(page.locator(".cucod")).toHaveText("NUEV2345", { timeout: 15000 }); expect(N.pedidas("ep_admin_rotate")).toHaveLength(1); await sinErrores(err);
});

test.describe("Seguridad", () => {
  // Cualquiera con el código puede llamar al servidor sin la app: lo que llegue de allí se pinta como texto, nunca como HTML
  test("ningún dato de la organización se ejecuta como código", async ({ page, context }) => {
    const X = '"><img src=x onerror="window.PWN=1"><svg onload="window.PWN=1">', T = "<b data-canario>k</b>" + X;
    const rec = i => ({ id: "00000000-0000-4000-8000-00000000000" + i, client_id: "c" + i + T, ts: new Date(Date.now() - i * 36e5).toISOString(), grp: T, zona: T, tipo: "papel", kg: 3 + i, reuse: false, est: false });
    const org = { ...HOTEL, name: "Hotel " + T, groups: ["Sala" + T, T], zones: ["Planta" + T, T], group_label: "Grupo" + T, group_plural: "Grupos" + T, authors: T };
    const ges = { id: "g1", f: new Date().toISOString().slice(0, 10), kg: 5, g: T, d: T, n: T, t: "papel", tipo: "papel", ler: T, doc: T, op: T, mat: T };
    const inv = { id: "i1", n: T, tipo: T, marca: T, mod: T, sn: T, g: T, u: T, est: T, nota: T, zona: T, dest: T, f: new Date().toISOString().slice(0, 10) };
    await nubeFalsa(context, { cuentas: [CUENTA], orgs: [org], recs: { MARSOL23: [1, 2, 3, 4, 5, 6].map(rec) }, items: { MARSOL23: { ges: { g1: ges }, biz: { b1: { nota: T } } } }, xs: { MARSOL23: { sedes: [{ id: "s1" + X, n: T, g: [T], z: [T] }], mis: [{ c: "x" + X, n: T, e: T }], inc: [{ id: "n1", t: T, z: T, n: T, f: Date.now() }], neg: { s: T, n: T, off: [T] }, ped: { k: T, f: T } } } });
    await limpio(page); await page.goto(URLP + "/index.html"); await page.click("#wcu"); await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub");
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc && !document.getElementById("app").inert);
    const malas = await page.evaluate(async inv => {
      const fallos = new Set(), mira = d => { if (document.querySelector("[data-canario],img[src=x],svg[onload]")) { const e = document.querySelector("[data-canario],img[src=x],svg[onload]"); fallos.add(d + ": " + (e.closest("[id]") || {}).id + " · " + e.parentElement.outerHTML.slice(0, 260)); document.querySelectorAll("[data-canario],img[src=x],svg[onload]").forEach(e => e.remove()); } }, espera = () => new Promise(r => setTimeout(r, 120));
      const haz = async (d, f) => { try { await f(); } catch (e) {} await espera(); mira(d); };
      mira("inicio"); INV = [inv];
      for (const t of [0, 1, 2, 3, 4]) await haz("pestaña " + t, () => tab(t));
      for (const v of ["res", "carp", "ges", "inf", "dir", "esg", "liga"]) await haz("balance " + v, () => { tab(3); const b = document.querySelector(`#p4 .subtabs [data-v="${v}"]`); if (b) b.click(); });
      for (const [d, f] of Object.entries({ inv: () => invRend(), ajustes: () => openSheet(), equipo: () => eqAbrir(), plan: () => planAbre(), avisos: () => avOpen(), espacios: () => openSpm(document.querySelector(".brand")), pantalla: () => { kioOpen(); }, buscar: () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true })); }, invita: () => cuLista(), alta: () => openOnb(), sedes: () => sdAbre && sdAbre() })) { await haz(d, f); try { kioClose(); closeSpm(); } catch (e) {} }
      return [...fallos];
    }, inv);
    expect(malas).toEqual([]); expect(await page.evaluate(() => window.PWN)).toBeUndefined();
  });

  test("la política de contenido no rompe nada y corta el código metido en la página", async ({ page, context }) => {
    const csp = []; page.on("console", m => { if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await nubeFalsa(context, { orgs: [HOTEL] }); await limpio(page); await entra(page);
    for (const t of [0, 1, 2, 3]) await page.evaluate(t => tab(t), t); await page.waitForTimeout(500); expect(csp).toEqual([]);
    await page.evaluate(() => { const d = document.createElement("div"); d.innerHTML = '<img src="data:," onerror="window.PWN=1">'; document.body.append(d); const s = document.createElement("script"); s.textContent = "window.PWN=2"; document.body.append(s); }); await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.PWN)).toBeUndefined(); csp.length = 0;
    for (const p of ["/admin.html", "/impacto.html", "/web/index.html", "/legal/privacidad.html"]) { await page.goto(URLP + p); await page.waitForTimeout(400); expect(await page.locator('meta[http-equiv="Content-Security-Policy"]').count(), p).toBe(1); }
    expect(csp).toEqual([]);
  });
});
