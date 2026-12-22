# EcoPunto compartido: cómo conectarlo a Supabase

Archivo del servidor: `ecopunto_supabase.sql` (tablas, permisos y funciones). Si ya habías ejecutado una versión anterior, vuelve a ejecutarlo entero: añade el tipo «bombillas» y la marca de peso estimado (registros hechos con QR o por bolsas) sin borrar nada.

## Qué cambia

- **Sin conexión configurada, la app funciona igual que antes**: los datos se guardan solo en ese dispositivo.
- **Organización**: puede ser un centro educativo, una empresa, una oficina u otro tipo. Cada una tiene su nombre, sus grupos (clases, departamentos, equipos...), sus zonas y su objetivo mensual. Todo se edita desde Ajustes.
- **Código de organización** (6 letras, p. ej. `K7P3QX`): quien lo escribe en Ajustes ve y registra los datos de todos. Liga, gráficos, informe PDF y CSV pasan a ser de toda la organización.
- **Responsables**: entran con email y contraseña. Son los únicos que pueden borrar registros, cambiar el objetivo y editar grupos y zonas. El resto solo necesita el código, sin cuenta.
- **Sin conexión**: si falla internet, el registro se guarda en el dispositivo y se envía solo al volver.

## Pasos (unos 10 minutos)

1. En [supabase.com/dashboard](https://supabase.com/dashboard), crea un proyecto (plan Free, región Frankfurt `eu-central-1`). El plan gratis permite 2 proyectos activos.
2. Abre **SQL Editor → New query**, pega todo `ecopunto_supabase.sql` y pulsa **Run**. Puedes volver a ejecutarlo sin problema.
3. En **Project Settings → API** copia la **URL del proyecto** y la **clave publishable** (`sb_publishable_...`, o la `anon` antigua). Nunca uses la `service_role` / `secret`.
4. Opción A: abre la app con `?servidor=1` al final de la dirección, ve a **Ajustes → Organización → Conexión con el servidor**, pega las dos cosas y pulsa Guardar. Hay que hacerlo una vez en cada dispositivo.
   Opción B (mejor para repartirla): edita `index.html`, busca `const SB_URL="",SB_KEY="";` y pon ahí los dos valores. Así nadie tiene que configurarlo.
5. En **Ajustes → Responsables**, pulsa **Crear cuenta** con tu email. Supabase envía un correo de confirmación por defecto; confírmalo y pulsa **Entrar**.
6. Rellena "Crear una organización nueva": elige el tipo (centro, empresa, oficina), el nombre, los grupos y las zonas, y pulsa **Crear organización**. Te da dos códigos:
   - **Código para todos**: compártelo con el alumnado o la plantilla.
   - **Código de responsable**: solo para otros responsables. Se lo das, crean su cuenta y lo escriben en "Unirme".
7. En los demás dispositivos: **Ajustes → Código de la organización → Conectar**.

## Seguridad (lo que hay y lo que falta)

- Las tablas tienen RLS activado y **ninguna política**: el navegador no puede leerlas ni escribirlas directamente. Todo pasa por funciones `ep_*` que comprueban el código y si eres responsable.
- Se validan el tipo de residuo, los kilos (entre 0 y 10.000), y que el grupo y la zona existan. Hay un tope de 300 registros por hora y organización.
- El código público lo puede usar cualquiera que lo tenga, así que alguien de fuera podría meter registros falsos. Los responsables pueden borrarlos. Si hace falta más control, el siguiente paso sería cambiar el código desde Ajustes o pedir cuenta también para registrar.
- No se guardan datos personales del alumnado: solo grupo, zona, tipo y kilos.

## Lo que he probado

- El SQL, en un Postgres 16 local con los roles de Supabase simulados: crear organización, añadir, evitar duplicados, rechazar grupos o kilos no válidos, impedir que alguien sin permiso borre o cambie la configuración, unirse como responsable y volver a ejecutar el script.
- El HTML, en Chrome: el modo local igual que antes, crear una organización de tipo empresa, registrar, registrar sin conexión y que se envíe al volver, borrar como responsable, la vista sin permisos de responsable, renombrar los grupos, el CSV y el informe. Una prueba usó la librería real `supabase-js` 2.49.4 contra respuestas simuladas.
- **Sin probar**: contra un proyecto real de Supabase, porque todavía no se ha creado ninguno.
