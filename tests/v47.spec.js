// v47: subir los registros de este dispositivo, importar CSV sin límite por hora y «Descargar todo»
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, abrirAjustes, sinErrores } = require("./ayuda");

async function conServidor(page, { role = "responsable" } = {}) {
  await page.evaluate(({ role }) => {
    window.__rpc = []; window.__srv = [];
    const org = { id: "o1", code: "ABC234", name: "Pruebas S. L.", kind: "empresa", group_label: "Departamento", group_plural: "Departamentos", groups: ["IT", "Comercial"], zones: ["Planta 1"], goal: 60, authors: "", perms: { anotar: "todos", inventario: "todos", mapa: "todos" }, is_admin: role === "responsable", admin_code: null };
    sb = { auth: { getSession: async () => ({ data: { session: { user: { email: "ana@empresa.es" } } } }), onAuthStateChange() {}, signOut: async () => ({}) },
      rpc: async (fn, a) => { window.__rpc.push([fn, JSON.parse(JSON.stringify(a))]);
        if (fn === "ep_org") return { data: org, error: null };
        if (fn === "ep_records") return { data: window.__srv.map(r => ({ id: r.id, client_id: r.id, ts: r.ts, grp: r.grp, zona: r.zona, tipo: r.tipo, kg: r.kg, reuse: false, est: false })), error: null };
        if (fn === "ep_inv_list" || fn === "ep_inc_list" || fn === "ep_items_list") return { data: [], error: null };
        if (fn === "ep_access") return { data: { role, account: true, plan: "empresa", plan_status: "active", perms: org.perms }, error: null };
        if (fn === "ep_import") { const t = { nuevos: 0, repetidos: 0, descartados: 0 };
          a.p_items.forEach(it => { if (!org.groups.includes(it.grp) || !org.zones.includes(it.zona)) t.descartados++; else if (window.__srv.some(r => r.id === it.id)) t.repetidos++; else { window.__srv.push(it); t.nuevos++; } });
          return { data: t, error: null }; }
        if (fn === "ep_export") return { data: { registros: window.__srv.map(r => ({ fecha: r.ts, grupo: r.grp, zona: r.zona, tipo: r.tipo, kg: r.kg })), entregas_gestor: [{ f: "2026-12-01", t: "papel", kg: 12, g: "Recicla Norte", n: "DI-1" }], responsables: [{ email: "ana@empresa.es", desde: "2026-01-01" }], equipo: [] }, error: null };
        return { data: null, error: { message: "no simulado: " + fn, code: "X" } }; } };
  }, { role });
  await page.evaluate(() => connect("ABC234", true));
  await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc);
}
const locales = [
  { id: 101, ts: Date.parse("2026-11-03T10:00:00Z"), clase: "IT", zona: "Planta 1", tipo: "papel", kg: 4 },
  { id: 102, ts: Date.parse("2026-11-04T10:00:00Z"), clase: "Comercial", zona: "Planta 1", tipo: "vidrio", kg: 2 },
  { id: 103, ts: Date.parse("2026-11-05T10:00:00Z"), clase: "Almacén", zona: "Sótano", tipo: "papel", kg: 1 },
  { id: "s9", ts: Date.parse("2026-11-05T10:00:00Z"), clase: "IT", zona: "Planta 1", tipo: "papel", kg: 9 }
];

test("al conectarse, el responsable sube los registros de este dispositivo sin los de ejemplo", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_recs: locales } });
  await conServidor(page);
  await expect(page.locator("#upgo")).toHaveText("Subir 3 registros");
  await page.click("#upgo");
  await expect(page.locator("#upst")).toContainText("2 nuevos");
  await expect(page.locator("#upst")).toContainText("1 no encajan");
  expect(await page.evaluate(() => window.__srv.map(r => r.id).sort().join(","))).toBe("loc-101,loc-102");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(2);
  // no se vuelve a ofrecer
  await page.evaluate(() => connect("ABC234", true));
  await page.waitForTimeout(300);
  await expect(page.locator("#upgo")).toHaveCount(0);
  await sinErrores(err);
});

test("empleado: no se ofrece subir; el CSV como responsable va de golpe con ep_import", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_recs: locales } });
  await conServidor(page, { role: "empleado" });
  await page.waitForTimeout(300);
  await expect(page.locator("#upgo")).toHaveCount(0);

  await page.reload();
  await page.waitForFunction(() => typeof recs !== "undefined" && document.getElementById("app") && !document.getElementById("app").inert);
  await page.evaluate(() => S.set("ep_upl_ABC234", "no"));
  await conServidor(page);
  await page.evaluate(() => v9Import({ ok: Array.from({ length: 450 }, (_, i) => ({ ts: Date.parse("2026-10-01T10:00:00Z") + i * 6e4, clase: "IT", zona: "Planta 1", tipo: "papel", kg: 1 })) }));
  expect(await page.evaluate(() => [window.__srv.length, window.__rpc.filter(c => c[0] === "ep_import").length, window.__rpc.some(c => c[0] === "ep_add")])).toEqual([450, 1, false]);
});

test("Ajustes › Descargar todo baja la copia completa en Excel y JSON", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => S.set("ep_upl_ABC234", "no"));
  await conServidor(page);
  await abrirAjustes(page);
  await expect(page.locator("#supall")).toBeVisible();
  const files = [];
  page.on("download", d => files.push(d.suggestedFilename()));
  await page.click("#supall");
  await expect.poll(() => files.length).toBe(2);
  expect(files.some(f => /\.xlsx$/.test(f)) && files.some(f => /\.json$/.test(f))).toBe(true);
  await sinErrores(err);
});
