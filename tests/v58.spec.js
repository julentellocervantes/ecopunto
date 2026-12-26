// v58 · Contenedores y edificios propios en 3D, en la app y en la web; y al terminar el alta, los contenedores y sus etiquetas.
// En las pruebas los gráficos van por software: el 3D de la app se enciende con ep_m3soft y el de la web, con con3d(page).
const fs = require("fs"), path = require("path");
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, con3d, datosAlta, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");
const RAIZ = path.join(__dirname, ".."), SOFT = { ep_m3soft: true }, CUENTA = { email: "ana@ejemplo.com", password: "clave-larga-1" };
const HOTEL = { v: 1, tp: "emp", nombre: "Hotel Miramar", sec: "hosteleria", neg: "hotel", ex: ["aceite", "textil"], zonas: ["Cocina", "Bar", "Plantas"], grupos: ["Cocina", "Sala", "Pisos"] };
const rec = (tipo, kg, d = 0, i = 0) => ({ id: `r-${tipo}-${d}-${i}`, ts: Date.now() - d * 864e5 - i * 1000, clase: "Cocina", zona: "Cocina", tipo, kg, est: false });
const RECS = [rec("organico", 12), rec("vidrio", 8), rec("organico", 10, 1), rec("papel", 5, 2), rec("resto", 6, 3), rec("envases", 4, 4)];
const limpio = page => page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (e) {} });
const entra = async page => { await page.goto("/index.html"); await page.click("#wcu"); await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub"); };
const paginas = f => (fs.readFileSync(f, "latin1").match(/\/Type\s*\/Page\b(?!s)/g) || []).length;

test.describe("Los modelos", () => {
  test("cada residuo tiene su contenedor, cada negocio su edificio, y no hay dos iguales", async ({ page }) => {
    const err = vigilar(page); await abrirEmpresa(page);
    const r = await page.evaluate(async () => {
      const L = await aceTrae(), b = B3(L), huella = g => { let n = 0, s = 0; g.updateMatrixWorld(true); g.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; n += p.count; for (let i = 0; i < p.count; i += 7) s += Math.abs(p.getX(i)) * 3 + p.getY(i) * 5 + Math.abs(p.getZ(i)) * 7; }); return n + ":" + s.toFixed(1); };
      const C = Object.keys(CAT).concat(Object.keys(LERT).map(c => "ler" + c)).filter(k => T[k] || T0[k]), N = [...Object.keys(NEG), ...Object.keys(SECT)];
      return { sinCont: C.filter(k => !CONT3[k]), sinNeg: N.filter(k => !NEG3[k]), sinObj: C.filter(k => !CO3[k]), c: Object.keys(CONT3).filter(k => k[0] !== "_").map(k => huella(contenedor3(L, k, "#2B8150").g || contenedor3(L, k, "#2B8150"))), n: [...new Set(Object.values(NEG3))].map(f => huella(f(P3(L), L, { nombre: "Uno" }).g)), propio: new Set(Object.keys(NEG).map(k => NEG3[k])).size === Object.keys(NEG).length };
    });
    expect(r.sinCont).toEqual([]); expect(r.sinNeg).toEqual([]); expect(r.sinObj).toEqual([]); expect(r.propio, "cada negocio del alta, con un edificio que no usa otro").toBe(true);
    expect(r.c.length).toBeGreaterThanOrEqual(33); expect(new Set(r.c).size).toBe(r.c.length); expect(r.n.length).toBeGreaterThanOrEqual(28); expect(new Set(r.n).size).toBe(r.n.length);
    await sinErrores(err);
  });

  test("la web enseña los mismos contenedores que pone el alta de la app", async ({ page }) => {
    await abrirEmpresa(page);
    const web = new Function(fs.readFileSync(path.join(RAIZ, "web/residuos.js"), "utf8") + ";return{RESI,RESN}")();
    const app = await page.evaluate(() => { const P = Object.fromEntries(Object.entries(NEG).map(([k, n]) => [k, n])); return Object.fromEntries([...Object.entries(P), ["oficina", SECT.oficina], ["otro", SECT.otro]].map(([k, n]) => [k, Object.keys(T).filter(t => tipoOn({ ex: n.ex, off: n.off || [] }, t)).sort()])); });
    for (const k in app) expect(web.RESN[k].split(" ").sort(), k).toEqual(app[k]);
    for (const k of Object.keys(web.RESN).flatMap(n => web.RESN[n].split(" "))) expect(web.RESI[k], k).toBeTruthy();
  });
});

