/* Los documentos de ejemplo de la web, hechos con la propia app: node scripts/ejemplos.js [etiquetas informe piloto carpeta]
   Abre la app con un hotel inventado, descarga lo mismo que recibiría un cliente, pone arriba que es un ejemplo y lo guarda en
   web/ejemplo. De los tres primeros saca también la foto de la primera hoja (web/img/doc-*.webp), que es la que enseña la portada.
   Volver a pasarlo cuando cambie el aspecto de los documentos. Hace falta Poppler (pdftoppm) y Python con pypdf y Pillow. */
const fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const RAIZ = path.join(__dirname, ".."), SAL = path.join(RAIZ, "web/ejemplo"), WEB = "https://julentellocervantes.github.io/ecopunto/web/";
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const NOTA = "Ejemplo con datos inventados. El hotel y el gestor no existen.", DIA = 864e5, GE = "Gestor Ejemplo S. L.";
const iso = t => new Date(t + 36e5).toISOString().slice(0, 10);

/* ---------- El hotel ---------- */
const G = ["Cocina", "Sala y bar", "Pisos", "Mantenimiento"], Z = ["Cocina", "Comedor y bar", "Plantas", "Almacén"];
/* residuo, kilos, cuántos días de cada uno, hora, grupo, zona */
const REGLAS = [["organico", 31, 1, 17, 0, 0], ["resto", 14, 1, 12, 2, 2], ["vidrio", 12, .8, 22, 1, 1], ["envases", 7, .9, 22, 1, 1], ["papel", 9, .6, 11, 2, 2], ["aceite", 12, .12, 17, 0, 0], ["textil", 6, .08, 13, 2, 2], ["electronica", 4, .04, 10, 3, 3], ["bombillas", .8, .03, 10, 3, 3], ["pilas", .6, .03, 10, 3, 3]];
/* el verano llena el hotel, y cada mes se separa un poco mejor */
const MES = [.72, .74, .82, .9, .98, 1.12, 1.32, 1.38, 1.14, .96, .84, .9];
function recogidas(fin, dias) {
  let s = 7, n = 0; const az = () => (s = s * 16807 % 2147483647) / 2147483647, L = [], h = Date.parse(iso(fin) + "T00:00:00Z") - 36e5;
  for (let i = dias; i >= 0; i--) for (const [t, kg, p, hr, g, z] of REGLAS) { const a = az(), b = az(), m = az(), f = h - i * DIA + hr * 36e5 + Math.floor(m * 50) * 6e4; if (a > p || f > fin) continue;
    const k = MES[new Date(f).getMonth()] * (t === "resto" ? .78 + i / dias * .75 : 1.04 - i / dias * .28); L.push({ id: "e" + ++n + "x", ts: f, clase: G[g], zona: Z[z], tipo: t, kg: Math.max(.1, Math.round(kg * k * (.75 + b * .5) * 10) / 10) }); }
  return L.sort((a, b) => b.ts - a.ts);
}
function entregas(fin, n) {
  const L = [], add = (f, t, kg, d) => L.push({ id: "g" + L.length, f, t, kg, g: GE, n: "DI-2026-0" + d, o: "" });
  for (let i = 0; i < n; i++) { const f = iso(fin - (6 + i * 14) * DIA); add(f, "organico", 402 - i * 3 + i * 37 % 23, 2480 - i * 31); if (i % 2 === 0) add(f, "vidrio", 268 - i * 2 + i * 17 % 19, 2491 - i * 31); if (i % 2) add(f, "papel", 214 - i * 2 + i * 13 % 17, 2486 - i * 31); if (i % 2) add(f, "aceite", 66 - i + i * 7 % 11, 2477 - i * 31); }
  if (n > 9) [["bombillas", 4.1], ["pilas", 3.2], ["electronica", 61]].forEach(([t, kg], i) => add("2026-10-15", t, kg, 2110 + i * 7));
  return L.sort((a, b) => a.f < b.f ? 1 : -1);
}
const hotel = { v: 1, tp: "emp", nombre: "Hotel Ejemplo", sec: "hosteleria", neg: "hotel", ex: ["aceite", "textil"], zonas: Z, grupos: G }, NADA = { ep_seen: 1, ep_tour: 1, ep_m3soft: true, ep_arr_off: true, ep_cfg: hotel };
/* el piloto, el día que termina: del 2 al 30 de noviembre */
const F1 = Date.parse("2026-11-30T21:00:00+01:00"), PILOTO = { ...NADA, ep_plan: { id: "piloto", ini: "2026-11-02" }, ep_biz: { pers: 45, aud: { q: "gestor", gs: { "gestor ejemplo s l": { n: GE, a: "00/RNP-0000", v: "2027-06-30" } } } }, ep_recs: recogidas(F1, 28), ep_ges: entregas(F1, 2) };
/* el año entero, con el plan Empresa, para la carpeta */
const F2 = Date.parse("2026-12-22T10:20:00+01:00"), ANO = { ...NADA, ep_plan: { id: "empresa", ini: "2026-01-04" }, ep_recs: recogidas(F2, 352), ep_ges: entregas(F2, 24),
  ep_biz: { pers: 45, factura: 260, aud: { q: "mixto", tasa: 2026, f: "2027-02-10", gs: { "gestor ejemplo s l": { n: GE, a: "00/RNP-0000", v: "2027-06-30" } }, des: { m: ["compra", "cad", "rac", "llevar", "compost"], r: "Jefatura de cocina", e: "", o: 10, f: "2026-11-03", kg: 212.4 } } } };

