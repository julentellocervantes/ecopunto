# Supabase: que no se pause, copias de seguridad y aviso de errores

EcoPunto usa el plan **gratuito** de Supabase (proyecto `dzznmsfskcuzsteofvnj`, región París). Para que sea fiable sin pagar hay tres piezas.

## 1. Supabase despierto (ya funciona, sin hacer nada)
Supabase pausa los proyectos gratis tras 7 días sin uso. La tarea `.github/workflows/supabase-despierto.yml` hace una consulta mínima (`ep_ping`) cada 3 días con la clave pública.

- Ver que va bien: GitHub → **Actions** → «Supabase despierto». Se puede lanzar a mano con **Run workflow**.
- Ojo: GitHub desactiva las tareas programadas de un repositorio público tras **60 días sin commits**. Si pasa, sale un aviso en Actions: pulsa «Enable workflow».
- Si un día el proyecto aparece pausado: supabase.com → proyecto → **Restore**. Los datos no se pierden.

## 2. Copia de seguridad diaria (necesita 2 secretos)
La tarea `.github/workflows/copia-seguridad.yml` vuelca cada día la base de datos (datos de la app y cuentas de responsables), la **cifra con AES-256** y la guarda 30 días como artefacto de la ejecución. Como el repositorio es público, nunca se guarda sin cifrar y nunca se sube al repositorio.

**Qué tienes que hacer una vez (5 minutos, desde un ordenador):**
1. En Supabase: proyecto → botón **Connect** (arriba) → pestaña **Session pooler** → copia la «URI». Es como `postgresql://postgres.dzznmsfskcuzsteofvnj:[YOUR-PASSWORD]@aws-0-eu-west-3.pooler.supabase.com:5432/postgres`.
   - Cambia `[YOUR-PASSWORD]` por la contraseña de la base de datos. Si no la recuerdas: Project Settings → Database → **Reset database password** (no borra datos).
   - Usa la de «Session pooler», no la «Direct connection»: GitHub no llega a la directa.
2. Inventa una contraseña larga para cifrar las copias (mínimo 12 caracteres) y guárdala en tu gestor de contraseñas. **Sin ella las copias no se pueden abrir.**
3. En GitHub: repositorio `ecopunto` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   - `SUPABASE_DB_URL` = la URI del paso 1.
   - `BACKUP_PASSWORD` = la contraseña del paso 2.
4. Actions → «Copia de seguridad» → **Run workflow** para probarla. Debe salir en verde con un archivo en **Artifacts**.

Mientras falten los secretos, la tarea no hace nada y lo avisa en amarillo (no falla).

**Restaurar una copia:**
```bash
gpg --decrypt ecopunto-2026-12-17.sql.gz.gpg | gunzip > copia.sql   # pide BACKUP_PASSWORD
psql "<URI del Session pooler>" -f copia.sql                          # mejor sobre un proyecto nuevo y vacío
```

## 3. Aviso de errores (gratis, sin cuentas nuevas)
`js/00-errores.js` se carga antes que el resto de la app, en la web y en el panel. Si algo falla en JavaScript en un móvil o un ordenador, manda un aviso corto a Supabase (`ep_log_error`): mensaje, archivo, línea, página sin parámetros, navegador y versión. **No envía datos personales** ni lo que se ha anotado. Máximo 10 avisos por visita; el mismo error en 24 h solo suma una vez más; se guardan 90 días.

- Verlos: `admin.html` → **Errores de la app** (solo responsables, solo los de su organización).
- Los errores sin organización (web de presentación, antes de crear una) se ven en Supabase → Table editor → `client_errors`.
- En `localhost` no se envía nada (para las pruebas). Para no enviar desde un dispositivo: `localStorage.ep_noerr = "true"`.
- Necesita `supabase/v13_errores.sql` aplicado en Supabase. Mientras no lo esté, la app sigue funcionando igual y el panel dice «Falta actualizar el servidor».

Si más adelante se quiere Sentry (plan gratis, avisos por email y agrupación más fina), basta con crear la cuenta y cambiar la función `report` de `js/00-errores.js` por `Sentry.captureException`.
