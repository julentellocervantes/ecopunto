/* Los objetos en 3D de la app y de la web: node scripts/objetos3d.js [objetos] [campana] [menu] [cab] [giro] [vida[:nombres]]
   Se modelan con las piezas de la web (js/piezas3d.js) y se guardan ya dibujados, con fondo transparente: se ven igual en
   cualquier móvil, sin tarjeta gráfica y sin conexión. Los modelos están en js/objetos3d.js. Escribe:
   icons/3d/objetos.webp   una lámina con todos los residuos, aparatos y contenedores llenos   → css/objetos3d.css y js/01a-objetos3d.js
   icons/3d/campana.webp   la campana de la barra de arriba
   icons/3d/menu.webp      los contenedores del menú, abriéndose
   icons/3d/cab-*.webp     la escena de cada sección
   icons/3d/vida/*.webp    el movimiento propio de cada objeto (scripts/imagen3d/vida.js) y de cada contenedor lleno (c-*), en 24 dibujos (6 × 4)
   web/giro/*.webp         los objetos grandes de la web, cada uno haciendo lo suyo, en 24 dibujos (6 × 4)
   Hace falta Python con Pillow. */
const fs = require("fs"), path = require("path"), http = require("http"), os = require("os"), { execFileSync } = require("child_process");
const RAIZ = path.join(__dirname, ".."), TIPO = { ".js": "text/javascript", ".woff2": "font/woff2" }, CEL = 128, COL = 10;
/* icons/3d/vida: el lado de cada dibujo y cuántas veces es mayor que la casilla del objeto quieto */
const LADO = 192, HUECO = 1.7;
/* cada contenedor, visto un poco de lado y apoyado abajo, para que en fila estén todos en el mismo suelo */
const CUBO = { yaw: -.34, el: .3, base: true };
const HTML = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:Stencil;src:url(/fonts/bigshoulders-stencil.woff2);font-weight:100 900}@font-face{font-family:Atkinson;src:url(/fonts/atkinson-next.woff2);font-weight:200 800}</style>
<script>const M3={};function m3Lib(){return import("/vendor/three-ep.min.js")}</script><script src="/js/piezas3d.js"></script><script src="/js/objetos3d.js"></script><script src="/js/contenedores3d.js"></script><script src="/scripts/imagen3d/escenas.js"></script><script src="/scripts/imagen3d/objetos.js"></script><script src="/scripts/imagen3d/vida.js"></script>`;
/* tipo → [color, icono], leído de la app para que nunca se separen */
function tipos() {
  const em = Object.fromEntries([...fs.readFileSync(path.join(RAIZ, "js/02-iconos.js"), "utf8").match(/const EM=\{(.*?)\}/)[1].matchAll(/"([^"]+)":"([^"]+)"/g)].map(m => [m[1], m[2]]));
  const T = {}; for (const m of fs.readFileSync(path.join(RAIZ, "js/01-base.js"), "utf8").matchAll(/^\s*"?([a-z_0-9]+)"?:\{n:"[^"]*",e:"([^"]*)",c:"(#[0-9A-Fa-f]{6})"/gm)) T[/^\d/.test(m[1]) ? "ler" + m[1] : m[1]] = [m[3], em[m[2].replace("\uFE0F", "")]];
  return T;
}
/* une las imágenes sueltas en una lámina */
function lamina(sueltas, w, h, cols, sale, q) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "o3-")); sueltas.forEach((b, i) => fs.writeFileSync(path.join(d, String(i).padStart(4, "0") + ".png"), Buffer.from(b.split(",")[1], "base64")));
  execFileSync("python3", ["-c", `import sys,glob
