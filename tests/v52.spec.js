// v52 · La web en 3D: el recorrido de la portada, los contenedores, la carpeta, la calculadora y las páginas por sector.
const { test, expect } = require("@playwright/test");
const { vigilar, sinErrores, con3d } = require("./ayuda");

const MOVIL = { width: 390, height: 664 }, PC = { width: 1200, height: 720 };
/* Una pantalla fija y sin densidad: aquí el 3D se dibuja sin tarjeta gráfica y cada punto de más cuesta */
test.use({ deviceScaleFactor: 1 });

/** Un trozo de la pantalla en 64 × 64 puntos, cada uno con su color redondeado */
async function puntos(page, clip) {
  const png = (await page.screenshot({ clip })).toString("base64");
  return page.evaluate(async b => {
    const i = await createImageBitmap(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))])), c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"); x.drawImage(i, 0, 0, 64, 64);
    const d = x.getImageData(0, 0, 64, 64).data, s = []; for (let k = 0; k < d.length; k += 4) s.push([d[k] >> 4, d[k + 1] >> 4, d[k + 2] >> 4].join());
    return s;
  }, png);
}
/** Cuántos colores se ven: el fondo liso tiene uno o dos y una maqueta dibujada, muchos más */
const colores = async (page, clip) => new Set(await puntos(page, clip)).size;
/** Lleva la página al sitio donde descansa un paso del recorrido: con su texto entero abajo del todo */
const alPaso = (page, k) => page.evaluate(k => { const a = document.querySelector(`.x3-act[data-k="${k}"]`); scrollTo({ top: k ? a.getBoundingClientRect().bottom + scrollY - document.querySelector(".x3-stick").clientHeight : 0, behavior: "instant" }); }, k);
const aLaZona = (page, sel, mas = 0) => page.evaluate(([s, m]) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY + m, behavior: "instant" }), [sel, mas]);

for (const [nombre, tam] of [["el móvil", MOVIL], ["el ordenador", PC]]) {
  test(`el recorrido de la portada enseña su maqueta en cada paso en ${nombre}`, async ({ page }) => {
    await page.setViewportSize(tam); await page.emulateMedia({ reducedMotion: "reduce" }); await con3d(page);
    const err = vigilar(page);
    await page.goto("/web/");
    await expect(page.locator("#recorrido")).toHaveClass(/\bon\b/, { timeout: 30000 });
    await expect(page.locator("#recorrido .x3-act")).toHaveCount(6);
    for (let k = 0; k < 6; k++) {
      await alPaso(page, k);
      await expect(page.locator("#recorrido")).toHaveAttribute("data-k", String(k));
      await expect(page.locator(`.x3-act[data-k="${k}"] .x3-txt`)).toBeInViewport({ ratio: k ? .98 : .5 });
      /* el hueco que deja el texto: encima (en la portada, debajo) en el móvil; a la derecha en el ordenador */
      const t = await page.locator(`.x3-act[data-k="${k}"] .x3-txt`).boundingBox();
      const hueco = tam === PC ? { x: t.x + t.width + 20, y: 100, width: tam.width - t.x - t.width - 60, height: tam.height - 140 }
        : k ? { x: 0, y: 84, width: tam.width, height: t.y - 90 } : { x: 0, y: t.y + t.height + 10, width: tam.width, height: tam.height - t.y - t.height - 12 };
      await expect.poll(() => colores(page, hueco), { message: "paso " + k + " sin maqueta", timeout: 15000 }).toBeGreaterThan(20);
    }
    await sinErrores(err);
  });
}

