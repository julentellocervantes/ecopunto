// v34: deshacer un borrado.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("borrar desde el historial ofrece deshacer y recupera el mismo registro", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  const n = await page.evaluate(() => recs.length);
  await page.evaluate(() => { tab(3); setView("inf"); hisAbre(); });
  const id = await page.locator("#hisl .hisx").nth(5).getAttribute("data-id");
  const antes = await page.evaluate((id) => JSON.stringify(recs.find(r => String(r.id) === id)), id);
  await page.locator("#hisl .hisx").nth(5).click();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n - 1);
  const bar = page.locator("#epdel");
  await expect(bar).toHaveClass(/on/);
  await expect(bar).toContainText("Registro borrado:");
  await bar.getByRole("button", { name: "Deshacer" }).click();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n);
  expect(await page.evaluate((id) => JSON.stringify(recs.find(r => String(r.id) === id)), id)).toBe(antes);
  // Persistido y en su sitio (ordenado por fecha)
  expect(await page.evaluate(() => recs.every((r, i) => !i || recs[i - 1].ts >= r.ts))).toBe(true);
  expect(await page.evaluate((id) => JSON.parse(localStorage.getItem("ep_recs")).some(r => String(r.id) === id), id)).toBe(true);
  await expect(bar).not.toHaveClass(/on/);
  await sinErrores(err);
});

test("desde Balance también, y sin tocar nada la barra se va sola", async ({ page }) => {
  await page.clock.install();
  await abrirEmpresa(page, { demo: true });
  const n = await page.evaluate(() => recs.length);
  await page.evaluate(() => { tab(3); setView("inf"); });
  await page.locator("#rl .x").first().click();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(n - 1);
  await expect(page.locator("#epdel")).toHaveClass(/on/);
  await page.clock.runFor(11000);
  await expect(page.locator("#epdel")).not.toHaveClass(/on/);
  expect(await page.evaluate(() => recs.length)).toBe(n - 1);
});

test("deshacer una recogida recién guardada no ofrece deshacer el deshacer", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await page.fill("#rk", "2");
  await page.click("#radd");
  await expect(page.locator("#epundo")).toHaveClass(/on/);
  await page.locator("#epundo").getByRole("button", { name: "Deshacer" }).click();
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(0);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => { const b = document.getElementById("epdel"); return !!b && b.classList.contains("on"); })).toBe(false);
});

test("en una organización compartida, deshacer vuelve a anotarlo con su fecha", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(async () => {
    const ts = Date.now() - 5 * 864e5;
    let filas = [{ id: "u0", client_id: "k0", ts: new Date(ts).toISOString(), grp: CLASES[0], zona: ZONAS[0], tipo: "vidrio", kg: 3, reuse: false, est: false }];
    window.__A = []; window.__ts = ts;
    sb = { rpc: async (f, a) => {
      if (f === "ep_records") return { data: filas, error: null };
      if (f === "ep_delete") { filas = filas.filter(x => x.id !== a.p_id); return { data: null, error: null }; }
      if (f === "ep_add") { window.__A.push(a); filas = filas.concat([{ id: "n" + window.__A.length, client_id: a.p_client_id, ts: a.p_ts, grp: a.p_grp, zona: a.p_zona, tipo: a.p_tipo, kg: a.p_kg, reuse: a.p_reuse, est: a.p_est }]); return { data: "n", error: null }; }
      return { data: null, error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } };
    ORG = { code: "T", is_admin: true, groups: CLASES.slice(), zones: ZONAS.slice(), group_label: GL };
    await pull();
  });
  await page.evaluate(() => delRec("u0"));
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(0);
  await page.locator("#epdel").getByRole("button", { name: "Deshacer" }).click();
  await expect.poll(() => page.evaluate(() => window.__A.length)).toBe(1);
  const a = await page.evaluate(() => window.__A[0]);
  expect(Date.parse(a.p_ts)).toBe(await page.evaluate(() => window.__ts));
  expect(a.p_kg).toBe(3);
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(1);
  await sinErrores(err);
});

// ---------- v35: Balance ya no secuestra todos los botones «×» de la página ----------
test("v35 · con el historial abierto, un repintado de Balance no cambia lo que hacen sus ×", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("inf"); hisAbre(); });
  await page.evaluate(() => panel());
  const id = await page.locator("#hisl .hisx").nth(1).getAttribute("data-id");
  await page.locator("#hisl .hisx").nth(1).click();
  // El historial se vuelve a pintar sin ese registro
  await expect(page.locator(`#hisl .hisx[data-id="${id}"]`)).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Historial de registros" })).toBeVisible();
  await sinErrores(err);
});

test("v35 · los demás botones × (contenedores, entregas) conservan su función tras repintar Balance", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  const r = await page.evaluate(() => {
    const b = document.createElement("button"); b.className = "x"; b.dataset.i = "0"; let ok = 0; b.onclick = () => ok++; document.body.appendChild(b);
    panel(); b.click(); const res = { ok, hidden: b.hidden }; b.hidden = true; return res;
  });
  expect(r).toEqual({ ok: 1, hidden: false });
});
