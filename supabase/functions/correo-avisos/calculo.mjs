// EcoPunto · Las cuentas de los correos: qué avisos hay, cómo va la carpeta y qué se ha separado.
// Son las mismas reglas que en la app (js/11-mejoras, 16-mapa, 23-v9, 43-direccion, 57-arreglos, 59-carpeta y 65-etiquetas-rp), porque el
// correo sale con la app cerrada. tests/v59-correos.spec.js compara las dos con los mismos datos: si una cambia, falla.
// Las fechas se llevan a la hora de España y desde ahí se trabaja en UTC: el servidor está en otra zona.
import DATOS from "./datos.mjs";

const DIA = 864e5, HORA = 36e5;
const FMT = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Madrid", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric" });
const DESFASE = new Map();
/** El instante t (ms), como si el reloj de España fuera UTC. */
export function local(t) {
  const h = Math.floor(t / HORA) * HORA; let d = DESFASE.get(h);
  if (d === undefined) { const p = {}; FMT.formatToParts(h).forEach(x => p[x.type] = +x.value); d = Date.UTC(p.year, p.month - 1, p.day, p.hour) - h; DESFASE.set(h, d); }
  return t + d;
}
const iso = t => new Date(t).toISOString().slice(0, 10), deIso = f => Date.parse(f + "T00:00:00Z"), cero = t => Math.floor(t / DIA) * DIA;
const valida = f => /^\d{4}-\d\d-\d\d$/.test(String(f || "")) && !isNaN(deIso(f));
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
export const num = n => (Math.round(n * 10) / 10).toLocaleString("es-ES");
export const fecha = t => new Date(t).toLocaleDateString("es-ES", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
const hace = (t, ya) => { const d = Math.floor((ya - t) / DIA); return d <= 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`; };
const suma = L => L.reduce((a, r) => a + r.kg, 0);

/** De lo que devuelve ep_correo_trabajo a lo que usan las cuentas. */
export function prepara(o, ahora = Date.now()) {
  const xs = o.xs || {}, cf = xs.cf || {}, neg = xs.neg || {}, T = {};
  for (const [k, t] of Object.entries(DATOS.tipos)) T[k] = { ...t };
  for (const m of xs.mis || []) if (m && /^\d{6}$/.test(m.c || "") && m.n && !T["ler" + m.c]) T["ler" + m.c] = { n: String(m.n).slice(0, 60), c: "#5B6B8C", d: 0, co: 0, p: m.p ? 1 : 0, x: 1 };
  for (const [k, v] of Object.entries(cf.fac || {})) if (T[k]) T[k].co = +v || 0;
  const recs = (o.recs || []).map(([ts, clase, zona, tipo, kg, reuse]) => ({ ts: local(ts * 1000), clase, zona, tipo, kg: +kg, reuse: !!reuse })).filter(r => T[r.tipo]).sort((a, b) => b.ts - a.ts);
  const off = neg.off || [], ex = xs.ex || [], C = {
    T, recs, ya: local(ahora), grupos: o.grupos || [], zonas: o.zonas || [], plural: o.plural || "Departamentos", nombre: o.nombre || "EcoPunto",
    ton: Object.keys(T).filter(k => T[k].x ? ex.includes(k) : !off.includes(k)), sec: neg.s || "", neg: neg.n || "", dias: +cf.dias || 0, reuso: cf.fac && +cf.fac.reuso || DATOS.reuso,
    ges: (o.ges || []).filter(g => g && g.f), biz: o.biz || {}, mapa: o.mapa || [], equipos: o.equipos || [],
    inc: (o.inc || []).map(i => ({ ...i, ts: local(i.ts * 1000) })).sort((a, b) => a.ts - b.ts),
  };
  C.aud = C.biz.aud || {}; C.abre = diasAbre(C); C.cierra = diasCierra(C); return C;
}

/* ---------- Ritmo de recogida (js/11-mejoras.js) ---------- */
function diasAbre(C) {
  if (C.dias) return C.dias;
  const d0 = C.ya - 60 * DIA, w = Array(7).fill(0), L = C.recs.filter(r => r.ts >= d0); new Set(L.map(r => cero(r.ts))).forEach(t => w[new Date(t).getUTCDay()]++);
  const t0 = L.length ? L[L.length - 1].ts : C.ya, sm = Math.floor((cero(C.ya) - cero(t0)) / DIA / 7), min = sm >= 3 ? 2 : 1;
  return sm < 1 ? { hosteleria: 7, tienda: 6 }[C.sec] || (w[0] ? 7 : w[6] ? 6 : 5) : w[0] >= min ? 7 : w[6] >= min ? 6 : 5;
}
function diasCierra(C) {
  const v = new Set(); if (C.dias || C.recs.length <= 5) return v;
  const z = C.recs[0].ts, a = Math.max(C.recs[C.recs.length - 1].ts, z - 28 * DIA); if (z - a < 13 * DIA) return v;
  const w = Array(7).fill(0); C.recs.forEach(r => { if (r.ts >= a) w[new Date(r.ts).getUTCDay()]++; }); w.forEach((x, i) => { if (!x) v.add(i); }); return v;
}
const cerrado = (C, t, n) => { const x = new Date(t).getUTCDay(); return (n < 7 && (x === 0 || (n < 6 && x === 6))) || (n < 9 && C.cierra.has(x)); };
function habiles(C, a, b, n) {
  let t = (b - a) / DIA; if (n >= 9 || (n === 7 && !C.cierra.size) || t <= 0) return Math.max(0, t); if (t > 400) return t * n / 7;
  for (let s = a; s < b;) { const e = Math.min(b, cero(s) + DIA); if (cerrado(C, s, n)) t -= (e - s) / DIA; s = e; } return Math.max(0, t);
}
export function ritmo(C, L, f, fijo) {
  const n = f < 7 ? C.abre : 9; if (!L.length) return { last: 0, el: 0, ev: f, n: 0 };
  const ds = [...new Set(L.map(r => cero(r.ts)))].sort((a, b) => a - b).slice(-13), last = L.reduce((a, r) => Math.max(a, r.ts), 0); let ev = f;
  if (!fijo && ds.length >= 2) { const g = ds.slice(1).map((x, i) => habiles(C, ds[i] + DIA / 2, x + DIA / 2, n)).sort((a, b) => a - b); ev = Math.min(f * 4, Math.max(f, g[g.length >> 1])); }
  return { last, el: habiles(C, last, C.ya, n), ev, n: ds.length };
}
const tarde = r => r.last > 0 && (r.n > 1 || (r.ev < 14 && r.el > r.ev * 3)) && r.el > Math.max(r.ev * 1.15, r.ev + .5);

/* ---------- Avisos ---------- */
/** Lo avisado desde un QR que sigue abierto. Un «lleno» se cierra solo al anotar la recogida. */
export function incidencias(C) {
  const nombres = new Set(C.mapa.flatMap(p => (p.it || []).map(b => b.n)));
  return C.inc.filter(x => !(x.kind === "lleno" && C.recs.some(r => r.ts > x.ts && r.tipo === x.tipo && (!x.zona || r.zona === x.zona)))).map(x => {
    // Con el código del cartel cualquiera puede avisar: al correo solo pasan nombres que ya son de la organización, nunca lo que haya escrito
    const bin = nombres.has(x.bin) ? x.bin : C.T[x.tipo] ? C.T[x.tipo].n : "Contenedor", zona = C.zonas.includes(x.zona) ? x.zona : "";
    return { id: "i:" + x.id, k: "inc", kind: x.kind, t: `${bin}, ${DATOS.incidencias[x.kind] || "aviso"}`, d: [zona, "avisado " + hora(x.ts, C.ya)].filter(Boolean).join(", ") };
  });
}
const hora = (t, ya) => (cero(t) === cero(ya) ? "hoy" : cero(t) === cero(ya) - DIA ? "ayer" : "el " + new Date(t).toLocaleDateString("es-ES", { timeZone: "UTC", day: "numeric", month: "long" })) + " a las " + new Date(t).toISOString().slice(11, 16);

const parado = C => { if (!C.recs.length) return 0; const d = Math.floor((C.ya - C.recs[0].ts) / DIA); return d >= 7 ? d : 0; };
export const inactiva = C => !C.recs.length || parado(C) > 28;

function llenos(C) {
  const L = [], lleno = C.inc.length ? new Set(incidencias(C).filter(x => x.kind === "lleno").map(x => x.id)) : new Set();
  C.mapa.forEach(p => (p.it || []).forEach(b => {
    if (!b || !C.T[b.t]) return; const R = C.recs.filter(r => r.tipo === b.t && (!b.z || r.zona === b.z)); if (!R.length) return;
    const doble = C.inc.some(i => lleno.has("i:" + i.id) && i.tipo === b.t && (i.bin ? i.bin === b.n : !b.z || i.zona === b.z));
    const r = ritmo(C, R, +b.e || C.T[b.t].d || 30, !!+b.e); if (r.el / r.ev < 1 && !doble) return;
    L.push({ doble, id: `b:${p.id}:${b.id}:${Math.floor(r.last / DIA)}`, k: "full", t: `${b.n || C.T[b.t].n} · ${p.n}`, d: `Toca vaciarlo: última recogida ${hace(r.last, C.ya)}` });
  }));
  if (!L.length) C.ton.forEach(k => { const f = C.T[k].d; if (!f) return; const r = ritmo(C, C.recs.filter(x => x.tipo === k), f);
    if (tarde(r) && (r.ev >= 2 || cero(r.last) < cero(C.ya) - DIA)) L.push({ id: `t:${k}:${Math.floor(r.last / DIA)}`, k: "full", t: C.T[k].n, d: `Recogida atrasada: la última fue ${hace(r.last, C.ya)}` }); });
  return L;
}
/** Lo peligroso que sigue guardado, con el día en que se cumplen los seis meses (js/43-direccion.js). */
function peligrosos(C) {
  return C.ton.filter(k => C.T[k].p).map(k => {
    const ult = C.ges.reduce((a, x) => x.t === k && x.f > a ? x.f : a, ""), L = C.recs.filter(r => r.tipo === k && (!ult || iso(r.ts) > ult)); if (!L.length) return null;
    const ini = L[L.length - 1].ts, d = new Date(cero(ini)), n = d.getUTCDate(); d.setUTCMonth(d.getUTCMonth() + 6); if (d.getUTCDate() !== n) d.setUTCDate(0);
    return { k, n: C.T[k].n, dd: Math.floor((C.ya - ini) / DIA), fin: +d };
  }).filter(x => x && x.dd > 0).sort((a, b) => b.dd - a.dd);
}
const quien = C => C.aud.q || (C.ges.length ? "gestor" : ""), privado = C => ["gestor", "mixto"].includes(quien(C));
function gestores(C) {
  const m = new Map(), gs = C.aud.gs || {}, add = n => { n = String(n || "").trim(); if (n && !m.has(norm(n))) m.set(norm(n), n); };
  C.ges.forEach(g => add(g.g)); Object.values(gs).forEach(x => add(x.n)); return [...m].map(([k, n]) => ({ k, a: "", v: "", ...(gs[k] || {}), n }));
}
const faltan = (C, f) => Math.round((deIso(f) - cero(C.ya)) / DIA);
const dias = d => d <= 0 ? "Es hoy" : d === 1 ? "Es mañana" : `Faltan ${d} días`;

/** Papeles y plazos. Avisan una vez al acercarse y otra cuando ya casi está encima. */
function papeles(C) {
  const L = [], A = C.aud, add = (id, t, d) => L.push({ id, k: "carpeta", t, d });
  peligrosos(C).filter(p => p.dd >= 150).slice(0, 4).forEach(p => { const x = p.fin < C.ya;
    add(`pel:${p.k}:${x ? "x" + Math.floor(p.dd / 30) : p.dd >= 168 ? 2 : 1}`, p.n, x ? `Lleva ${p.dd} días guardado. El máximo son 6 meses.` : `Hay que entregarlo al gestor antes del ${fecha(p.fin)}.`); });
  if (valida(A.f)) { const d = faltan(C, A.f), n = carpeta(C).falta.length; if (d >= 0 && d <= 30 && n) add(`cp:aud:${A.f}:${d <= 7 ? 7 : 30}`, "Auditoría de residuos", d < 2 ? "Es ya: revisad la carpeta." : `Faltan ${d} días y a la carpeta le falta algo: ${n}.`); }
  if (privado(C)) gestores(C).forEach(g => { if (!valida(g.v)) return; const d = faltan(C, g.v);
    if (d <= 30 && d >= -60) add(`cp:con:${g.k}:${g.v}${d < 0 ? ":x" : d <= 7 ? ":7" : ""}`, `Contrato con ${g.n}`, d < 0 ? `Terminó el ${fecha(deIso(g.v))}.` : `Termina el ${fecha(deIso(g.v))}.`); });
  // Estas dos solo estaban en «Fechas clave»: con la app cerrada no las veía nadie
  fechas(C).filter(x => ["memoria", "desperdicio"].includes(x.id)).forEach(x => { const d = (x.d - cero(C.ya)) / DIA; if (d <= x.al) add(`fe:${x.id}:${iso(x.d)}:${d <= 7 ? 7 : 30}`, x.t, `${dias(d)}: ${fecha(x.d)}.`); });
  return L;
}
/** Todo lo que se avisa una vez al día. Un contenedor que alguien ha dado por lleno ya sale como tal: `todo` lo cuenta también por su ritmo, como la campana. */
export function avisos(C, todo) {
  const d = parado(C), par = d && d <= 28 ? [{ id: `par:${iso(C.recs[0].ts)}:${Math.floor(d / 7)}`, k: "parado", t: `Lleváis ${d} días sin anotar`, d: "Anotad la última recogida para retomarlo." }] : [];
  return [...incidencias(C), ...(d ? par : llenos(C).filter(x => todo || !x.doble)), ...papeles(C)];
}

/* ---------- Carpeta y fechas (js/59-carpeta.js) ---------- */
const COMIDA = ["alimentacion", "fruteria", "carniceria", "panaderia", "residencia"];
export function carpeta(C) {
  const A = C.aud, q = quien(C), y = new Date(C.ya).getUTCFullYear(), d1 = C.ya - 365 * DIA, R = C.recs.filter(r => r.ts >= d1), G = C.ges.filter(g => deIso(g.f) >= d1), L = [], add = (id, n, e) => L.push({ id, n, e });
  add("reg", "Registro de recogidas", !R.length ? "falta" : Math.floor((C.ya - R[0].ts) / DIA) > 31 ? "ojo" : "ok");
  const pg = privado(C), pe = q === "ayto" && C.ton.some(k => k === "sanitario" || k.startsWith("ler") && C.T[k].p);
  if (pg || pe && G.length) add("ent", "Entregas al gestor, con su documento", !G.length ? "falta" : G.some(g => !g.n) ? "ojo" : "ok");
  if (pg || pe) { const g = gestores(C), sa = g.filter(x => !x.a).length, fin = g.some(x => valida(x.v) && faltan(C, x.v) < 0); add("gst", "Gestor autorizado", !g.length || sa === g.length ? "falta" : sa || fin ? "ojo" : "ok"); }
  if (q === "ayto" || q === "mixto") add("tas", "Recibo de la tasa de residuos", A.tasa === y ? "ok" : "falta");
  const B = ["papel", "envases", "vidrio", "organico"].filter(k => C.ton.includes(k)), no = B.filter(k => !C.recs.some(r => r.tipo === k && r.ts >= C.ya - 90 * DIA));
  if (B.length) add("fra", "Separación por fracciones", no.length === B.length ? "falta" : no.length ? "ojo" : "ok");
  if (R.some(r => C.T[r.tipo].p) || G.some(g => C.T[g.t] && C.T[g.t].p)) { const p = peligrosos(C)[0]; add("pel", "Residuos peligrosos en plazo", !p || p.dd < 150 ? "ok" : p.fin < C.ya ? "falta" : "ojo"); }
  if (C.equipos.length) add("rae", "Equipos retirados", C.equipos.some(i => DATOS.aparatos[i.tipo] >= 1 && !i.bor && !i.sal) ? "ojo" : "ok");
  if (C.sec === "hosteleria" || COMIDA.includes(C.neg)) { const d = A.des; add("des", "Plan contra el desperdicio de comida", d && d.no ? "na" : !d ? "falta" : faltan(C, d.f) < -365 ? "ojo" : "ok"); }
  const V = L.filter(x => x.e !== "na"); return { L, ok: V.filter(x => x.e === "ok").length, tot: V.length, falta: V.filter(x => x.e !== "ok") };
}
export function fechas(C) {
  const A = C.aud, h = cero(C.ya), y = new Date(h).getUTCFullYear(), L = [], add = (id, d, t, al) => { if (!isNaN(d) && d >= h) L.push({ id, d, t, al }); }, P = peligrosos(C);
  if (valida(A.f)) add("auditoria", deIso(A.f), "Auditoría de residuos", 14);
  gestores(C).forEach(g => { if (valida(g.v)) add("contrato-" + g.k.replace(/\W+/g, "-"), deIso(g.v), `Termina el contrato con ${g.n}`, 30); });
  P.slice(0, 3).forEach(p => add("pel-" + p.k, p.fin, `Último día para entregar al gestor: ${p.n}`, 21));
  if (P.length || C.recs.some(r => C.T[r.tipo].p && r.ts >= C.ya - 365 * DIA)) { let m = Date.UTC(y, 2, 0); if (m < h) m = Date.UTC(y + 1, 2, 0); add("memoria", m, "Último día para la memoria anual de residuos peligrosos, si vuestra comunidad la pide", 30); }
  if (A.des && valida(A.des.f) && !A.des.no) { const d = new Date(deIso(A.des.f)); d.setUTCFullYear(d.getUTCFullYear() + 1); add("desperdicio", +d, "Revisar el plan contra el desperdicio de comida", 14); }
  return L.sort((a, b) => a.d - b.d);
}

/* ---------- Resúmenes ---------- */
const lunes = t => { const d = cero(t); return d - (new Date(d).getUTCDay() + 6) % 7 * DIA; }, mes1 = (t, n = 0) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1); };
/** Qué resúmenes tocan hoy. Con unos días de margen, por si el servidor falla justo ese día: cada uno se manda una vez. */
export function tocan(C) {
  const l = lunes(C.ya), m = mes1(C.ya), L = [];
  if (C.ya - l < 3 * DIA) L.push({ q: "semana", id: "sem:" + iso(l - 7 * DIA) });
  if (C.ya - m < 5 * DIA) L.push({ q: "mes", id: "mes:" + iso(mes1(C.ya, -1)).slice(0, 7) }); return L;
}
const cuenta = L => { const kg = suma(L), resto = suma(L.filter(r => r.tipo === "resto")); return { kg, n: L.length, sep: kg ? Math.round((kg - resto) / kg * 100) : null }; };
/** q: «semana» (de lunes a domingo pasados), «mes» (el anterior) o «prueba» (los últimos siete días). */
export function resumen(C, q) {
  const b = q === "semana" ? lunes(C.ya) : q === "mes" ? mes1(C.ya) : C.ya, a = q === "mes" ? mes1(C.ya, -1) : b - 7 * DIA, a0 = q === "mes" ? mes1(C.ya, -2) : a - 7 * DIA;
  const L = C.recs.filter(r => r.ts >= a && r.ts < b), P = C.recs.filter(r => r.ts >= a0 && r.ts < a), s = cuenta(L), p = cuenta(P), ty = {}; L.forEach(r => ty[r.tipo] = (ty[r.tipo] || 0) + r.kg);
  const corto = t => new Date(t).toLocaleDateString("es-ES", { timeZone: "UTC", day: "numeric", month: "long" }), M = cuenta(C.recs.filter(r => r.ts >= mes1(C.ya)));
  const entre = (x, y) => `del ${new Date(x).getUTCMonth() === new Date(y).getUTCMonth() ? new Date(x).getUTCDate() : corto(x)} al ${corto(y)}`;
  // si se empezó a anotar a mitad del periodo anterior, compararlo engaña
  const entero = C.recs.length && C.recs[C.recs.length - 1].ts <= a0 + DIA;
  return { q, ...s, periodo: q === "mes" ? new Date(a).toLocaleDateString("es-ES", { timeZone: "UTC", month: "long", year: "numeric" }) : entre(a, b - (q === "semana" ? DIA : 0)),
    antes: p.kg && entero && s.kg ? { kg: Math.round((s.kg - p.kg) / p.kg * 100), sep: s.sep - p.sep } : null,
    co2: L.reduce((x, r) => x + r.kg * (r.tipo === "electronica" && r.reuse ? C.reuso : C.T[r.tipo].co), 0),
    tipos: Object.entries(ty).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, kg]) => ({ n: C.T[k].n, c: C.T[k].c, kg })),
    meta: C.biz.sepm > 0 && C.biz.sepm <= 100 ? +C.biz.sepm : 80, mes: q === "mes" ? s.sep : M.sep,
    callan: C.grupos.length > 1 && L.length ? C.grupos.filter(g => !L.some(r => r.clase === g)) : [],
    carpeta: carpeta(C), fechas: fechas(C).filter(x => x.d - C.ya < 45 * DIA).slice(0, 3), avisos: avisos(C) };
}
