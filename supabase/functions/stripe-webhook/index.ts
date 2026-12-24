// EcoPunto · Pagos con Stripe (v43). Stripe llama a esta función cada vez que alguien paga,
// renueva, deja de pagar o cancela un plan, y la función guarda el plan en la organización
// (supabase/v43_empresas.sql → ep_billing_set). La app lo lee al conectarse (ep_access).
//
// Cómo sabe qué organización es: los botones de pago de la app añaden ?client_reference_id=CÓDIGO
// al enlace de pago de Stripe. Las renovaciones y cancelaciones llegan con el id de la suscripción,
// que se guardó en el primer pago.
//
// Cómo sabe qué plan es (en este orden): metadata «plan» del precio o del producto en Stripe
// (esencial, empresa o corporativo), la clave de búsqueda del precio (lookup_key, por ejemplo
// «empresa_anual»), o el importe (29/290 € → Esencial, 79/790 € → Empresa).
//
// No se fía de lo que le manden: comprueba la firma de Stripe con STRIPE_WEBHOOK_SECRET y, si hay
// STRIPE_SECRET_KEY, vuelve a pedir la suscripción a Stripe para leer el estado real.
//
// Secretos (Supabase → Edge Functions → Secrets):
//   STRIPE_WEBHOOK_SECRET  «Signing secret» del endpoint en Stripe → Developers → Webhooks (whsec_…)
//   STRIPE_SECRET_KEY      opcional pero recomendado: clave secreta restringida con lectura de
//                          Subscriptions y Prices (rk_live_… o sk_live_…)
//   STRIPE_PRUEBAS         opcional: códigos de las organizaciones que aceptan pagos de prueba, separados por comas.
//                          Sin él, un pago de prueba no activa ningún plan: se hace con una tarjeta inventada.
//   RESEND_API_KEY         opcional: si está, manda un correo a AVISO_EMAIL (por defecto
//                          ecopunto.work@gmail.com) por cada pago cobrado o fallido (la misma
//                          clave que usa aviso-peticion). AVISO_FROM opcional para el remitente.
// Eventos que hay que activar en el endpoint: checkout.session.completed,
// customer.subscription.created, customer.subscription.updated, customer.subscription.deleted,
// invoice.paid e invoice.payment_failed (estos dos solo para el aviso por correo).
// Despliegue: supabase functions deploy stripe-webhook --no-verify-jwt

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WH_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET") || "";
const STRIPE_KEY = Deno.env.get("STRIPE_SECRET_KEY") || "";
const PRUEBAS = (Deno.env.get("STRIPE_PRUEBAS") || "").toUpperCase().split(/[\s,;]+/).filter(Boolean);

