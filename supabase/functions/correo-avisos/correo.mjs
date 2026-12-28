// EcoPunto · El texto y el aspecto de los avisos y los resúmenes. Mismo diseño que supabase/correos/ (scripts/correos.js): tablas y estilos
// en línea, que es lo que entienden Gmail, Outlook y Apple Mail. Cada función devuelve { asunto, html, text }.
import { num, fecha } from "./calculo.mjs";

const WEB = "https://julentellocervantes.github.io/ecopunto/";
const V = "#2B8150", A = "#F2C21F", R = "#C23A2C", T = "#1F1A14", G = "#5B4D3B", H = "#E2D8C7";
const F = "font-family:Verdana,'Segoe UI',Arial,sans-serif", TI = "font-family:Impact,'Arial Black','Arial Narrow Bold',sans-serif;font-weight:700";
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const linea = s => String(s).replace(/[\r\n]+/g, " ").trim(), corta = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
const signo = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n), may = s => s.charAt(0).toUpperCase() + s.slice(1);

const h2 = t => `<h2 style="margin:26px 0 10px;${TI};font-size:21px;line-height:26px;color:${T}">${esc(t)}</h2>`;
const p = (t, s = "") => `<p style="margin:0 0 14px;font-size:16px;line-height:25px;${s}">${t}</p>`;
/** Una lista con su marca de color; `der` va a la derecha. */
const lista = L => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${L.map(x => `<tr><td width="22" valign="top" style="padding:13px 0;border-top:1px solid ${H}"><div style="width:12px;height:12px;margin-top:5px;border:2px solid ${T};border-radius:4px;background:${x.c || A};font-size:0;line-height:0">&nbsp;</div></td><td valign="top" style="padding:11px 0 11px 8px;border-top:1px solid ${H};${F};font-size:15px;line-height:22px;color:${T}"><strong>${esc(x.t)}</strong>${x.d ? `<br><span style="color:${G}">${esc(x.d)}</span>` : ""}</td>${x.der ? `<td valign="top" align="right" style="padding:11px 0 11px 10px;border-top:1px solid ${H};${F};font-size:15px;line-height:22px;color:${T};white-space:nowrap">${esc(x.der)}</td>` : ""}</tr>`).join("")}</table>`;
const barra = (v, c) => { const w = Math.max(2, Math.min(100, Math.round(v))); return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid ${T};border-radius:6px;border-collapse:separate;overflow:hidden;background:#FFFFFF"><tr><td width="${w}%" height="14" style="background:${c};font-size:0;line-height:0">&nbsp;</td>${w < 100 ? `<td style="font-size:0;line-height:0">&nbsp;</td>` : ""}</tr></table>`; };

