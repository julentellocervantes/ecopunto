// v55 · Kit de puesta en marcha: contenedores propuestos y un PDF con etiquetas, cartel y guías
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const { vigilar, abrirEmpresa, datosAlta, sinErrores } = require("./ayuda");
const { nubeFalsa } = require("./nube");
const CUENTA = { email: "ana@ejemplo.com", password: "clave-larga-1" };
const HOTEL = { code: "MARSOL23", name: "Hotel Sol", duenos: [CUENTA.email], groups: ["Cocina", "Pisos"], zones: ["Cocina", "Plantas", "Almacén"], perms: { anotar: "todos" } };
const limpio = (page, l) => page.addInitScript(l => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); if (l) localStorage.setItem("ep_lang", l); } catch (e) {} }, l);
const jefa = async page => { await page.goto("/index.html"); await page.waitForFunction(() => typeof cuEntrar === "function" && typeof kitAbre === "function"); await page.evaluate(() => cuEntrar()); await page.fill("#cue", CUENTA.email); await page.fill("#cup", CUENTA.password); await page.click("#cub"); await page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.is_admin && ORG.acc && !document.getElementById("app").inert); };
/** Lo escrito en cada hoja del PDF y las hojas dibujadas, con el pdf.js que lleva la app */
const leePdf = async (page, ruta) => page.evaluate(async b64 => {
  const L = await import("/vendor/pdfjs/" + (window.PDFJS_ARCHIVO || "pdf.min.mjs")); L.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";
  const d = await L.getDocument({ data: Uint8Array.from(atob(b64), c => c.charCodeAt(0)) }).promise, H = [];
  for (let i = 1; i <= d.numPages; i++) { const p = await d.getPage(i), t = await p.getTextContent(), v = p.getViewport({ scale: 3 }), c = document.createElement("canvas"); c.width = v.width; c.height = v.height; const x = c.getContext("2d", { willReadFrequently: true }); await p.render({ canvasContext: x, viewport: v }).promise;
    const lee = (x0, y0, w, h) => { const r = jsQR(x.getImageData(Math.round(x0), Math.round(y0), Math.round(w), Math.round(h)).data, Math.round(w), Math.round(h)); return r && r.data; }, W = c.width / 2, A = c.height / 2;
    H.push({ t: t.items.map(z => z.str).join(" "), qr: lee(0, 0, c.width, c.height), qrs: [[0, 0], [W, 0], [0, A], [W, A]].map(([a, b]) => lee(a, b, W, A)) }); }
  return H;
}, fs.readFileSync(ruta).toString("base64"));

test("al crear la organización se proponen los contenedores y sale el kit con sus etiquetas", async ({ page, context }) => {
  test.setTimeout(90000); const err = vigilar(page), N = await nubeFalsa(context); await limpio(page);
  await page.goto("/index.html?alta=1&neg=hotel&pers=45"); await page.fill("#obn", "Hotel Miramar"); await page.click("#obf"); await page.click("#obf");
  await datosAlta(page); await page.fill("#obe", CUENTA.email); await page.fill("#obp", CUENTA.password); await page.click("#obcr"); await expect(page.locator("#obesp")).toBeVisible();
  await page.goto("/icons/icon-192.png"); await page.goto(N.enlace(CUENTA.email));
  await page.click("#culk", { timeout: 15000 });
  // cada residuo que separan tiene al menos un contenedor, y cada zona, alguno
  const r = await page.evaluate(() => ({ faltan: TON.filter(t => !KIT.L.some(b => b.t === t)), vacias: ZONAS.filter(z => !KIT.L.some(b => b.z === z)), n: KIT.L.length }));
  expect(r.faltan).toEqual([]); expect(r.vacias).toEqual([]);
  // se quita uno, se añaden dos iguales y se cambia un tamaño
  const coc = page.locator('.kitz[data-zn="Cocina"]'); await coc.locator("[data-x]").first().click(); await coc.locator("summary").click();
  await coc.locator('[data-t="pilas"]').click(); await coc.locator('[data-t="pilas"]').click(); await expect(page.locator("#kitn")).toContainText(`${r.n + 1} contenedores`);
  await coc.locator("select").first().selectOption("360");
  const [d] = await Promise.all([page.waitForEvent("download"), page.click("#kitok")]); expect(d.suggestedFilename()).toBe("EcoPunto_kit_Hotel_Miramar.pdf");
  await expect(page.locator(".xdlg")).toHaveCount(0);
  const B = N.xs.K7P3QX.data.cf.bins; expect(B).toHaveLength(r.n + 1); expect(B.filter(b => b.t === "pilas" && b.z === "Cocina").map(b => b.n)).toEqual(["Pilas y baterías 1", "Pilas y baterías 2"]); expect(B[0].l).toBe(360);
  // el PDF: lista, cartel, tres guías y las etiquetas, con QR que se leen y llevan el código
  await page.addScriptTag({ url: "/vendor/jsQR.js" }); const H = await leePdf(page, await d.path());
  expect(H).toHaveLength(5 + Math.ceil(B.length / 4)); expect(H[1].qr).toContain("?org=K7P3QX");
  ["Dónde va cada etiqueta", "Anota aquí cada cubo", "Guía para quien vacía", "Guía para quien lo gestiona", "Guía para quien decide"].forEach((t, i) => expect(H[i].t).toContain(t));
  const Q = H.slice(5).flatMap(h => h.qrs).filter(Boolean).map(u => new URL(u).searchParams); expect(Q).toHaveLength(B.length);
  B.forEach((b, i) => expect([Q[i].get("t"), Q[i].get("z"), +Q[i].get("l"), Q[i].get("o"), Q[i].get("n")]).toEqual([b.t, b.z, b.l, "K7P3QX", b.n]));
  await sinErrores(err);
});

