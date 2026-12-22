/* La versión de la app, igual en todos los sitios: sw.js, el aviso de errores (js/00-errores.js) y la dirección de cada archivo
   de css/, js/ y web/ («js/01-base.js?v=51.0.0»). GitHub Pages deja que el navegador guarde los archivos diez minutos: con la
   versión en la dirección, quien recarga justo después de publicar no mezcla la página nueva con los archivos de la anterior.

     node scripts/version.js 52.0.0        cambia la versión y la escribe en todas partes
     node scripts/version.js               la vuelve a escribir (hace falta al añadir un archivo a index.html)
     node scripts/version.js --comprobar   no escribe: falla si falta en algún sitio (lo usa tests/v24.spec.js) */
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, ".."), ruta = f => path.join(RAIZ, f), lee = f => fs.readFileSync(ruta(f), "utf8");
const SW = /(VERSION = "ecopunto-v)([\d.]+)(")/, ERR = /(var VER=")([\d.]+)(")/;
const actual = () => lee("sw.js").match(SW)[2];

/* Los de vendor/ no la llevan: casi nunca cambian y los guarda el service worker de cada versión */
const conVersion = (h, v = actual()) => h.replace(/(<script\b[^>]*\ssrc="|<link rel="stylesheet" href=")(?!https?:|data:)([^"?]+\.(?:js|css))(?:\?v=[\d.]+)?"/g,
  (m, a, f) => /(^|\/)vendor\//.test(f) ? m : `${a}${f}?v=${v}"`);

/* Las demás páginas de la web y los textos legales las escribe scripts/sectores.js, que usa conVersion */
const PAGINAS = ["index.html", "admin.html", "web/index.html"];

if (require.main === module) {
  const a = process.argv[2] || "";
  if (a === "--comprobar") {
    const v = actual(), mal = PAGINAS.filter(f => conVersion(lee(f), v) !== lee(f));
    if (lee("js/00-errores.js").match(ERR)[2] !== v) mal.push("js/00-errores.js");
    if (mal.length) { console.error(`No llevan la versión ${v}: ${mal.join(", ")}. Ejecuta: node scripts/version.js`); process.exit(1) }
    console.log(`Todo lleva la versión ${v}.`);
  } else {
    if (a && !/^\d+\.\d+\.\d+$/.test(a)) { console.error("La versión son tres números, como 52.0.0"); process.exit(1) }
    const v = a || actual();
    for (const [f, re] of [["sw.js", SW], ["js/00-errores.js", ERR]]) fs.writeFileSync(ruta(f), lee(f).replace(re, `$1${v}$3`));
    for (const f of PAGINAS) fs.writeFileSync(ruta(f), conVersion(lee(f), v));
    require("child_process").execFileSync(process.execPath, [ruta("scripts/sectores.js")], { stdio: "inherit" });
    console.log(`Versión ${v} escrita.`);
  }
}
module.exports = { conVersion, actual };
