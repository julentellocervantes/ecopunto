// EcoPunto · Qué correo le toca a cada persona. Sin base de datos ni red, para poder probarlo.
import { prepara, incidencias, avisos, inactiva, resumen, tocan } from "./calculo.mjs";
import { deAvisos, deResumen } from "./correo.mjs";

/** trabajo: lo que devuelve ep_correo_trabajo. Devuelve los correos posibles; `claves` dice qué lleva cada uno, para no repetirlo.
    `escribe(nuevas, nuevo)` lo redacta solo con lo que esa persona aún no ha recibido; `nuevo`, si es su primer correo. */
export function reparto(trabajo, ahora = Date.now()) {
  const C = prepara(trabajo, ahora), S = {}, res = q => S[q] || (S[q] = resumen(C, q)), M = [];
  if (trabajo.tipo === "prueba") return trabajo.gente.map(g => ({ g, claves: ["prueba:" + Math.floor(ahora / 1000)], escribe: (_, nuevo) => deResumen(C, res("prueba"), g.token, nuevo) }));
  const L = trabajo.tipo === "incidencia" ? incidencias(C) : avisos(C), T = trabajo.tipo === "dia" && !inactiva(C) ? tocan(C) : [];
  for (const g of trabajo.gente) {
    // Si toca resumen, los avisos nuevos van dentro: un solo correo
    let A = g.avisos ? L : [];
    for (const t of T) {
      if (!g[t.q] || (g.ya || []).includes(t.id)) continue; const s = res(t.q), a = A; if (t.q === "mes" && !s.n) continue; A = [];
      M.push({ g, claves: [t.id, ...a.map(x => x.id)], escribe: (n, nuevo) => { const F = a.filter(x => n.includes(x.id)); return n.includes(t.id) ? deResumen(C, s, g.token, nuevo, F) : deAvisos(C, F, g.token, nuevo); } });
    }
    if (A.length) { const a = A; M.push({ g, claves: a.map(x => x.id), escribe: (n, nuevo) => deAvisos(C, a.filter(x => n.includes(x.id)), g.token, nuevo) }); }
  }
  return M;
}
