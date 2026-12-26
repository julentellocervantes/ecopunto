// v50 · Que una empresa llegue, pruebe, contrate y siga: carpeta de auditoría, informe del piloto,
// contratar desde la app, la cuenta de principio a fin y la web con lo que pide la ley.
const { test, expect } = require("@playwright/test");
const { execFileSync } = require("child_process");
const path = require("path");
const { vigilar, abrirEmpresa, sinErrores, datosAlta } = require("./ayuda");
const { nubeFalsa } = require("./nube");

const DIA = 864e5;
const hace = d => new Date(Date.now() - d * DIA);
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const HOTEL = { v: 1, tp: "emp", nombre: "Hotel Prueba", sec: "hosteleria", neg: "hotel", ex: ["aceite"], zonas: ["Cocina", "Comedor", "Plantas"], grupos: ["Cocina", "Sala", "Pisos"] };
/** Un mes de recogidas de un hotel */
function recogidas(dias = 28) {
  const R = []; let n = 0;
  const pon = (d, tipo, kg, clase, zona) => R.push({ id: "p" + (++n) + "x", ts: hace(d).setHours(11, 0, 0, 0), tipo, kg, clase, zona });
  for (let d = dias; d > 0; d--) {
    pon(d, "organico", 30 + (d % 5), "Cocina", "Cocina"); pon(d, "resto", 10 + (d % 3), "Sala", "Comedor");
    if (d % 2) pon(d, "envases", 7, "Sala", "Comedor"); if (d % 3 === 0) pon(d, "papel", 9, "Pisos", "Plantas"); if (d % 4 === 0) pon(d, "vidrio", 12, "Sala", "Comedor"); if (d % 7 === 0) pon(d, "aceite", 8, "Cocina", "Cocina");
  }
  return R.sort((a, b) => b.ts - a.ts);
}
/** Cuántas hojas tiene un PDF */
const hojas = pdf => (pdf.toString("latin1").match(/\/Type\s*\/Page(?![a-z])/g) || []).length;
const carpeta = async page => { await page.evaluate(() => cpAbre("carp")); await page.locator("#dircum [data-cp]").first().waitFor(); };

test.describe("Carpeta de auditoría", () => {
  test("dice qué falta, se completa desde ahí y se descarga entera", async ({ page }) => {
    const err = vigilar(page);
    await abrirEmpresa(page, { extra: {
      ep_cfg: HOTEL, ep_recs: recogidas(), ep_plan: { id: "empresa", ini: iso(hace(40)) }, ep_biz: { pers: 45, aud: { q: "gestor" } },
      ep_ges: [{ id: "g1", f: iso(hace(9)), t: "aceite", kg: 24, g: "Gestor Ejemplo S. L.", n: "DI-1", o: "" }, { id: "g2", f: iso(hace(6)), t: "vidrio", kg: 80, g: "Gestor Ejemplo S. L.", n: "", o: "" }]
    } });
    await carpeta(page);
    await expect(page.locator('[data-cp="reg"]')).toHaveClass(/cp-ok/);
    // una de las dos entregas no tiene documento y el gestor no tiene su n.º de autorización
    await expect(page.locator('[data-cp="ent"]')).not.toHaveClass(/cp-ok/);
    await expect(page.locator('[data-cp="gst"]')).not.toHaveClass(/cp-ok/);
    await page.locator('[data-cp="gst"] button').click();
    await page.fill("#cpga0", "ES-GRU-0001"); await page.click("#cpgok");
    await expect(page.locator('[data-cp="gst"]')).toHaveClass(/cp-ok/);
    await page.locator('[data-cp="ent"] button').click();
    await page.locator(".cpdocs [data-g]").first().fill("DI-2"); await page.click("#cpdok");
    await expect(page.locator('[data-cp="ent"]')).toHaveClass(/cp-ok/);
    const [zip] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click("#cpzip")]);
    expect(zip.suggestedFilename()).toMatch(/^Carpeta_auditoria_Hotel_Prueba_.*\.zip$/);
    const dentro = require("fs").readFileSync(await zip.path()).toString("latin1");
    for (const f of ["1-indice.pdf", "2-registros.xlsx", "3-informe-anual"]) expect(dentro).toContain(f);
    await sinErrores(err);
  });

  test("en el piloto se ve lo que falta y la descarga explica qué plan la trae", async ({ page }) => {
    const err = vigilar(page);
    await abrirEmpresa(page, { extra: { ep_cfg: HOTEL, ep_recs: recogidas(12), ep_plan: { id: "piloto", ini: iso(hace(12)) } } });
    await carpeta(page);
    await expect(page.locator("#dircum [data-cp]")).not.toHaveCount(0);
    await page.click('[data-cpq="ayto"]');
    await expect(page.locator("#cpqs")).toHaveValue("ayto");
    // con el servicio del ayuntamiento no hay entregas a gestor que demostrar
    await expect(page.locator('[data-cp="tas"]')).toBeVisible();
    await page.click("#cpzip");
    await expect(page.locator(".mpdlg, #pldlg").last()).toContainText("Empresa");
    await sinErrores(err);
  });
});

