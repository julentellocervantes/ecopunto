# Dominio propio (preparado, sin publicar)

**No fusionar esta rama hasta que el dominio exista y Cloudflare Pages lo sirva**: en cuanto se publica,
la dirección de github.io manda a todo el mundo al dominio nuevo.

Dominio previsto: `ecopunto.eu` (web) y `app.ecopunto.eu` (app). Para usar otro, cambiar `APP` y `WEB`
en `js/00-dominio.js` y las direcciones de `index.html`, `impacto.html`, `web/index.html` y `docs/kit-piloto/`.

## Pasos
1. Comprar el dominio (p. ej. en DonDominio; `ecopunto.es` y `ecopunto.com` no están libres).
2. Crear cuenta gratis en Cloudflare, «Add a domain» y poner en el registrador los 2 servidores DNS que da Cloudflare.
3. Cloudflare → Workers & Pages → Create → Pages → conectar el repositorio. Comando de compilación
   `sh scripts/construir.sh`, carpeta de salida `dist`. Rama de producción `main`.
4. En el proyecto de Pages → Custom domains: añadir `ecopunto.eu`, `www.ecopunto.eu` y `app.ecopunto.eu`.
5. Probar en `*.pages.dev` y en los dominios. Después fusionar esta rama.
6. Resend: añadir el dominio y poner `AVISO_FROM` (p. ej. `EcoPunto <avisos@ecopunto.eu>`) en los secretos de Supabase.
7. Stripe: en el panel, nombre/URL de la empresa al dominio nuevo (los enlaces de pago no apuntan a github.io).

## Cómo funciona
- `_worker.js`: en el dominio principal sirve `web/` en la raíz; en `app.` sirve la app; `?t=` y `?org=` (QR) van a `app.`.
- `js/00-dominio.js`: en github.io lleva a la misma ruta del dominio nuevo y, la primera vez, se lleva los datos
  del dispositivo en `#migrar=…` (comprimidos; no pasan por ningún servidor). En el dominio nuevo solo se guardan
  si ese dispositivo aún no tenía datos allí. Las direcciones github.io guardadas en los ajustes se cambian por la nueva.
- GitHub Pages debe seguir activo como puente mientras haya etiquetas QR antiguas impresas
  (si el repositorio pasa a privado, GitHub Pages gratis deja de funcionar).
