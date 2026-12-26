/* Los dibujos en 3D de los correos, los documentos y el cartel del QR: node scripts/imagen3d.js [cuáles…]
   Usa las mismas piezas que la web (js/piezas3d.js) y las guarda ya dibujadas, porque ni un correo ni un PDF pueden llevar 3D de verdad.
   Escribe icons/correo-*.png e icons/3d/*.jpg. Las escenas están en scripts/imagen3d/escenas.js.
   «web» son las dos imágenes que se ven en la web mientras llega el 3D, o si el aparato no puede con él: web/img/portada3d.webp y mapa3d.jpg.
   «enlace» es la foto que sale al mandar la dirección por WhatsApp o por correo (web/img/og.jpg e icons/og.jpg): vuestra calle, con js/acera3d.js. */
const fs = require("fs"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const RAIZ = path.join(__dirname, ".."), TIPO = { ".js": "text/javascript", ".woff2": "font/woff2", ".html": "text/html", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const HTML = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:Stencil;src:url(/fonts/bigshoulders-stencil.woff2);font-weight:100 900}@font-face{font-family:Atkinson;src:url(/fonts/atkinson-next.woff2);font-weight:200 800}</style>
<script>const M3={};function m3Lib(){return import("/vendor/three-ep.min.js")}</script><script src="/js/piezas3d.js"></script><script src="/js/objetos3d.js"></script><script src="/js/contenedores3d.js"></script><script src="/scripts/imagen3d/escenas.js"></script>`;
const ENLACE = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:Stencil;src:url(/fonts/bigshoulders-stencil.woff2);font-weight:100 900}@font-face{font-family:Atkinson;src:url(/fonts/atkinson-next.woff2);font-weight:200 800}
body{position:relative;width:1200px;height:630px;margin:0;overflow:hidden;background:linear-gradient(#BFE0F2,#EAF4EE 78%);color:#16181A}body::before{content:"";position:absolute;inset:0 0 auto;height:20px;background:#1E5C38}
#e{position:absolute;inset:20px 0 0}#e canvas{display:block}.t{position:absolute;left:58px;top:58px}.l{display:flex;align-items:center;gap:14px;font:900 44px/1 Stencil;letter-spacing:.01em}.l svg{width:58px;height:58px}.l b{font-weight:900;color:#1E7A48;margin-right:-14px}
h1{margin:26px 0 14px;font:900 92px/.94 Stencil}p{margin:0;font:700 27px/1.3 Atkinson;max-width:20em}</style><script>const M3={};function m3Lib(){return import("/vendor/three-ep.min.js")}</script><script src="/js/piezas3d.js"></script>
<div id="e"></div><div class="t"><div class="l"><svg viewBox="0 0 48 48"><rect x="1.5" y="1.5" width="45" height="45" rx="13" fill="#111412"/><g fill="none" stroke-width="4.4" stroke-linecap="round"><path stroke="#4ADE80" d="M27.4 10.4A14 14 0 0 1 37.5 27.9"/><path stroke="#16A34A" d="M34.1 33.7A14 14 0 0 1 13.9 33.7"/><path stroke="#C9CEC9" d="M10.5 27.9A14 14 0 0 1 20.6 10.4"/></g><path fill="#4ADE80" d="M33.8 26.8L36.3 31.9L41.1 28.9z"/><path fill="#16A34A" d="M16.7 31.1L11.0 30.7L11.2 36.4z"/><path fill="#C9CEC9" d="M21.5 14.1L24.7 9.4L19.7 6.7z"/><circle cx="24" cy="24" r="5" fill="#4ADE80"/></svg><b>ECO</b>PUNTO</div>
<h1>Ya recicláis.<br>Ahora, demostradlo.</h1><p>El registro de residuos de vuestra empresa, listo para la inspección.</p></div>
<script>window.LISTO=(async()=>{await Promise.all(['900 40px Stencil','700 27px Atkinson'].map(f=>document.fonts.load(f)));await trae3("objetos3d","contenedores3d","negocios3d","acera3d");const L=await listo3(),C={papel:"#1F5FAF",vidrio:"#2B8150",envases:"#F2C21F",organico:"#7B4A26",resto:"#5E6366",aceite:"#D9711C",pilas:"#C23A2C",electronica:"#D9711C",textil:"#8A4F9E",toner:"#5B3E8C"};
acera3d(L,document.getElementById("e"),{neg:"hotel",nombre:"Vuestro negocio",modo:"frente",ex:.8,libre:"izq",caben:10,min:10,pie:10,hora:11,quieto:true,farola:false,conts:Object.keys(C).map((k,i)=>({k,c:C[k],v:[.8,.6,.75,.9,.5,.5,.6,.7,.4,.5][i],ab:i<5?1:0}))});await new Promise(r=>setTimeout(r,900))})()</script>`;
(async () => {
  const srv = http.createServer((q, r) => {
    if (q.url === "/" || q.url === "/enlace") { r.setHeader("content-type", "text/html"); return r.end(q.url === "/" ? HTML : ENLACE); }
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
  if (!pide.length || pide.includes("enlace")) {
    const p2 = await nav.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 }); await p2.goto(`http://127.0.0.1:${srv.address().port}/enlace`); await p2.evaluate(() => LISTO);
    const b = await p2.screenshot({ type: "jpeg", quality: 84, scale: "css" }); for (const f of ["web/img/og.jpg", "icons/og.jpg"]) fs.writeFileSync(path.join(RAIZ, f), b); console.log("enlace", Math.round(b.length / 1024) + " KB");
  }
  if (!pide.length || pide.includes("web")) {
    const p3 = await nav.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: "es-ES" });
    /* aquí los gráficos van por software, y entonces la web no pone el 3D: se le oculta el nombre de la tarjeta */
    await p3.addInitScript(() => { const g = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return n === "WEBGL_debug_renderer_info" ? null : g.call(this, n); }; });
    await p3.goto(`http://127.0.0.1:${srv.address().port}/web/index.html`); await p3.waitForSelector(".x3.on canvas", { timeout: 60000 }); await p3.addStyleTag({ content: ".top,.x3-txt,.x3-act,.x3-chips,.x3-rail,.x3-poster,.m3-ui,.m3-card,.m3-hint,.m3-legend,.m3-poster{visibility:hidden!important}.m3-live{border-radius:0!important}" });
    await p3.waitForTimeout(9000); const a = await p3.screenshot({ type: "png", clip: { x: 690, y: 185, width: 750, height: 577 } });
    await p3.setViewportSize({ width: 1700, height: 1100 }); await p3.evaluate(() => document.getElementById("m3live").scrollIntoView({ block: "center", behavior: "instant" })); await p3.waitForSelector("#m3live.on canvas", { timeout: 60000 }); await p3.waitForTimeout(6000);
    const r = await p3.evaluate(() => { const b = document.querySelector(".m3-stage").getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; }), m = await p3.screenshot({ type: "png", clip: r });
    for (const [f, b, w, h] of [["portada3d.webp", a, 1200, 923], ["mapa3d.jpg", m, 1600, 900]]) { fs.writeFileSync("/tmp/imagen3d.png", b); execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open('/tmp/imagen3d.png').convert('RGB').resize((int(sys.argv[2]),int(sys.argv[3])),Image.LANCZOS).save(sys.argv[1],quality=82,method=6,optimize=True)", path.join(RAIZ, "web/img", f), w, h].map(String)); console.log(f, Math.round(fs.statSync(path.join(RAIZ, "web/img", f)).size / 1024) + " KB"); }
  }
  await nav.close(); srv.close();
})();
