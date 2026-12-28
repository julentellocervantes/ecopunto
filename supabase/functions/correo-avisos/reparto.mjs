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
    if (g.avisos && L.length) M.push({ g, claves: L.map(x => x.id), escribe: (n, nuevo) => deAvisos(C, L.filter(x => n.includes(x.id)), g.token, nuevo) });
    for (const t of T) { if (!g[t.q]) continue; const s = res(t.q); if (t.q === "mes" && !s.n) continue; M.push({ g, claves: [t.id], escribe: (_, nuevo) => deResumen(C, s, g.token, nuevo) }); }
  }
  return M;
}