test("los últimos días del piloto traen el informe para quien decide", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_cfg: HOTEL, ep_recs: recogidas(26), ep_plan: { id: "piloto", ini: iso(hace(26)) }, ep_biz: { pers: 45 } } });
  await expect(page.locator("#pilfin")).toContainText("El piloto termina en");
  const [pdf] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click("#pilfininf")]);
  expect(pdf.suggestedFilename()).toMatch(/^EcoPunto_informe_del_piloto_/);
  await page.click("#pilfinx");
  await expect(page.locator("#pilfin")).toHaveCount(0);
  await sinErrores(err);
});

test("el plan se pide desde la app, y si el envío falla quedan los datos para escribir", async ({ page, context }) => {
  const err = vigilar(page), falla = {}, N = await nubeFalsa(context, { falla });
  await abrirEmpresa(page, { extra: { ep_cfg: HOTEL, ep_recs: recogidas(20), ep_plan: { id: "piloto", ini: iso(hace(20)) }, ep_biz: { pers: 45 } } });
  await page.evaluate(() => planAbre());
  // con enlaces de prueba de Stripe no se ofrece la tarjeta: rechazaría las de verdad
  await expect(page.locator('#pldlg a[href*="stripe.com"]')).toHaveCount(0);
  await page.locator('#pldlg [data-pide^="empresa"]').first().click();
  await page.click("#ppgo");
  await expect(page.locator("#pperr")).toHaveText("Escribe tu nombre.");
  await page.fill("#ppn", "Ana Prueba"); await page.fill("#ppe", "ana@ejemplo.com"); await page.fill("#ppt", "600000000"); await page.check("#ppok");
  falla.ep_demo_request = { status: 500, message: "fuera de servicio" };
  await page.click("#ppgo");
  await expect(page.locator("#pperr a[href^='mailto:']")).toBeVisible();
  delete falla.ep_demo_request;
  await page.click("#ppgo");
  await expect(page.locator("#ppfin")).toHaveText("Recibido");
  const d = N.pedidas("ep_demo_request").pop().p_data;
  expect(d).toMatchObject({ name: "Ana Prueba", org: "Hotel Prueba", email: "ana@ejemplo.com", size: "26-100" });
  expect(d.msg).toContain("Plan Empresa, 79 € al mes");
  expect(d.msg).toContain("600000000");
  await page.click("#ppx");
  await page.evaluate(() => planAbre());
  await expect(page.locator(".plpide")).toContainText("Plan Empresa pedido.");
  await sinErrores(err);
});

test("el tutorial cabe en un móvil pequeño, se aparta si se toca el menú y al acabar deja arriba los primeros pasos", async ({ page }, info) => {
  const err = vigilar(page);
  const movil = info.project.name === "movil";
  // en el móvil, con los textos más largos (euskera) y la pantalla más corriente en Android
  if (movil) { await page.setViewportSize({ width: 360, height: 740 }); await page.addInitScript(() => localStorage.setItem("ep_lang", "eu")); }
  await abrirEmpresa(page);
  await page.evaluate(() => { localStorage.removeItem("ep_tour"); tourStart(); });
  const card = page.locator(".tour .tcard"), pasos = await page.evaluate(() => TOUR_P.length);
  for (let i = 0; i < pasos; i++) {
    // la tarjeta, dentro de la pantalla, y los botones, dentro de la tarjeta (antes «Siguiente» se salía)
    await expect.poll(() => card.evaluate(c => { const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && [...c.querySelectorAll("button:not([hidden])")].every(b => { const x = b.getBoundingClientRect(); return x.left >= r.left + 8 && x.right <= r.right - 8; }); }), "paso " + i).toBe(true);
    await page.click(".tour .tnx");
  }
  await expect(card).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.querySelector("#main").scrollTop)).toBe(0);
  // a mitad del recorrido se toca «Balance»: se va a Balance, sin el tutorial encima
  await page.evaluate(() => tourStart()); await page.click(".tour .tnx");
  await page.locator(movil ? '.tabbar [data-t="3"]' : '.side .nv [data-t="3"]').click();
  await expect(card).toHaveCount(0);
  await expect(page.locator("#p4")).toBeVisible();
  // la carpeta, a mano en el menú, y ninguna pestaña con el nombre cortado
  expect(await page.evaluate(() => v9Acts().slice(0, 2).map(a => a[0]))).toEqual(["Resumen para dirección", "Carpeta de auditoría"]);
  await expect(page.locator(".tabbar .splash")).toHaveCount(0); // la onda del toque sobresale del botón mientras se abre
  if (movil) expect(await page.locator(".tabbar button").evaluateAll(B => B.filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent))).toEqual([]);
  await sinErrores(err);
});

