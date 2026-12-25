/* Herramientas gratuitas de la web: buscador de códigos LER y etiqueta de residuo peligroso.
   Las escribe «node scripts/sectores.js», con la misma cabecera y el mismo pie que el resto. Los datos salen de js/ler.js y
   js/etiqueta-rp.js, los mismos que usa la app: si cambia la lista europea, se cambia allí y se vuelve a ejecutar. */
const fs = require("fs"), path = require("path");
const js = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const { LER_CAP, LERX, LER_LISTA } = new Function(js("ler.js") + ";return{LER_CAP,LERX,LER_LISTA}")();
const { RP } = new Function(js("etiqueta-rp.js") + ";return{RP}")();
const plano = h => h.replace(/<[^>]+>/g, "");
const LEY = "https://www.boe.es/buscar/act.php?id=BOE-A-2022-5809", MITECO = "https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/prevencion-y-gestion-residuos/flujos/residuos_con_caracteristicas_peligrosidad.html",
  MODELO = "https://www.miteco.gob.es/content/dam/miteco/es/calidad-y-evaluacion-ambiental/sgecocir/residuos-peligrosos/MODELO%20ETIQUETA%20RP.pdf", UE = "https://eur-lex.europa.eu/eli/dec_del/2025/934/oj",
  ESIR = "https://www.miteco.gob.es/content/dam/miteco/es/calidad-y-evaluacion-ambiental/sgecocir/pilas-y-baterias/26_12_10%20Nota%20cambio%20LER%20bater%C3%ADas%20en%20eSIR_NUEVA.pdf";
/* Los códigos no se parten entre dos líneas */
const junto = h => h.replace(/(\d\d) (\d\d) (\d\d)(?!\d)/g, "$1&nbsp;$2&nbsp;$3");
const fuera = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const codigos = [...LERX.M.keys()], pel = codigos.filter(c => LERX.M.get(c).p).length;

