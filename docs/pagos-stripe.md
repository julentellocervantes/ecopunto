# Pagos con tarjeta (Stripe) · v43

EcoPunto cobra los planes Esencial y Empresa con **enlaces de pago de Stripe** (Payment Links): no hace falta servidor propio ni guardar tarjetas. Cuando alguien paga, Stripe avisa a la función `stripe-webhook` de Supabase y el plan queda guardado en la organización. La app lo lee al conectarse.

## 1. En Stripe (unos 15 minutos)

1. Crea la cuenta en <https://dashboard.stripe.com> y actívala con los datos fiscales.
2. **Productos** → crea «EcoPunto Esencial» y «EcoPunto Empresa». En cada uno, dos precios recurrentes:
   - Esencial: 29 €/mes y 290 €/año. Empresa: 79 €/mes y 790 €/año (dos meses gratis, como en la web).
   - En cada producto, en *Metadata*, añade `plan` = `esencial` o `empresa` (así el webhook sabe qué plan es aunque cambies los importes).
3. **Payment Links** → crea un enlace por precio (4 en total). Opciones recomendadas:
   - «Recopilar direcciones de facturación» y «Permitir a los clientes añadir su NIF».
   - Si quieres prueba gratuita en el pago, activa «Incluir un periodo de prueba».
4. **Configuración → Portal de clientes** → actívalo y copia el enlace de inicio de sesión (`https://billing.stripe.com/p/login/…`).
5. **Developers → Webhooks → Add endpoint**:
   - URL: `https://dzznmsfskcuzsteofvnj.supabase.co/functions/v1/stripe-webhook`
   - Eventos: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`.
   - Copia el *Signing secret* (`whsec_…`).
6. **Developers → API keys → Create restricted key** con permiso de lectura en *Subscriptions*, *Prices* y *Products*. Copia la clave (`rk_live_…`).

## 2. En Supabase

1. SQL Editor → ejecuta `supabase/v43_empresas.sql` (se puede ejecutar varias veces).
2. Edge Functions → Secrets: `STRIPE_WEBHOOK_SECRET` (el `whsec_…`) y `STRIPE_SECRET_KEY` (el `rk_live_…`).
3. Despliega la función: `supabase functions deploy stripe-webhook --no-verify-jwt`.

## 3. En el código

Pega los 4 enlaces y el del portal en:

- `web/web.js` → `PAGOS` (botón «Contratar ya con tarjeta» de cada plan; sigue a mensual o anual).
- `js/53-pagos.js` → `PAGOS_APP` (sección «Contratar ahora con tarjeta» de «Tu plan» y «Gestionar suscripción y facturas»).

Mientras estén vacíos, o si son de prueba (`https://buy.stripe.com/test_…`), nadie ve un botón de tarjeta: un enlace de prueba rechaza las tarjetas de verdad. En su lugar, la app y la web dejan pedir el plan con un formulario. Con enlaces reales, los botones aparecen solos.

## Cómo se asocia el pago a la organización

Desde la app, el enlace lleva `?client_reference_id=CÓDIGO` (el código de 8 letras de la organización). El webhook busca la organización por ese código y guarda el id de la suscripción; las renovaciones, impagos y cancelaciones llegan después con ese id.

Si alguien paga desde la web (sin código), el pago llega a Stripe sin organización: la función lo deja anotado en su registro y responde bien a Stripe. Asócialo a mano en el SQL Editor:

```sql
select public.ep_billing_set('CODIGO', 'sub_…', 'cus_…', 'empresa', 'active', null);
```

## Activar un plan sin tarjeta (factura o transferencia)

Un plan de pago solo vale si consta en la cuenta de la organización. Cuando llegue el dinero:

1. Busca el código de 8 letras en el correo de la petición («Contratar desde la app»). Si dice «Aún sin cuenta en la app», pídeles que la creen («Tu plan» › **Crear la cuenta**) y que te digan su código.
2. En Supabase → SQL Editor:

```sql
select public.ep_billing_set('CODIGO', null, null, 'empresa', 'active', null);
```

Vale `esencial`, `empresa` o `corporativo`. La app lo recoge al abrirse o al entrar en «Tu plan», en todos sus dispositivos. Para darlo de baja, lo mismo con `null, 'canceled'` en lugar de `'empresa', 'active'`.

## Qué ve la organización

- «Tu plan» dice «Pagado con tarjeta», la fecha de renovación y el enlace al portal (cambiar tarjeta, descargar facturas, cancelar).
- Si un cobro falla, aparece un aviso en la campana y en «Tu plan».
- Si cancela, la app vuelve al piloto terminado: se ve todo, y lo que no entra en el piloto pide contratar.

## Probar sin cobrar

Los botones con enlaces de prueba solo salen añadiendo `?pago=prueba` a la dirección: `…/ecopunto/?pago=prueba` en la app y `…/ecopunto/web/?pago=prueba#planes` en la web.

Usa el modo de prueba de Stripe (enlaces `https://buy.stripe.com/test_…`, tarjeta `4242 4242 4242 4242`) y un endpoint de webhook de prueba con su propio `whsec_…`.

Un pago de prueba no activa ningún plan, salvo en las organizaciones que pongas en el secreto `STRIPE_PRUEBAS` (sus códigos, separados por comas). Pon ahí solo la vuestra y quítala al terminar.