test("mientras llega la maqueta no se asoma la imagen de respaldo; si tarda, sale", async ({ page }) => {
  await page.setViewportSize(PC); await con3d(page);
  let suelta; const espera = new Promise(r => suelta = r);
  await page.route("**/three-ep.min.js*", async r => { await espera; await r.continue(); });
  await page.goto("/web/");
  const imagen = page.locator("#recorrido .x3-poster");
  await expect(page.locator("#recorrido")).toHaveClass(/\bcon3\b/);
  await expect(imagen).toHaveCSS("opacity", "0");
  await expect(imagen).toHaveCSS("opacity", "1", { timeout: 6000 });
  suelta();
  await expect(page.locator("#recorrido")).toHaveClass(/\bon\b/, { timeout: 30000 });
  await expect(imagen).toHaveCSS("opacity", "0");
});

test("sin tarjeta gráfica la web no deja huecos: vídeos en el recorrido y la página de siempre en lo demás", async ({ page }) => {
  await page.setViewportSize(MOVIL);
  await page.goto("/web/");
  await expect(page.locator("#recorrido")).toHaveClass(/\bno3d\b/);
  for (let k = 1; k < 6; k++) await expect(page.locator(`.x3-act[data-k="${k}"] .x3-media`)).toBeVisible();
  await expect(page.locator(".sects")).not.toHaveClass(/\btres\b/);
  await expect(page.locator(".calc > .v3")).toBeHidden();
  await page.goto("/web/hoteles.html");
  await expect(page.locator(".sdia h2")).toBeVisible(); await expect(page.locator(".sdia li").first()).toBeVisible();
  await expect(page.locator(".sdia .sd3")).toBeHidden();
});

test("cada contenedor se abre con la maqueta de su negocio, y tocar la maqueta lleva a su página", async ({ page }) => {
  await page.setViewportSize(MOVIL); await page.emulateMedia({ reducedMotion: "reduce" }); await con3d(page);
  const err = vigilar(page);
  await page.goto("/web/"); await aLaZona(page, ".sects", -80);
  await expect(page.locator(".sects .v3.on canvas")).toBeVisible({ timeout: 30000 });
  const tarjetas = page.locator(".sects li a"); await expect(tarjetas).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await tarjetas.nth(i).scrollIntoViewIfNeeded(); await page.evaluate(i => { const r = document.querySelectorAll(".sects li a")[i].getBoundingClientRect(); if (r.top < 260) scrollBy({ top: r.top - 260, behavior: "instant" }); }, i);
    const c = await tarjetas.nth(i).boundingBox();
    /* por dentro, el contenedor es todo de su color; lo blanco son las paredes del negocio que sale de él */
    const blanco = async () => { const v = await puntos(page, { x: c.x + c.width * .18, y: c.y - c.width * .66, width: c.width * .64, height: c.width * .56 }); return v.filter(p => p.split(",").every(n => +n > 12)).length / v.length };
    await expect.poll(blanco, { message: "contenedor " + i + " vacío", timeout: 15000 }).toBeGreaterThan(.02);
  }
  const c = await tarjetas.nth(5).boundingBox();
  await page.mouse.click(c.x + c.width / 2, c.y - c.width * .4);
  await expect(page).toHaveURL(/\/web\/consultoras\.html$/);
  await sinErrores(err);
});

test("la carpeta de auditoría se abre al bajar y la hoja de la fila que se toca sale delante", async ({ page }) => {
  await page.setViewportSize(PC);
  await page.route("**/three-ep.min.js*", r => r.abort()); // la carpeta es CSS: se mueve igual sin la librería de 3D
  const err = vigilar(page);
  await page.goto("/web/"); await aLaZona(page, ".ens", -640);
  const tapa = () => page.evaluate(() => new DOMMatrix(document.querySelector(".cp3-t").style.transform).m11); // 1: cerrada; por debajo de 0: vuelta del revés
  await expect.poll(tapa).toBeGreaterThan(.9);
  await aLaZona(page, ".ens", 0);
  await expect.poll(tapa).toBeLessThan(0);
  const filas = page.locator(".ens-l li"); await expect(filas).toHaveCount(4);
  for (const i of [2, 0, 3, 1]) {
    await filas.nth(i).hover();
    await expect(filas.nth(i)).toHaveClass(/\bon\b/);
    const titulo = await filas.nth(i).locator("b").innerText();
    /* la hoja que se ve en el centro de esa hoja es ella misma: nada la tapa */
    await expect.poll(() => page.evaluate(n => {
      const h = [...document.querySelectorAll(".hj3")].find(h => h.textContent.includes(n)), r = h.getBoundingClientRect();
      return [.12, .3, .5, .7, .88].every(v => [.2, .5, .8].every(u => { const e = document.elementFromPoint(r.left + r.width * u, r.top + r.height * v); return e && e.closest(".hj3") === h; }));
    }, titulo), { message: "hoja de «" + titulo + "» tapada", timeout: 12000 }).toBe(true);
  }
  await sinErrores(err);
});

