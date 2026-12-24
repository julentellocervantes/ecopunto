/* Los correos de EcoPunto: node scripts/correos.js
   Escribe las plantillas de supabase/correos/ (se pegan en Supabase → Authentication → Emails).
   Las imágenes (icons/correo-*.png) las dibuja scripts/imagen3d.js y se cargan desde la web publicada.
   A propósito sin nada que haya escrito quien se registra (nombre, empresa): así nadie puede usar el correo para mandar sus textos. */
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, ".."), WEB = "https://julentellocervantes.github.io/ecopunto/";
const V = "#2B8150", A = "#F2C21F", Z = "#1F5FAF", T = "#1F1A14";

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

const d = path.join(RAIZ, "supabase/correos"); fs.mkdirSync(d, { recursive: true });
for (const [k, p] of Object.entries(PLANTILLAS)) fs.writeFileSync(path.join(d, k + ".html"), html(k, p));
console.log("Correos escritos:", Object.keys(PLANTILLAS).join(", "));
