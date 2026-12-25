// v56: objetos en 3D en la app y en la web (scripts/objetos3d.js los dibuja; css/objetos3d.css, css/relieve.css y web/relieve.css los colocan).
const fs = require("fs"), path = require("path");
const { test, expect } = require("@playwright/test");
const { abrirEmpresa, vigilar } = require("./ayuda");
const RAIZ = path.join(__dirname, "..");

test("cada objeto en 3D que se usa en la web tiene su dibujo", async () => {
  const css = fs.readFileSync(path.join(RAIZ, "css/objetos3d.css"), "utf8"), hay = new Set([...css.matchAll(/\.o3-([\w-]+)\{/g)].map(m => m[1]));
  for (const d of ["web", "legal"]) for (const f of fs.readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith(".html"))) {
    const h = fs.readFileSync(path.join(RAIZ, d, f), "utf8");
    for (const m of h.matchAll(/class="o3 o3-([\w-]+)"/g)) expect(hay.has(m[1]), `${f}: ${m[1]}`).toBe(true);
    for (const m of h.matchAll(/data-g="(\w+)"/g)) expect(fs.existsSync(path.join(RAIZ, `web/giro/${m[1]}.webp`)), `${f}: ${m[1]}`).toBe(true);
  }
});

test("cada tipo de residuo lleva su contenedor abierto en 3D", async ({ page }) => {
  await abrirEmpresa(page); const falta = await page.evaluate(() => Object.keys(CAT).filter(k => !O3.has("c-" + k)));
  expect(falta).toEqual([]);
});

test("al guardar, el objeto cae en su contenedor y luego se quita", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page);
  await page.evaluate(() => { addRec({ id: rid(), ts: Date.now(), tipo: "vidrio", kg: 3, est: false, zona: "" }); fx(document.querySelector("#radd")) });
  await expect(page.locator(".cae3")).toHaveCount(1); await expect(page.locator(".cae3")).toHaveCount(0, { timeout: 5000 });
  expect(err).toEqual([]);
});

test("el objeto cae también al guardar desde Anotar", async ({ page }) => {
  await abrirEmpresa(page); await page.evaluate(() => tab(1)); await page.locator("#rt [data-sg]").first().click();
  await page.locator("#rk").fill("4"); await page.locator("#radd").click(); await expect(page.locator(".cae3")).toHaveCount(1);
});

test("con «reducir movimiento» no cae nada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await abrirEmpresa(page);
  await page.evaluate(() => { addRec({ id: rid(), ts: Date.now(), tipo: "vidrio", kg: 3, est: false, zona: "" }); fx(document.querySelector("#radd")) }); await page.waitForTimeout(200);
  await expect(page.locator(".cae3")).toHaveCount(0);
});

test("en la web los objetos giran al bajar y se quedan quietos con «reducir movimiento»", async ({ page }) => {
  const err = vigilar(page), g = page.locator('.role .gi[data-g="bascula"]'), pos = () => g.evaluate(e => getComputedStyle(e).backgroundPosition);
  const ver = d => page.evaluate(d => { const e = document.querySelector('.role .gi[data-g="bascula"]'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - d, behavior: "instant" }) }, d);
  for (const quieto of [false, true]) {
    await page.emulateMedia({ reducedMotion: quieto ? "reduce" : "no-preference" }); await page.goto("/web/index.html"); await ver(600); await expect(g).toHaveClass(/ya/); await page.waitForTimeout(300);
    const a = await pos(); await ver(250); await page.waitForTimeout(300); const b = await pos(); expect(a === b, quieto ? "quieto" : "gira").toBe(quieto);
  }
  expect(err).toEqual([]);
});

test("las tablas y tarjetas con objetos caben en un móvil de 360", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  for (const u of ["index", "hoteles", "industria", "consultoras"]) {
    await page.goto(`/web/${u}.html`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), u).toBeLessThanOrEqual(0);
    for (const d of await page.locator(".stab").evaluateAll(t => t.map(e => e.firstElementChild.offsetWidth - e.clientWidth))) expect(d, u).toBeLessThanOrEqual(1);
  }
});

test("lo elegido da una vuelta en 3D y sigue moviéndose; al elegir otro, el anterior se para", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page); await page.evaluate(() => tab(0));
  const b = k => page.locator(`.qt button[data-k="${k}"]`).first(), anima = k => b(k).locator(".ic.o3").evaluate(e => getComputedStyle(e).animationName);
  await b("vidrio").click(); await expect(b("vidrio").locator(".vu3")).toHaveCount(1); expect(await anima("vidrio")).toBe("elige3");
  await expect(b("vidrio").locator(".vu3")).toHaveCount(0, { timeout: 3000 }); // acaba la vuelta y vuelve a su dibujo
  await b("papel").click(); expect(await anima("papel")).toBe("elige3"); expect(await anima("vidrio")).not.toBe("elige3");
  await expect(b("papel").locator(".vu3")).toHaveCount(1); expect(err).toEqual([]);
});

test("con «reducir movimiento» o el modo tranquilo, lo elegido no se mueve", async ({ page }) => {
  await abrirEmpresa(page); const anima = () => page.locator(".qt button.on .ic.o3").first().evaluate(e => getComputedStyle(e).animationName);
  await page.evaluate(() => { tab(0); setCalm(true) }); expect(await anima()).toBe("none");
  await page.evaluate(() => setCalm(false)); await page.emulateMedia({ reducedMotion: "reduce" }); expect(await anima()).toBe("none");
});

test("todo lo que se elige tiene dibujada su vuelta entera", async ({ page }) => {
  await abrirEmpresa(page); const usa = await page.evaluate(() => [...new Set([...O3V, ...[...document.querySelectorAll(":is(.qt,#rt,#dtipo,#obsec) .o3")].flatMap(e => [...e.classList].filter(c => c.startsWith("o3-")).map(c => c.slice(3)))])]);
  expect(usa.length).toBeGreaterThan(20); for (const k of usa) expect(fs.existsSync(path.join(RAIZ, `icons/3d/vuelta/${k}.webp`)), k).toBe(true);
});
