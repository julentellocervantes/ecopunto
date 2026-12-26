// v58.1 · El plan es de toda la organización: también lo ve y lo usa quien no es responsable
const { test, expect } = require("@playwright/test");
const { vigilar, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");

const JEFA = { email: "jefa@ejemplo.com", password: "clave-larga-1" }, ANA = { email: "ana@ejemplo.com", password: "clave-larga-2" };
const ORG1 = (plan = "corporativo", mas = {}) => ({ code: "HOTEL1", name: "Hotel Ejemplo", duenos: [JEFA.email], equipo: [ANA.email], groups: ["Cocina", "Pisos"], zones: ["Cocina", "Pisos"], goal: 600, plan, plan_status: "active", ...mas });
const filas = () => [["papel", 60, 3], ["vidrio", 40, 20], ["resto", 25, 1]].map(([tipo, kg, d], i) => ({ id: "00000000-0000-4000-8000-00000000030" + i, client_id: "e" + i, ts: new Date(Date.now() - d * 864e5).toISOString(), grp: i ? "Cocina" : "Pisos", zona: "Cocina", tipo, kg, reuse: false, est: false }));
const nube = (context, org) => nubeFalsa(context, { cuentas: [JEFA, ANA], orgs: [org], recs: { HOTEL1: filas() } });
const limpio = page => page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
const listo = page => page.waitForFunction(() => document.readyState === "complete" && typeof ORG !== "undefined" && ORG && ORG.acc && recs.length > 0);
const codigo = async page => { await limpio(page); await page.goto("/index.html?org=HOTEL1"); await listo(page); };
const cuenta = async (page, c) => { await limpio(page); await page.goto("/index.html?entrar=1"); await page.fill("#cue", c.email); await page.fill("#cup", c.password); await page.click("#cub"); await listo(page); };
const pestanas = page => page.locator("#p4 .subtabs button:visible").evaluateAll(L => L.map(b => b.dataset.v));
/* el menú lateral es del ordenador; el móvil tiene su prueba al final */
const soloPC = info => test.skip(info.project.name !== "escritorio", "se prueba en el ordenador");
const SIN_VENDER = /€|Contratar|Gestionar suscripción|Comparar todos|Cambiar de plan|desbloque/;

test("con el código se ve el plan y se abre lo que incluye; lo que pide cuenta, se dice", async ({ page, context }, info) => {
  soloPC(info);
  const err = vigilar(page); await nube(context, ORG1()); await codigo(page);
  expect(await page.evaluate(() => esEquipo())).toBe(true);
  await expect(page.locator("#plside")).toContainText("Corporativo"); await page.locator("#plside").click();
  await expect(page.locator("#pldlg .plnom")).toHaveText("Corporativo"); await expect(page.locator("#pldlg .plinc")).toContainText("Carpeta de auditoría");
  expect(await page.locator("#pldlg").innerText()).not.toMatch(SIN_VENDER); await page.keyboard.press("Escape");
  await page.locator(".sidenav [data-cp]").click(); expect(await pestanas(page)).toEqual(["carp", "ges", "inf", "esg"]);
  // lo que no llega con el código no se da por «falta»: ni entregas, ni gestores, ni botones que cambian la empresa
  await expect(page.locator("#dircum [data-cp=reg]")).toBeVisible(); await expect(page.locator("#dircum :is([data-cp=ent],[data-cp=gst],.cpq)")).toHaveCount(0); await expect(page.locator("#cpzip")).toHaveCount(0);
  await expect(page.locator("#qapie")).toContainText("solo con el código");
  await page.locator('#p4 [data-v="ges"]').click(); await expect(page.locator("#gform")).toBeHidden(); await expect(page.locator("#qaentra")).toBeVisible();
  await page.locator('#p4 [data-v="inf"]').click(); await expect(page.locator("#ibox")).toBeVisible();
  await page.locator(".sidenav [data-t='3']").click(); expect(await pestanas(page)).toEqual(expect.arrayContaining(["res", "dir", "cla"]));
  await page.locator('#p4 [data-v="dir"]').click(); await expect(page.locator("#dirsum")).toBeVisible(); await expect(page.locator("#dircost")).toBeHidden();
  expect(await page.evaluate(() => dirAcciones({ c: { n: 0, sep: null }, w: { a: 0, b: 0 }, p: "mes" }).map(a => a[2]))).not.toContain("Poner cifras");
  await page.locator("#qaentra").click(); await expect(page.locator("#cue")).toBeVisible(); await sinErrores(err);
});

test("un empleado con cuenta tiene además las entregas y la descarga, sin cambiar las cifras de la empresa", async ({ page, context }, info) => {
  soloPC(info);
  const err = vigilar(page), N = await nube(context, ORG1()); await codigo(page); await page.evaluate(() => cuEntrar({ cta: true })); await page.fill("#cue", ANA.email); await page.fill("#cup", ANA.password); await page.click("#cub");
  await page.waitForFunction(() => ORG && ORG.role === "empleado");
  await expect(page.locator(".xdlg")).toHaveCount(0); await expect(page.locator("#onb")).toBeHidden(); // no se le manda a crear otra organización
  expect(await page.evaluate(() => [esEquipo(), qaSolo()])).toEqual([true, false]);
  await page.locator(".sidenav [data-cp]").click(); await expect(page.locator("#cpzip")).toBeVisible(); await expect(page.locator("#qapie")).toHaveCount(0);
  await page.locator('#p4 [data-v="ges"]').click(); await expect(page.locator("#gform")).toBeVisible(); await expect(page.locator("#bpers")).toBeHidden();
  await page.evaluate(() => cpSet({ q: "ayto" })); expect(await page.evaluate(() => (BIZ.aud || {}).q)).toBeUndefined();
  const A = await page.evaluate(() => v9Acts().map(a => a[0]));
  expect(A).toEqual(expect.arrayContaining(["Tu plan", "Carpeta de auditoría", "Informe anual PDF", "Resumen para dirección"])); for (const no of ["Equipo y papeles", "Gestores autorizados", "Copia de seguridad e importar CSV"]) expect(A).not.toContain(no);
  expect(N.pedidas("ep_xs_put")).toEqual([]); await sinErrores(err);
});

test("en el Esencial, el equipo no ve lo que el plan no trae, ni se le vende", async ({ page, context }, info) => {
  soloPC(info);
  await nube(context, ORG1("esencial")); await codigo(page);
  await page.locator("#plside").click(); await expect(page.locator("#pldlg .plnom")).toHaveText("Esencial"); expect(await page.locator("#pldlg").innerText()).not.toMatch(SIN_VENDER); await page.keyboard.press("Escape");
  await page.locator(".sidenav [data-cp]").click(); expect(await pestanas(page)).toEqual(["carp", "ges", "inf"]); await expect(page.locator(".cpno")).toHaveCount(0);
  await page.locator(".sidenav [data-t='3']").click(); expect(await pestanas(page)).not.toContain("dir");
  const A = await page.evaluate(() => v9Acts().map(a => a[0])); for (const no of ["Resumen para dirección", "Indicadores ESG (GRI 306)", "Informe anual PDF"]) expect(A).not.toContain(no);
});

test("quien es responsable sigue llevando el plan y los pagos", async ({ page, context }, info) => {
  soloPC(info);
  await nube(context, ORG1("esencial")); await cuenta(page, JEFA);
  await page.locator("#plside").click(); await expect(page.locator("#pldlg")).toContainText("€"); await expect(page.locator("#pldlg .plbtns").first()).toBeVisible(); await page.keyboard.press("Escape");
  await page.locator(".sidenav [data-cp]").click(); await expect(page.locator("#dircum .cpq")).toBeVisible();
  expect(await page.evaluate(() => document.body.className)).not.toMatch(/nocambia|solocod/);
});

test("en el móvil, la barra del equipo tiene la Carpeta y «Más» lleva al plan", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 }); const err = vigilar(page); await nube(context, ORG1()); await codigo(page);
  const B = page.locator(".tabbar button:visible"); await expect(B).toHaveCount(5); const y = await B.evaluateAll(L => new Set(L.map(b => Math.round(b.getBoundingClientRect().top))).size); expect(y).toBe(1);
  await page.locator(".tabbar [data-cp]").click(); await expect(page.locator("#h4p")).toHaveText("Carpeta de auditoría"); await expect(page.locator("#qapie")).toBeVisible();
  await page.locator("#tbmas").click(); await page.getByText("Tu plan", { exact: true }).locator("visible=true").first().click(); await expect(page.locator("#pldlg .plnom")).toHaveText("Corporativo");
  await sinErrores(err);
});
