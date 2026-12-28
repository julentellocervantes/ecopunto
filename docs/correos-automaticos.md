# Avisos y resúmenes por correo

La campana solo se ve con la app abierta. Desde la v59, EcoPunto escribe a quien lleva la organización:

| Correo | Cuándo | Qué lleva |
|---|---|---|
| Contenedor lleno, roto o mal separado | En un cuarto de hora desde que alguien lo avisa con el QR, de 7 a 22 h. Uno por hora como mucho | El contenedor y la zona |
| Avisos del día | A partir de las 8, si hay algo nuevo | Contenedores por vaciar, residuos peligrosos cerca de los 6 meses, contratos, auditoría, memoria anual y plan contra el desperdicio |
| Resumen de la semana | Los lunes a partir de las 8 | Primero, lo urgente. Después, lo separado, el objetivo y las próximas fechas |
| Resumen del mes | El día 1 | Lo mismo, del mes anterior |

- Cada aviso se manda **una sola vez** a cada persona.
- Les llegan de serie a los **responsables**. Quien tiene papel de **dirección** los activa si quiere. Cada uno elige en **Ajustes → Correos de EcoPunto**, y cada correo lleva su enlace para darse de baja.
- Con el piloto acabado o sin plan no se manda nada. Tras un mes sin anotar, tampoco.
- Si el mismo día tocan avisos y resumen, llega **un solo correo**: el resumen, con los avisos nuevos dentro.
- El botón del aviso de un contenedor abre **ese contenedor**, listo para anotar que está vaciado.
- El **primer correo** de cada persona explica qué es, dónde se elige y qué hacer si ha caído en spam.
- Van solo en castellano.

## Ponerlo en marcha

Una sola vez y en este orden.

1. **Contraseña de aplicación.** Con la cuenta `ecopunto.work@gmail.com`, abre <https://myaccount.google.com/apppasswords>, escribe «EcoPunto avisos» y pulsa **Crear**. Copia las 16 letras: solo se ven una vez. No sirve recuperar la de los correos de las cuentas, pero puede haber varias a la vez.
2. **Guardarla en Supabase.** En [Edge Functions → Secrets](https://supabase.com/dashboard/project/dzznmsfskcuzsteofvnj/functions/secrets), añade `GMAIL_CLAVE` con esas letras. No la pegues en un chat ni en el repositorio.
3. **Publicar la app** (las imágenes de los correos se cargan de la web).
4. **Desplegar la función** `supabase/functions/correo-avisos` con sus cinco archivos y la comprobación de JWT desactivada, como `aviso-peticion`.
5. **Aplicar** `supabase/v59_correos.sql`. Desde ese momento, cada cuarto de hora se mira si hay algo que mandar.
6. **Probarlo.** En la app, con cuenta de responsable: **Ajustes → Correos de EcoPunto → Enviarme un resumen ahora**.

Para pararlo todo: `select cron.unschedule('ecopunto-correos');`. Vuelve al ejecutar otra vez el SQL.

## Límites

- Gmail deja enviar unos 500 correos al día, contando los de las cuentas. A los 400 estos se paran y siguen al día siguiente.
- Salen de una cuenta gratuita de Gmail: alguno puede acabar en spam. Con dominio propio, lo suyo es pasar a un servicio de envío.
- Supabase tiene cerrados los puertos 25 y 587, por eso se usa el 465.

## Si algo no llega

En [los registros de la función](https://supabase.com/dashboard/project/dzznmsfskcuzsteofvnj/functions/correo-avisos/logs): «Falta GMAIL_CLAVE» es el paso 2 e «Invalid login», una contraseña mal copiada o borrada en Google. Lo que falla queda pendiente y se reintenta.

## Para cambiarlo

- `calculo.mjs` repite las reglas de la app, porque el correo sale con ella cerrada. `tests/v59-correos.spec.js` compara las dos con 60 organizaciones al azar: si cambia una y no la otra, falla.
- `datos.mjs` lo escribe `node scripts/correo-datos.js` a partir de la app.
- El aspecto está en `correo.mjs`, y las imágenes, en `scripts/imagen3d/escenas.js`.
- De lo que escribe quien avisa con el QR no pasa nada al correo: el código está a la vista de cualquiera.