test.describe("La cuenta", () => {
  const ENTRADA = { ep_intro: "1", ep_tour: "1" };
  const limpio = async page => page.addInitScript(e => { try { sessionStorage.setItem("ep_intro", e.ep_intro); localStorage.setItem("ep_tour", e.ep_tour); } catch (x) {} }, ENTRADA);

  test("desde la web al equipo: alta rellena, confirmar el correo y la organización se crea sola", async ({ page, context }) => {
    const err = vigilar(page), N = await nubeFalsa(context); await limpio(page);
    await page.goto("/index.html?alta=1&neg=hotel&pers=45&sedes=3&rec=gestor");
    await expect(page.locator("#obpe")).toHaveValue("45");
    await expect(page.locator("#obneg")).toHaveValue("hotel");
    await page.fill("#obn", "Hotel Miramar"); await page.click("#obf"); await page.click("#obf");
    await datosAlta(page); await page.fill("#obe", "ana@ejemplo.com"); await page.fill("#obp", "clave-larga-1"); await page.click("#obcr");
    await expect(page.locator("#obesp")).toContainText("ana@ejemplo.com");
    await expect(page.locator("#obsb")).toBeHidden();
    await page.click("#obl");
    await expect(page.locator("#cuav")).toContainText("Falta confirmar el correo");
    expect(await page.evaluate(() => [CFG.nombre, BIZ.nsed, BIZ.aud && BIZ.aud.q])).toEqual(["Hotel Miramar", 3, "gestor"]);
    await page.click("#cuavot");
    await expect.poll(() => N.correos.length).toBe(2);
    // el enlace del correo
    await page.goto("/icons/icon-192.png"); await page.goto(N.enlace("ana@ejemplo.com"));
    await page.click("#etsno"); // primero, los contenedores y sus etiquetas (v58)
    await expect(page.locator(".cucod")).toHaveText("K7P3QX", { timeout: 15000 });
    expect(N.pedidas("ep_create_org")).toHaveLength(1);
    expect(N.orgs[0].name).toBe("Hotel Miramar");
    // creada una vez: al volver a abrir no se repite
    await page.click("#cuno"); await page.reload();
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.name === "Hotel Miramar");
    await expect(page.locator("#cuav")).toHaveCount(0);
    expect(N.pedidas("ep_create_org")).toHaveLength(1);
    await sinErrores(err);
  });

  test("quien abre la invitación trae su papel, y si hace falta cuenta se lo dice con un botón", async ({ page, context }) => {
    const err = vigilar(page);
    const N = await nubeFalsa(context, { cuentas: [{ email: "ana@ejemplo.com", password: "clave-larga-1" }], orgs: [{ code: "MARSOL", name: "Hotel Sol", duenos: ["ana@ejemplo.com"], perms: { anotar: "cuenta" } }] });
    await limpio(page); await page.goto("/index.html?org=MARSOL");
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc);
    expect(N.pedidas("ep_access").length).toBeGreaterThan(0);
    await page.evaluate(() => tab(1));
    await expect(page.locator("#eqnota")).toContainText("hace falta una cuenta");
    await page.click("#eqentra");
    await expect(page.locator("#ae")).toBeFocused();
    await sinErrores(err);
  });

  test("con mala cobertura, el fallo tardío de un intento no tapa la conexión buena", async ({ page, context }) => {
    await nubeFalsa(context, { orgs: [{ code: "MARSOL", name: "Hotel Sol", perms: {} }] });
    await limpio(page); await page.goto("/index.html?org=MARSOL");
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc);
    const r = await page.evaluate(async () => {
      // el primer intento se queda colgado y falla cuando el segundo ya ha conectado
      const bueno = sb.rpc.bind(sb); let suelta; const lento = new Promise(r => { suelta = r; });
      sb.rpc = fn => fn === "ep_org" ? lento : bueno(fn, { p_code: "MARSOL" }); const a = connect("MARSOL", true);
      sb.rpc = bueno; await connect("MARSOL", true); suelta({ data: null, error: { message: "Failed to fetch" } }); await a;
      return [syncOff, !!(ORG && ORG.acc), ORG && ORG.name];
    });
    expect(r).toEqual([false, true, "Hotel Sol"]);
  });

  test("el enlace también vale en otro dispositivo", async ({ page, context }) => {
    const err = vigilar(page), alta = { p_name: "Hotel Miramar", p_kind: "empresa", p_group_label: "Departamento", p_group_plural: "Departamentos", p_groups: ["Cocina", "Pisos"], p_zones: ["Cocina", "Planta 1"], p_goal: 800, p_authors: "", p_alta: { nif: "B12345674", nom: "Ana Ruiz", tel: "+34612345678", ok: true } };
    const N = await nubeFalsa(context, { cuentas: [{ email: "ana@ejemplo.com", password: "clave-larga-1", meta: { alta } }] }); await limpio(page);
    await page.goto(N.enlace("ana@ejemplo.com")); await page.click("#etsno");
    await expect(page.locator(".cucod")).toHaveText("K7P3QX", { timeout: 15000 });
    expect(await page.evaluate(() => [CFG.nombre, CLASES.join()])).toEqual(["Hotel Miramar", "Cocina,Pisos"]);
    expect(N.cuentas["ana@ejemplo.com"].user.user_metadata.alta).toBeUndefined();
    await sinErrores(err);
  });

  test("«Entrar»: con el código del equipo, o como responsable a su organización", async ({ page, context }) => {
    const err = vigilar(page); await limpio(page);
    await nubeFalsa(context, { cuentas: [{ email: "ana@ejemplo.com", password: "clave-larga-1" }], orgs: [{ code: "K7P3QX", name: "Hotel Sol", duenos: ["ana@ejemplo.com"] }, { code: "K7P4QX", name: "Hotel Mar", duenos: ["ana@ejemplo.com"] }] });
    await page.goto("/index.html?entrar=1");
    await page.fill("#cuc", "nada99"); await page.click("#cucb");
    await expect(page.locator("#cuce")).toContainText("No existe ninguna organización");
    await page.fill("#cue", "ana@ejemplo.com"); await page.fill("#cup", "otra"); await page.click("#cub");
    await expect(page.locator("#cuer")).toHaveText("El correo o la contraseña no coinciden.");
    await page.fill("#cup", "clave-larga-1"); await page.click("#cub");
    await page.locator(".xdlg [data-cu]", { hasText: "Hotel Mar" }).click();
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.name === "Hotel Mar" && ORG.is_admin); // la app se recarga al entrar
    await sinErrores(err);
  });

  test("contraseña olvidada: enlace, contraseña nueva y dentro", async ({ page, context }) => {
    const err = vigilar(page); await limpio(page);
    const N = await nubeFalsa(context, { cuentas: [{ email: "ana@ejemplo.com", password: "vieja-clave" }], orgs: [{ code: "K7P3QX", name: "Hotel Sol", duenos: ["ana@ejemplo.com"] }] });
    await page.goto("/index.html"); await page.click("#wcu");
    await page.fill("#cue", "ana@ejemplo.com"); await page.click("#cuo"); await page.click("#cuob");
    await expect(page.locator("#cuok")).toContainText("ana@ejemplo.com");
    expect(N.correos.pop()).toEqual({ a: "ana@ejemplo.com", tipo: "recovery" });
    await page.goto("/icons/icon-192.png"); await page.goto(N.enlace("ana@ejemplo.com", "recovery"));
    await page.fill("#cunp", "corta"); await page.click("#cunb");
    await expect(page.locator("#cuner")).toHaveText("Escribe 8 caracteres o más.");
    await page.fill("#cunp", "clave-nueva-2"); await page.click("#cunb");
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.name === "Hotel Sol"); // la app se recarga al entrar
    expect(N.cuentas["ana@ejemplo.com"].password).toBe("clave-nueva-2");
    // un enlace caducado lo dice y deja entrar
    await page.evaluate(() => localStorage.clear()); await page.goto("/icons/icon-192.png");
    await page.goto("/index.html#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired");
    await expect(page.locator(".xdlg [role=status]")).toContainText("Ese enlace ha caducado");
    expect(page.url()).not.toContain("error_code");
    await sinErrores(err);
  });

  test("si el servidor no puede mandar el correo, la organización se nos puede pedir", async ({ page, context }) => {
    const err = vigilar(page); await limpio(page);
    const N = await nubeFalsa(context, { falla: { signup: { status: 400, code: 400, error_code: "email_address_not_authorized", msg: "Email address not authorized" } } });
    await page.goto("/index.html?alta=1&neg=hotel&pers=45"); await page.fill("#obn", "Hotel Miramar"); await page.click("#obf"); await page.click("#obf");
    await datosAlta(page); await page.fill("#obe", "ana@ejemplo.com"); await page.fill("#obp", "clave-larga-1"); await page.click("#obcr");
    await page.click("#obped");
    await expect(page.locator("#obm")).toContainText("Recibido.");
    expect(N.pedidas("ep_demo_request").pop().p_data).toMatchObject({ org: "Hotel Miramar", email: "ana@ejemplo.com" });
    await sinErrores(err);
  });
});

