// EcoPunto · Aviso por correo de cada petición enviada desde la web (formulario «Hablemos»).
// La llama la base de datos (v14_aviso_peticiones.sql) cada vez que entra una petición nueva.
//
// No se fía de lo que le manden: busca ella misma en la tabla las peticiones que aún no se han
// avisado, las marca y manda un correo por cada una. Llamarla desde fuera solo puede adelantar
// avisos que ya tocaban; nunca manda dos veces la misma petición ni inventa ninguna.
//
// Secretos (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY  clave de Resend (resend.com → API Keys)
//   AVISO_EMAIL     opcional: correo que recibe las peticiones (por defecto ecopunto.work@gmail.com,
//                   el mismo con el que se creó la cuenta de Resend)
//   AVISO_FROM      opcional: remitente con dominio propio verificado en Resend, p. ej. "EcoPunto <web@ecopunto.es>"

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND = Deno.env.get("RESEND_API_KEY");
// El destino no es secreto: si AVISO_EMAIL falta o no es una dirección válida (comillas, espacios, ejemplo), va al buzón de EcoPunto.
const PORDEFECTO = "ecopunto.work@gmail.com";
const limpio = (Deno.env.get("AVISO_EMAIL") || "").trim().replace(/^["'<]+|["'>]+$/g, "").trim();
const TO = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(limpio) ? limpio : PORDEFECTO;
const FROM = Deno.env.get("AVISO_FROM") || "EcoPunto web <onboarding@resend.dev>";

type Peticion = { id: string; created_at: string; data: Record<string, string> };

const db = (path: string, init: RequestInit = {}) =>
  fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const fecha = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", { timeZone: "Europe/Madrid", dateStyle: "long", timeStyle: "short" });

function correo(p: Peticion) {
  const d = p.data || {};
  const filas: [string, string][] = [
    ["Nombre", d.name], ["Empresa o centro", d.org], ["Email", d.email],
    ["Personas", d.size], ["Sedes", d.sites], ["Qué quieren conseguir", d.msg || "—"],
    ["Recibida", fecha(p.created_at)],
  ];
  const html = `<div style="font:16px/1.5 system-ui,sans-serif;color:#16181A;max-width:560px">
<h2 style="margin:0 0 4px">Nueva petición desde la web</h2>
<p style="margin:0 0 18px;color:#4A524C">Responde a este correo y le contestas directamente a ${esc(d.name || "quien la envió")}.</p>
<table style="border-collapse:collapse;width:100%">${filas.map(([k, v]) =>
    `<tr><th style="text-align:left;vertical-align:top;padding:8px 12px 8px 0;border-bottom:1px solid #E3E7E1;white-space:nowrap">${esc(k)}</th><td style="padding:8px 0;border-bottom:1px solid #E3E7E1;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}
</table></div>`;
  const text = filas.map(([k, v]) => `${k}: ${v ?? ""}`).join("\n");
  return {
    from: FROM, to: [TO], reply_to: d.email || undefined,
    subject: `Nueva petición: ${(d.org || d.name || "web").slice(0, 80)}`,
    html, text,
  };
}

Deno.serve(async () => {
  if (!RESEND) return Response.json({ ok: false, error: "Falta RESEND_API_KEY" }, { status: 503 });

  // Reserva de una vez las pendientes de la última semana (como mucho 20), para que dos llamadas a la vez no repitan correos.
  const desde = new Date(Date.now() - 7 * 864e5).toISOString();
  const r = await db(`demo_requests?avisado_at=is.null&created_at=gte.${desde}&select=id,created_at,data`, {
    method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ avisado_at: new Date().toISOString() }),
  });
  if (!r.ok) return Response.json({ ok: false, error: await r.text() }, { status: 500 });
  const pend = ((await r.json()) as Peticion[]).slice(0, 20);

  let enviados = 0;
  for (const p of pend) {
    const s = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify(correo(p)),
    });
    if (s.ok) enviados++;
    else {
      // Si falla el envío, la petición vuelve a quedar pendiente y saldrá con la siguiente.
      console.error("Resend", s.status, await s.text());
      await db(`demo_requests?id=eq.${p.id}`, { method: "PATCH", body: JSON.stringify({ avisado_at: null }) });
    }
  }
  return Response.json({ ok: true, pendientes: pend.length, enviados });
});