const LER = {
  f: "codigos-ler.html", nav: "Códigos LER", c: "#F2C21F", t: "#16181A", js: "ler.js",
  title: "Códigos LER 2026: buscador de la lista europea de residuos · EcoPunto",
  desc: `Escribe el residuo como lo llamas en el trabajo y sale su código LER, si es peligroso y cuánto se puede guardar. Los ${codigos.length} códigos, con los cambios de diciembre de 2026.`,
  h1: "El código LER de cada residuo",
  lead: `Escribid el residuo como lo llamáis en el trabajo. La lista es la europea completa, ${codigos.length} códigos, con los cambios del 9 de diciembre de 2026.`,
  hero: `<div class="hb">
   <label for="lq">Residuo o código</label>
   <input id="lq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Ejemplo: aceite de motor o 13 02 08">
   <div id="lr" class="hr" aria-live="polite"><p class="hx">Prueba con ${["trapos sucios", "aceite de la freidora", "palés", "pilas", "pintura", "tóner"].map(x => `<button type="button" data-q="${x}">${x}</button>`).join(" ")}</p></div>
   <noscript><p>El buscador necesita JavaScript. Más abajo tenéis la lista entera.</p></noscript>
  </div>`,
  cuerpo: () => `<section class="szon hcod" aria-labelledby="h-cod">
 <h2 id="h-cod">Cómo se lee</h2>
 <dl class="hlee">
  <div><dt>13</dt><dd><b>De dónde sale.</b> Aceites y combustibles líquidos.</dd></div>
  <div><dt>02</dt><dd><b>Qué grupo.</b> Aceites de motor, de transmisión y lubricantes.</dd></div>
  <div><dt>08</dt><dd><b>Qué residuo.</b> Los demás aceites de motor.</dd></div>
  <div><dt>*</dt><dd><b>Es peligroso.</b> Seis meses guardado como máximo, etiqueta en el envase y un gestor autorizado.</dd></div>
 </dl>
 <p class="szon-n">Lo no peligroso se puede guardar hasta dos años si se va a reciclar o aprovechar, y uno si se va a eliminar. Son los plazos del ${fuera(LEY, "artículo 21 de la Ley 7/2022")}.</p>
</section>

<section class="szon hpil" aria-labelledby="h-pil">
 <h2 id="h-pil">Pilas y baterías: códigos nuevos desde el 9 de diciembre</h2>
 <div class="stab"><table>
  <thead><tr><th scope="col">Qué</th><th scope="col">Antes</th><th scope="col">Ahora</th></tr></thead>
  <tbody>
   <tr><th scope="row">Pilas de una oficina, un comercio o un hotel</th><td>20 01 33* o 20 01 34</td><td>20 01 42*</td></tr>
   <tr><th scope="row">Baterías de litio de esos mismos sitios</th><td>20 01 33*</td><td>20 01 43*</td></tr>
   <tr><th scope="row">Pilas alcalinas de un taller o una fábrica</th><td>16 06 04</td><td>16 06 04*, ya peligrosas</td></tr>
   <tr><th scope="row">Baterías de litio de herramientas, patinetes o vehículos</th><td>16 06 05</td><td>16 06 07*</td></tr>
   <tr><th scope="row">Baterías recargables de níquel (NiMH)</th><td>16 06 05</td><td>16 06 08*</td></tr>
  </tbody></table></div>
 <p class="szon-n">Lo cambia la ${fuera(UE, "Decisión Delegada (UE) 2025/934")}. Las comunidades autónomas revisan las autorizaciones de los gestores ${fuera(ESIR, "hasta el 31 de marzo de 2027")}, así que aún veréis documentos con el código antiguo.</p>
</section>

<section class="szon hlis" aria-labelledby="h-lis">
 <h2 id="h-lis">La lista completa</h2>
 <p class="hlis-p">${codigos.length} códigos; ${pel} llevan asterisco porque son peligrosos.</p>
${Object.keys(LER_CAP).sort().map(k => { const L = codigos.filter(c => c.startsWith(k)); return ` <details id="cap${k}"><summary><b>${k}</b> ${LER_CAP[k]} <small>${L.length} códigos</small></summary><ul>
${L.map(c => `<li id="c${c}"><b>${LERX.cod(c)}</b> ${LERX.M.get(c).n}</li>`).join("\n")}
 </ul></details>`; }).join("\n")}
</section>`,
  faq: [["¿Quién decide el código de un residuo?", "Quien lo produce: hay que identificarlo antes de entregarlo. En la práctica se acuerda con el gestor, que lo pone en el contrato de tratamiento. Si dudáis entre dos, preguntadle."],
    ["Hay dos códigos casi iguales, uno con asterisco. ¿Cuál es el mío?", "Depende de si el residuo tiene sustancias peligrosas. Los restos de pintura con disolvente son 08 01 11*, y los que no lo llevan, 08 01 12. Lo dice la ficha de seguridad del producto o un análisis."],
    ["¿El aceite de la freidora es peligroso?", "No: es 20 01 25. El de motor sí, 13 02 08*, y no se pueden mezclar."],
    ["¿De dónde sale la lista?", `De la Decisión 2014/955/UE, con los cambios de la ${fuera(UE, "Decisión Delegada (UE) 2025/934")}. Es orientativa: el código que vale es el del contrato con vuestro gestor.`]],
  fin: ["El código, puesto. Los plazos, contados.", "En EcoPunto cada recogida lleva su código LER. La app avisa antes de que lo peligroso cumpla seis meses y guarda cada entrega con su documento.", '<a class="btn alt" href="etiqueta-residuo-peligroso.html">Hacer una etiqueta gratis</a>']
};

