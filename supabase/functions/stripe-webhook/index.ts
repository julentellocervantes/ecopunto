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
// Eventos que hay que activar en el endpoint: checkout.session.completed,
// customer.subscription.created, customer.subscription.updated, customer.subscription.deleted.
// Despliegue: supabase functions deploy stripe-webhook --no-verify-jwt

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WH_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET") || "";
const STRIPE_KEY = Deno.env.get("STRIPE_SECRET_KEY") || "";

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
async function suscripcion(s: any, code: string | null) {
  // Se vuelve a pedir a Stripe para no fiarse del evento (si hay clave)
  const fresca = (await stripe(`subscriptions/${s.id}?expand[]=items.data.price.product`)) || s;
  const precio: Precio | undefined = fresca.items?.data?.[0]?.price;
  const hasta = fresca.current_period_end || fresca.items?.data?.[0]?.current_period_end || fresca.trial_end || null;
  await guardar(code || fresca.metadata?.org || null, fresca.id, typeof fresca.customer === "string" ? fresca.customer : fresca.customer?.id || null,
    planDe(precio, fresca.metadata), estadoDe(fresca.status), hasta);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });
  const cuerpo = await req.text();
  if (!(await firmaOk(cuerpo, req.headers.get("stripe-signature")))) return new Response("Firma no válida", { status: 400 });
  // deno-lint-ignore no-explicit-any
  let ev: any;
  try { ev = JSON.parse(cuerpo); } catch { return new Response("JSON no válido", { status: 400 }); }
  const o = ev?.data?.object || {};
  try {
    if (ev.type === "checkout.session.completed") {
      const code = (o.client_reference_id || o.metadata?.org || "").toString().toUpperCase() || null;
      if (o.subscription) {
        const s = typeof o.subscription === "string" ? (await stripe(`subscriptions/${o.subscription}?expand[]=items.data.price.product`)) : o.subscription;
        if (s) await suscripcion(s, code);
        else await guardar(code, String(o.subscription), o.customer || null, planDe(null, o.metadata) || planDe({ unit_amount: o.amount_subtotal }), "active", null);
      } else if (code) {
        // Pago único (por ejemplo, un año pagado de una vez sin suscripción)
        const plan = planDe(null, o.metadata) || planDe({ unit_amount: o.amount_subtotal });
        const unAno = Math.floor(Date.now() / 1000) + 365 * 86400;
        await guardar(code, null, o.customer || null, plan, "active", unAno);
      }
    } else if (ev.type?.startsWith("customer.subscription.")) {
      await suscripcion(o, null);
    }
  } catch (e) {
    // Organización desconocida: se contesta 200 para que Stripe no reintente sin fin, y queda en el registro.
    if (String(e).includes("no encontrada")) { console.warn("Pago sin organización:", ev.id, String(e)); return new Response("ok (sin organización)", { status: 200 }); }
    console.error(ev.id, e);
    return new Response("Error", { status: 500 });
  }
  return new Response("ok", { status: 200 });
});
