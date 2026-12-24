# Que cualquier empresa pueda crear su cuenta (correo de confirmación)

**Hecho el 24 de diciembre de 2026**: los correos de las cuentas salen de `ecopunto.work@gmail.com`. Esta guía queda por si hay que cambiar la contraseña o repetirlo.

**Por qué hace falta.** Al crear una organización, Supabase manda un correo para confirmar la cuenta. Con el servidor de correo que trae de serie **solo se lo envía a los miembros de vuestro equipo de Supabase**: a cualquier otra persona le devuelve «Email address not authorized» y no puede entrar.

**Cómo se arregla.** Diciéndole a Supabase que use otro servidor de correo. No hace falta dominio propio: sirve la cuenta de Gmail de EcoPunto. Son unos 10 minutos, una sola vez, desde el ordenador.

## 1. Contraseña de aplicación en Google

1. Entra con la cuenta de EcoPunto (`ecopunto.work@gmail.com`) en <https://myaccount.google.com/security> y activa la **verificación en dos pasos** si no lo está.
2. Abre <https://myaccount.google.com/apppasswords>, escribe «EcoPunto Supabase» y pulsa **Crear**.
3. Copia las 16 letras que salen (sin espacios). Solo se ven una vez. No las pegues en un chat ni las subas al repositorio: van directas al paso 2.

## 2. Servidor de correo en Supabase

1. Abre [Authentication → SMTP settings](https://supabase.com/dashboard/project/dzznmsfskcuzsteofvnj/auth/smtp) y activa **Enable custom SMTP**.
2. Rellena:

   | Campo | Valor |
   |---|---|
   | Sender email | `ecopunto.work@gmail.com` |
   | Sender name | `EcoPunto` |
   | Host | `smtp.gmail.com` |
   | Port | `465` (si no conecta, `587`) |
   | Username | `ecopunto.work@gmail.com` |
   | Password | las 16 letras del paso 1 |

3. Guarda.

## 3. A dónde vuelve el enlace del correo

En [Authentication → URL configuration](https://supabase.com/dashboard/project/dzznmsfskcuzsteofvnj/auth/url-configuration), comprueba que **Site URL** es `https://julentellocervantes.github.io/ecopunto/` y que esa dirección con `**` al final está en **Redirect URLs**.

## 4. Probarlo

Con un correo que **no** sea de vuestro equipo de Supabase: abre la app en una ventana privada → **Pedir el piloto gratis** → rellena los datos (gasta el piloto de ese NIF; se libera con `select public.ep_pilot_libera('NIF');`) → debe llegar el correo y, al pulsar el enlace, la organización queda creada. Mira también la carpeta de spam.

## 5. Ponerlo en la privacidad

Hecho: Google está en `legal/encargo-tratamiento.html` (apartado 5) y en `legal/privacidad.html` (apartado 3).

## Límites

- Supabase pone un tope de **30 correos por hora** al activar un servidor propio. Se cambia en [Rate limits](https://supabase.com/dashboard/project/dzznmsfskcuzsteofvnj/auth/rate-limits).
- Gmail deja enviar unos **500 correos al día** y siempre sale como remitente la propia cuenta de Gmail.
- Cuando haya dominio propio, lo suyo es pasar a un servicio de envío (Resend, Brevo…) con una dirección como `hola@vuestrodominio`: menos correos en spam.

## Si deja de funcionar

La app no deja a la empresa sin salida: si el correo no se puede enviar, guarda la petición con sus datos y os llega el aviso de siempre a `ecopunto.work@gmail.com` para crearle la organización a mano.

Fuentes: [Supabase, «Send emails with custom SMTP»](https://supabase.com/docs/guides/auth/auth-smtp) · [límites de Gmail](https://nodemailer.com/guides/using-gmail).
