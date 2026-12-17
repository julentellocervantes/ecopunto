// v25: historial completo de registros con buscador, filtros y borrado.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

async function abrirHistorial(page) {
  await page.evaluate(() => { tab(3); setView("inf"); });
  const b = page.locator("#hisv");
  await expect(b).toBeVisible();
  await b.click();
  await expect(page.getByRole("dialog", { name: "Historial de registros" })).toBeVisible();
}

test("el historial enseña todos los registros y filtra por texto, tipo y mes", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const total = await page.evaluate(() => recs.length);
  await expect(page.locator("#hisv")).toHaveText(`Ver todo el historial (${total})`);
  await abrirHistorial(page);
  await expect(page.locator("#hisq")).toBeFocused();
  await expect(page.locator("#hisn")).toContainText(`${total} registros`);
  // 50 por página: con la demo caben todos y no sale «Ver más»
  await expect(page.locator("#hisl .hisr")).toHaveCount(Math.min(50, total));
  await expect(page.locator("#hism")).toBeHidden();
  // Texto
  await page.fill("#hisq", "vidrio");
  const nv = await page.evaluate(() => recs.filter(r => r.tipo === "vidrio").length);
  await expect(page.locator("#hisl .hisr")).toHaveCount(nv);
  // Tipo + mes
  await page.fill("#hisq", "");
  await page.selectOption("#hist", "papel");
  const mes = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); });
  await page.selectOption("#hism0", mes);
  const np = await page.evaluate((mes) => recs.filter(r => r.tipo === "papel" && hisMes(r.ts) === mes).length, mes);
  await expect(page.locator("#hisl .hisr")).toHaveCount(np);
  // Escape cierra y el foco vuelve al botón
  await page.keyboard.press("Escape");
  await expect(page.locator("#hisl")).toHaveCount(0);
  await expect(page.locator("#hisv")).toBeFocused();
  await sinErrores(err);
});

test("desde el historial se borra un registro antiguo y se sigue con los mismos filtros", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const antes = await page.evaluate(() => recs.length);
  await abrirHistorial(page);
  await page.fill("#hisq", "vidrio");
  const n = await page.locator("#hisl .hisr").count();
  // El más antiguo de la lista filtrada (no está entre los 6 últimos de Balance)
  const id = await page.locator("#hisl .hisx").last().getAttribute("data-id");
  await page.locator("#hisl .hisx").last().click();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(antes - 1);
  expect(await page.evaluate((id) => recs.some(r => String(r.id) === id), id)).toBe(false);
  await expect(page.locator("#hisq")).toHaveValue("vidrio");
  await expect(page.locator("#hisl .hisr")).toHaveCount(n - 1);
  await sinErrores(err);
});

test("con muchos registros se cargan de 50 en 50", async ({ page }) => {
  const err = vigilar(page);
  const now = Date.now();
  const R = Array.from({ length: 120 }, (_, i) => ({ id: "h" + i, ts: now - i * 36e5, clase: "IT", zona: "Planta baja", tipo: "papel", kg: 1, reuse: false, est: false }));
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  await abrirHistorial(page);
  await expect(page.locator("#hisl .hisr")).toHaveCount(50);
  await expect(page.locator("#hism")).toHaveText("Ver 50 más");
  await page.locator("#hism").click();
  await expect(page.locator("#hisl .hisr")).toHaveCount(100);
  await expect(page.locator("#hism")).toHaveText("Ver 20 más");
  await page.locator("#hism").click();
  await expect(page.locator("#hisl .hisr")).toHaveCount(120);
  await expect(page.locator("#hism")).toBeHidden();
  await sinErrores(err);
});

test("el historial está en el buscador de acciones", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  const ok = await page.evaluate(() => v9Acts().some(a => a[0] === "Historial de registros"));
  expect(ok).toBe(true);
});

test("con PIN, borrar desde el historial pide el PIN y vuelve al historial", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { CFG.pin = hsh("1234"); });
  const antes = await page.evaluate(() => recs.length);
  await abrirHistorial(page);
  await page.locator("#hisl .hisx").first().click();
  await expect(page.locator("#pinov")).toBeVisible();
  await page.fill("#pinin", "1234");
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(antes - 1);
  await expect(page.getByRole("dialog", { name: "Historial de registros" })).toBeVisible();
  // Con PIN incorrecto no se borra nada
  await page.locator("#hisl .hisx").first().click();
  await page.fill("#pinin", "0000");
  await page.keyboard.press("Enter");
  await expect(page.locator("#pinerr")).toHaveText("PIN incorrecto");
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(antes - 1);
  await sinErrores(err);
});

// ---------- v26: corregir un registro ----------
async function corregir(page, i) {
  await abrirHistorial(page);
  const id = await page.locator("#hisl button.hised").nth(i).getAttribute("data-id");
  await page.locator("#hisl button.hised").nth(i).click();
  await expect(page.getByRole("dialog", { name: "Corregir registro" })).toBeVisible();
  await expect(page.locator("#hek")).toBeFocused();
  return id;
}

