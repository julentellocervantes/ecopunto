/* Los dibujos en 3D de los correos, los documentos y el cartel del QR: node scripts/imagen3d.js [cuáles…]
   Usa las mismas piezas que la web (js/piezas3d.js) y las guarda ya dibujadas, porque ni un correo ni un PDF pueden llevar 3D de verdad.
   Escribe icons/correo-*.png e icons/3d/*.jpg. Las escenas están en scripts/imagen3d/escenas.js. */
const fs = require("fs"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const RAIZ = path.join(__dirname, ".."), TIPO = { ".js": "text/javascript", ".woff2": "font/woff2" };
const HTML = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:Stencil;src:url(/fonts/bigshoulders-stencil.woff2);font-weight:100 900}@font-face{font-family:Atkinson;src:url(/fonts/atkinson-next.woff2);font-weight:200 800}</style>
<script>const M3={};function m3Lib(){return import("/vendor/three-ep.min.js")}</script><script src="/js/piezas3d.js"></script><script src="/js/objetos3d.js"></script><script src="/js/contenedores3d.js"></script><script src="/scripts/imagen3d/escenas.js"></script>`;
(async () => {
  const srv = http.createServer((q, r) => {
    if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end(HTML); }
    const f = path.join(RAIZ, path.normalize(q.url.split("?")[0])); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f));
  }).listen(0, "127.0.0.1"); await new Promise(r => srv.once("listening", r));
  const nav = await require("@playwright/test").chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), pg = await nav.newPage();
  pg.on("pageerror", e => console.error(e.message)); await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  const pide = process.argv.slice(2), ks = (await pg.evaluate(() => Object.keys(ESCENAS))).filter(k => !pide.length || pide.some(p => k.startsWith(p)));
  fs.mkdirSync(path.join(RAIZ, "icons/3d"), { recursive: true });
  for (const k of ks) {
    const png = k.startsWith("correo"), b = Buffer.from((await pg.evaluate(([k, t]) => escena(k, t), [k, png ? "png" : "jpeg"])).split(",")[1], "base64"), f = path.join(RAIZ, png ? `icons/${k}.png` : `icons/3d/${k.replace("doc-", "")}.jpg`);
    fs.writeFileSync(f, b);
    /* con 256 colores pesa la cuarta parte; sin Python se queda como está */
    if (png) try { execFileSync("python3", ["-c", "import sys;from PIL import Image;f=sys.argv[1];Image.open(f).convert('RGB').quantize(256,dither=Image.Dither.FLOYDSTEINBERG).save(f,optimize=True)", f]); } catch { console.warn("Sin comprimir:", k); }
    console.log(k, Math.round(fs.statSync(f).size / 1024) + " KB");
  }
  await nav.close(); srv.close();
})();