(async () => {
  const pide = process.argv.slice(2), toca = k => !pide.length || pide.includes(k), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ejemplos-"));
  const srv = http.createServer((q, r) => { const f = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split("?")[0]))); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); }).listen(0, "127.0.0.1"); await new Promise(r => srv.once("listening", r));
  const nav = await require("@playwright/test").chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), base = `http://127.0.0.1:${srv.address().port}`;
  const abre = async (hora, datos) => {
    const c = await nav.newContext({ viewport: { width: 1280, height: 800 }, locale: "es-ES", timezoneId: "Europe/Madrid", serviceWorkers: "block" }), p = await c.newPage(); p.on("pageerror", e => console.error(e.message));
    await c.route(u => !u.href.startsWith(base), r => r.abort()); await p.clock.install({ time: new Date(hora) });
    await p.addInitScript(D => { sessionStorage.setItem("ep_intro", "1"); if (!localStorage.getItem("ep_cfg")) for (const [k, v] of Object.entries(D)) localStorage.setItem(k, JSON.stringify(v)); }, datos);
    await p.goto(base + "/index.html"); await p.waitForFunction(() => typeof etsPdf === "function" && !document.getElementById("app").inert);
    /* la portada con el hotel en 3D. La nota de que es un ejemplo, debajo de la cabecera (o al pie, en las etiquetas) y arriba en las demás hojas */
    await p.evaluate(async ([nota, web, plan]) => {
      if (plan.id !== "piloto") { planFirme = () => true; S.set("ep_plan", { ...plan, src: "pago", st: "active" }); planTodo(); refreshViews(); } tab(3); await pdfLoad(); await fotHaz(); binURL = () => web;
      const J = window.jspdf.jsPDF, F = function (o) { const d = new J(o), sale = d.output.bind(d);
        d.output = (t, ...a) => { if (!d.nota) { d.nota = 1; const N = d.getNumberOfPages(); for (let i = 1; i <= N; i++) { d.setPage(i); d.setFont("helvetica", "bold"); d.setFontSize(8); d.setTextColor(31, 26, 20);
          if (!ALTO) d.text(nota, 105, 291.4, { align: "center" }); else if (i > 1 || !d.cab) d.text(nota, 194, 9, { align: "right" }); else { const w = d.getTextWidth(nota); d.setFillColor(242, 194, 31); d.rect(204 - 16 - w, d.cab + 1.8, w + 22, 5.6, "F"); d.text(nota, 194, d.cab + 5.8, { align: "right" }); } } } return sale(t, ...a); }; return d; };
      window.jspdf.jsPDF = Object.assign(F, J); window.ALTO = 1; const c0 = docCab; docCab = function (d, o) { d.cab = o.h || 46; return c0.apply(this, arguments); };
      window.DOC = []; saveFile = async (n, b) => { (CPCAP || DOC).push(b); };
      window.pideDoc = async f => { DOC.length = 0; await f(); for (let i = 0; i < 200 && !DOC.length; i++) await new Promise(r => setTimeout(r, 50)); const u = new Uint8Array(await new Blob([DOC[0]]).arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
    }, [NOTA, WEB, datos.ep_plan]);
    return p;
  };
  const guarda = (n, b64) => { const f = path.join(tmp, n + ".pdf"); fs.writeFileSync(f, Buffer.from(b64, "base64")); return f; };
  /* junta los PDF si son varios y les pone título */
  const cierra = (n, L, tit) => { const f = path.join(SAL, n + "-de-ejemplo.pdf"); execFileSync("python3", ["-c", "import sys;from pypdf import PdfWriter;w=PdfWriter();[w.append(x) for x in sys.argv[3:]];w.add_metadata({'/Title':sys.argv[2]});w.compress_identical_objects();w.write(sys.argv[1])", f, tit + " de ejemplo · EcoPunto", ...L]); console.log(path.relative(RAIZ, f), Math.round(fs.statSync(f).size / 1024) + " KB"); return f; };
  /* la primera hoja, como se ve asomando en la portada de la web */
  const foto = (n, f) => { const q = path.join(tmp, n); execFileSync("pdftoppm", ["-r", "160", "-f", "1", "-l", "1", "-png", "-singlefile", f, q]); const o = path.join(RAIZ, `web/img/doc-${n}.webp`);
    execFileSync("python3", ["-c", "import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert('RGB');i.resize((640,round(640*i.height/i.width)),Image.LANCZOS).save(sys.argv[2],quality=80,method=6)", q + ".png", o]); console.log(path.relative(RAIZ, o), Math.round(fs.statSync(o).size / 1024) + " KB"); };

  if (["etiquetas", "informe", "piloto"].some(toca)) {
    const p = await abre(F1, PILOTO);
    if (toca("etiquetas")) foto("etiquetas", cierra("etiquetas", [guarda("etiquetas", await p.evaluate(() => { ALTO = 0; const r = pideDoc(() => etsPdf(etsSerie())); return r.finally(() => { ALTO = 1; }); }))], "Etiquetas QR"));
    if (toca("informe")) foto("informe", cierra("informe", [guarda("informe", await p.evaluate(() => { setView("inf"); $("#mper").value = "mes"; return pideDoc(() => $("#dpdf").onclick()); }))], "Informe del mes"));
    if (toca("piloto")) foto("piloto", cierra("piloto", [guarda("piloto", await p.evaluate(() => pideDoc(() => decPdf())))], "Informe del piloto"));
    await p.context().close();
  }
  if (toca("carpeta")) {
    const p = await abre(F2, ANO), L = await p.evaluate(async () => { const r = [], { F } = cpArma(); for (const [n, b] of F) if (/\.pdf$/.test(n)) r.push([n, await pideDoc(() => { DOC.push(b); })]); return r; });
    cierra("carpeta", L.map(([n, b]) => guarda(n, b)), "Carpeta de auditoría"); await p.context().close();
  }
  await nav.close(); srv.close(); fs.rmSync(tmp, { recursive: true });
})().catch(e => { console.error(e); process.exit(1); });
