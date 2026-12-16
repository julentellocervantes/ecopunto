# EcoPunto

App de reciclaje para **centros educativos, empresas y oficinas**. Creada por Rostyslav Dariichuk y Julen Tello. Todas las mejoras viven en esta misma app.

## Qué hace

- **¿Dónde va?** Busca un residuo (entiende erratas y objetos de oficina) o hazle una **foto**. Pregunta si «cristal» es una botella o un vaso o ventana.
- **Productos por código de barras.** Escanéalo con la cámara, hazle una foto o escribe su número: la app busca el producto en [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts y Open Products Facts (bases abiertas, sin clave) y dice a qué contenedor va cada parte del envase, qué se puede aprovechar, su Nutri-Score e impacto ambiental. El mismo botón lee los QR de los contenedores.
- **Equipos.** Te dice si reparar, reutilizar o reciclar un aparato, y lleva un **inventario RAEE** con borrado de datos (NIST SP 800-88) y **certificado PDF**.
- **Anotar.** Con báscula, o sin ella: calcula los kilos por bolsas o cubos y lo marca como estimado.
- **QR en cada contenedor.** Se escanea al vaciarlo y se registra en dos toques.
- **Balance.** Objetivo mensual, gráficos, liga de grupos, logros, **CO2 evitado** con equivalencias, informe PDF y CSV.
- **Instalable y sin conexión.** Funciona como app en el móvil y sin internet.
- **Datos compartidos (opcional).** Con un código de 6 letras, todos los móviles de la organización suman en la misma liga e informe (Supabase).

## Diseño

Identidad de «punto limpio de cartón»: fondo de cartón kraft, etiquetas de papel pegadas encima, letra de plantilla (la que se pinta en contenedores y cajas) y los colores reales de los contenedores como único sistema de color. La barra de navegación es una fila de contenedores: el de la sección abierta levanta la tapa. En el inicio, un cubo se llena según la meta del mes.

Tipografías incluidas en `fonts/` (no dependen de internet): Big Shoulders Stencil y Atkinson Hyperlegible Next, ambas con licencia SIL Open Font License 1.1.

## Personalizar

Ajustes → **Organización, contenedores y QR**:

1. Tipo (centro educativo, empresa u oficina, otro), nombre y cómo llamáis a cada grupo (clase, departamento, equipo…).
2. Zonas y grupos.
3. Tipos de residuo que recogéis, dónde va cada uno y quién lo vacía.
4. Factores de CO2. La electrónica reutilizada cuenta 20 kg de CO2 por kilo por defecto (fabricar un portátil nuevo emite unos 200-300 kg). Si preferís una cifra más prudente, cambiadla aquí.
5. Contenedores con QR: los dais de alta e imprimís las etiquetas (6 por A4).
6. Un QR o enlace copia la misma configuración en otros móviles.

## Compartir datos entre dispositivos

Sin servidor, cada móvil guarda sus propios registros. Para que toda la organización comparta liga e informe, sigue [supabase/LEEME_conectar_Supabase.md](supabase/LEEME_conectar_Supabase.md) (unos 10 minutos, plan gratuito). Con una organización conectada, el nombre, los grupos y las zonas los cambia un responsable en Ajustes → Responsables. El inventario de equipos sigue guardándose en cada dispositivo.

## Publicación

La app es estática (sin compilación) y se publica con GitHub Pages desde la rama `main`, que es la principal y siempre tiene la última versión: **https://julentellocervantes.github.io/ecopunto/**

Cada cambio entra en `main` con un pull request y GitHub Pages lo publica en uno o dos minutos. La app pide la página a la red cada vez que se abre, así que el enlace muestra siempre la última versión. Sin conexión, usa la copia guardada. Si cambias archivos de `vendor/`, `fonts/` o `icons/`, sube `VERSION` en `sw.js`.

## Licencias de terceros

Big Shoulders Stencil y Atkinson Hyperlegible Next (SIL OFL 1.1), jsPDF (MIT), qrcode-generator de Kazuhiko Arase (MIT), jsQR (Apache 2.0, `vendor/LICENSE-jsQR.txt`), supabase-js (MIT, `vendor/LICENSE-supabase-js.txt`), ZXing para JavaScript 0.23.0 (Apache 2.0, `vendor/LICENSE-zxing.txt`), que lee códigos de barras donde el navegador no trae lector propio (iPhone, Firefox). Datos de productos de Open Food Facts y sus bases hermanas (ODbL). La clasificación por foto descarga el modelo CLIP (transformers.js) la primera vez que se usa.

## Espacios e Inicio con widgets (v5)

- Toca el logo de EcoPunto para cambiar de espacio: **Personal** (solo para ti) o cada **organización** (centro, empresa, oficina, demo). Cada espacio guarda sus propios datos en el dispositivo; "main" conserva los datos de versiones anteriores.
- El Inicio es una rejilla de widgets que se pueden mover y ocultar con **Personalizar** (se guarda por espacio).
- Solo en organización: liga del mes, participación (quién falta por anotar y recordatorio), avisos que necesitan atención, código para invitar y **modo pantalla** para una tele.
- Solo en Personal: racha semanal y reto de la semana.
- v5.1: en ordenador cada sección cabe en la pantalla sin bajar (el Inicio es un tablero con páginas: flechas, puntos, rueda del ratón o RePág/AvPág). Los widgets se mueven manteniéndolos pulsados y arrastrando (también en el móvil).
- v5.2: en ordenador no hay barras de desplazamiento: los widgets crecen hasta que cabe su contenido, las listas largas van por páginas dentro de su tarjeta y los desplegables que no caben se abren encima. Empresa: pestaña **Gestores** en Balance (archivo cronológico de entregas a gestor autorizado con n.º de documento y CSV para auditoría, cifras de la empresa: personas, €/kg) y widgets **Próximas recogidas** y **Ahorro estimado**.

## v5.7 · Móvil legible

- El ajuste de pantalla ya no encoge la app en móviles (antes bajaba la letra hasta un 84 % según el alto). Solo puede agrandarla un poco en pantallas anchas.
- Letra mínima en textos pequeños de widgets, Balance y Ajustes; los títulos de los widgets pasan a dos líneas en vez de cortarse.
- Anotar en móvil: 4 tipos por fila (3 en pantallas muy estrechas) con nombres completos, kilos y selects a ancho completo.
- Tablet: los widgets grandes ocupan todo el ancho. Los contenidos dejan sitio para el botón flotante.
- Los controles segmentados nuevos quedan solo en Ajustes (en Anotar y Equipos aplastaban las listas).

## v5.6 · Ajustes rediseñados y temas

- **Ajustes** como panel lateral (hoja inferior en móvil) con tarjetas: Apariencia, Herramientas, Organización compartida y Datos y privacidad.
- Las opciones son filas con icono, título, descripción y flecha; los desplegables también. Los selectores (tamaño de texto, animaciones…) son controles segmentados.
- **Galería de temas**: Automático, Cartón, Grafito, Noche, Bosque, Océano, Arena, Lavanda, Coral, Medianoche y Alto contraste. Se guarda por espacio y se aplica al instante, también al abrir la app.

## v5.5 · Bienvenida, logo y modo pantalla

- **Pantalla de bienvenida** con el logo animado (y el nombre de la organización). Al tocarla se difumina y desaparece suavemente. Sale una vez por sesión.
- **Logo nuevo**: tres flechas de reciclaje girando alrededor de un punto verde, y "Eco" en verde.
- **Modo pantalla** ahora está junto a Ajustes en modo organización y se ha rediseñado para la tele: reloj y fecha, anillo de meta, kilos de hoy, CO2 evitado, liga animada, gráfico de 6 meses, últimas recogidas, consejo y QR para unirse.
- **Widgets sin cortes**: el tablero se vuelve a medir cuando terminan de cargar letras e iconos, y las tarjetas del Balance se reducen lo necesario para que se vea todo.

## v5.4 · Más a la vista e informe renovado

- Nuevos widgets en el Inicio: **Lo que puedes hacer** (atajos a escanear, foto, equipos, informe, gestores, modo pantalla o logros), **Este mes** (reparto por tipo y comparación con el mes anterior), **Informe del mes** (descarga en un toque) y **Equipos** (inventario y borrados pendientes, en organización).
- Widgets más claros: predominan el blanco y el gris; el color queda en los detalles.
- El nombre de la empresa del fondo se mueve más despacio y se ve menos.
- Informe PDF y vista previa con nuevo diseño: cabecera oscura con verde, tarjetas de cifras, barra de reparto por tipo, gráfico mensual y tablas más limpias.
- Fuera las referencias a ATECA y a la hackatón; quedan los creadores.

## v5.3 · Anotar en el centro

- **Anotar recogida** es ahora el widget principal del Inicio: tipos grandes, kilos con − / + y atajos, departamento y zona (en organización), botón de QR, contador de hoy y últimos registros. Se guarda con un toque y una animación.
- Botón flotante **+ Anotar** en Equipos y Balance que abre una ventana rápida con el mismo formulario.
- **Modo organización** con fondo en blancos, grises y negros con toques verdes (también en oscuro) y el nombre de la empresa desplazándose en el fondo con poca opacidad (se detiene con "reducir movimiento").
- Widgets rediseñados: esquinas redondeadas, iconos en color, número con degradado, brillo en el botón de guardar.