const RESEND = Deno.env.get("RESEND_API_KEY") || "";
const limpio = (Deno.env.get("AVISO_EMAIL") || "").trim().replace(/^["'<]+|["'>]+$/g, "").trim();
const AVISO_TO = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(limpio) ? limpio : "ecopunto.work@gmail.com";
const AVISO_FROM = Deno.env.get("AVISO_FROM") || "EcoPunto pagos <onboarding@resend.dev>";

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const igual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};

// Firma de Stripe: cabecera «t=…,v1=…»; v1 = HMAC-SHA256(secreto, t + "." + cuerpo). Margen de 5 minutos.
async function firmaOk(cuerpo: string, cabecera: string | null): Promise<boolean> {
  if (!WH_SECRET || !cabecera) return false;
  const partes = cabecera.split(",").map((p) => p.split("=") as [string, string]);
  const t = partes.find(([k]) => k === "t")?.[1];
  const v1 = partes.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !v1.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const clave = await crypto.subtle.importKey("raw", enc.encode(WH_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const esperada = hex(await crypto.subtle.sign("HMAC", clave, enc.encode(`${t}.${cuerpo}`)));
  return v1.some((v) => igual(v, esperada));
}

async function stripe(path: string) {
  if (!STRIPE_KEY) return null;
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { headers: { Authorization: `Bearer ${STRIPE_KEY}` } });
  return r.ok ? await r.json() : null;
}

type Precio = { id?: string; lookup_key?: string | null; unit_amount?: number | null; recurring?: { interval?: string } | null; metadata?: Record<string, string>; product?: string | { metadata?: Record<string, string> } };
const PLANES = ["esencial", "empresa", "corporativo"];
export function planDe(p?: Precio | null, meta?: Record<string, string> | null): string | null {
  const m = (meta?.plan || p?.metadata?.plan || (typeof p?.product === "object" ? p?.product?.metadata?.plan : "") || "").toLowerCase();
  if (PLANES.includes(m)) return m;
  const lk = (p?.lookup_key || "").toLowerCase();
  const porClave = PLANES.find((x) => lk.startsWith(x));
  if (porClave) return porClave;
  const eur = (p?.unit_amount || 0) / 100;
  if (eur === 29 || eur === 290) return "esencial";
  if (eur === 79 || eur === 790) return "empresa";
  return null;
}

// Estado de Stripe → estado de EcoPunto
export function estadoDe(s?: string): string | null {
  if (!s) return null;
  if (s === "trialing" || s === "active" || s === "past_due" || s === "canceled") return s;
  if (s === "unpaid" || s === "incomplete") return "past_due";
  if (s === "incomplete_expired") return "canceled";
  return null;
}

async function guardar(code: string | null, sub: string | null, customer: string | null, plan: string | null, status: string | null, hasta: number | null) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/ep_billing_set`, {
    method: "POST",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_code: code, p_sub: sub, p_customer: customer, p_plan: plan, p_status: status, p_until: hasta ? new Date(hasta * 1000).toISOString() : null }),
  });
  if (!r.ok) throw new Error(`ep_billing_set: ${r.status} ${await r.text()}`);
}

// deno-lint-ignore no-explicit-any
async function suscripcion(s: any, code: string | null, real: boolean) {
  // Se vuelve a pedir a Stripe para no fiarse del evento (si hay clave)
  const fresca = (await stripe(`subscriptions/${s.id}?expand[]=items.data.price.product`)) || s;
  const precio: Precio | undefined = fresca.items?.data?.[0]?.price;
  const hasta = fresca.current_period_end || fresca.items?.data?.[0]?.current_period_end || fresca.trial_end || null;
  const org = (code || fresca.metadata?.org || "").toString().toUpperCase() || null;
  if (org && !real && !PRUEBAS.includes(org)) return;
  await guardar(org, fresca.id, typeof fresca.customer === "string" ? fresca.customer : fresca.customer?.id || null,
    planDe(precio, fresca.metadata), estadoDe(fresca.status), hasta);
}

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const euros = (cent: number, cur = "eur") => new Intl.NumberFormat("es-ES", { style: "currency", currency: cur.toUpperCase() }).format((cent || 0) / 100);

// Organización de una factura: por la suscripción o el cliente guardados en orgs
async function orgDe(sub: string | null, customer: string | null): Promise<{ code?: string; name?: string } | null> {
  const f = sub ? `stripe_subscription=eq.${encodeURIComponent(sub)}` : customer ? `stripe_customer=eq.${encodeURIComponent(customer)}` : "";
  if (!f) return null;
  const r = await fetch(`${SB_URL}/rest/v1/orgs?${f}&select=code,name&limit=1`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  return r.ok ? ((await r.json())[0] || null) : null;
}

// El mismo aspecto que los correos de supabase/correos/ (las imágenes salen de scripts/correos.js). `titulo` y `filas` se escapan aquí; `intro` llega escapada.
const marco = (img: string, titulo: string, intro: string, filas: [string, string][], enlace = "") =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EFE6D5"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFDF8;border:3px solid #1F1A14;border-radius:14px;border-collapse:separate;overflow:hidden;font:15px/1.5 Verdana,Arial,sans-serif;color:#1F1A14">
<tr><td style="background:#2B8150;border-bottom:3px solid #1F1A14;line-height:0"><img src="https://julentellocervantes.github.io/ecopunto/icons/correo-${img}.png" width="594" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:26px 28px"><h1 style="margin:0 0 8px;font:700 28px/1.2 Impact,'Arial Black',sans-serif">${esc(titulo)}</h1><p style="margin:0 0 18px;color:#5B4D3B">${intro}</p>
<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${filas.map(([k, v]) =>
    `<tr><th style="text-align:left;vertical-align:top;padding:9px 14px 9px 0;border-bottom:1px solid #E2D8C7;white-space:nowrap">${esc(k)}</th><td style="padding:9px 0;border-bottom:1px solid #E2D8C7;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}</table>
${enlace ? `<p style="margin:20px 0 0"><a href="${esc(enlace)}" style="font-weight:700;color:#1F5FAF">Ver la factura en Stripe</a></p>` : ""}</td></tr></table></td></tr></table>`;

// Aviso por correo de cada cobro (o cobro fallido). Si falla el correo, el webhook sigue bien.
// deno-lint-ignore no-explicit-any
export async function avisoPago(inv: any, ok: boolean) {
  if (!RESEND) return;
  const sub = (typeof inv.subscription === "string" ? inv.subscription : inv.subscription?.id) || inv.parent?.subscription_details?.subscription || null;
  const customer = typeof inv.customer === "string" ? inv.customer : inv.customer?.id || null;
  let org: { code?: string; name?: string } | null = null;
  try { org = await orgDe(sub, customer); } catch { /* sin organización */ }
  const linea = inv.lines?.data?.[0];
  const motivo: Record<string, string> = { subscription_create: "Alta nueva", subscription_cycle: "Renovación", subscription_update: "Cambio de plan" };
  const filas: [string, string][] = [
    ["Importe", euros(ok ? inv.amount_paid : inv.amount_due, inv.currency)],
    ["Organización", org ? `${org.name || ""} (${org.code || ""})` : "Aún sin enlazar (llegará con el alta)"],
    ["Cliente", [inv.customer_name, inv.customer_email].filter(Boolean).join(" · ") || "—"],
    ["Concepto", linea?.description || "—"],
    ["Tipo", motivo[inv.billing_reason] || inv.billing_reason || "—"],
    ["Factura", inv.number || "—"],
    ["Modo", inv.livemode ? "Real" : "Prueba"],
  ];
  const titulo = ok ? "Pago recibido" : "Pago fallido";
  const html = marco(ok ? "pago" : "fallido", `${titulo}${inv.livemode ? "" : " (prueba)"}`,
    ok ? "Stripe acaba de cobrar esta factura." : "Stripe no ha podido cobrar esta factura.", filas,
    /^https:\/\//.test(inv.hosted_invoice_url || "") ? inv.hosted_invoice_url : "");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: AVISO_FROM, to: [AVISO_TO],
        subject: `${titulo}: ${filas[0][1]} · ${(org?.name || inv.customer_name || inv.customer_email || "EcoPunto").slice(0, 60)}${inv.livemode ? "" : " (prueba)"}`,
        html, text: filas.map(([k, v]) => `${k}: ${v}`).join("\n"),
      }),
    });
    if (!r.ok) console.error("Resend", r.status, await r.text());
  } catch (e) { console.error("Resend", e); }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });
  const cuerpo = await req.text();
  if (!(await firmaOk(cuerpo, req.headers.get("stripe-signature")))) return new Response("Firma no válida", { status: 400 });
  // deno-lint-ignore no-explicit-any
  let ev: any;
  try { ev = JSON.parse(cuerpo); } catch { return new Response("JSON no válido", { status: 400 }); }
  const o = ev?.data?.object || {}, real = ev?.livemode !== false;
  try {
    if (ev.type === "checkout.session.completed") {
      const code = (o.client_reference_id || o.metadata?.org || "").toString().toUpperCase() || null;
      if (!real && !(code && PRUEBAS.includes(code))) { console.warn("Pago de prueba, sin activar nada:", ev.id, code); return new Response("ok (prueba)", { status: 200 }); }
      if (o.subscription) {
        const s = typeof o.subscription === "string" ? (await stripe(`subscriptions/${o.subscription}?expand[]=items.data.price.product`)) : o.subscription;
        if (s) await suscripcion(s, code, real);
        else await guardar(code, String(o.subscription), o.customer || null, planDe(null, o.metadata) || planDe({ unit_amount: o.amount_subtotal }), "active", null);
      } else if (code) {
        // Pago único (por ejemplo, un año pagado de una vez sin suscripción)
        const plan = planDe(null, o.metadata) || planDe({ unit_amount: o.amount_subtotal });
        const unAno = Math.floor(Date.now() / 1000) + 365 * 86400;
        await guardar(code, null, o.customer || null, plan, "active", unAno);
      }
    } else if (ev.type?.startsWith("customer.subscription.")) {
      await suscripcion(o, null, real);
    } else if (ev.type === "invoice.paid" || ev.type === "invoice.payment_failed") {
      await avisoPago(o, ev.type === "invoice.paid");
    }
  } catch (e) {
    // Organización desconocida: se contesta 200 para que Stripe no reintente sin fin, y queda en el registro.
    if (String(e).includes("no encontrada")) { console.warn("Pago sin organización:", ev.id, String(e)); return new Response("ok (sin organización)", { status: 200 }); }
    console.error(ev.id, e);
    return new Response("Error", { status: 500 });
  }
  return new Response("ok", { status: 200 });
});