test("con muchas zonas no se pasa de 60 y ningún residuo se queda sin contenedor", async ({ page }) => {
  await abrirEmpresa(page);
  const r = await page.evaluate(() => { const Z = Array.from({ length: 40 }, (_, i) => "Planta " + (i + 1)), L = kitPropone(Z, TON); return { n: L.length, faltan: TON.filter(t => !L.some(b => b.t === t)), nada: kitPropone([], TON).length, tipos: TON.length }; });
  expect(r).toEqual({ n: 60, faltan: [], nada: r.tipos, tipos: r.tipos });
});

test("si no se puede guardar, lo dice y no pierde lo elegido; el equipo no ve el kit", async ({ page, context }) => {
  const err = vigilar(page); await nubeFalsa(context, { cuentas: [CUENTA], orgs: [HOTEL] }); await limpio(page); await jefa(page);
  await page.evaluate(() => { arrRender(); kitAbre(); window.__cf = cfSube; cfSube = async () => { throw new Error("red"); }; });
  await page.click("#kitsv"); await expect(page.locator("#kiter")).toContainText("No se ha podido guardar"); await expect(page.locator("#kitok")).toBeEnabled(); expect(await page.evaluate(() => CFG.bins.length)).toBe(0);
  await page.evaluate(() => { cfSube = window.__cf; }); await page.click("#kitsv"); await expect(page.locator(".xdlg")).toHaveCount(0); expect(await page.evaluate(() => CFG.bins.length)).toBeGreaterThan(5);
  // la segunda vez salen los guardados
  await page.evaluate(() => kitAbre()); await expect(page.locator(".xdlg .wsub")).toContainText("Los que tenéis dados de alta"); await page.keyboard.press("Escape");
  await page.evaluate(() => { ORG.is_admin = false; openSheet(); }); await expect(page.locator("#skit")).toBeHidden(); await page.evaluate(() => kitAbre()); await expect(page.locator("#kitz")).toHaveCount(0);
  await sinErrores(err);
});

for (const l of ["en", "ca", "eu"]) test(`el kit sale entero en ${l}`, async ({ page, context }) => {
  const err = vigilar(page); await nubeFalsa(context, { cuentas: [CUENTA], orgs: [HOTEL] }); await limpio(page, l); await jefa(page); await page.waitForFunction(() => I18N.ready);
  await page.evaluate(() => kitAbre()); await expect(page.locator("#kitok")).not.toContainText("Guardar y descargar");
  const [d] = await Promise.all([page.waitForEvent("download"), page.click("#kitok")]);
  await page.addScriptTag({ url: "/vendor/jsQR.js" }); const t = (await leePdf(page, await d.path())).map(h => h.t).join(" ");
  // palabras que solo están en el texto en castellano
  expect(t.match(/\b(Imprimid|Pegad|Colgad|Escanea la|Toca cómo|Elige tu|contenedor|Guía|Cuando|Semanas|Tenéis|Dudas|vaciarlo)\b/g)).toBeNull(); await sinErrores(err);
});
