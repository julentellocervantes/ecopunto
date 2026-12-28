/* Lo que la función de los correos necesita saber de cada residuo y aparato: node scripts/correo-datos.js
   Lo lee de la propia app (nombres, frecuencias, códigos LER, factores de CO2), para que un correo no diga otra cosa que la pantalla.
   Hay que repetirlo si cambia algo de eso; tests/v59-correos.spec.js avisa si se olvida. */
const fs = require("fs"), path = require("path"), RAIZ = path.join(__dirname, "..");
/* Corre dentro de la app */
const saca = () => ({
  tipos: Object.fromEntries(Object.keys(T0).map(k => [k, { n: T0[k].n, c: T0[k].c, d: FDAY[T0[k].f] || 0, co: FAC0[k] || 0, p: DIR_PEL.includes(k) ? 1 : 0, x: EXTRA.includes(k) ? 1 : 0 }])),
  reuso: FAC0.reuso, fracciones: DIR_FR.map(f => f[0]), aparatos: Object.fromEntries(DEV.map(d => [d[0], d[2]])), incidencias: Object.fromEntries(Object.entries(INK).map(([k, v]) => [k, v[1]])),
});
const texto = d => "// Lo escribe scripts/correo-datos.js a partir de la app. No editar a mano.\nexport default " + JSON.stringify(d, null, 1) + ";\n";
module.exports = { saca, texto, ARCHIVO: path.join(RAIZ, "supabase/functions/correo-avisos/datos.mjs") };
if (require.main === module) (async () => {
  const srv = require("http").createServer((q, r) => { const f = path.join(RAIZ, path.normalize(q.url.split("?")[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", { ".js": "text/javascript", ".html": "text/html", ".css": "text/css" }[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); }).listen(0, "127.0.0.1");
  await new Promise(r => srv.once("listening", r));
  const nav = await require("@playwright/test").chromium.launch(), pg = await nav.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await pg.waitForFunction(() => document.readyState === "complete");
  fs.writeFileSync(module.exports.ARCHIVO, texto(await pg.evaluate(saca))); await nav.close(); srv.close(); console.log("datos.mjs al día");
})();