const ETQ = {
  f: "etiqueta-residuo-peligroso.html", nav: "Etiqueta de residuo peligroso", c: "#C23A2C", t: "#fff", js: "ler.js,etiqueta-rp.js",
  title: "Etiqueta de residuo peligroso: hazla gratis e imprímela · EcoPunto",
  desc: "Rellena el residuo, los HP y tus datos e imprime la etiqueta que pide la Ley 7/2022, con sus pictogramas. Gratis, sin cuenta y sin que nada salga de tu navegador.",
  h1: "La etiqueta de vuestro bidón, lista para pegar",
  lead: "Cada envase con residuos peligrosos tiene que llevar la suya. Rellenadla, imprimidla y ya está: gratis, sin cuenta y sin que vuestros datos salgan de este navegador.",
  hero: "",
  cuerpo: () => `<section class="het" id="hacer" aria-label="Hacer la etiqueta">
 <form class="hf" id="ef" autocomplete="on">
  <div class="hcampo"><label for="eq">Residuo o código LER</label><input id="eq" type="search" autocomplete="off" placeholder="Ejemplo: aceite de motor"><div id="er" class="hr" aria-live="polite"></div></div>
  <div class="hcampo"><label for="en">Cómo lo llamáis</label><input id="en" type="text" maxlength="60" autocomplete="off"></div>
  <fieldset><legend>Peligros (HP)</legend><p id="ehp">Están en el contrato de tratamiento con vuestro gestor.</p><div class="hhp">
${Object.entries(RP.HP).map(([h, [n]]) => `   <label><input type="checkbox" name="hp" value="${h}"><b>HP${h}</b> <span>${n}</span></label>`).join("\n")}
  </div></fieldset>
  <div class="hcampo"><label for="ed">Se guarda desde el</label><input id="ed" type="date"><p class="hay">El día que se echó lo primero. Si aún está vacío, dejadlo en blanco y ponedla a mano.</p></div>
  <fieldset><legend>Productor</legend>
   <div class="hcampo"><label for="ep">Nombre o razón social</label><input id="ep" type="text" maxlength="80" autocomplete="organization"></div>
   <div class="hcampo"><label for="ei">NIMA</label><input id="ei" type="text" maxlength="40" autocomplete="off"><p class="hay">El número que os dio la comunidad autónoma al comunicar que producís residuos peligrosos.</p></div>
   <div class="hcampo"><label for="ea">Dirección postal</label><input id="ea" type="text" maxlength="120" autocomplete="street-address"></div>
   <div class="hdos"><div class="hcampo"><label for="et">Teléfono</label><input id="et" type="tel" maxlength="30" autocomplete="tel"></div><div class="hcampo"><label for="em">Correo</label><input id="em" type="email" maxlength="80" autocomplete="email"></div></div>
   <p class="hay">Vuestros datos se quedan en este navegador para la próxima etiqueta. <button type="button" id="eb">Borrarlos</button></p>
  </fieldset>
 </form>
 <div class="hv"><div class="rpv" id="ev" role="img" aria-label="Vista previa de la etiqueta"></div>
  <div class="hvb"><label for="ec">Copias</label><select id="ec"><option>1</option><option selected>2</option><option>4</option><option>6</option><option>10</option></select><button type="button" class="btn pri" id="eo">Imprimir</button></div>
  <p class="hay">Dos por hoja A4. Imprimidla en color: los pictogramas llevan el borde rojo.</p></div>
</section>

<section class="szon hque" aria-labelledby="h-que">
 <h2 id="h-que">Qué tiene que llevar</h2>
 <div class="stab"><table>
  <thead><tr><th scope="col">Qué</th><th scope="col">De dónde se saca</th></tr></thead>
  <tbody>
   <tr><th scope="row">Código y descripción</th><td>El LER, con su asterisco. Si no lo sabéis, está en el <a href="codigos-ler.html">buscador de códigos</a>.</td></tr>
   <tr><th scope="row">Peligros (HP)</th><td>Del contrato de tratamiento con el gestor. Aquí proponemos los habituales y vosotros los comprobáis.</td></tr>
   <tr><th scope="row">Pictogramas</th><td>Salen de los HP. Los ponemos nosotros.</td></tr>
   <tr><th scope="row">Productor</th><td>Nombre, NIMA, dirección postal, correo y teléfono.</td></tr>
   <tr><th scope="row">Fecha de inicio</th><td>El día que se empezó a llenar. Desde ahí cuentan los seis meses.</td></tr>
   <tr><th scope="row">Tamaño y sitio</th><td>Al menos 10 × 10 cm, bien sujeta al envase, legible y en castellano.</td></tr>
  </tbody></table></div>
 <p class="szon-n">Lo pide el ${fuera(LEY, "artículo 21 de la Ley 7/2022")} y lo explica el ${fuera(MITECO, "Ministerio para la Transición Ecológica")}, que publica también ${fuera(MODELO, "su modelo de etiqueta")}.</p>
</section>`,
  faq: [["¿Hay que cambiarla cuando se vacía el bidón?", "Sí: la fecha es la del contenido. Cuando el gestor se lo lleva, el siguiente empieza de cero y necesita una etiqueta con su fecha."],
    ["¿Y si el envase ya trae pictogramas?", "Si reutilizáis un bidón de producto, tapad o quitad su etiqueta anterior para que no diga otra cosa. Si lo que lleva impreso ya cumple todo lo que pide la ley, no hace falta otra."],
    ["¿Las pilas de la oficina también la llevan?", "Desde el 9 de diciembre de 2026 casi todas las pilas y baterías son residuos peligrosos (20 01 42*), así que su caja también se etiqueta. Muchos sistemas de recogida os la dan ya marcada."],
    ["¿Guardáis lo que escribimos?", "No. La etiqueta se dibuja en vuestro navegador y no se envía a ningún sitio."]],
  fin: ["En EcoPunto la fecha se pone sola", "La app sabe cuándo empezó a llenarse cada bidón: hace la etiqueta con su QR para anotar, avisa un mes antes del límite y os recuerda cambiarla tras cada entrega.", '<a class="btn alt" href="codigos-ler.html">Buscar un código LER</a>']
};