test("v26 · corregir un registro guarda los cambios y conserva su fecha", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const n = await page.evaluate(() => recs.length);
  const id = await corregir(page, 4);
  const antes = await page.evaluate((id) => recs.find(r => String(r.id) === id), id);
  // Kilos no válidos: avisa y no guarda
  await page.fill("#hek", "0");
  await page.click("#heok");
  await expect(page.locator("#heerr")).toContainText("mayor que 0");
  await expect(page.locator("#hek")).toHaveAttribute("aria-invalid", "true");
  // Corrección válida (con coma decimal)
  await page.fill("#hek", "0,5");
  await page.selectOption("#het", "vidrio");
  await page.click("#heok");
  await expect(page.getByRole("dialog", { name: "Historial de registros" })).toBeVisible();
  const r = await page.evaluate((id) => recs.find(r => String(r.id) === id), id);
  expect(r.kg).toBe(0.5);
  expect(r.tipo).toBe("vidrio");
  expect(r.ts).toBe(antes.ts);
  expect(await page.evaluate(() => recs.length)).toBe(n);
  // Persistido
  expect(await page.evaluate((id) => JSON.parse(localStorage.getItem("ep_recs")).find(r => String(r.id) === id).kg, id)).toBe(0.5);
  await sinErrores(err);
});

test("v26 · cambiar la fecha reordena el historial; Cancelar no cambia nada", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const id = await corregir(page, 0);
  const antes = await page.evaluate((id) => JSON.stringify(recs.find(r => String(r.id) === id)), id);
  await page.fill("#hek", "99");
  await page.click("#hecan");
  expect(await page.evaluate((id) => JSON.stringify(recs.find(r => String(r.id) === id)), id)).toBe(antes);
  await page.locator("#hisl button.hised").first().click();
  const vieja = await page.evaluate(() => { const d = new Date(); d.setMonth(d.getMonth() - 2); return isoD(d); });
  await page.fill("#hed", vieja);
  await page.click("#heok");
  const r = await page.evaluate((id) => { const r = recs.find(r => String(r.id) === id); return { d: isoD(r.ts), i: recs.indexOf(r) }; }, id);
  expect(r.d).toBe(vieja);
  expect(r.i).toBeGreaterThan(0);
  await sinErrores(err);
});

test("v26 · en una organización compartida, corregir guarda uno nuevo y quita el original", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const llamadas = await page.evaluate(async () => {
    const L = [];
    const base = recs.slice(0, 3).map((r, i) => ({ id: "u" + i, client_id: "k" + i, ts: new Date(r.ts).toISOString(), grp: CLASES[0], zona: ZONAS[0], tipo: r.tipo, kg: r.kg, reuse: false, est: false }));
    let filas = base.slice();
    sb = { rpc: async (f, a) => { L.push([f, a]);
      if (f === "ep_records") return { data: filas, error: null };
      if (f === "ep_add") { filas = [{ id: "nuevo", client_id: a.p_client_id, ts: a.p_ts, grp: a.p_grp, zona: a.p_zona, tipo: a.p_tipo, kg: a.p_kg, reuse: a.p_reuse, est: a.p_est }].concat(filas); return { data: "nuevo", error: null }; }
      if (f === "ep_delete") { filas = filas.filter(x => x.id !== a.p_id); return { data: null, error: null }; }
      return { data: null, error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } };
    ORG = { code: "TEST", is_admin: true, groups: CLASES.slice(), zones: ZONAS.slice(), group_label: GL };
    await pull();
    window.__L = L;
    return recs.map(r => r.id);
  });
  expect(llamadas).toEqual(["u0", "u1", "u2"]);
  await abrirHistorial(page);
  await page.locator('#hisl button.hised[data-id="u1"]').click();
  await page.fill("#hek", "7,25");
  await page.click("#heok");
  await expect.poll(() => page.evaluate(() => recs.map(r => r.id).sort().join())).toBe("nuevo,u0,u2");
  const L = await page.evaluate(() => window.__L.map(x => x[0]).filter(f => f === "ep_add" || f === "ep_delete"));
  expect(L).toEqual(["ep_add", "ep_delete"]);
  const add = await page.evaluate(() => window.__L.find(x => x[0] === "ep_add")[1]);
  expect(add.p_kg).toBe(7.25);
  expect(add.p_code).toBe("TEST");
  await sinErrores(err);
});

test("v26 · si el servidor rechaza la corrección, el original no se borra", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(async () => {
    const filas = [{ id: "u0", client_id: "k0", ts: new Date().toISOString(), grp: CLASES[0], zona: ZONAS[0], tipo: "papel", kg: 2, reuse: false, est: false }];
    window.__L = [];
    sb = { rpc: async (f, a) => { window.__L.push(f);
      if (f === "ep_records") return { data: filas, error: null };
      if (f === "ep_add") return { data: null, error: { message: "Zona no válida: X" } };
      return { data: null, error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } };
    ORG = { code: "TEST", is_admin: true, groups: CLASES.slice(), zones: ZONAS.slice(), group_label: GL };
    await pull();
  });
  await abrirHistorial(page);
  await page.locator('#hisl button.hised[data-id="u0"]').click();
  await page.fill("#hek", "3");
  await page.click("#heok");
  await expect(page.locator("#toast")).toContainText("No se pudo corregir");
  expect(await page.evaluate(() => window.__L.includes("ep_delete"))).toBe(false);
  await expect(page.getByRole("dialog", { name: "Corregir registro" })).toBeVisible();
  await sinErrores(err);
});
