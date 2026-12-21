// v46: entregas al gestor y cifras de la empresa en la nube (servidor simulado con ep_items_list / ep_items_put)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

async function conServidor(page, { role = "responsable", items = {} } = {}) {
  await page.evaluate(({ role, items }) => {
    window.__rpc = []; window.__items = items;
    const org = { id: "o1", code: "ABC234", name: "Pruebas S. L.", kind: "empresa", group_label: "Departamento", group_plural: "Departamentos", groups: ["IT", "Comercial"], zones: ["Planta 1"], goal: 60, authors: "", perms: { anotar: "todos", inventario: "todos", mapa: "todos" }, is_admin: role === "responsable", admin_code: null };
    sb = { auth: { getSession: async () => ({ data: { session: role ? { user: { email: "ana@empresa.es" } } : null } }), onAuthStateChange() {}, signOut: async () => ({}) },
      rpc: async (fn, a) => { window.__rpc.push([fn, JSON.parse(JSON.stringify(a))]);
        if (fn === "ep_org") return { data: org, error: null };
        if (fn === "ep_records" || fn === "ep_inv_list" || fn === "ep_inc_list") return { data: [], error: null };
        if (fn === "ep_access") return { data: { role, account: !!role, plan: "empresa", plan_status: "active", perms: org.perms }, error: null };
        if (fn === "ep_items_list") { if (!role) return { data: null, error: { message: "Entra con tu cuenta", code: "42501" } };
          return { data: Object.entries(window.__items[a.p_kind] || {}).map(([id, v]) => ({ id, data: v.deleted ? {} : v.data, deleted: !!v.deleted })), error: null }; }
        if (fn === "ep_items_put") { if (!role || role === "direccion") return { data: null, error: { message: "No", code: "42501" } };
          const m = window.__items[a.p_kind] = window.__items[a.p_kind] || {};
          a.p_items.forEach(it => { m[it.id] = it.deleted ? { deleted: true } : { data: it.data }; });
          return { data: a.p_items.length, error: null }; }
        return { data: null, error: { message: "no simulado: " + fn, code: "X" } }; } };
  }, { role, items });
  await page.evaluate(() => connect("ABC234", true));
  await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.acc);
}
const g = (id, f, kg) => ({ id, f, t: "papel", kg, g: "Recicla Norte", n: "DI-" + id, o: "" });

test("responsable: sube sus entregas, recibe las de otro dispositivo y los borrados llegan al servidor", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { extra: { ep_ges: [g("g1", "2026-12-01", 12)] } });
  await conServidor(page, { items: { ges: { g2: { data: g("g2", "2026-12-05", 7) } }, biz: { biz: { data: { pers: 45, tasa: 0.1, reu: 60 } } } } });
  await expect.poll(() => page.evaluate(() => GES.map(x => x.id).sort().join(","))).toBe("g1,g2");
  await expect.poll(() => page.evaluate(() => Object.keys(window.__items.ges).sort().join(","))).toBe("g1,g2");
  // las cifras de la empresa del servidor llegan a este dispositivo
  expect(await page.evaluate(() => BIZ.pers)).toBe(45);
  // borrar aquí borra en el servidor
  await page.evaluate(() => { GES = GES.filter(x => x.id !== "g1"); S.set("ep_ges", GES); });
  await expect.poll(() => page.evaluate(() => !!(window.__items.ges.g1 && window.__items.ges.g1.deleted)), { timeout: 8000 }).toBe(true);
  // cambiar la plantilla aquí la sube
  await page.evaluate(() => { BIZ.pers = 50; S.set("ep_biz", BIZ); });
  await expect.poll(() => page.evaluate(() => window.__items.biz.biz.data.pers), { timeout: 8000 }).toBe(50);
  await page.evaluate(() => { tab(3); setView("ges"); });
  await expect(page.locator("#itmnota")).toContainText("se guardan en la organización");
  await sinErrores(err);
});

test("un borrado hecho en otro dispositivo quita la entrega aquí", async ({ page }) => {
  await abrirEmpresa(page, { extra: { ep_ges: [g("g1", "2026-12-01", 12)] } });
  await conServidor(page, { items: { ges: {} } });
  await expect.poll(() => page.evaluate(() => !!(window.__items.ges && window.__items.ges.g1))).toBe(true);
  await page.evaluate(async () => { window.__items.ges.g1 = { deleted: true }; await itmSync(); });
  expect(await page.evaluate(() => GES.length)).toBe(0);
});

test("dirección ve las entregas pero no las cambia; sin cuenta, todo sigue en el dispositivo", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await conServidor(page, { role: "direccion", items: { ges: { g2: { data: g("g2", "2026-12-05", 7) } } } });
  await expect.poll(() => page.evaluate(() => GES.map(x => x.id).join(","))).toBe("g2");
  await page.evaluate(() => { GES.unshift({ id: "g3", f: "2026-12-06", t: "vidrio", kg: 3, g: "", n: "", o: "" }); S.set("ep_ges", GES); });
  await page.waitForTimeout(1800);
  expect(await page.evaluate(() => window.__rpc.some(c => c[0] === "ep_items_put"))).toBe(false);

  await page.reload();
  await page.waitForFunction(() => typeof recs !== "undefined" && document.getElementById("app") && !document.getElementById("app").inert);
  await conServidor(page, { role: null });
  await page.evaluate(() => { tab(3); setView("ges"); });
  await expect(page.locator("#itmnota")).toContainText("solo están en este dispositivo");
  await sinErrores(err);
});