test.describe("Alta: contenedores y etiquetas", () => {
  test("al crear la organización quedan los contenedores puestos y las etiquetas listas; después, el código del equipo", async ({ page, context }) => {
    const err = vigilar(page), N = await nubeFalsa(context, { correo: false }); await limpio(page);
    await page.goto("/index.html?alta=1&neg=hotel&pers=45"); await page.fill("#obn", "Hotel Miramar"); await page.click("#obf"); await page.click("#obf");
    await datosAlta(page); await page.fill("#obe", CUENTA.email); await page.fill("#obp", CUENTA.password); await page.click("#obcr");
    const d = page.locator(".etsd"); await expect(d).toBeVisible({ timeout: 15000 }); await expect(d.locator("h3")).toHaveText("Vuestros contenedores, listos");
    const tipos = await page.evaluate(() => Object.keys(T).filter(k => tipoOn(CFG, k)).length);
    await expect(d.locator(".etsl li:has(.x)")).toHaveCount(tipos); expect(await page.evaluate(() => CFG.bins.length)).toBe(tipos);
    // cada uno, en una zona que tienen y con un tamaño que cabe en la lista
    expect(await page.evaluate(() => CFG.bins.filter(b => !ZONAS.includes(b.z) || !(b.l > 0) || !T[b.t]).length)).toBe(0);
    await expect(d.locator("#etsi")).toHaveText(`Imprimir las ${tipos} etiquetas`);
    // se quita uno, se añade otro y se cambia un tamaño
    await d.locator(".x").first().click(); await expect(d.locator(".etsl li:has(.x)")).toHaveCount(tipos - 1);
    await d.locator("#etsmas").selectOption("vidrio"); await expect(d.locator(".etsl li:has(.x)")).toHaveCount(tipos); await expect(d.locator(".etsl li:has(.x)").last()).toContainText("Vidrio 2");
    await d.locator('select[data-c="l"]').last().selectOption("1000");
    await page.evaluate(() => { window.print = () => { window.IMP = document.querySelectorAll("#printv .lbl,#printv .etq,#printv>*").length; }; });
    await d.locator("#etsi").click(); await expect.poll(() => page.evaluate(() => window.IMP || 0)).toBeGreaterThanOrEqual(tipos); await expect(d.locator("#etsok")).toContainText("Pegad cada una");
    // seguir: el código para el equipo, como siempre
    await d.locator("#etsno").click(); await expect(page.locator(".cucod")).toHaveText("K7P3QX", { timeout: 15000 });
    expect(await page.evaluate(() => { const b = CFG.bins[CFG.bins.length - 1]; return [CFG.bins.length, b.n, b.l]; })).toEqual([tipos, "Vidrio 2", 1000]);
    // y viaja al resto de dispositivos de la organización
    await expect.poll(() => N.pedidas("ep_xs_put").length).toBeGreaterThan(0);
    await page.click("#cuno"); await page.reload(); await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc); expect(await page.evaluate(() => CFG.bins.length)).toBe(tipos); await expect(page.locator(".etsd")).toHaveCount(0);
    await sinErrores(err);
  });

  test("al llegar por el enlace del correo salen las etiquetas, aunque la respuesta venga antes que el último archivo", async ({ page, context }) => {
    const err = vigilar(page), alta = { p_name: "Hotel Miramar", p_kind: "empresa", p_group_label: "Departamento", p_group_plural: "Departamentos", p_groups: ["Cocina", "Pisos"], p_zones: ["Cocina", "Planta 1"], p_goal: 800, p_authors: "", p_alta: { nif: "B12345674", nom: "Ana Ruiz", tel: "+34612345678", ok: true } };
    const N = await nubeFalsa(context, { cuentas: [{ ...CUENTA, meta: { alta } }] }); await limpio(page); let veces = 0;
    await context.route(/js\/80-etiquetas\.js/, async r => { if (!veces++) await new Promise(f => setTimeout(f, 2500)); await r.continue().catch(() => {}); });
    await page.goto(N.enlace(CUENTA.email)); await expect(page.locator("#etsi")).toBeVisible({ timeout: 20000 }); expect(await page.evaluate(() => CFG.bins.length)).toBeGreaterThan(3);
    await page.click("#etsno"); await expect(page.locator(".cucod")).toHaveText("K7P3QX"); await sinErrores(err);
  });

  test("en el alta, vuestros contenedores salen al elegir a qué os dedicáis: en la calle, con su nombre, o en su lista", async ({ page, isMobile }) => {
    const err = vigilar(page); await page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); localStorage.setItem("ep_m3soft", "true"); } catch (e) {} });
    await page.goto("/index.html"); await page.click("#enter2"); await page.fill("#obn", "Bar Lolita"); await expect(page.locator(".alesc.on canvas")).toBeVisible({ timeout: 30000 });
    await page.click('#obsec [data-k="hosteleria"]'); await page.click('#alneg [data-n="restaurante"]'); const li = page.locator("#alcub li"); await expect(li.filter({ hasText: "Aceite" })).toBeVisible();
    const n = await li.count(); await expect.poll(() => page.evaluate(() => ALE.a ? ALE.a.conts.length : -1)).toBe(isMobile ? 0 : n);
    if (isMobile) await expect(li.first().locator(".alb")).toBeVisible();
    else { await expect(li.first().locator(".alb")).toBeHidden(); expect(await page.evaluate(() => { const R = ALE.a.rects(), e = document.querySelector(".alesc").getBoundingClientRect(); return [...document.querySelectorAll("#alcub li small")].every((s, i) => { const b = s.getBoundingClientRect(); return Math.abs((b.left + b.right) / 2 - e.left - R[i].x) < 4 && b.bottom <= e.bottom && b.top > e.top; }); })).toBe(true);
      await page.click('#obsec [data-k="taller"]'); await page.click('#alneg [data-n="coches"]'); await expect(page.locator("#alcub.dos li").filter({ hasText: "Neumáticos" })).toBeVisible(); }
    await page.setViewportSize(isMobile ? { width: 1200, height: 800 } : { width: 390, height: 844 }); await expect.poll(() => page.evaluate(() => ALE.a.conts.length > 0)).toBe(!!isMobile);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); await sinErrores(err);
  });

  test("las etiquetas se guardan en un PDF ligero, cuatro por hoja, y con la lista vacía no se puede", async ({ page }) => {
    const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_cfg: HOTEL, ep_biz: { pers: 45 } } });
    await page.evaluate(() => { etsAbre(); }); const d = page.locator(".etsd"), n = await d.locator(".x").count(); expect(n).toBeGreaterThan(6);
    const [f] = await Promise.all([page.waitForEvent("download"), d.locator("#etsd").click()]); expect(f.suggestedFilename()).toMatch(/^Etiquetas_QR_.*\.pdf$/);
    const p = await f.path(); expect(paginas(p)).toBe(Math.ceil(n / 4)); expect(fs.statSync(p).size).toBeLessThan(400e3);
    await expect(d.locator("#etsd")).toHaveText("Guardar en PDF");
    for (let i = 0; i < n; i++) await d.locator(".x").first().click();
    await expect(d.locator(".etsv")).toBeVisible(); await expect(d.locator("#etsi")).toBeDisabled(); await expect(d.locator("#etsd")).toBeDisabled(); await expect(d.locator("#etsi")).toHaveText("Imprimir las etiquetas"); await sinErrores(err);
  });

  test("quien ya tenía contenedores conserva los suyos, y con un código nuevo se avisa de las etiquetas pegadas", async ({ page, context }) => {
    const err = vigilar(page), bins = [{ n: "Cubo del bar", z: "Bar", t: "vidrio", l: 240, k: 0 }];
    await nubeFalsa(context, { cuentas: [CUENTA], orgs: [{ code: "MARSOL23", name: "Hotel Sol", duenos: [CUENTA.email], perms: { anotar: "todos" }, zones: ["Cocina", "Bar"] }] }); await limpio(page); await entra(page);
    await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc && ORG.is_admin && !document.getElementById("app").inert);
    await page.evaluate(b => { CFG.bins = b; S.set("ep_cfg", CFG); etsAbre(); }, bins); await expect(page.locator(".etsd .etsl li:has(.x)")).toHaveCount(1); await expect(page.locator(".etsd")).toContainText("Cubo del bar"); await page.click("#etsno");
    await page.evaluate(() => eqAbrir()); await page.click("#eqcod"); await page.click("#eqcod"); await expect(page.locator(".cucod")).toHaveText("NUEV2345", { timeout: 15000 });
    await expect(page.locator("#cuetq")).toContainText("llevan el código de antes"); await page.locator("#cuetq button").click(); await expect(page.locator(".etsd .etsl li:has(.x)")).toHaveCount(1); await sinErrores(err);
  });
});

