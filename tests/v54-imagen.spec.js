// v54.1: cada archivo que se descarga y cada correo llevan la imagen de EcoPunto.
const { test, expect } = require("@playwright/test"), fs = require("fs"), path = require("path");
const { abrirEmpresa, vigilar, sinErrores } = require("./ayuda");
const RAIZ = path.join(__dirname, "..");
const D = 864e5, now = Date.now(), recs = Array.from({ length: 40 }, (_, i) => ({ id: "r" + i, ts: now - i * 3 * D, clase: "Cocina", zona: "Sala", tipo: ["papel", "resto", "vidrio", "electronica"][i % 4], kg: 5 }));
const LOGO = "data:image/png;base64," + fs.readFileSync(path.join(RAIZ, "icons/icon-192.png")).toString("base64");
const abrir = (page, cfg = {}) => abrirEmpresa(page, { extra: { ep_cfg: { v: 1, tp: "emp", nombre: "Hotel Miramar", zonas: ["Sala"], grupos: ["Cocina"], ...cfg }, ep_recs: recs, ep_plan: { id: "empresa", ini: "2026-01-01" } } });

for (const logo of [false, true]) test(`cada PDF lleva su dibujo${logo ? ", también con el logo de la empresa" : ""}`, async ({ page }) => {
  const errores = vigilar(page); await abrir(page, logo ? { logo: LOGO, logoR: 1 } : {});
  const ks = await page.evaluate(async () => {
    await pdfLoad(); const v = [], o = jspdf.jsPDF.API.addImage, dc = docCab; docCab = (d, x) => { if (x.k === "borrado") window.CERT = x.sub; dc(d, x) }; jspdf.jsPDF.API.addImage = function (...a) { if (/^ilu3-/.test(a[6])) v.push(a[6].slice(5)); return o.apply(this, a) };
    saveFile = async () => {}; dlBlob = () => {}; jspdf.jsPDF.API.save = () => {};
    const y = new Date().getFullYear();
    $("#dpdf").onclick(); anPDF(y); csrdPDF(y); dirPdf(dirData("12m")); decPdf(); cpIndicePdf(["1.pdf"]); cpDesPdf({ kg: 80, o: 20, m: ["dona"], e: "", r: "" });
    cert({ tipo: "portatil", cod: "EQ-1", mod: "T14", ser: "1", grupo: "Cocina", zona: "Sala", ts: Date.now(), bor: { met: METS[0][0], herr: "", fecha: "2026-12-20", resp: "Ana", ver: "" } });
    await new Promise(r => setTimeout(r, 600)); return v;
  });
  expect([...ks].sort()).toEqual(["anual", "borrado", "carpeta", "comida", "csrd", "direccion", "renovar", "residuos"]);
  expect(await page.evaluate(() => window.CERT)).toBe("Hotel Miramar"); // de quién es el certificado, no «Empresa u organización»
  await sinErrores(errores);
});

test("los Excel llevan el dibujo dentro y siguen siendo válidos", async ({ page }) => {
  await abrir(page); await page.evaluate(() => ilu3());
  const t = await page.evaluate(async () => { const b = xlsx([{ n: "Datos", rows: [["a", "b"], [1, 2]] }], "csrd"), s = await b.text(); return { jpg: s.includes("JFIF"), a: s.includes("xl/media/image1.jpeg"), r: s.includes('<drawing r:id="rId1"/>'), sin: (await xlsx([{ n: "D", rows: [["a"]] }]).text()).includes("drawing") }; });
  expect(t).toEqual({ jpg: true, a: true, r: true, sin: false });
});

test("los botones de descarga enseñan el dibujo del archivo", async ({ page }) => {
  await abrir(page); await page.evaluate(() => { tab(3); setView("esg"); });
  for (const id of ["#csrdpdf", "#csrdxls", "#v9ecsv"]) expect(await page.locator(id).evaluate(b => getComputedStyle(b, "::before").backgroundImage)).toContain("svg");
});

test("los correos tienen imagen, enlace y nada escrito por quien se registra", async () => {
  for (const k of ["confirmar", "contrasena", "cambiada"]) {
    const h = fs.readFileSync(path.join(RAIZ, `supabase/correos/${k}.html`), "utf8");
    expect(h).toContain(`icons/correo-${k}.png`); expect(fs.existsSync(path.join(RAIZ, `icons/correo-${k}.png`))).toBe(true);
    expect(new Set(h.match(/\{\{.*?\}\}/g) || [])).toEqual(new Set(k === "cambiada" ? [] : ["{{ .ConfirmationURL }}"]));
  }
  for (const f of ["aviso-peticion", "stripe-webhook"]) for (const [, k] of fs.readFileSync(path.join(RAIZ, `supabase/functions/${f}/index.ts`), "utf8").matchAll(/"(peticion|pago|fallido)"/g))
    expect(fs.existsSync(path.join(RAIZ, `icons/correo-${k}.png`))).toBe(true);
});

test("sin los dibujos en 3D, los documentos y el cartel salen con los planos", async ({ page }) => {
  await page.route("**/icons/3d/*", r => r.abort()); await abrir(page);
  const r = await page.evaluate(async () => {
    await pdfLoad(); const v = [], o = iluPdf; iluPdf = (d, k, ...a) => { v.push(k); o(d, k, ...a) }; cpIndicePdf(["1.pdf"]);
    window.print = () => {}; ORG = ORG || { code: "ABCD1234", name: "Hotel Miramar" }; await cartel([null]);
    return { v, x: iluXls("anual").x, svg: document.querySelectorAll("#printv .cartc svg, #printv li svg").length > 5, img: document.querySelectorAll("#printv img").length };
  });
  expect(r).toEqual({ v: ["carpeta"], x: "png", svg: true, img: 0 });
});

test("el cartel sale entero, con sus cuatro dibujos en 3D", async ({ page }) => {
  await abrir(page, { logo: LOGO, logoR: 1 }); await page.evaluate(async () => { window.print = () => {}; ORG = ORG || { code: "ABCD1234", name: "Hotel Miramar" }; await cartel([{ id: "a", n: "Hotel Miramar Playa de la Concha y Congresos" }]) });
  await page.emulateMedia({ media: "print" }); await page.setViewportSize({ width: 733, height: 1080 });
  expect(await page.evaluate(() => { const c = document.querySelector(".cart"), f = c.querySelector("footer"); return { n: c.querySelectorAll("img.cart3").length, ok: [...c.querySelectorAll("img.cart3")].every(i => i.naturalWidth > 0), cabe: f.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1, qr: c.querySelector(".cartq svg").getBoundingClientRect().width > 280 } })).toEqual({ n: 4, ok: true, cabe: true, qr: true });
});
