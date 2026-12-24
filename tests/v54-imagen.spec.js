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
    await pdfLoad(); const v = [], o = iluPdf, dc = docCab; docCab = (d, x) => { if (x.k === "borrado") window.CERT = x.sub; dc(d, x) }; iluPdf = (d, k, ...a) => { v.push(k); o(d, k, ...a) };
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
  await abrir(page);
  const t = await page.evaluate(async () => { const b = xlsx([{ n: "Datos", rows: [["a", "b"], [1, 2]] }], "csrd"), s = await b.text(); return { png: s.includes("PNG"), a: s.includes("xl/media/image1.png"), r: s.includes('<drawing r:id="rId1"/>'), sin: (await xlsx([{ n: "D", rows: [["a"]] }]).text()).includes("drawing") }; });
  expect(t).toEqual({ png: true, a: true, r: true, sin: false });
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