test.describe("Web", () => {
  test("«¿Qué os pide la ley?» cambia con cada negocio y lleva las respuestas al alta", async ({ page }) => {
    const err = vigilar(page);
    await page.goto("/web/index.html");
    const estado = id => page.locator(`#lfl [data-id="${id}"]`).getAttribute("data-e").catch(() => null);
    const pon = async (neg, pers, rec, m2) => { await page.selectOption("#lfn", neg); await page.fill("#lfp", String(pers)); await page.locator(`[name="lfr"][value="${rec}"]`).check({ force: true }); if (m2) await page.locator(`[name="lfm"][value="${m2}"]`).check({ force: true }); };
    await pon("hotel", 45, "gestor", "si");
    await expect.poll(() => estado("des")).toBe("si");
    expect(await estado("ent")).toBe("si");
    await expect(page.locator('#lfl [data-id="sep"]')).toContainText("Ley 7/2022, artículo 25");
    // menos de 10 personas: el plan contra el desperdicio no les toca; y con el ayuntamiento no hay entregas que demostrar
    await pon("restaurante", 6, "ayto");
    await expect.poll(() => estado("des")).toBe("no");
    expect(await page.locator('#lfl [data-id="ent"][data-e="si"]').count()).toBe(0);
    // una oficina no sirve comida
    await pon("oficina", 80, "gestor");
    expect(await page.locator('#lfl [data-id="des"][data-e="si"]').count()).toBe(0);
    await expect(page.locator("#lfgo")).toHaveAttribute("href", /alta=1&(neg|sec)=oficina&pers=80&rec=gestor/);
    await sinErrores(err);
  });

  test("en el móvil la portada dice el precio sin bajar, y donde no cabe la maqueta no deja un hueco", async ({ page }, info) => {
    test.skip(info.project.name !== "movil", "Solo móvil");
    const razones = page.locator(".x3-hero .ticks li");
    await page.setViewportSize({ width: 360, height: 740 }); await page.goto("/web/");
    await expect(razones.first()).toContainText("29 €");
    await expect(razones.first()).toBeInViewport();
    await expect(page.locator(".x3-poster")).toBeHidden();
    await expect(razones.last()).toBeInViewport();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".x3-poster")).toBeVisible();
    await expect(razones.first()).toBeInViewport();
    await expect(razones.last()).toBeHidden();
  });

  test("los textos legales se leen: el título a la vista, su índice y la misma cabecera que la web", async ({ page }) => {
    const err = vigilar(page);
    for (const s of ["privacidad", "condiciones", "encargo-tratamiento", "accesibilidad"]) {
      await page.goto(`/legal/${s}.html`);
      // la cabecera es fija: antes tapaba el título
      const [cab, tit] = await page.evaluate(() => [document.querySelector(".top").getBoundingClientRect().bottom, document.querySelector("h1").getBoundingClientRect().top]);
      expect(tit, s).toBeGreaterThan(cab);
      await expect(page.locator('.dind [aria-current="page"]')).toHaveAttribute("href", s + ".html");
      await expect(page.locator(".top .cta")).toHaveAttribute("href", "../index.html?alta=1");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), s).toBeLessThanOrEqual(1);
    }
    // El contrato de datos lo pide la ley para cualquier cliente: va con los cuatro planes
    await page.goto("/web/");
    const fila = page.locator(".cmp tr", { hasText: "Contrato de encargo de tratamiento (RGPD)" });
    await expect(fila.locator('td i[aria-label="Incluido"]')).toHaveCount(4);
    await sinErrores(err);
  });

  test("cada página por sector está al día con la portada y no se sale de la pantalla", async ({ page }) => {
    execFileSync("node", [path.join(__dirname, "..", "scripts", "sectores.js"), "--comprobar"], { stdio: "pipe" });
    const err = vigilar(page);
    for (const s of ["hoteles", "restaurantes", "comercios", "oficinas", "industria", "consultoras"]) {
      await page.goto(`/web/${s}.html`);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), s).toBeLessThanOrEqual(1);
      await expect(page.locator('a[href*="alta=1"]').first()).toBeVisible();
    }
    await sinErrores(err);
  });

  test("la carpeta de ejemplo es un PDF y avisa de que los datos son inventados", async ({ page, request }) => {
    await page.goto("/web/index.html");
    const href = await page.locator('a[href$="carpeta-de-ejemplo.pdf"]').first().getAttribute("href");
    const r = await request.get("/web/" + href);
    expect(r.ok()).toBe(true);
    expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
    await expect(page.locator(".ens-n").first()).toContainText("inventado");
  });
});

