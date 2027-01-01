// EcoPunto · El texto y el aspecto de los avisos y los resúmenes. Mismo diseño que supabase/correos/ (scripts/correos.js): tablas y estilos
// en línea, que es lo que entienden Gmail, Outlook y Apple Mail. Cada función devuelve { asunto, html, text }.
import { num, fecha, fechaDe } from "./calculo.mjs";

const WEB = "https://julentellocervantes.github.io/ecopunto/";
const V = "#2B8150", A = "#F2C21F", R = "#C23A2C", T = "#1F1A14", G = "#5B4D3B", H = "#E2D8C7";
const F = "font-family:Verdana,'Segoe UI',Arial,sans-serif", TI = "font-family:Impact,'Arial Black','Arial Narrow Bold',sans-serif;font-weight:700";
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const linea = s => String(s).replace(/[\r\n]+/g, " ").trim(), corta = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
const signo = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n), may = s => s.charAt(0).toUpperCase() + s.slice(1);

const h2 = t => `<h2 style="margin:26px 0 10px;${TI};font-size:21px;line-height:26px;color:${T}">${esc(t)}</h2>`;
const p = (t, s = "") => `<p style="margin:0 0 14px;font-size:16px;line-height:25px;${s}">${t}</p>`;
/** Una lista con su marca de color; `u`, adónde lleva. */
const lista = L => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${L.map(x => `<tr><td width="22" valign="top" style="padding:13px 0;border-top:1px solid ${H}"><div style="width:12px;height:12px;margin-top:5px;border:2px solid ${T};border-radius:4px;background:${x.c || A};font-size:0;line-height:0">&nbsp;</div></td><td valign="top" style="padding:11px 0 11px 8px;border-top:1px solid ${H};${F};font-size:15px;line-height:22px;color:${T}"><strong>${x.u ? `<a href="${esc(x.u)}" style="color:${T}">${esc(x.t)}</a>` : esc(x.t)}</strong>${x.d ? `<br><span style="color:${G}">${esc(x.d)}</span>` : ""}</td></tr>`).join("")}</table>`;
const barra = (v, c) => { const w = Math.max(2, Math.min(100, Math.round(v))); return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px solid ${T};border-radius:6px;border-collapse:separate;overflow:hidden;background:#FFFFFF"><tr><td width="${w}%" height="14" style="background:${c};font-size:0;line-height:0">&nbsp;</td>${w < 100 ? `<td style="font-size:0;line-height:0">&nbsp;</td>` : ""}</tr></table>`; };

