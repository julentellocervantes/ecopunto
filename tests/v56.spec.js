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

test("en la web cada objeto grande hace lo suyo al aparecer y vuelve a su sitio; con «reducir movimiento», quieto", async ({ page }) => {
  const err = vigilar(page), g = page.locator('.mom .gi[data-g="movil"]');
  for (const quieto of [false, true]) {
    await page.emulateMedia({ reducedMotion: quieto ? "reduce" : "no-preference" }); await page.goto("/web/index.html");
    await page.evaluate(() => { const e = document.querySelector('.mom .gi[data-g="movil"]'); window.F = new Set(); new MutationObserver(() => F.add(e.style.backgroundPosition)).observe(e, { attributes: true, attributeFilter: ["style"] }); e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }) }); // en el móvil las tarjetas se pasan con el dedo
    await expect(g).toHaveClass(/ya/); if (quieto) await page.waitForTimeout(700); else await expect.poll(() => page.evaluate(() => F.size)).toBeGreaterThan(5);
    if (quieto) expect(await page.evaluate(() => [...F].filter(x => x && !/^0(%|px)? 0/.test(x)).length)).toBe(0); else await expect.poll(() => g.evaluate(e => e.style.backgroundPosition), { timeout: 6000 }).toMatch(/^0% 0%/);
  }
  expect(err).toEqual([]);
});

test("en la web los objetos pequeños se mueven al verse", async ({ page }) => {
  const err = vigilar(page); await page.goto("/web/hoteles.html"); await page.locator(".sdia li").nth(1).scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, 250)); await expect(page.locator(".sdia .vu3, .stab .vu3").first()).toBeAttached(); expect(err).toEqual([]);
});

test("las tablas y tarjetas con objetos caben en un móvil de 360", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  for (const u of ["index", "hoteles", "industria", "consultoras"]) {
    await page.goto(`/web/${u}.html`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), u).toBeLessThanOrEqual(0);
    for (const d of await page.locator(".stab").evaluateAll(t => t.map(e => e.firstElementChild.offsetWidth - e.clientWidth))) expect(d, u).toBeLessThanOrEqual(1);
  }
});

test("lo elegido hace lo suyo y sigue moviéndose; al elegir otro, el anterior se para", async ({ page }) => {
  const err = vigilar(page); await abrirEmpresa(page); await page.evaluate(() => tab(0));
  const b = k => page.locator(`.qt button[data-k="${k}"]`).first(), anima = k => b(k).locator(".ic.o3").evaluate(e => getComputedStyle(e).animationName);
  await b("vidrio").click(); await expect(b("vidrio").locator(".vu3")).toHaveCount(1); expect(await anima("vidrio")).toBe("elige3");
  expect(await b("vidrio").locator(".vu3").evaluate(e => e.style.backgroundImage)).toContain("vida/bottle.webp");
  await expect(b("vidrio").locator(".vu3")).toHaveCount(0, { timeout: 4000 }); // acaba y vuelve a su dibujo
  await b("papel").click(); expect(await anima("papel")).toBe("elige3"); expect(await anima("vidrio")).not.toBe("elige3");
  await expect(b("papel").locator(".vu3")).toHaveCount(1); expect(await b("papel").locator(".vu3").evaluate(e => e.style.backgroundImage)).toContain("vida/paper.webp"); expect(err).toEqual([]);
});

test("con «reducir movimiento» o el modo tranquilo, lo elegido no se mueve", async ({ page }) => {
  await abrirEmpresa(page); const anima = () => page.locator(".qt button.on .ic.o3").first().evaluate(e => getComputedStyle(e).animationName);
  const da = () => page.evaluate(() => VIDA3.da(document.querySelector(".qt button.on .ic.o3")));
  await page.evaluate(() => { tab(0); setCalm(true) }); expect(await anima()).toBe("none"); await expect(page.locator(".vu3")).toHaveCount(0); expect(await da()).toBe(false);
  await page.evaluate(() => setCalm(false)); await page.emulateMedia({ reducedMotion: "reduce" }); expect(await anima()).toBe("none"); expect(await da()).toBe(false);
});

test("cada objeto tiene su propio movimiento y su tira dibujada", async ({}, info) => {
  test.skip(info.project.name !== "escritorio", "solo mira archivos");
  const O3 = JSON.parse(fs.readFileSync(path.join(RAIZ, "js/01a-objetos3d.js"), "utf8").match(/new Set\((\[.*\])\)/)[1]); expect(O3.length).toBeGreaterThan(100);
  const vistos = new Map(); for (const k of O3) {
    const f = path.join(RAIZ, `icons/3d/vida/${k}.webp`); expect(fs.existsSync(f), k).toBe(true); if (k.startsWith("c-")) continue;
    const h = require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex"); expect(vistos.get(h), `${k} se mueve igual que otro`).toBeUndefined(); vistos.set(h, k);
  }
  const src = fs.readFileSync(path.join(RAIZ, "scripts/imagen3d/vida.js"), "utf8").split("const VIDA={")[1].split("\n};")[0], F = [...src.matchAll(/^ "?([\w-]+)"?:a=>(.*?),?$/gm)];
  expect(new Set(F.map(m => m[2])).size).toBe(F.length); expect(F.length).toBe(vistos.size);
});

test("cada contenedor del menú y cada sección tiene su animación", async ({ page }) => {
  await abrirEmpresa(page); const M = new Set(), E = new Set(); let n = 0;
  for (const b of await page.locator(".nv button:has(.bin)").all()) { if (!await b.isVisible()) continue; n++; M.add(await b.evaluate(e => { const o = e.classList.contains("on"); e.classList.add("on"); const a = getComputedStyle(e.querySelector(".bin")).animationName; if (!o) e.classList.remove("on"); return a })); }
  expect(n).toBeGreaterThan(3); expect(M.size).toBe(n);
  for (const p of ["p1", "p2", "p3", "p4"]) E.add(await page.evaluate(p => getComputedStyle(document.querySelector(`#${p} .tapa`), "::after").animationName, p)); expect(E.size).toBe(4);
});