test("abrir un PDF con la app ya instalada abre el PDF, no la app", async ({ browser, baseURL }) => {
  const c = await browser.newContext({ serviceWorkers: "allow", baseURL });
  await c.route(u => u.hostname !== "localhost", r => r.abort());
  const p = await c.newPage(); await p.goto("/index.html");
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller || (location.reload(), false), null, { timeout: 20000, polling: 1500 });
  // la misma petición que hace una pestaña nueva, contada desde dentro: tipo de lo que llega
  const tipo = await p.evaluate(async () => { const f = document.createElement("iframe"); f.src = "web/ejemplo/carpeta-de-ejemplo.pdf"; const r = new Promise(ok => { f.onload = ok; }); document.body.append(f); await Promise.race([r, new Promise(ok => setTimeout(ok, 4000))]); try { return f.contentDocument ? f.contentDocument.querySelector("#app") ? "app" : "otro" : "pdf"; } catch (e) { return "pdf"; } });
  expect(tipo).not.toBe("app");
  await c.close();
});

test("con un año de datos: barras a escala y entregas archivadas", async ({ page }) => {
  const err = vigilar(page), R = [];
  for (let d = 360; d > 0; d--) R.push({ id: "y" + d, ts: hace(d).setHours(10, 0, 0, 0), tipo: d % 3 ? "organico" : "papel", kg: d % 3 ? 20 : 8, clase: "Cocina", zona: "Cocina" });
  const G = Array.from({ length: 30 }, (_, i) => ({ id: "e" + i, f: iso(hace(3 + i * 11)), t: "papel", kg: 60 + i, g: "Gestor Ejemplo S. L.", n: "DI-" + i, o: "" }));
  await abrirEmpresa(page, { extra: { ep_cfg: HOTEL, ep_recs: R.sort((a, b) => b.ts - a.ts), ep_ges: G, ep_plan: { id: "empresa", ini: iso(hace(360)) } } });
  await page.evaluate(() => { tab(3); setView("ges"); });
  const filas = page.locator("#gl .rec");
  const n = await filas.count();
  expect(n).toBeLessThan(30);
  await page.click("#glm");
  await expect(filas).toHaveCount(30);
  await sinErrores(err);
});