function marco({ img, alt, previo, titulo, cuerpo, boton, url, porque, baja, hola }) {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(titulo)}</title></head>
<body style="margin:0;padding:0;background:#EFE6D5">
<div style="display:none;max-height:0;overflow:hidden">${esc(previo)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFE6D5"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFDF8;border:3px solid ${T};border-radius:14px;border-collapse:separate;overflow:hidden">
<tr><td style="background:${V};border-bottom:3px solid ${T};line-height:0"><img src="${WEB}icons/correo-${img}.png" width="594" alt="${esc(alt)}" style="display:block;width:100%;height:auto;border:0;color:#FFFFFF;${F};font-size:14px;line-height:20px"></td></tr>
<tr><td style="padding:24px 28px 28px;${F};color:${T}">
<p style="margin:0 0 16px;font-size:15px;line-height:28px;font-weight:700"><img src="${WEB}icons/icon-192.png" width="28" height="28" alt="" style="vertical-align:middle;border:0;border-radius:6px;margin-right:9px">EcoPunto</p>
${hola ? `<div style="margin:0 0 20px;padding:12px 16px;border:2px solid ${T};border-radius:10px;background:#FBF0C9;font-size:14px;line-height:21px"><strong>${esc(hola[0])}</strong> ${esc(hola[1])} <a href="${WEB}?correos=1" style="color:${T}">Elige cuáles recibes</a>.</div>` : ""}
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

/** Lo que se dice arriba en el primer correo de cada persona. */
const saluda = nom => ["Es tu primer correo de EcoPunto.", `Aquí te llegarán los avisos y los resúmenes de ${nom}, sin tener que abrir la app. Si ha caído en spam, márcalo como «No es spam» para no perderte los siguientes.`];
const holaTexto = h => h ? `${h[0]} ${h[1]}\nElige cuáles recibes: ${WEB}?correos=1\n\n` : "";

const COLOR = { inc: R, full: A, parado: A, carpeta: "#1F5FAF" };
/** Adónde lleva cada aviso: el de un contenedor, a ese contenedor (js/87-correos.js). El número de un aviso lo pone el móvil de quien avisa,
    que puede ser cualquiera: si no tiene la forma de los nuestros, no se usa. */
const directo = x => (x.k === "inc" ? x.kind === "lleno" && /^i:i[a-z0-9]{6,20}$/.test(x.id) : x.k === "full") ? `${WEB}?aviso=${encodeURIComponent(x.id)}` : "";
const punto = x => ({ t: x.t, d: x.d, c: COLOR[x.k], u: directo(x) });
/** L: avisos que aún no se han mandado. nuevo: es el primer correo que recibe. */
export function deAvisos(C, L, token, nuevo) {
  const nom = linea(C.nombre), uno = L.length === 1, inc = L.every(x => x.k === "inc"), baja = enlaceBaja(token), M = L.slice(0, 12), mas = L.length - M.length, hola = nuevo && saluda(nom);
  const titulo = uno ? L[0].t : inc ? `${L.length} contenedores necesitan atención` : `${L.length} cosas por atender`;
  const intro = uno ? esc(L[0].d) : `En ${esc(nom)}:`, porque = `Te escribimos porque llevas EcoPunto en ${nom}.`;
  const va = uno && directo(L[0]), boton = va ? "Anotar que está vaciado" : "Ver en EcoPunto", url = va || WEB + (L.every(x => x.k === "carpeta") ? "#resultados/carp" : "?avisos=1");
  return {
    asunto: corta(`${uno ? linea(L[0].t) : titulo} · ${nom}`, 140),
    html: marco({ img: "avisos", alt: "Un contenedor lleno y un sobre, entre contenedores de reciclaje", previo: M.map(x => `${x.t}. ${x.d}`).join(" "), titulo, cuerpo: p(intro) + (uno ? p(`<span style="color:${G}">${esc(nom)}</span>`, "font-size:15px") : lista(M.map(punto))) + (mas > 0 ? p(`Y ${mas} más en la app.`, "margin-top:12px") : ""), boton, url, porque, baja, hola }),
    text: `${holaTexto(hola)}${titulo}\n${nom}\n\n${M.map(x => `- ${x.t}: ${x.d}`).join("\n")}${mas > 0 ? `\nY ${mas} más en la app.` : ""}\n\n${boton}: ${url}` + pieTexto(porque, baja),
  };
}

/** Corto a propósito: lo urgente, cómo ha ido, el objetivo y lo que viene. El detalle está en la app.
    avisos: los que tocaba mandar hoy, que van aquí en vez de en otro correo. */
export function deResumen(C, S, token, nuevo, avisos = []) {
  const nom = linea(C.nombre), mes = S.q === "mes", baja = enlaceBaja(token), que = mes ? S.periodo : "vuestra semana", porque = `Te escribimos porque llevas EcoPunto en ${nom}.`, B = [], X = [], hola = nuevo && saluda(nom);
  const titulo = !S.n ? (mes ? `En ${S.periodo.split(" ")[0]} no se anotó nada` : "Una semana sin anotar nada") : `Habéis separado el ${S.sep} %`;
  B.push(p(`<strong>${esc(nom)}</strong>, ${esc(S.periodo)}.`)); X.push(`${nom}, ${S.periodo}.`);
  const ids = avisos.map(x => x.id), U = [...avisos, ...S.urgente.filter(x => !ids.includes(x.id))], M = U.slice(0, Math.max(4, Math.min(12, ids.length))), mas = U.length - M.length, dichas = M.map(x => fechaDe(x.id)), Q = S.fechas.filter(x => !dichas.includes(x.id)).slice(0, 3), y = mas > 0 ? `Y ${mas} más en la app.` : "";
  if (M.length) { B.push(h2("Por atender") + lista(M.map(punto)) + (y ? p(y, "margin:10px 0 0") : "")); X.push("\nPor atender:\n" + M.map(x => `- ${x.t}: ${x.d}`).join("\n") + (y && "\n" + y) + "\n"); }
  if (S.n) {
    const u = S.antes, f = `${num(S.kg)} kg en ${num(S.n)} ${S.n === 1 ? "recogida" : "recogidas"}.${u ? ` Frente ${mes ? "al mes" : "a la semana"} anterior: ${signo(u.kg)} % de kilos y ${u.sep ? `${signo(u.sep)} ${Math.abs(u.sep) === 1 ? "punto" : "puntos"} en lo separado` : "lo separado, igual"}.` : ""}`;
    B.push(h2("Cómo ha ido") + p(esc(f), "margin:0")); X.push(f);
    if (S.mes !== null) { const g = mes ? `El objetivo es el ${num(S.meta)} %.` : `En lo que va de mes, el ${S.mes} %. El objetivo es el ${num(S.meta)} %.`, ok = S.mes >= S.meta;
      B.push(h2(ok ? "Objetivo cumplido" : "Vuestro objetivo") + barra(S.mes, ok ? V : A) + p(esc(g), "margin:8px 0 0")); X.push(g); }
  } else { const f = "Si hubo recogidas, aún se pueden apuntar con su fecha."; B.push(p(f, "margin:14px 0 0")); X.push(f); }
  if (Q.length) { B.push(h2("Próximas fechas") + lista(Q.map(x => ({ t: fecha(x.d), d: x.t, c: COLOR.carpeta })))); X.push("\nPróximas fechas:\n" + Q.map(x => `- ${fecha(x.d)}: ${x.t}`).join("\n")); }
  const url = WEB + (S.n ? "#resultados" : "#registrar"), previo = [U.length ? `${U.length} por atender: ${U[0].t}.` : "", S.n ? `${num(S.kg)} kg en ${num(S.n)} ${S.n === 1 ? "recogida" : "recogidas"}.` : ""].filter(Boolean).join(" ");
  return {
    asunto: corta(`${S.n ? `${may(que)}: ${S.sep} % separado` : titulo} · ${nom}`, 140),
    html: marco({ img: "resumen", alt: "Una hoja con gráficos y un calendario, entre contenedores de reciclaje", previo, titulo, cuerpo: B.join("\n"), boton: S.n ? "Ver el balance completo" : "Anotar una recogida", url, porque, baja, hola }),
    text: `${holaTexto(hola)}${titulo}\n\n${X.join("\n")}\n\nAbrir EcoPunto: ${url}` + pieTexto(porque, baja),
  };
}
