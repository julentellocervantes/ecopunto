# Correos de las cuentas

Se generan con `node scripts/correos.js` (no editar los `.html` a mano) y se pegan en [Authentication → Emails](https://supabase.com/dashboard/project/dzznmsfskcuzsteofvnj/auth/templates). Las imágenes se cargan desde la web, así que **primero se publica y después se pegan**.

| Plantilla de Supabase | Archivo | Asunto |
|---|---|---|
| Confirm sign up | `confirmar.html` | Confirma tu correo para entrar en EcoPunto |
| Reset password | `contrasena.html` | Cambia tu contraseña de EcoPunto |
| Password changed (Security) | `cambiada.html` | Tu contraseña de EcoPunto ha cambiado |

No añadir el nombre ni la empresa de quien se registra: cualquiera podría usar el formulario para mandar su texto a otra persona.

Sobre el spam: un texto propio en español, con remitente y enlaces claros, ayuda, pero el correo sale de una cuenta gratuita de Gmail y nada garantiza la bandeja de entrada. La solución completa es un dominio propio con SPF, DKIM y DMARC en un servicio de envío.