test.describe("Varias sedes", () => {
  const SD = () => ({ v: 1, retos: [], sedes: [
    { id: "centro1", n: "Centro", p: 12, c: "", z: ["Cocina", "Sala"] },
    { id: "puerto1", n: "Puerto", p: 6, c: "", z: ["Cocina · Puerto", "Sala · Puerto"] }] });
  const ZN = ["Cocina", "Sala", "Cocina · Puerto", "Sala · Puerto"];
  const ORGA = { code: "BRASA1", name: "Grupo Brasa", duenos: ["marta@ejemplo.com"], groups: ["Cocina", "Sala"], zones: ZN, goal: 900, plan: "empresa", plan_status: "active" };
  const RS = () => [["organico", 40, "Cocina", 0], ["resto", 10, "Sala", 1], ["organico", 12, "Cocina", 2], ["vidrio", 8, "Sala", 3]].map(([tipo, kg, grp, z], i) =>
    ({ id: "00000000-0000-4000-8000-00000000010" + i, client_id: "c" + i, ts: new Date(Date.now() - (i + 1) * 2000).toISOString(), grp, zona: ZN[z], tipo, kg, reuse: false, est: false }));
  const nube = context => nubeFalsa(context, { cuentas: [{ email: "marta@ejemplo.com", password: "clave-larga-1" }], orgs: [{ ...ORGA }], xs: { BRASA1: SD() }, recs: { BRASA1: RS() } });
  const limpio = page => page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
  const conectado = page => page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc && XS.sedes.length > 1 && recs.length > 3);
  const jefa = async page => {
    await limpio(page); await page.goto("/index.html?entrar=1");
    await page.fill("#cue", "marta@ejemplo.com"); await page.fill("#cup", "clave-larga-1"); await page.click("#cub"); await conectado(page);
  };

  test("con el enlace de su sede, el móvil anota solo en ella y ve sus cifras", async ({ page, context }) => {
    const err = vigilar(page), N = await nube(context); await limpio(page);
    await page.goto("/index.html?org=BRASA1&sede=puerto1"); await conectado(page);
    await expect(page.locator("#w-quick .qz option")).toHaveText(["Cocina", "Sala"]);
    await expect(page.locator("#w-mes")).toContainText("20 kg");
    await expect(page.locator("#w-quick .qsd")).toHaveCount(0);
    await page.locator('#w-quick .qt button[data-k="vidrio"]').click();
    await page.locator("#w-quick .qz").selectOption({ label: "Sala" });
    await page.locator("#w-quick .qkg").fill("5"); await page.locator("#w-quick .qsv").click();
    await expect.poll(() => N.pedidas("ep_add").map(x => x.p_zona)).toEqual(["Sala · Puerto"]);
    await page.evaluate(() => tab(1));
    await expect(page.locator("#rsdw")).toContainText("Puerto");
    await expect(page.locator("#rz button")).toHaveText(["Cocina", "Sala"]);
    // y puede cambiar si se ha equivocado de local
    await page.click("#rsdc"); await page.locator("[data-sd]", { hasText: "Centro" }).click();
    expect(await page.evaluate(() => zonasV())).toEqual(["Cocina", "Sala"]);
    await sinErrores(err);
  });

  test("con el enlace general, la app pregunta la sede una sola vez", async ({ page, context }) => {
    const err = vigilar(page); await nube(context); await limpio(page);
    await page.goto("/index.html?org=BRASA1"); await conectado(page);
    await page.locator("[data-sd]", { hasText: "Puerto" }).click();
    expect(await page.evaluate(() => zonasV())).toEqual(["Cocina · Puerto", "Sala · Puerto"]);
    await page.reload(); await conectado(page);
    await page.evaluate(() => sdPregunta());
    await expect(page.locator("[data-sd]")).toHaveCount(0);
    expect(await page.evaluate(() => sdFija().n)).toBe("Puerto");
    await sinErrores(err);
  });

  test("quien dirige mira y descarga cada sede por separado", async ({ page, context }) => {
    const err = vigilar(page); await nube(context); await jefa(page);
    await page.evaluate(() => { tab(3); setView("dir"); });
    await expect(page.locator(".dirkt").first()).toContainText("70 kg");
    await page.selectOption("#sdvers", { label: "Puerto" });
    await expect(page.locator(".dirkt").first()).toContainText("20 kg");
    expect(await page.evaluate(() => conSede(sdVista(), () => dirFrase(dirData("mes"))))).toContain("Grupo Brasa · Puerto");
    await page.evaluate(() => setView("carp"));
    const [zip] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click("#cpzip")]);
    expect(zip.suggestedFilename()).toMatch(/^Carpeta_auditoria_Grupo_Brasa_Puerto_/);
    await page.evaluate(() => setView("inf"));
    const [csv] = await Promise.all([page.waitForEvent("download"), page.click("#dcsv")]);
    const filas = require("fs").readFileSync(await csv.path(), "utf8").trim().split("\n").slice(1);
    expect(filas).toHaveLength(2); for (const f of filas) expect(f).toContain("Puerto");
    // al mirar una sede no cambia nada de la organización
    expect(await page.evaluate(() => [recs.length, ORG.name, CFG.nombre, ZONAS.length, XS.sedes.length])).toEqual([4, "Grupo Brasa", "Grupo Brasa", 4, 2]);
    await page.selectOption("#sdvers", "");
    await page.evaluate(() => setView("dir"));
    await expect(page.locator(".dirkt").first()).toContainText("70 kg");
    // en Sedes, cómo va la carpeta de cada una; al pulsarla se abre la suya
    await page.evaluate(() => setView("sed"));
    await expect(page.locator("#sedb [data-sdc]")).toHaveCount(2);
    await page.locator("#sedb .sdrow", { hasText: "Puerto" }).locator("[data-sdc]").click();
    await expect(page.locator("#sdvers option:checked")).toHaveText("Puerto");
    await sinErrores(err);
  });

  test("crear las sedes es escribir su nombre: nacen con sus zonas, su enlace y su cartel", async ({ page, context }) => {
    const err = vigilar(page);
    const N = await nubeFalsa(context, { cuentas: [{ email: "marta@ejemplo.com", password: "clave-larga-1" }], orgs: [{ ...ORGA, zones: ["Cocina", "Sala"] }] });
    await limpio(page); await page.goto("/index.html?entrar=1");
    await page.fill("#cue", "marta@ejemplo.com"); await page.fill("#cup", "clave-larga-1"); await page.click("#cub");
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.is_admin && ORG.acc);
    await page.evaluate(() => { tab(3); setView("sed"); }); await page.click("#sedcfg");
    await page.fill("#sdn0", "Centro"); await page.fill("#sdp0", "12"); await page.click("#sdok");
    await expect(page.locator("#sderr")).toContainText("al menos dos");
    await page.fill("#sdn1", "centro"); await page.click("#sdok");
    await expect(page.locator("#sderr")).toContainText("mismo nombre");
    await page.fill("#sdn1", "Puerto"); await page.fill("#sdp1", "6");
    await page.locator("#sdl .sdc").nth(1).locator("summary").click();
    await page.fill("#sdz1", "Terraza"); await page.press("#sdz1", "Enter"); await page.click("#sdok");
    await expect(page.locator(".sden li")).toHaveCount(2);
    expect(N.orgs[0].zones).toEqual(["Cocina", "Sala", "Cocina · Puerto", "Sala · Puerto", "Terraza · Puerto"]);
    expect(N.xs.BRASA1.data.sedes.map(s => [s.n, s.p, s.z.length])).toEqual([["Centro", 12, 2], ["Puerto", 6, 3]]);
    expect(await page.evaluate(() => [BIZ.pers, BIZ.nsed, new URL(sdUrl(XS.sedes[1])).search.replace(/sede=.*/, "sede=")])).toEqual([18, 2, "?org=BRASA1&sede="]);
    // un cartel por sede, cada uno en su hoja
    await page.evaluate(() => { window.print = () => { window.impreso = true; }; });
    await page.click("#sdimp"); await page.waitForFunction(() => window.impreso);
    expect(hojas(await page.pdf({ preferCSSPageSize: true }))).toBe(2);
    await sinErrores(err);
  });

  test("las entregas al gestor son de una sede, y las de antes se reparten", async ({ page }) => {
    const err = vigilar(page);
    await abrirEmpresa(page, { extra: { ep_cfg: { ...HOTEL, nombre: "Grupo Brasa", zonas: ZN, grupos: ["Cocina", "Sala"] }, ep_xs: SD(), ep_plan: { id: "empresa", ini: iso(hace(40)) },
      ep_ges: [{ id: "g1", f: iso(hace(9)), t: "aceite", kg: 24, g: "Gestor Ejemplo S. L.", n: "DI-1", o: "" }] } });
    await page.evaluate(() => { tab(3); setView("ges"); });
    await expect(page.locator("#gsin")).toContainText("Entregas sin sede: 1");
    await page.click("#gsinb"); await page.locator(".sdgl select").selectOption({ label: "Puerto" }); await page.click("#sdgok");
    await expect(page.locator("#gsin")).toHaveCount(0);
    await page.selectOption("#gsd", { label: "Centro" }); await page.fill("#gk", "9"); await page.fill("#gg", "Gestor Ejemplo S. L."); await page.click("#gadd");
    expect(await page.evaluate(() => GES.map(g => [g.kg, sdNom(g.s)]))).toEqual([[9, "Centro"], [24, "Puerto"]]);
    await page.selectOption("#sdvers", { label: "Puerto" });
    await expect(page.locator("#gl .rec")).toHaveCount(1);
    await expect(page.locator("#gl .rec")).toContainText("24 kg");
    await sinErrores(err);
  });
});

