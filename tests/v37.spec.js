// v37: 50 mejoras (kilos escritos de cualquier forma, peso inusual, buscador ampliado, CSV seguro…)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("los kilos se entienden con unidades y en gramos, y no entran letras", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  expect(await page.evaluate(() => [kgLee("2,5 kg"), kgLee("2.5kg"), kgLee("500 g"), kgLee("3 kilos"), kgLee("abc")])).toEqual([2.5, 2.5, 0.5, 3, null]);
  await expect(page.locator("#rk")).toBeVisible(); // el cambio de pestaña es animado: antes de escribir, que haya llegado
  await page.locator("#rk").pressSequentially("x7y");
  await expect(page.locator("#rk")).toHaveValue("7");
  await page.fill("#rk", "500 g");
  await page.click("#radd");
  await expect.poll(() => page.evaluate(() => recs[0] && recs[0].kg)).toBe(0.5);
  await sinErrores(err);
});

test("se recuerda el último tipo elegido y un doble toque en Guardar no da error", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(1));
  await page.locator("#rt button", { hasText: "Vidrio" }).click();
  await page.fill("#rk", "2");
  await page.dblclick("#radd");
  await expect(page.locator("#rerr")).toHaveText("");
  expect(await page.evaluate(() => recs.length)).toBe(1);
  await page.reload();
  await page.waitForFunction(() => typeof recs !== "undefined" && !document.getElementById("app").inert);
  await page.evaluate(() => tab(1));
  await expect(page.locator("#rt [aria-checked=true]")).toContainText("Vidrio");
  await sinErrores(err);
});

test("el buscador conoce medicamentos, ropa, muebles, escombros y vapeadores", async ({ page }) => {
  await abrirEmpresa(page);
  for (const [q, txt] of [["pastillas", "SIGRE"], ["camiseta", "ropa"], ["silla de oficina", "voluminosos"], ["ladrillo", "Punto limpio"], ["vapeador", "Electrónica"], ["mascarilla", "Resto"]]) {
    await page.fill("#q", q);
    await page.keyboard.press("Enter");
    await expect(page.locator("#out")).toContainText(new RegExp(txt, "i"));
  }
});

test("el CSV lleva BOM y no deja pasar fórmulas", async ({ page }) => {
  await abrirEmpresa(page);
  expect(await page.evaluate(() => [csvQ("=HYPERLINK(1)"), csvQ("-3"), csvQ("+34 600"), csvQ('a"b')])).toEqual(['"\'=HYPERLINK(1)"', '"-3"', '"\'+34 600"', '"a""b"']);
  const R = [{ id: "c1", ts: Date.now(), clase: "=1+1", zona: "Planta baja", tipo: "papel", kg: 1, reuse: false, est: false }];
  await abrirEmpresa(page, { extra: { ep_recs: R } });
  await page.evaluate(() => { tab(3); setView("inf"); });
  const [d] = await Promise.all([page.waitForEvent("download"), page.click("#dcsv")]);
  const buf = require("fs").readFileSync(await d.path());
  expect([...buf.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  expect(buf.toString("utf8")).toContain("\"'=1+1\"");
});

test("objetivo de separación con coma y aviso si no vale", async ({ page }) => {
  await abrirEmpresa(page);
  await page.evaluate(() => { tab(3); setView("res"); });
  await page.fill("#goal", "62,5");
  await page.locator("#goal").dispatchEvent("change");
  await expect.poll(() => page.evaluate(() => dirBiz().sepm)).toBe(62.5);
  await expect(page.locator("#goal")).toHaveValue("62,5");
  await page.fill("#goal", "mucho");
  await page.locator("#goal").dispatchEvent("change");
  await expect(page.locator("#goalerr")).toContainText("Escribe un número");
  expect(await page.evaluate(() => dirBiz().sepm)).toBe(62.5);
});

test("el título de la pestaña dice la sección e Inicio y Balance prevén lo mismo", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => tab(1));
  await expect(page).toHaveTitle(/^Anotar · EcoPunto$/);
  await page.evaluate(() => tab(0));
  await expect(page).toHaveTitle("EcoPunto");
  const r = await page.evaluate(() => { const f = v9Fcast(); return { a: Math.round(kpiCalc().fc), b: Math.round(f.proj) }; });
  expect(r.a).toBe(r.b);
});

test("lo anotado en otra pestaña aparece sin recargar", async ({ page, context }) => {
  await abrirEmpresa(page);
  const otra = await context.newPage();
  await otra.goto("/index.html");
  await otra.waitForFunction(() => typeof recs !== "undefined");
  await otra.evaluate(() => { recs.unshift({ id: rid(), ts: Date.now(), clase: "IT", zona: "Planta 1", tipo: "vidrio", kg: 3, reuse: false, est: false }); saveLocal(); });
  await expect.poll(() => page.evaluate(() => recs.length)).toBe(1);
  await expect(page.locator("#toast")).toContainText("otra pestaña");
  await otra.close();
});

test("ids únicos aunque se guarden en el mismo milisegundo", async ({ page }) => {
  await abrirEmpresa(page);
  const n = await page.evaluate(() => new Set(Array.from({ length: 200 }, rid)).size);
  expect(n).toBe(200);
});
