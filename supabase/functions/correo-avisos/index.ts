// EcoPunto · Manda los avisos y los resúmenes por correo. La llama la base de datos (supabase/v59_correos.sql) cuando hay algo que mandar.
//
// No se fía de quien la llame: pregunta a la base de datos qué toca (ep_correo_trabajo) y apunta cada envío antes de hacerlo
// (ep_correo_reserva). Llamarla desde fuera solo adelanta unos minutos lo que ya tocaba; no repite nada ni devuelve datos.
//
// Sale por el Gmail de EcoPunto, porque la dirección de pruebas de Resend solo puede escribirse a sí misma.
// Secretos (Supabase → Edge Functions → Secrets), explicados en docs/correos-automaticos.md:
//   GMAIL_CLAVE  contraseña de aplicación de Google, 16 letras
//   GMAIL_USER   opcional: la cuenta (por defecto ecopunto.work@gmail.com)
import nodemailer from "npm:nodemailer@11.4.1";
import { reparto } from "./reparto.mjs";

const SB_URL = Deno.env.get("SUPABASE_URL")!, SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const USER = (Deno.env.get("GMAIL_USER") || "ecopunto.work@gmail.com").trim(), CLAVE = (Deno.env.get("GMAIL_CLAVE") || "").replace(/\s+/g, "");
const LIMITE = 90_000; // el plan gratuito corta a los 150 s

async function rpc(fn: string, datos: Record<string, unknown> = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(datos) });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}

Deno.serve(async (req: Request) => {
  // El botón «Cancelar suscripción» que ponen Gmail y Apple Mail junto al remitente
  const baja = new URL(req.url).searchParams.get("baja");
  if (baja) {
    if (req.method !== "POST" || !/^[0-9a-f-]{36}$/i.test(baja)) return new Response(null, { status: 405 });
    await rpc("ep_correo_baja", { p_token: baja }); return new Response(null, { status: 200 });
  }
  // Sin contraseña no se reserva nada: saldrá cuando esté puesta
  if (!CLAVE) return Response.json({ ok: false, error: "Falta GMAIL_CLAVE" }, { status: 503 });

  // Los puertos 25 y 587 están cerrados en Supabase; el 465, no
  const smtp = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: USER, pass: CLAVE }, pool: true, maxConnections: 1, connectionTimeout: 15_000, socketTimeout: 30_000 });
  const t0 = Date.now(); let enviados = 0, fallidos = 0;
  try {
    // Antes de reservar trabajo, que Gmail deje entrar
    await smtp.verify();
    while (Date.now() - t0 < LIMITE) {
      const saludados = new Set<string>(); // si hoy le tocan dos correos, la presentación va solo en uno
      const trabajo = await rpc("ep_correo_trabajo"); if (!trabajo) break;
      try {
        for (const m of reparto(trabajo)) {
          const quien = { p_org: trabajo.org, p_user: m.g.id }, nuevas: string[] = await rpc("ep_correo_reserva", { ...quien, p_claves: m.claves });
          if (!nuevas.length) continue;
          try {
            const c = m.escribe(nuevas, m.g.nuevo && !saludados.has(m.g.id));
            await smtp.sendMail({ from: { name: "EcoPunto", address: USER }, to: m.g.email, subject: c.asunto, html: c.html, text: c.text,
              headers: { "List-Unsubscribe": `<${SB_URL}/functions/v1/correo-avisos?baja=${m.g.token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click", "Auto-Submitted": "auto-generated" } });
            enviados++; saludados.add(m.g.id);
          } catch (e) { fallidos++; console.error("Envío", (e as Error).message); await rpc("ep_correo_suelta", { ...quien, p_claves: nuevas }); }
        }
      } catch (e) { fallidos++; console.error("Organización", trabajo.org, (e as Error).message); }
    }
  } catch (e) { console.error((e as Error).message); return Response.json({ ok: false }, { status: 502 }); }
  finally { smtp.close(); }
  return Response.json({ ok: true, enviados, fallidos });
});