function pagina(s, { cab, pie, URL_WEB, V }) {
  const u = URL_WEB + s.f, app = "../index.html?alta=1&amp;neg=industria";
  const ld = { "@context": "https://schema.org", "@graph": [{ "@type": "WebApplication", name: s.nav, url: u, applicationCategory: "BusinessApplication", operatingSystem: "Web", inLanguage: "es", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
    { "@type": "FAQPage", mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plano(a) } })) },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "EcoPunto", item: URL_WEB }, { "@type": "ListItem", position: 2, name: s.nav, item: u }] }] };
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<script src="politica.js?v=54.0.0"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${s.title}</title>
<meta name="description" content="${s.desc}">
<meta property="og:title" content="${s.h1} · EcoPunto">
<meta property="og:description" content="${s.desc}">
<meta property="og:image" content="${URL_WEB}img/og.jpg?v=${V}">
<meta property="og:url" content="${u}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${s.c}">
<link rel="icon" href="../icons/icon-192.png">
<link rel="canonical" href="${u}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="preload" href="../fonts/bigshoulders-stencil.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="web.css">
<link rel="stylesheet" href="../css/marca.css">
<link rel="stylesheet" href="../css/objetos3d.css">
<link rel="stylesheet" href="relieve.css">${s.f === ETQ.f ? "\n<style>@page{size:A4;margin:8mm 10mm}</style>" : ""}
</head>
<body class="sector herr" style="--c:${s.c};--t:${s.t}">
<!-- Generada con «node scripts/sectores.js». No la edites a mano. -->
<a class="skip" href="#main">Saltar al contenido</a>

${cab.replace('href="../index.html?alta=1"', `href="${app}"`)}

<main id="main">
<section class="sh hh" aria-labelledby="h1">
 <div class="sh-txt">
  <h1 id="h1">${s.h1}</h1>
  <p class="lead">${s.lead}</p>
 </div>${s.hero ? "\n " + s.hero : ""}
</section>

${junto(s.cuerpo())}

<section class="faq" id="preguntas" aria-labelledby="h-faq">
 <div class="faq-h"><h2 id="h-faq">Lo que suelen preguntarnos</h2><i class="gi" data-g="bocadillo" aria-hidden="true"></i></div>
 <div class="faq-list">
${junto(s.faq.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join("\n"))}
 </div>
</section>

<section class="sfin" aria-labelledby="h-fin">
 <h2 id="h-fin">${s.fin[0]}</h2>
 <p>${s.fin[1]}</p>
 <div class="btns"><a class="btn pri" href="${app}" data-app>Pedir el piloto gratis</a>${s.fin[2]}</div>
 <i class="gi" data-g="${s.f === ETQ.f ? "calendario" : "portatil"}" aria-hidden="true"></i>
</section>
</main>

${pie}
${s.f === ETQ.f ? '<div id="printv" class="rps"></div>\n' : ""}<script src="../js/00-errores.js"></script>
<script src="web.js"></script>
<script src="../js/vida3d.js"></script>
<script src="giro.js"></script>
${s.js.split(",").map(f => `<script src="../js/${f}"></script>`).join("\n")}
<script src="herramientas.js"></script>
</body>
</html>
`;
}
module.exports = { HERR: [LER, ETQ], paginas: o => [LER, ETQ].map(s => [s.f, pagina(s, o)]) };
