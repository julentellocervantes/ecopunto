/* Los correos de EcoPunto: node scripts/correos.js
   Escribe las plantillas de supabase/correos/ (se pegan en Supabase → Authentication → Emails) y las imágenes de icons/correo-*.png,
   que se cargan desde la web publicada. Los dibujos usan el mismo lenguaje que los documentos (js/76-imagen.js).
   A propósito sin nada que haya escrito quien se registra (nombre, empresa): así nadie puede usar el correo para mandar sus textos. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAIZ = path.join(__dirname, ".."), WEB = "https://julentellocervantes.github.io/ecopunto/";
const V = "#2B8150", A = "#F2C21F", Z = "#1F5FAF", R = "#C23A2C", M = "#7B4A26", K = "#D5BD94", B = "#FFFFFF", G = "#5E6366", T = "#1F1A14";

const DIB = {
  confirmar: [["r", 4, 11, 40, 28, 2.5, K], ["l", [[5, 13], [24, 28], [43, 13]], T, 2.2], ["c", 37, 36, 8.5, V], ["l", [[33, 36], [36, 39], [41, 33]], B, 2.8]],
  contrasena: [["l", [[15, 22], [15, 15], [18, 8.5], [24, 6], [30, 8.5], [33, 15], [33, 22]], T, 7], ["l", [[15, 22], [15, 15], [18, 8.5], [24, 6], [30, 8.5], [33, 15], [33, 22]], G, 3.2], ["r", 8, 21, 32, 22, 3, A], ["c", 24, 30, 3.4, T], ["l", [[24, 31], [24, 37]], T, 3]],
  cambiada: [["p", [[24, 4], [41, 10], [39.5, 28], [24, 44], [8.5, 28], [7, 10]], V], ["l", [[15.5, 23], [22, 29.5], [33, 17]], B, 4.4]],
  peticion: [["p", [[4, 8], [44, 8], [44, 34], [22, 34], [12, 43], [12, 34], [4, 34]], B], ["l", [[11, 16], [37, 16]], V, 3], ["l", [[11, 22], [37, 22]], Z, 3], ["l", [[11, 28], [27, 28]], A, 3]],
  pago: [["r", 4, 10, 40, 28, 3, Z], ["r", 4, 16, 40, 6, 0, T, 0], ["r", 9, 28, 9, 5, 1, A], ["c", 37, 36, 8.5, V], ["l", [[33, 36], [36, 39], [41, 33]], B, 2.8]],
  fallido: [["r", 4, 10, 40, 28, 3, Z], ["r", 4, 16, 40, 6, 0, T, 0], ["r", 9, 28, 9, 5, 1, A], ["c", 37, 36, 8.5, R], ["l", [[34, 33], [40, 39]], B, 2.8], ["l", [[40, 33], [34, 39]], B, 2.8]],
};

const PLANTILLAS = {
  confirmar: {
    asunto: "Confirma tu correo para entrar en EcoPunto", alt: "Un sobre con una marca de verificado, entre contenedores de reciclaje",
    previo: "Un paso más y la cuenta de tu empresa queda lista.", titulo: "Confirma tu correo",
    texto: ["Alguien ha creado una cuenta de EcoPunto con esta dirección. Si has sido tú, confírmala y entrarás directamente en la app."],
    boton: "Confirmar mi correo",
    pasos: [[Z, "Confirma", "Pulsa el botón y se abre EcoPunto con tu sesión iniciada."], [A, "Imprime el cartel", "Lleva el código QR de tu empresa. Pégalo junto a los contenedores."], [V, "Anota la primera recogida", "El residuo, los kilos y listo. Los informes se hacen solos."]],
    pie: "Si no has creado ninguna cuenta, no tienes que hacer nada: sin confirmar, no se activa.",
  },
  contrasena: {
    asunto: "Cambia tu contraseña de EcoPunto", alt: "Un candado, entre contenedores de reciclaje",
    previo: "Elige una contraseña nueva para volver a entrar.", titulo: "Elige una contraseña nueva",
    texto: ["Nos han pedido cambiar la contraseña de la cuenta de EcoPunto que usa esta dirección. Pulsa el botón y escribe la nueva."],
    boton: "Cambiar la contraseña",
    pie: "Si no lo has pedido tú, no hagas nada: tu contraseña sigue siendo la misma.",
  },
  cambiada: {
    asunto: "Tu contraseña de EcoPunto ha cambiado", alt: "Un escudo con una marca de verificado, entre contenedores de reciclaje",
    previo: "Si has sido tú, no tienes que hacer nada.", titulo: "Tu contraseña ha cambiado",
    texto: ["La contraseña de tu cuenta de EcoPunto se acaba de cambiar. Si has sido tú, no tienes que hacer nada."],
    pie: "Si no has sido tú, abre EcoPunto, pulsa «He olvidado la contraseña» y escríbenos respondiendo a este correo.",
  },
};

const F = "font-family:Verdana,'Segoe UI',Arial,sans-serif", TI = "font-family:Impact,'Arial Black','Arial Narrow Bold',sans-serif;font-weight:700";
/** Tablas y estilos en línea: es lo que entienden Gmail, Outlook y Apple Mail. */
function html(k, p) {
  const url = "{{ .ConfirmationURL }}";
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${p.asunto}</title></head>
<body style="margin:0;padding:0;background:#EFE6D5">
<div style="display:none;max-height:0;overflow:hidden">${p.previo}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFE6D5"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFDF8;border:3px solid ${T};border-radius:14px;border-collapse:separate;overflow:hidden">
<tr><td style="background:${V};border-bottom:3px solid ${T};line-height:0"><img src="${WEB}icons/correo-${k}.png" width="594" alt="${p.alt}" style="display:block;width:100%;height:auto;border:0;color:#FFFFFF;${F};font-size:14px;line-height:20px"></td></tr>
<tr><td style="padding:24px 28px 6px;${F};color:${T}">
<p style="margin:0 0 16px;font-size:15px;line-height:28px;font-weight:700"><img src="${WEB}icons/icon-192.png" width="28" height="28" alt="" style="vertical-align:middle;border:0;border-radius:6px;margin-right:9px">EcoPunto</p>
<h1 style="margin:0 0 14px;${TI};font-size:34px;line-height:38px;color:${T}">${p.titulo}</h1>
${p.texto.map(t => `<p style="margin:0 0 20px;font-size:16px;line-height:25px">${t}</p>`).join("\n")}
${p.boton ? `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${V};border:3px solid ${T};border-radius:10px"><a href="${url}" style="display:inline-block;padding:15px 26px;${F};font-size:17px;font-weight:700;color:#FFFFFF;text-decoration:none">${p.boton}</a></td></tr></table>
<p style="margin:18px 0 0;font-size:13px;line-height:20px;color:#5B4D3B">¿El botón no funciona? Copia esta dirección en el navegador:<br><a href="${url}" style="color:${Z};word-break:break-all">${url}</a></p>` : `<p style="margin:0"><a href="${WEB}" style="font-size:16px;font-weight:700;color:${Z}">Abrir EcoPunto</a></p>`}
</td></tr>
${p.pasos ? `<tr><td style="padding:24px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${p.pasos.map(([c, t, d], i) => `<tr><td width="44" valign="top" style="padding:0 0 16px"><div style="width:32px;height:32px;border:2px solid ${T};border-radius:8px;background:${c};${TI};font-size:19px;line-height:32px;text-align:center;color:${c === A ? T : "#FFFFFF"}">${i + 1}</div></td><td valign="top" style="padding:0 0 16px;${F};font-size:15px;line-height:22px;color:${T}"><strong>${t}</strong><br><span style="color:#5B4D3B">${d}</span></td></tr>`).join("\n")}
</table></td></tr>` : ""}
<tr><td style="padding:16px 28px 26px;${F};font-size:13px;line-height:20px;color:#5B4D3B">${p.pie}</td></tr>
<tr><td style="background:${T};padding:16px 28px;${F};font-size:12px;line-height:19px;color:#EFE6D5"><strong style="color:${A}">EcoPunto</strong> · Residuos de empresas y comercios, anotados y al día.<br><a href="${WEB}web/" style="color:#EFE6D5">Web</a> · <a href="${WEB}legal/privacidad.html" style="color:#EFE6D5">Privacidad</a></td></tr>
</table></td></tr></table>
</body></html>
`;
}

const cubo = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${T}" stroke-width="3"><path d="M8 19h44l-4 46H12z" fill="${c}"/><path d="M22 27l1.5 30M38 27l-1.5 30" stroke-opacity=".3" stroke-linecap="round"/><path d="M23 10.5V5h14v5.5" fill="none"/><rect x="2.5" y="10.5" width="55" height="8.5" rx="1.5" fill="${c}"/></g>`;
/* 600 × 220: nervios de contenedor, el dibujo en su etiqueta y los contenedores a los lados */
const cabecera = dib => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 220" width="600" height="220" style="display:block"><rect width="600" height="220" fill="${V}"/>
${Array.from({ length: 11 }, (_, i) => `<rect x="${50 * (i + 1)}" width="4" height="220" fill="#236B42"/>`).join("")}<rect y="196" width="600" height="24" fill="${K}"/><rect y="194" width="600" height="3" fill="${T}"/>
${cubo(14, 124, Z, 1.15)}${cubo(84, 112, A, 1.33)}${cubo(436, 112, M, 1.33)}${cubo(518, 124, G, 1.15)}
<rect x="214" y="22" width="172" height="172" rx="16" fill="#FFFDF8" stroke="${T}" stroke-width="4"/><svg x="232" y="40" width="136" height="136" viewBox="0 0 48 48">${dib}</svg></svg>`;

(async () => {
  const d = path.join(RAIZ, "supabase/correos"); fs.mkdirSync(d, { recursive: true });
  for (const [k, p] of Object.entries(PLANTILLAS)) fs.writeFileSync(path.join(d, k + ".html"), html(k, p));
  if (process.argv.includes("--sin-imagenes")) return;
  const src = fs.readFileSync(path.join(RAIZ, "js/76-imagen.js"), "utf8").split("/* El mismo dibujo, en el botón")[0];
  const { ILU, iluSvg } = vm.runInNewContext(src + ";({ILU,iluSvg})");
  Object.assign(ILU, DIB);
  const nav = await require("@playwright/test").chromium.launch(), pg = await nav.newPage({ viewport: { width: 600, height: 220 }, deviceScaleFactor: 2 });
  for (const k of Object.keys(DIB)) {
    await pg.setContent(`<body style="margin:0">${cabecera(iluSvg(k).replace(/^<svg[^>]*>|<\/svg>$/g, ""))}`);
    await pg.screenshot({ path: path.join(RAIZ, `icons/correo-${k}.png`) });
  }
  await nav.close(); console.log("Correos escritos:", Object.keys(PLANTILLAS).join(", "), "· imágenes:", Object.keys(DIB).join(", "));
})();