test.describe("La app, en vivo", () => {
  const abre = (page, extra = {}) => abrirEmpresa(page, { extra: { ...SOFT, ep_cfg: HOTEL, ep_biz: { pers: 45 }, ep_recs: RECS, ...extra } });

  test("Inicio: un contenedor por residuo con lo de hoy; se toca, se anota ahí y cae dentro", async ({ page }) => {
    const err = vigilar(page); await abre(page);
    await expect(page.locator("#p1 .acel.on canvas")).toBeVisible({ timeout: 30000 });
    const org = page.locator('#p1 .acb [data-k="organico"]'), pap = page.locator('#p1 .acb [data-k="papel"]');
    await expect(org).toHaveAttribute("aria-label", "Anotar Orgánico: hoy, 12 kg"); await expect(pap).toHaveText("+"); await expect(pap).toHaveAttribute("aria-label", /^Anotar Papel/);
    expect(await page.locator("#p1 .acb button").count()).toBeGreaterThanOrEqual(4); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await pap.click(); await expect(page.locator("#ql")).toBeVisible(); await page.click("#qkb"); await page.fill("#qk", "3"); await page.click("#qok"); await expect(page.locator("#ql")).toBeHidden();
    await expect(pap).toHaveText("3 kg", { timeout: 10000 }); await expect(page.locator(".cae3")).toHaveCount(0); await sinErrores(err);
  });

  test("si al pasar a otra app el móvil le quita el lienzo a la página, la calle vuelve; y si no se lo devuelve, queda el dibujo", async ({ page }) => {
    const err = vigilar(page); await abre(page); await expect(page.locator("#p1 .acel.on canvas")).toBeVisible({ timeout: 30000 });
    // qué parte del lienzo está pintada, recién dibujado
    const pintado = () => page.evaluate(() => { const q = document.createElement("canvas"), x = q.getContext("2d"); q.width = 60; q.height = 30; ACE.a.avanza(.05); x.drawImage(ACE.a.cv, 0, 0, 60, 30); return x.getImageData(0, 0, 60, 30).data.filter((v, i) => i % 4 === 3 && v > 40).length / 1800; });
    const quita = () => page.evaluate(() => new Promise(ok => { const c = ACE.a.cv; window.GLX = window.GLX || c.getContext("webgl2").getExtension("WEBGL_lose_context"); c.addEventListener("webglcontextlost", () => setTimeout(ok, 50), { once: true }); GLX.loseContext(); }));
    const antes = await pintado(); expect(antes).toBeGreaterThan(.2);
    await quita(); expect(await pintado()).toBe(0); await page.evaluate(() => GLX.restoreContext()); await expect.poll(pintado).toBeGreaterThan(antes * .8); await expect(page.locator("#p1 .acb button").first()).toBeVisible();
    await quita(); await expect(page.locator(".acel,.acb")).toHaveCount(0, { timeout: 12000 }); await page.evaluate(() => home()); await expect(page.locator("#p1 .hhead")).toBeVisible(); await sinErrores(err);
  });

  test("el titular de Inicio se queda en el cielo: en ningún idioma llega a la calle ni a los contenedores", async ({ page }) => {
    const err = vigilar(page); await abre(page, { ep_recs: [rec("organico", 12, 1)] });
    for (const l of ["en", "eu", "ca", "es"]) {
      await page.evaluate(l => localStorage.setItem("ep_lang", l), l); await page.reload(); await expect(page.locator("#p1 .acel.on canvas")).toBeVisible({ timeout: 30000 });
      const sobra = await page.evaluate(() => { const q = document.createRange(); q.selectNodeContents(document.querySelector("#p1 .hh1")); const t = q.getBoundingClientRect(), c = document.querySelector("#p1 .acel").getBoundingClientRect(); return Math.min(ACE.a.suelo(), ...ACE.a.rects().filter(r => r.x - r.w / 2 < t.right - c.left && r.x + r.w / 2 > t.left - c.left).map(r => r.arriba)) - (t.bottom - c.top); });
      expect(sobra, l).toBeGreaterThanOrEqual(0);
    } await sinErrores(err);
  });

  test("Anotar y Balance montan su escena al entrar y la sueltan al salir", async ({ page }) => {
    const err = vigilar(page); await abre(page); const movil = await page.evaluate(() => ACE_MV.matches);
    await page.evaluate(() => tab(1)); const bas = page.locator(movil ? "#p3 .basm" : "#bas .bas3"); await expect(bas.locator("canvas")).toBeVisible({ timeout: 30000 });
    await page.fill("#rk", "25"); if (!movil) await expect(page.locator("#bas b")).not.toBeEmpty();
    await page.evaluate(() => tab(3)); await expect(page.locator(".gr3.on canvas")).toBeVisible({ timeout: 30000 }); await expect(page.locator("#p3 canvas")).toHaveCount(0);
    for (const v of ["dir", "cla", "sed", "carp", "inf", "res"]) expect(await page.evaluate(v => { setView(v); return [...document.querySelectorAll("#p4 .dash [data-s]")].filter(e => e.offsetWidth && !e.dataset.s.split(" ").includes(v)).map(e => e.id || e.textContent.slice(0, 30)); }, v), "en «" + v + "» solo lo suyo").toEqual([]);
    await page.evaluate(() => tab(0)); await expect(page.locator(".gr3 canvas")).toHaveCount(0); await sinErrores(err);
  });

  test("modo pantalla: la calle a toda la tele y un dato cada vez", async ({ page }) => {
    const err = vigilar(page); await abre(page, { ep_plan: { id: "empresa", ini: "2026-01-01" } });
    await page.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.resolve(); kioOpen(); });
    await expect(page.locator(".kio.k3 .tle.on canvas")).toBeVisible({ timeout: 30000 });
    const vistos = new Set(); for (let i = 0; i < 4; i++) { await expect(page.locator(".kio .kgrid>.kc.ve")).toHaveCount(1); vistos.add(await page.evaluate(() => KIO.dataset.ve)); await page.evaluate(() => { TIPI++; kioRender(); }); } expect(vistos.size).toBeGreaterThan(2);
    await expect(page.locator(".tlt div", { hasText: "Orgánico" })).toContainText("12 kg");
    await page.evaluate(() => kioClose()); await expect(page.locator(".tle")).toHaveCount(0); await sinErrores(err);
  });

  test("mapa 3D: el edificio cabe entero y sigue centrado al girarlo; con todas las plantas no se leen nombres a través del suelo", async ({ page }) => {
    const err = vigilar(page); await abre(page);
    await page.evaluate(() => { mapLoad(); MAP.pl = ["pasillo", "pasillo", "pasillo"].map((k, i) => { const p = mpTpl(k); p.n = "Planta " + i; p.it = [{ id: "b" + i, x: p.rs[0].x + 2, y: p.rs[0].y + 2, t: "papel", n: "C" + i, z: "", l: 120, k: .5, e: 7 }]; return p; }); mapSave(); mapOpen(0); });
    await expect(page.locator("#mp3h canvas")).toBeVisible({ timeout: 30000 }); await page.waitForFunction(() => M3.view && M3.view.cen);
    // las ocho esquinas, en la pantalla: [lo más lejos del centro, el centro de alto]
    const esquinas = gira => page.evaluate(async gira => {
      const V = M3.view, m = V.m, y = []; let max = 0; V.idle = performance.now() + 1e6; if (gira) { V.goal.az += 1.1; } Object.assign(V.cur, V.goal); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const h of [-.3, M3WH]) { const v = new V.L.Vector3(a * m.W / 2, h, b * m.H / 2).project(V.cam); max = Math.max(max, Math.abs(v.x), Math.abs(v.y)); y.push(v.y); }
      return [max, (Math.min(...y) + Math.max(...y)) / 2];
    }, gira);
    for (const g of [0, 1]) { const [max, cen] = await esquinas(g); expect(max).toBeLessThanOrEqual(1); expect(max).toBeGreaterThan(.6); expect(Math.abs(cen)).toBeLessThan(.12); }
    const r = await page.locator("#mp3h canvas").boundingBox(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2 + 60, { steps: 5 }); await page.mouse.up();
    expect(await page.evaluate(() => M3.view.goal.po)).toBeLessThan(.7); expect(Math.abs((await esquinas(0))[1]), "centrado también desde arriba").toBeLessThan(.12);
    await page.getByRole("button", { name: "Todas las plantas" }).click(); await page.evaluate(() => { M3.view.goal.po = .1; });
    await expect.poll(() => page.evaluate(() => M3.view.m.labels.map(s => [s.parent.userData.k, s.material.opacity]).every(([k, o]) => k === 2 ? o > .95 : o < .05)), { timeout: 20000 }).toBe(true); await sinErrores(err);
  });

  test("los informes llevan la calle en la portada, y sin ella sale el dibujo de siempre", async ({ page }) => {
    const err = vigilar(page); await abre(page, { ep_plan: { id: "empresa", ini: "2026-01-01" } });
    await page.evaluate(() => tab(3)); await expect.poll(() => page.evaluate(() => !!fotDe("residuos")), { timeout: 40000 }).toBe(true);
    // otro nombre ya no es la misma calle: no se usa una portada que no toca
    expect(await page.evaluate(() => { const n = CFG.nombre; CFG.nombre = "Otro"; const f = !!fotDe("residuos"); CFG.nombre = n; return f; })).toBe(false); await sinErrores(err);
  });

  test("en un móvil los campos se leen enteros: el residuo de una entrega, dónde se tira y el recipiente", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 }); const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_cfg: HOTEL, ep_recs: RECS, ep_plan: { id: "empresa", ini: "2026-01-01" } } });
    // lo que falta para que quepa el texto más largo (la flecha de la lista ocupa unos 24 px)
    const falta = s => page.evaluate(s => { const e = document.querySelector(s), k = getComputedStyle(e), x = document.createElement("canvas").getContext("2d"), sel = e.tagName === "SELECT"; x.font = k.font; return Math.max(...(sel ? [...e.options].map(o => o.text) : [e.value]).map(t => x.measureText(t).width)) - (e.clientWidth - parseFloat(k.paddingLeft) - parseFloat(k.paddingRight) - (sel ? 24 : 0)); }, s);
    await page.evaluate(() => cpAbre("ges")); await expect(page.locator("#gt")).toBeVisible(); expect(await falta("#gt")).toBeLessThanOrEqual(0);
    await page.evaluate(() => openCfg()); await expect(page.locator("#cfg")).toBeVisible(); for (const s of ["#tc_vidrio", "#tc_envases", "#bnl", "#bnt"]) expect(await falta(s), s).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector("#bnn").closest(".field")).borderTopWidth), "un campo no es una tarjeta de Inicio").toBe("0px"); await sinErrores(err);
  });

  test("sin tarjeta gráfica todo sigue como estaba", async ({ page }) => {
    const err = vigilar(page); await abrirEmpresa(page, { extra: { ep_cfg: HOTEL, ep_recs: RECS } });
    await expect(page.locator(".acel,.acb,#bas,.basm,.gr3")).toHaveCount(0); await expect(page.locator("#p1 .hhead")).toBeVisible(); expect(await page.evaluate(() => fotDe("residuos"))).toBeFalsy();
    await page.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.resolve(); kioOpen(); }); await expect(page.locator(".kio")).toBeVisible(); await expect(page.locator(".kio.k3")).toHaveCount(0); await sinErrores(err);
  });

  test("con «reducir movimiento» la escena está, pero quieta", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); await abre(page); await expect(page.locator("#p1 .acel.on canvas")).toBeVisible({ timeout: 30000 });
    await page.waitForTimeout(600); expect(await page.evaluate(() => ACE.a.vivo)).toBe(false);
  });
});