from PIL import Image
d,w,h,c,s,q=sys.argv[1],*map(int,sys.argv[2:5]),sys.argv[5],int(sys.argv[6]);F=sorted(glob.glob(d+"/*.png"));A=Image.new("RGBA",(w*c,h*-(-len(F)//c)))
for i,f in enumerate(F):A.paste(Image.open(f),(i%c*w,i//c*h))
A.save(s,quality=q,method=6,alpha_quality=90)`, d, w, h, cols, sale, q]); fs.rmSync(d, { recursive: true });
  console.log(path.relative(RAIZ, sale), sueltas.length, Math.round(fs.statSync(sale).size / 1024) + " KB");
}
(async () => {
  const srv = http.createServer((q, r) => {
    if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end(HTML); }
    const f = path.join(RAIZ, path.normalize(q.url.split("?")[0])); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", TIPO[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f));
  }).listen(0, "127.0.0.1"); await new Promise(r => srv.once("listening", r));
  const nav = await require("@playwright/test").chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const pide = process.argv.slice(2), va = k => !pide.length || pide.some(p => p.split(":")[0] === k), cual = (k, n) => { const p = pide.find(x => x.startsWith(k + ":")); return !p || p.split(":")[1].split(",").includes(n); };
  const abre = async () => { const pg = await nav.newPage(); pg.on("pageerror", e => console.error(e.message)); await pg.goto(`http://127.0.0.1:${srv.address().port}/`); return pg; };
  const dib = (pg, ...a) => pg.evaluate(a => pinta(...a), a);
  if (va("objetos")) {
    const pg = await abre(), KS = await pg.evaluate(async () => Object.keys(objetos(taller(await m3Lib())))), T = tipos(), B = [], N = [];
    for (const k of KS) { N.push(k); B.push(await dib(pg, "obj", k, CEL, CEL, {})); }
    for (const [k, [c, q]] of Object.entries(T)) if (KS.includes(q)) { N.push("c-" + k); B.push(await dib(pg, "cubo", k, CEL, CEL, { c, q, ...CUBO })); } else console.warn("Sin objeto:", k, q);
    const filas = Math.ceil(N.length / COL); lamina(B, CEL, CEL, COL, path.join(RAIZ, "icons/3d/objetos.webp"), 82);
    fs.writeFileSync(path.join(RAIZ, "css/objetos3d.css"), `/* Hecho por scripts/objetos3d.js: no lo cambies a mano. Dónde está cada objeto en icons/3d/objetos.webp */
:root{--o3c:${COL - 1};--o3f:${filas - 1}}
.o3{display:inline-block;width:1.6em;height:1.6em;flex:none;background:url(../icons/3d/objetos.webp) calc(var(--x)*100%/${COL - 1}) calc(var(--y)*100%/${filas - 1})/${COL * 100}% ${filas * 100}% no-repeat;-webkit-print-color-adjust:exact;print-color-adjust:exact}
/* los dibujos en movimiento (js/vida3d.js): cada uno es 1,7 veces la casilla, para lo que salta o sale volando */
.vu3{position:absolute;inset:-35%;background:0 0/600% 400% no-repeat;pointer-events:none}
.gira{background-image:none!important}
${N.map((k, i) => `.o3-${k}{--x:${i % COL};--y:${i / COL | 0}}`).join("\n")}
`);
    fs.writeFileSync(path.join(RAIZ, "js/01a-objetos3d.js"), `/* Hecho por scripts/objetos3d.js: no lo cambies a mano. Los objetos que hay en icons/3d/objetos.webp */
const O3=new Set(${JSON.stringify(N)});
`); await pg.close();
  }
  if (va("campana")) {
    /* la de la barra de arriba: sin la bola roja, porque ahí la bola es el número de avisos de verdad */
    const pg = await abre(); await pg.evaluate(async () => { T3 = taller(L3 = await m3Lib()); OB3 = objetos(T3); const c = OB3["x-campana"]; OB3["x-campana"] = () => { const g = c(); g.remove(g.children[2]); return g; }; });
    lamina([await dib(pg, "obj", "x-campana", CEL, CEL, {})], CEL, CEL, 1, path.join(RAIZ, "icons/3d/campana.webp"), 86); await pg.close();
  }
  if (va("menu")) {
    const pg = await abre(), B = [], F = 8, KS = await pg.evaluate(() => Object.keys(GLIFO));
    for (const k of KS) { const ps = Array.from({ length: F }, (_, i) => ({ yaw: -.3, ab: .68 * i / (F - 1) })), marco = await pg.evaluate(([k, p]) => marcoDe("menu", k, p, .3), [k, ps]); for (const p of ps) B.push(await dib(pg, "menu", k, 96, 112, { ...p, el: .3, marco, base: true })); }
    lamina(B, 96, 112, F, path.join(RAIZ, "icons/3d/menu.webp"), 84); await pg.close();
  }
  if (va("cab")) { const pg = await abre(); for (const k of await pg.evaluate(() => Object.keys(CAB))) if (cual("cab", k)) lamina([await dib(pg, "cab", k, 480, 300, { yaw: 0, el: .3, base: true })], 480, 300, 1, path.join(RAIZ, `icons/3d/cab-${k}.webp`), 84); await pg.close(); }
  if (va("vida")) {
    fs.mkdirSync(path.join(RAIZ, "icons/3d/vida"), { recursive: true }); const pgs = await Promise.all([abre(), abre(), abre()]), T = tipos(), KS = await pgs[0].evaluate(async () => Object.keys(objetos(taller(await m3Lib())))), F = [];
    for (const k of KS) F.push([k, "obj", k, {}]); for (const [k, [c, q]] of Object.entries(T)) if (KS.includes(q)) F.push(["c-" + k, "cubo", k, { c, q, ...CUBO }]);
    const cola = F.filter(f => cual("vida", f[0])); await Promise.all(pgs.map(async pg => { let f; while (f = cola.shift()) lamina([await pg.evaluate(a => tira(...a), [f[1], f[2], LADO, HUECO, f[3]])], LADO * 6, LADO * 4, 1, path.join(RAIZ, `icons/3d/vida/${f[0]}.webp`), 74); await pg.close(); }));
  }
  if (va("giro")) {
    fs.mkdirSync(path.join(RAIZ, "web/giro"), { recursive: true }); const pg = await abre();
    for (const k of await pg.evaluate(() => Object.keys(GIROV))) { if (!cual("giro", k)) continue; const ps = Array.from({ length: 24 }, (_, i) => ({ yaw: k === "movil" || k === "escudo" || k === "calendario" ? -.3 : -.45, v: i / 24 })), marco = await pg.evaluate(([k, p]) => marcoDe("giro", k, p), [k, ps]), B = []; for (const p of ps) B.push(await dib(pg, "giro", k, 300, 300, { ...p, marco, base: true })); lamina(B, 300, 300, 6, path.join(RAIZ, `web/giro/${k}.webp`), 80); }
  }
  await nav.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