function marco({ img, alt, previo, titulo, cuerpo, boton, url, porque, baja }) {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(titulo)}</title></head>
<body style="margin:0;padding:0;background:#EFE6D5">
<div style="display:none;max-height:0;overflow:hidden">${esc(previo)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFE6D5"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFDF8;border:3px solid ${T};border-radius:14px;border-collapse:separate;overflow:hidden">
<tr><td style="background:${V};border-bottom:3px solid ${T};line-height:0"><img src="${WEB}icons/correo-${img}.png" width="594" alt="${esc(alt)}" style="display:block;width:100%;height:auto;border:0;color:#FFFFFF;${F};font-size:14px;line-height:20px"></td></tr>
<tr><td style="padding:24px 28px 28px;${F};color:${T}">
<p style="margin:0 0 16px;font-size:15px;line-height:28px;font-weight:700"><img src="${WEB}icons/icon-192.png" width="28" height="28" alt="" style="vertical-align:middle;border:0;border-radius:6px;margin-right:9px">EcoPunto</p>
<h1 style="margin:0 0 14px;${TI};font-size:32px;line-height:37px;color:${T}">${esc(titulo)}</h1>
${cuerpo}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr><td style="background:${V};border:3px solid ${T};border-radius:10px"><a href="${esc(url)}" style="display:inline-block;padding:14px 24px;${F};font-size:17px;font-weight:700;color:#FFFFFF;text-decoration:none">${esc(boton)}</a></td></tr></table>
</td></tr>
<tr><td style="background:${T};padding:16px 28px;${F};font-size:12px;line-height:19px;color:#EFE6D5"><strong style="color:${A}">EcoPunto</strong> · ${esc(porque)}<br><a href="${WEB}?correos=1" style="color:#EFE6D5">Elegir qué correos recibo</a> · <a href="${esc(baja)}" style="color:#EFE6D5">No recibir ninguno</a> · <a href="${WEB}legal/privacidad.html" style="color:#EFE6D5">Privacidad</a></td></tr>
</table></td></tr></table>
</body></html>`;
}
export const enlaceBaja = token => `${WEB}correos.html?t=${encodeURIComponent(token)}`;
const pieTexto = (porque, baja) => `\n\n--\nEcoPunto · ${porque}\nElegir qué correos recibo: ${WEB}?correos=1\nNo recibir ninguno: ${baja}`;

const COLOR = { inc: R, full: A, parado: A, carpeta: "#1F5FAF" };
/** L: avisos que aún no se han mandado. */
export function deAvisos(C, L, token) {
  const nom = linea(C.nombre), uno = L.length === 1, inc = L.every(x => x.k === "inc"), baja = enlaceBaja(token), M = L.slice(0, 12), mas = L.length - M.length;
  const titulo = uno ? L[0].t : inc ? `${L.length} contenedores necesitan atención` : `${L.length} cosas por atender`;
  const intro = uno ? esc(L[0].d) : `En ${esc(nom)}:`, porque = `Te escribimos porque llevas EcoPunto en ${nom}.`;
  const url = WEB + (L.every(x => x.k === "carpeta") ? "#resultados/carp" : "?avisos=1");
  return {
    asunto: corta(`${uno ? linea(L[0].t) : titulo} · ${nom}`, 140),
    html: marco({ img: "avisos", alt: "Un contenedor lleno y un sobre, entre contenedores de reciclaje", previo: M.map(x => `${x.t}. ${x.d}`).join(" "), titulo, cuerpo: p(intro) + (uno ? p(`<span style="color:${G}">${esc(nom)}</span>`, "font-size:15px") : lista(M.map(x => ({ t: x.t, d: x.d, c: COLOR[x.k] })))) + (mas > 0 ? p(`Y ${mas} más en la app.`, "margin-top:12px") : ""), boton: "Ver en EcoPunto", url, porque, baja }),
    text: `${titulo}\n${nom}\n\n${M.map(x => `- ${x.t}: ${x.d}`).join("\n")}${mas > 0 ? `\nY ${mas} más en la app.` : ""}\n\nVer en EcoPunto: ${url}` + pieTexto(porque, baja),
  };
}

export function deResumen(C, S, token) {
  const nom = linea(C.nombre), mes = S.q === "mes", baja = enlaceBaja(token), que = mes ? S.periodo : "vuestra semana", porque = `Te escribimos porque llevas EcoPunto en ${nom}.`, B = [], X = [];
  const titulo = !S.n ? (mes ? `En ${S.periodo.split(" ")[0]} no se anotó nada` : "Una semana sin anotar nada") : `Habéis separado el ${S.sep} %`;
  B.push(p(`<strong>${esc(nom)}</strong>, ${esc(S.periodo)}.`)); X.push(`${nom}, ${S.periodo}.`);
  if (S.n) {
    const k = (v, t) => `<td width="33%" valign="top" style="padding:12px 6px;border:2px solid ${T};background:#FFFFFF;text-align:center;${F};font-size:13px;line-height:18px;color:${G}"><span style="display:block;${TI};font-size:25px;line-height:31px;color:${T}">${esc(v)}</span>${esc(t)}</td>`, u = S.antes;
    B.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>${k(num(S.kg) + " kg", "recogidos")}${k(num(S.n), S.n === 1 ? "recogida" : "recogidas")}${k(num(S.co2) + " kg", "de CO2 evitado")}</tr></table>`);
    X.push(`${num(S.kg)} kg en ${S.n} ${S.n === 1 ? "recogida" : "recogidas"}. Separado: ${S.sep} %. CO2 evitado: unos ${num(S.co2)} kg.`);
    if (u) { const f = `Frente ${mes ? "al mes" : "a la semana"} anterior: ${signo(u.kg)} % de kilos y ${u.sep ? `${signo(u.sep)} ${Math.abs(u.sep) === 1 ? "punto" : "puntos"} en lo separado` : "lo separado, igual"}.`; B.push(p(esc(f), "margin-top:14px;margin-bottom:0")); X.push(f); }
    if (S.mes !== null) { const f = mes ? `El objetivo es el ${num(S.meta)} %.` : `En lo que va de mes, el ${S.mes} %. El objetivo es el ${num(S.meta)} %.`, ok = S.mes >= S.meta;
      B.push(h2(ok ? "Objetivo cumplido" : "Vuestro objetivo") + barra(S.mes, ok ? V : A) + p(esc(f), "margin:8px 0 0")); X.push(f); }
    const max = S.tipos[0].kg;
    B.push(h2("Lo que más") + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${S.tipos.map(t => `<tr><td width="42%" style="padding:6px 10px 6px 0;${F};font-size:15px;line-height:20px;color:${T}">${esc(t.n)}</td><td style="padding:6px 0">${barra(t.kg / max * 100, t.c)}</td><td width="82" align="right" style="padding:6px 0 6px 8px;${F};font-size:15px;color:${T};white-space:nowrap">${num(t.kg)} kg</td></tr>`).join("")}</table>`);
    X.push("Lo que más: " + S.tipos.map(t => `${t.n}, ${num(t.kg)} kg`).join("; ") + ".");
    if (S.callan.length) { const f = `No han anotado nada: ${S.callan.slice(0, 6).join(", ")}${S.callan.length > 6 ? ` y ${S.callan.length - 6} más` : ""}.`; B.push(p(esc(f), "margin:14px 0 0")); X.push(f); }
  } else { const f = "Si hubo recogidas, aún se pueden apuntar con su fecha."; B.push(p(f)); X.push(f); }
  const pend = S.avisos.filter(x => x.k !== "parado" && x.k !== "carpeta").slice(0, 4);
  if (pend.length) { B.push(h2("Por atender") + lista(pend.map(x => ({ t: x.t, d: x.d, c: COLOR[x.k] })))); X.push("\nPor atender:\n" + pend.map(x => `- ${x.t}: ${x.d}`).join("\n")); }
  const K = S.carpeta, fr = K.falta.length ? `${K.ok} de ${K.tot} puntos listos. Falta:` : "Lista para enseñar: no falta nada.";
  B.push(h2("Carpeta de auditoría") + p(esc(fr), K.falta.length ? "margin-bottom:10px" : "margin:0") + (K.falta.length ? lista(K.falta.map(x => ({ t: x.n, der: x.e === "ojo" ? "A medias" : "Falta", c: x.e === "ojo" ? A : R }))) : ""));
  X.push(`\nCarpeta de auditoría: ${fr}` + K.falta.map(x => `\n- ${x.n}${x.e === "ojo" ? " (a medias)" : ""}`).join(""));
  if (S.fechas.length) { B.push(h2("Próximas fechas") + lista(S.fechas.map(x => ({ t: fecha(x.d), d: x.t, c: "#1F5FAF" })))); X.push("\nPróximas fechas:\n" + S.fechas.map(x => `- ${fecha(x.d)}: ${x.t}`).join("\n")); }
  const url = WEB + (S.n ? "#resultados" : "#registrar");
  return {
    asunto: corta(`${S.n ? `${may(que)}: ${S.sep} % separado` : titulo} · ${nom}`, 140),
    html: marco({ img: "resumen", alt: "Una hoja con gráficos y un calendario, entre contenedores de reciclaje", previo: X[1], titulo, cuerpo: B.join("\n"), boton: S.n ? "Ver el balance" : "Anotar una recogida", url, porque, baja }),
    text: `${titulo}\n\n${X.join("\n")}\n\nAbrir EcoPunto: ${url}` + pieTexto(porque, baja),
  };
}