test.describe("La web", () => {
  test("«Qué recibís y cuándo»: los cuatro momentos, con sus documentos de ejemplo", async ({ page }) => {
    const err = vigilar(page); await page.goto("/web/index.html"); const M = page.locator(".moms .mom"); await expect(M).toHaveCount(4);
    await expect(M.locator("h3")).toHaveText(["El primer día", "Cada día", "Cada mes", "Al acabar el piloto"]);
    const L = await page.locator('.moms a[href$=".pdf"], a[href*="ejemplo/"]').evaluateAll(a => [...new Set(a.map(x => x.getAttribute("href")))]); expect(L.length).toBeGreaterThanOrEqual(3);
    for (const h of L) { const f = path.join(RAIZ, "web", h); expect(fs.existsSync(f), h).toBe(true); expect(fs.readFileSync(f).subarray(0, 5).toString()).toBe("%PDF-"); }
    await expect(page.locator(".mom-n")).toContainText("hotel inventado");
    for (const w of [360, 390, 768, 1366]) { await page.setViewportSize({ width: w, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(w)).toBeLessThanOrEqual(0); }
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => { const g = document.querySelector(".mom-g"); g.scrollLeft = g.scrollWidth; }); await expect(page.locator(".mom-dots i").last()).toHaveClass(/on/); await sinErrores(err);
  });

  test("el nombre se escribe en el rótulo y espera en el alta y en el contacto, sin ir en la dirección", async ({ page }) => {
    await con3d(page); const err = vigilar(page); await page.goto("/web/index.html"); await page.locator("#lfno").scrollIntoViewIfNeeded();
    await expect(page.locator(".lesc.on canvas")).toBeVisible({ timeout: 40000 }); await page.fill("#lfno", "Hotel Las Palmeras"); await page.selectOption("#lfn", "hotel");
    await expect(page.locator("#lft")).toHaveText("Carpeta de Hotel Las Palmeras"); await expect(page.locator("#do")).toHaveValue("Hotel Las Palmeras");
    await page.locator("#lfgo").click(); await expect(page.locator("#obn")).toHaveValue("Hotel Las Palmeras", { timeout: 15000 }); expect(page.url()).not.toContain("Palmeras"); await sinErrores(err);
  });

  test("«Un día cualquiera» pasa en la escena, y al tocar un momento se ve ese", async ({ page }) => {
    await con3d(page); await page.emulateMedia({ reducedMotion: "reduce" }); const err = vigilar(page); await page.goto("/web/hoteles.html"); await page.locator(".sdia").scrollIntoViewIfNeeded();
    await expect(page.locator(".sdia .sd3 canvas")).toBeVisible({ timeout: 40000 }); const li = page.locator(".sdia li[data-v]");
    await li.nth(2).locator("h3 button").click(); await expect(li.nth(2)).toHaveClass(/\bva\b/); await expect(li.nth(2).locator("h3 button")).toHaveAttribute("aria-current", "true"); await expect(page.locator(".sdia li.va")).toHaveCount(1); await sinErrores(err);
  });

  test("lo nuevo está en los cuatro idiomas", async ({ page }) => {
    for (const [l, t] of [["en", "What you get and when"], ["ca", "Què rebeu i quan"], ["eu", "Zer jasotzen duzuen eta noiz"]]) {
      await page.addInitScript(l => localStorage.setItem("ep_lang", l), l); await page.goto("/web/index.html"); await expect(page.locator(".moms h2")).toHaveText(t);
      expect(await page.locator(".moms").innerText(), l).not.toMatch(/contenedores|El primer día|Vuestr[oa]s|Al acabar/);
    }
  });
});