test("con menos movimiento la carpeta está abierta y quieta", async ({ page }) => {
  await page.setViewportSize(MOVIL); await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/web/"); await aLaZona(page, ".cp3", -90);
  const foto = () => page.evaluate(() => { const y = document.querySelector(".cp3").getBoundingClientRect().top; return [...document.querySelectorAll(".cp3-t, .hj3")].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top - y, r.width, r.height].map(Math.round).join() }).join(" "); });
  const a = await foto(); expect(new Set(a.split(" ")).size, "hojas en el mismo sitio").toBe(5);
  await page.locator(".ens-l li").nth(2).click(); await page.waitForTimeout(400);
  expect(await foto()).toBe(a);
});

test("la calculadora se maneja con más y menos y dibuja un edificio por sede", async ({ page }) => {
  await page.setViewportSize(PC); await page.emulateMedia({ reducedMotion: "reduce" }); await con3d(page);
  const err = vigilar(page);
  await page.goto("/web/"); await page.click("#calcula > summary"); await aLaZona(page, "#calcula", -90);
  await expect(page.locator(".calc .v3.on canvas")).toBeVisible({ timeout: 30000 });
  const mas = page.getByRole("button", { name: "Más sedes" }), menos = page.getByRole("button", { name: "Menos sedes" }), n = page.locator("#cs");
  await menos.click(); await expect(n).toHaveValue("1"); // no hay cero sedes
  /* a la derecha de la sede del medio hay cielo y árboles; con cinco sedes, edificios */
  const c = await page.locator(".calc > .v3").boundingBox(), calle = () => puntos(page, { x: c.x + c.width * .56, y: c.y + 8, width: c.width * .3, height: c.height * .55 });
  const una = await calle(), cambio = async () => { const v = await calle(); return v.filter((p, i) => p !== una[i]).length / v.length };
  for (let i = 2; i <= 5; i++) await mas.click();
  await expect(n).toHaveValue("5");
  await expect(page.locator("#cpl")).toHaveText("Empresa");
  await expect.poll(cambio, { message: "la calle no cambia al añadir sedes" }).toBeGreaterThan(.2);
  await page.getByRole("button", { name: "Más personas" }).click(); await expect(page.locator("#cp")).toHaveValue("70");
  await sinErrores(err);
});

for (const s of ["hoteles", "restaurantes", "comercios", "oficinas", "industria", "consultoras"]) {
  test(`la página de ${s} lleva ese negocio en 3D, en «Un día cualquiera»`, async ({ page }) => {
    await page.setViewportSize(MOVIL); await page.emulateMedia({ reducedMotion: "reduce" }); await con3d(page);
    const err = vigilar(page);
    await page.goto(`/web/${s}.html`); await aLaZona(page, ".sdia", -90);
    const v = page.locator(".sdia .sd3.on"); await expect(v).toBeVisible({ timeout: 30000 });
    await expect.poll(async () => colores(page, await v.boundingBox()), { timeout: 15000 }).toBeGreaterThan(12);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await sinErrores(err);
  });
}