test("con más de cuatro contenedores se imprimen todas las etiquetas QR, no solo la primera hoja", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => {
    window.print = () => { window.impreso = true; };
    openCfg(); W.base = "https://ejemplo.es/"; $("#cfb").value = W.base; W.bins = Array.from({ length: 9 }, (_, i) => ({ n: "Contenedor " + (i + 1), t: "papel", l: 120, z: "Almacén", k: 0 })); $("#bprint").onclick();
    if ($("#bpsolo")) $("#bpsolo").click();
  });
  await page.waitForFunction(() => window.impreso);
  expect(hojas(await page.pdf({ preferCSSPageSize: true }))).toBe(3);
});

test.describe("Idiomas", () => {
  test("euskera: meses y días en euskera, y la marca no se traduce", async ({ page }) => {
    const err = vigilar(page);
    await page.addInitScript(() => { try { localStorage.setItem("ep_lang", "eu"); sessionStorage.setItem("ep_intro", "1"); } catch (e) {} });
    await page.goto("/index.html");
    await expect(page.locator("#wcu")).toHaveText("Sartu");
    await expect(page.locator("#wt")).toHaveText(/^EcoPunto/);
    expect(await page.evaluate(() => i18nStr("18 de junio de 2027"))).toMatch(/ekain/i);
    expect(await page.evaluate(() => i18nStr("3 de septiembre de 2026"))).toMatch(/irail/i);
    await sinErrores(err);
  });
});
