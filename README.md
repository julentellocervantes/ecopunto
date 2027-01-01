# EcoPunto

App de residuos para **empresas** (hoteles, hostelería, comercios, oficinas, talleres): mide los residuos, la trazabilidad de los equipos y el CO2 evitado, y lo deja listo para un informe o una auditoría. Creada por Rostyslav Dariichuk y Julen Tello. Todas las mejoras viven en esta misma app.

## Qué hace

- **¿Dónde va?** Busca un residuo (entiende erratas y objetos de oficina) o hazle una **foto**. Pregunta si «cristal» es una botella o un vaso o ventana.
- **Productos por código de barras.** Escanéalo con la cámara, hazle una foto o escribe su número: la app busca el producto en [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts y Open Products Facts (bases abiertas, sin clave) y dice a qué contenedor va cada parte del envase, qué se puede aprovechar, su Nutri-Score e impacto ambiental. El mismo botón lee los QR de los contenedores.
- **Equipos.** Te dice si reparar, reutilizar o reciclar un aparato, y lleva un **inventario RAEE** con borrado de datos (NIST SP 800-88) y **certificado PDF**.
- **Anotar.** Con báscula, o sin ella: calcula los kilos por bolsas o cubos y lo marca como estimado.
- **QR en cada contenedor.** Al terminar el alta ya están creados, con sus etiquetas listas para imprimir. Se escanea al vaciarlo y se registra en dos toques.
- **Balance.** Objetivo mensual, gráficos, liga de grupos, **CO2 evitado** con equivalencias, informe PDF y CSV.
- **Carpeta de auditoría.** Lo que hay que poder enseñar sobre los residuos, con su norma y lo que falta, listo para descargar.
- **Instalable y sin conexión.** Funciona como app en el móvil y sin internet.
- **Datos compartidos.** Con un código de 8 letras, todos los móviles de la organización suman en la misma liga e informe (Supabase).

## Diseño

Identidad de «punto limpio de cartón»: fondo de cartón kraft, etiquetas de papel pegadas encima, letra de plantilla (la que se pinta en contenedores y cajas) y los colores reales de los contenedores como único sistema de color. La barra de navegación es una fila de contenedores: el de la sección abierta levanta la tapa. En el inicio, un cubo se llena según la meta del mes.

Tipografías incluidas en `fonts/` (no dependen de internet): Big Shoulders Stencil y Atkinson Hyperlegible Next, ambas con licencia SIL Open Font License 1.1.

## Personalizar

Ajustes → **Organización, contenedores y QR**:

1. Nombre, tipo de negocio y cómo llamáis a cada grupo (departamento, equipo, turno…).
2. Zonas y grupos.
3. Tipos de residuo que recogéis (también por su código LER), dónde va cada uno y quién lo vacía.
4. Factores de CO2. La electrónica reutilizada cuenta 20 kg de CO2 por kilo por defecto (fabricar un portátil nuevo emite unos 200-300 kg). Si preferís una cifra más prudente, cambiadla aquí.
5. Contenedores con QR: quedan creados al terminar el alta, uno por residuo. Las etiquetas (4 por A4) se imprimen o se guardan en PDF.
6. Un QR o enlace copia la misma configuración en otros móviles.

## v60 · Repaso general: errores y velocidad

- **Kilos con punto**: «1.200» se guardaba como 1,2 kg. Ahora la app pregunta si son 1200 o 1,2 al anotar, al corregir, con el QR, en los equipos y al cerrar el día (`kgRaw` y `kgMal` en `js/01-base.js`). En las entregas al gestor son 1200, como al importar.
- **La app se abre antes**: mientras cargan los archivos, Inicio se coloca una vez y no decenas (`tbEspera` en `js/24-tablero.js`), y desde la segunda apertura los archivos de la misma versión salen de la copia guardada, sin preguntar por ellos a la red (`sw.js`). Por eso **todo cambio publicado necesita versión nueva**: `node scripts/version.js`.
- **Textos legales**: daban un error en cada movimiento del pie; les faltaba `js/vida3d.js`.
- **CSV de datos**: un residuo con coma en el nombre descolocaba las columnas.
- Las pruebas ya no llegan al Supabase de verdad. Pruebas en `tests/v60-repaso.spec.js`.

## v59 · Avisos y resúmenes por correo

- **Los avisos llegan solos.** Un contenedor lleno se avisa en un cuarto de hora; los plazos de la carpeta y lo que toca vaciar, por la mañana. Cada cosa, una sola vez.
- **Resumen de la semana y del mes**, corto: primero lo urgente; después, lo separado, el objetivo y las próximas fechas.
- **Del correo al contenedor**: el botón del aviso lo abre listo para anotarlo. El primer correo de cada persona se presenta.
- **Cada persona elige los suyos** en Ajustes → Correos de EcoPunto, y puede pedir uno de muestra. Cada correo lleva su enlace de baja (`correos.html`).
- Arreglado: un contenedor avisado como lleno sin ninguna recogida anotada cortaba la lista de la campana.
- Los manda `supabase/functions/correo-avisos` con `supabase/v59_correos.sql`. Puesta en marcha en `docs/correos-automaticos.md`; pantalla en `js/87-correos.js`; pruebas en `tests/v59-correos.spec.js` y `supabase/pruebas/v59_correos.sql`.

## v58.5 · La barra de arriba

- **En el móvil y la tableta manda el nombre de la organización**: tiene todo el ancho en vez de cortarse a las cuatro letras. «EcoPunto» queda encima, más pequeño, y el logo de la empresa, si lo hay, ocupa el sitio del símbolo.
- **Fuera el botón del punto verde.** Que hay conexión no se señala; si se pierde, sale «Sin conexión» encima del nombre.
- Deja de ser negra: papel y raya de tinta como el menú de abajo, con la campana dibujada en una tecla con canto. Llega a los dos bordes también en la tableta, y la franja de la hora y la batería se pide del mismo color (`theme-color`).
- Está en `css/barra.css` y `js/86-barra.js`. Pruebas en `tests/v58-barra.spec.js`.

## v58.4 · Una entrada en 3D y una web más corta

- **La entrada de la app** es la calle en 3D: un hotel, un bar, una tienda, una oficina y un taller, uno detrás de otro, cada uno con sus contenedores. El cielo es el de la hora que es. Está en `js/85-entrada.js` y `css/entrada.css`, con la escena de `js/acera3d.js` (opción nueva `izq`: sitio libre para un texto). Sin tarjeta gráfica quedan los contenedores dibujados, y con el alta abierta se para.
- **«Entrar» y «Pedir el piloto»** explican debajo, en una línea, para quién son. Sobra el apartado «Cómo se entra».
- **La web** no repite vídeos: el recorrido enseña cinco y «Así se ve por dentro», otros cuatro. Se han borrado `alta`, `escritorio` y `mapa`. En el móvil y la tableta, el recorrido tiene menos desplazamiento.
- **Planes:** cada tarjeta lleva solo lo que decide. El detalle va en la tabla, justo debajo, y la calculadora se abre al tocarla (o con un enlace a `#calcula`).
- El enlace «Qué es EcoPunto» sale en los cuatro idiomas.

## v58.3 · El mapa gira en Inicio y el modo pantalla, fiable en móviles y tabletas

- Corregido: en la v58.2 el edificio del modo pantalla desaparecía al refrescarse los datos. La maqueta vigilaba si estaba a la vista mirando la caja en la que nació, que se sustituye en cada refresco. Ahora se muda con `V.mira()` (js/25a-maqueta3d.js), que cambia también lo que vigila.
- Si el móvil le quita el lienzo a la maqueta (al bloquearlo o cambiar de app) y no lo devuelve, se monta otra (`o.pierde`).
- Inicio: la maqueta de la tarjeta gira sola (`M3.ini`, js/25-mapa3d.js). Se suelta al abrir el mapa o el modo pantalla. Con «reducir movimiento» o ahorro de datos, la foto fija de antes.
- Modo pantalla: tocar pasa al siguiente, deslizar va y vuelve, arrastrar el edificio lo gira, y las flechas del mando también valen. Una línea arriba dice cuánto falta para el cambio. Respeta la muesca del iPhone y las letras se leen en la mano.
- Las sombras solo se rehacen cuando algo cambia de sitio.
- Pruebas en `tests/v58-pantalla-movil.spec.js`.

## v58.2 · El edificio, a la vista

- **Modo pantalla** (`js/81-tele.js`, `css/edificio.css`): con mapa, la maqueta ocupa la pantalla entera nada más abrirlo y vuelve cada dos datos (cada 45 segundos), con otra planta cada vez y, al lado, lo que toca vaciar. Antes era el sexto dato, en pequeño, y sin contenedores colocados no salía. Si alguien anota mientras se ve el edificio, se pasa a la calle, que es donde se ve caer.
- **Inicio** (`wMapa`, en `js/16-mapa.js`): tarjeta de lado a lado, detrás de anotar, con la maqueta y los cuatro contenedores que más urgen; al tocar uno se abre en el mapa. Quien tenía Inicio a su gusto conserva su orden.
- **Menú**: «Mapa» en la barra lateral y el primero en «Más». Su contenedor se dibuja con `node scripts/objetos3d.js menu`.
- **Montar el mapa** (`mpZonas`, en `js/84-edificio.js`): una sala por zona con sus contenedores dentro, y una planta por cada zona que se llame como una planta. Es un punto de partida, no el plano real. Se ofrece en Inicio a quien puede cambiar el mapa y tiene dos zonas o más.
- **La maqueta** (`js/25a-maqueta3d.js`, también en la web): parcela con árboles, paredes con el canto en tinta, chincheta en lo que toca vaciar y nombres de sala donde menos tapan.

## v58.1 · El plan es de todo el equipo

- **Quien no es responsable también tiene el plan** (`js/62-quien-anota.js`): ve «Tu plan» (cuál es y qué incluye, sin precios ni pagos) y abre todo lo que trae: Carpeta, informes, ESG, «Para dirección» y sedes. Lo que el plan no incluye no se le enseña.
- **Cambiar el plan, los pagos, los ajustes y las cifras de la empresa** sigue siendo de los responsables, como ya exigía el servidor.
- **Solo con el código** no llegan las entregas, los gestores ni los equipos: el servidor pide una cuenta aceptada, porque el código está en un cartel. La app lo dice, no los cuenta como «falta» y ofrece entrar con la cuenta.
- **Un empleado que entraba con su cuenta** acababa en «crea tu organización», porque no lleva ninguna. Ahora se queda en la suya (`cuLlega`, en `js/61-cuenta.js`).
- Pruebas en `tests/v58-equipo.spec.js`.

## v58 · Vuestro negocio y vuestros contenedores, en 3D y en vivo

- **Modelos propios, los mismos en la app y en la web.** 34 contenedores, uno por residuo y ninguno repetido (`js/contenedores3d.js`: la campana del vidrio, el tubo de las pilas, la jaula de los aparatos), y 28 negocios con el nombre del cliente en el rótulo (`js/negocios3d.js`). Se modelan en el código con las piezas de `js/piezas3d.js`: ningún archivo de modelo ni imagen externa. `trae3("contenedores3d", …)` los pide cuando hacen falta.
- **La escena** es `js/acera3d.js`: el edificio, los contenedores, el camión, la hora del día, columnas y báscula. Lo que sabe hacer está en su cabecera. Baja la resolución si el aparato no llega, se para cuando no se ve y con «reducir movimiento» se queda quieta. Si al pasar a otra app el móvil le quita el lienzo a la página, la escena sigue donde estaba al volver; si en 4 segundos no se lo devuelve, queda el dibujo de la v57.
- **En la app** se mueve lo que pasa de verdad. En Inicio (`js/79-acera.js`), lo anotado cae en su contenedor y, al apuntar una entrega, viene el camión y lo vacía; se toca uno y se anota ahí. El titular va en el cielo: si en algún idioma llegaría a la calle, baja de tamaño (`aceCabe`). En Anotar, el contenedor se llena con los kilos que se escriben y en Balance sube sobre su columna (`js/82-anotar-balance.js`). El modo pantalla (`js/81-tele.js`) es esa calle a toda la tele, con un dato cada vez y en grande. El mapa en 3D usa los mismos contenedores y calcula la distancia justa (`V.cabe`, en `js/25a-maqueta3d.js`) para llenar el hueco sin que se corte ninguna esquina al girar; se queda en el centro al inclinarlo (`V.incl`) y, con todas las plantas a la vista, no se leen los nombres de las salas que tapa la de encima (`V.tapa`).
- **En el alta**, el local crece con el nombre que se escribe. En pantallas anchas la calle va a lo ancho y los contenedores caen en ella al elegir a qué os dedicáis; `#alcub` pone el nombre de cada uno a sus pies (`aleNoms`). En el móvil siguen en su lista.
- **Al terminar el alta** (`js/80-etiquetas.js`) ya hay un contenedor por cada residuo, con su zona y su tamaño, y las etiquetas QR listas para imprimir o guardar en PDF. Se cambian ahí mismo, y después en Ajustes → Etiquetas QR de los contenedores. Si se cambia el código del equipo, avisa de que las pegadas llevan el de antes.
- **Los informes** (el de residuos, el del piloto y el anual) llevan esa calle en la portada (`js/83-portada.js`). Un título ya no se queda solo al pie de una hoja.
- **En la web** (`web/acera.js`), «¿Qué os pide la ley?» pone el nombre que se escribe en el rótulo y saca los contenedores que tocan; ese nombre espera en el alta y no sale del navegador. «Un día cualquiera» de cada sector pasa en la escena, a su hora. `web/residuos.js` lo escribe `scripts/sectores.js` con las listas del alta, para que la web enseñe lo mismo que la app.
- **«Qué recibís y cuándo»** sustituye a «Una herramienta para cada persona del edificio»: cuatro carpetas (el primer día, cada día, cada mes y al acabar el piloto) con los documentos de verdad para abrirlos. Los hace la propia app con un hotel inventado: `node scripts/ejemplos.js [etiquetas informe piloto carpeta]`. Hay que repetirlo si cambia el aspecto de los documentos.
- **Imágenes sueltas**: `node scripts/imagen3d.js enlace` hace la foto que sale al mandar la dirección por WhatsApp o correo, y `node scripts/imagen3d.js web`, las dos que se ven en la web mientras llega el 3D. Los vídeos de la web que enseñan el 3D están grabados otra vez con esta versión, y los tres de móvil, con más resolución (624 × 1350) para que se lean en una pantalla de las de ahora.
- **Formularios en el móvil**: por debajo de 480 px, las parejas de campos con textos largos van uno debajo de otro (`.f2m` y el final de `css/acera.css`). «Residuo», al apuntar una entrega al gestor, se cortaba con casi todos los nombres.
- **Sin tarjeta gráfica**, o con el ahorro de datos, no se carga nada de esto y queda todo como en la v57. Para probar el 3D de la app en una máquina sin ella, `ep_m3soft` a `true` en localStorage; el de la web, `con3d` en `tests/ayuda.js`.

## v57 · Cada cosa con su propia animación

- **Un movimiento por objeto** (`scripts/imagen3d/vida.js`): 91 funciones, una por objeto y ninguna repetida. La impresora imprime, la bombilla se enciende, el portátil se cierra, el camión levanta el contenedor… `node scripts/objetos3d.js vida[:nombre]` las dibuja en `icons/3d/vida/*.webp` (24 dibujos, 6 × 4). Empiezan y acaban como el dibujo quieto. Cada contenedor (`c-*`) también tiene el suyo.
- **Quién las pone en marcha**: `js/vida3d.js` (`VIDA3.da(elemento)`), que cargan la app y la web. En la app, lo elegido lo repite cada cuatro segundos (la animación `elige3` de `css/relieve.css` solo marca el compás) y se ve también al señalarlo; en la web, al aparecer, al señalarlo o al tocarlo. Las tiras se piden la primera vez que hacen falta y quedan guardadas; sin red, el objeto se queda quieto.
- **También es distinto** cada contenedor del menú, la entrada de cada sección, cada grupo de opciones sin objeto y la caída de cada residuo al guardar (según su nombre y lo que pesa).
- **En la web**, los doce objetos grandes (`GIROV` en `vida.js`) ya no dan vueltas: el móvil escanea, la báscula pesa, el calendario pasa de hoja.
- Un objeto nuevo en `objetos.js` necesita su función en `VIDA`; si falta, el dibujo se para con un aviso y `tests/v56.spec.js` falla.
- Con «reducir movimiento» o el modo tranquilo no se mueve nada.

## v56.0.1 · Repaso de errores

Cada fallo tiene su prueba en `tests/v56-errores.spec.js`.

- **Enviar a la organización** (`js/09-nube.js`): `flush` sigue hasta vaciar la cola y quien anota mientras tanto espera a ese envío; `pull` se repite si se pidió con otro en marcha, y lo enviado entre medias se conserva (`ENVIADAS`). Solo se descarta lo que el servidor rechaza por su contenido o por permisos (`noVale`); con un fallo pasajero, la recogida espera en la cola. Los equipos y las cifras de la empresa que cambian mientras se envían también salen.
- **Deshacer y corregir** lo que se está enviando se hace también en el servidor (`deCola`). Sin conexión, quien no es responsable ya puede deshacer lo que acaba de anotar.
- **Permisos**: quien no puede anotar lo sabe antes de guardar desde cualquier sitio (`eqNo`, en `js/73-limites.js`): un QR, Inicio o el cierre del día decían «✓ Guardado» sin guardar nada. Al abrir sin cobertura vale el último papel que dijo el servidor.
- **Archivos del gestor y del histórico**: los números de un Excel se leen como números (1,234 toneladas eran 1.234.000 kg), los CSV que guarda Excel en Windows conservan las tildes (`leeTexto`), «1.234,5» son 1.234,5 kg (`kgHoja`), se admiten tabuladores y no pasan fechas que no existen (`diaIso`).
- **Panel de administración**: quien lleva varias organizaciones puede cambiar a otra si la abierta no tiene el plan Empresa.

## v56 · Objetos en 3D, en la app y en la web

- **Un dibujo por cosa.** Unos 90 objetos modelados con las piezas de la web (`scripts/imagen3d/objetos.js`) y dibujados de antemano: se ven igual en cualquier móvil, sin tarjeta gráfica y sin conexión. `node scripts/objetos3d.js [objetos] [menu] [cab[:nombre]] [giro[:nombre]] [vida[:nombre]]` hace las láminas (`icons/3d/*.webp`, `web/giro/*.webp`), `css/objetos3d.css` y `js/01a-objetos3d.js`; esos dos no se tocan a mano.
- **En la app** (`css/relieve.css`, `js/78-relieve.js`): los iconos de residuos, equipos y negocios; un contenedor abierto y lleno por cada tipo de residuo; los contenedores del menú, que se abren; una escena en la tapa de cada sección; barras y medidor con volumen; y, al guardar, el objeto cae en su contenedor.
- **En la web** (`web/relieve.css`, `web/giro.js`): doce objetos grandes, el contenedor de cada residuo en las tablas por sector y un camión que recorre el pie. Cada lámina se pide cuando falta poco para verla.
- Para poner uno: `<i class="o3 o3-bottle" aria-hidden="true"></i>`, o `<i class="gi" data-g="movil" aria-hidden="true"></i>` si es de los grandes. Un tipo de residuo nuevo necesita volver a dibujar la lámina.
- Con «reducir movimiento» nada se mueve ni cae.

## v55 · La app y la web, con la misma cara

- `css/marca.css` lo cargan la app y la web, el último: el logo, la tapa de contenedor, la forma de los botones. Lo que cambie ahí cambia en los dos sitios. Lo que es solo de la app está en `css/estetica.css`.
- **Un solo logo.** La web llevaba otro símbolo y otro rótulo; ahora es el de la app en todas las páginas.
- **Cada sección, un contenedor.** La cabecera de Inicio, Anotar, Carpeta, Balance y Equipos va pintada del color de su contenedor y con tapa; en la web, las secciones de color llevan la misma tapa. El menú de la app va en tinta, como la barra de la web.
- **Un solo canto.** Tarjetas y botones tienen grosor por abajo, y el botón principal se hunde al pulsarlo. La web deja las sombras en diagonal y los bordes de 3 px (los objetos dibujados en 3D los conservan).
- **La web sin 3D** (sin tarjeta gráfica o con «reducir movimiento») pone cada vídeo al lado de su texto; antes quedaba media pantalla vacía.
- Los vídeos de la web están grabados otra vez con esta versión.

## v54.6 · El objetivo es separar, no juntar kilos

- El objetivo del mes contaba todos los kilos, también los de resto: tirar más basura lo cumplía. Ahora es el **% separado** (`sepMeta`, `mesSep`, en `js/07-balance.js`), el mismo de «Para dirección» (`BIZ.sepm`, 80 % si nadie lo cambia), y dice cuántos kilos faltan por separar. Está en Inicio, Balance, la tele, el resumen semanal, el cierre de mes y el PDF.
- El alta ya no propone un objetivo de kilos, y se va el aviso «El objetivo del mes no encaja». La columna `orgs.goal` sigue en la base de datos porque `ep_update_org` la pide, pero la app no la enseña. No lleva SQL.
- **Objetivos por departamento** (piloto automático): también en %. Su media de tres meses y unos puntos más, sin pasar del objetivo de todos. Avisa solo de quien separa peor que su propia media.
- **Para dirección:** dice cuántos kilos faltan y en qué zona se junta más resto. Fuera la frase que repetía las seis cifras de encima (sigue en el PDF y en «Copiar resumen»). El CO2 y el ahorro que bajan no salen en rojo: bajan también al generar menos.
- «Kilos por zona» acaba con la zona donde más resto se junta, y el archivo de entregas enseña las seis últimas.

## v54.5 · El día a día de quien anota

- **Etiquetas QR que se leen mejor:** corrección Q en lugar de H, con el logo igual y en el mismo sitio. Los cuadros son más grandes, y el código se lee desde más lejos y algo movido. Las etiquetas ya impresas siguen sirviendo.
- **Varios contenedores seguidos:** al guardar desde un QR, la barra de «Guardado» trae «Escanear otro». En un móvil que aún no ha anotado, el departamento sale puesto si en esa zona casi siempre vacía el mismo (`grupoDe`).
- **Anotar:** los residuos van en el mismo orden que en Inicio (`iniTipos`) y los kilos habituales se ponen de un toque. Para buscar una ficha de `#rt`, usa `data-sg` y no su posición.
- La barra de «Guardado» se quita al abrir otra ventana, el dibujo de los botones de descarga ya no pisa el texto, y «Últimas recogidas» llena su tarjeta. Todo en `js/77-dia-a-dia.js`. No lleva SQL.

## v54.4 · Entrar en el equipo lo acepta un responsable

- El código está en un cartel y crear una cuenta es gratis: con las dos cosas, cualquiera veía el inventario y las entregas. Ahora quien entra por primera vez queda `pendiente` (`org_members.role`) y puede lo mismo que quien solo tiene el código, hasta que un responsable lo acepta en «Equipo y papeles» o en el panel. Quien ya estaba sigue igual.
- `ep_access` devuelve `pendiente` a quien espera y `esperan` (cuántos) a los responsables. Lo decide el servidor: `supabase/v54_equipo.sql`. **Orden:** primero la app, después el SQL.

## v54.3 · Los dibujos, en 3D

- `node scripts/imagen3d.js [cuáles…]` dibuja con las piezas de la web (`js/piezas3d.js`) las escenas de `scripts/imagen3d/escenas.js` y las guarda en `icons/correo-*.png` (correos) e `icons/3d/*.jpg` (documentos y cartel). Un correo o un PDF no pueden llevar 3D de verdad: llevan la foto.
- Se cargan con el generador de PDF (`ilu3`, js/76). Si no llegan, el documento y el cartel salen con los dibujos planos. La proporción y la altura del suelo (`ILU3_R`, `ILU3_S`) tienen que ser las mismas que en las escenas.

## v54.2 · Seguridad

- **El código está en un cartel a la vista de cualquiera.** Con él solo se anota y se avisa, con freno (150 recogidas y 20 avisos por hora y conexión) y sin escribir a más de 60 días atrás. El inventario y los cambios del mapa piden una cuenta (`supabase/v54_seguridad.sql`).
- **Lo nuevo en la base de datos nace cerrado:** cada función nueva necesita su `grant execute … to anon` o `authenticated` a propósito.
- La app solo puede hablar con los servidores que usa (CSP en `js/00-tema.js`): al subir de versión `transformers`, hay que cambiar allí también la dirección y la de `onnxruntime-web`.
- La app y el panel no se abren dentro de la página de otro, y las acciones de GitHub van fijadas por su huella.
- **Orden:** primero la app, después el SQL (las versiones anteriores tiraban las recogidas que el freno rechaza).

## v54.1 · La imagen de cada archivo

- `js/76-imagen.js`: un dibujo por documento (`ILU`, primitivas en una cuadrícula de 48) que sale igual en el PDF, en el Excel y en el botón que lo descarga. `docCab` es la cabecera común de todos los PDF. Un documento nuevo solo necesita su dibujo y una llamada a `docCab`.
- Los CSV, los calendarios (.ics) y la copia de seguridad son texto y no admiten imágenes: el dibujo va en su botón.
- El cartel con el QR (`cartel`, js/63) es un contenedor verde con los pasos dibujados.
- Correos: `node scripts/correos.js` escribe `supabase/correos/*.html`. Cómo ponerlos, en `supabase/correos/LEEME.md`.

## v54 · Quién entra y quién puede pedir el piloto

- **La app publicada no se abre sin la cuenta o el código de una empresa** (`PUERTA` y `accOk` en `js/01-base.js`, `js/00-dentro.js`, `js/74-acceso.js`). La bienvenida es lo único que ve quien llega de la web, de un QR sin código o de `?demo=`. En `localhost` no hay puerta, para desarrollar y probar; `tests/v54.spec.js` la prueba en `ecopunto.localhost`.
- **El piloto pide NIF, nombre, teléfono, correo confirmado y aceptar las condiciones, y es uno por empresa.** Lo decide el servidor (`ep_create_org`, `supabase/v54_acceso.sql`). Quien ya paga un plan puede añadir más empresas, cada una con su NIF. Para dar otro piloto: `select public.ep_pilot_libera('B12345678');`.
- **El mes gratis y los límites de cada plan también están en el servidor**: sin plan no acepta recogidas, y los equipos, las sedes, el panel y el historial solo van en los planes que los traen.
- **Límite que conviene saber:** la app es pública y estática. Alguien con conocimientos podría saltarse la pantalla de entrada en su navegador, y tendría una app vacía que no guarda nada en el servidor.
- **Seguridad:** política de contenido (CSP) en todas las páginas, sin scripts en línea; fuera la conexión con otro servidor; códigos de 8 letras; freno al formulario de la web; «Cambiar el código» en «Equipo y papeles».
- **Orden al publicar:** primero el SQL y después la app. `supabase/pruebas/probar.sh` lo prueba en un Postgres local, y el CI también.

## Compartir datos entre dispositivos

Para que toda la organización comparta liga e informe, sigue [supabase/LEEME_conectar_Supabase.md](supabase/LEEME_conectar_Supabase.md) (unos 10 minutos, plan gratuito). Con una organización conectada, el nombre, los grupos y las zonas los cambia un responsable en Ajustes → Responsables. Desde v6 el inventario de equipos también se comparte (ejecuta además `supabase/v6_inventario_auditoria.sql`, ya incluido al final de `ecopunto_supabase.sql`).

## Publicación

La app es estática (sin compilación) y se publica con GitHub Pages desde la rama `main`, que es la principal y siempre tiene la última versión: **https://julentellocervantes.github.io/ecopunto/**

Cada cambio entra en `main` con un pull request y GitHub Pages lo publica en uno o dos minutos. La app pide la página a la red cada vez que se abre, así que el enlace muestra siempre la última versión. Sin conexión, usa la copia guardada.

Cada publicación lleva su número: `node scripts/version.js 52.0.0` lo escribe en `sw.js`, en los avisos de error y en la dirección de cada archivo (`js/01-base.js?v=52.0.0`), y rehace las páginas de la web. Sin él, quien recarga en los diez minutos siguientes mezcla la página nueva con los archivos que su navegador tenía guardados. Al añadir un archivo a `index.html`, el mismo comando sin número le pone la versión; si falta en algún sitio, las pruebas lo dicen.

## Licencias de terceros

Big Shoulders Stencil y Atkinson Hyperlegible Next (SIL OFL 1.1), jsPDF (MIT), qrcode-generator de Kazuhiko Arase (MIT), jsQR (Apache 2.0, `vendor/LICENSE-jsQR.txt`), pictogramas del SGA de @ghs-hazard-pictograms/assets 2.1.0 (MIT, dentro de `js/etiqueta-rp.js`), supabase-js (MIT, `vendor/LICENSE-supabase-js.txt`), ZXing para JavaScript 0.23.0 (Apache 2.0, `vendor/LICENSE-zxing.txt`), pdf.js 6.5.438 (Apache 2.0, `vendor/pdfjs/LICENSE-pdfjs.txt`), three.js 0.187.0 (MIT, `vendor/LICENSE-three.txt`), Tesseract.js 7.0.0 y Tesseract.js-core 7.0.0 con el modelo de castellano de tessdata (Apache 2.0, `vendor/tesseract/`), que lee códigos de barras donde el navegador no trae lector propio (iPhone, Firefox). Datos de productos de Open Food Facts y sus bases hermanas (ODbL). La clasificación por foto descarga el modelo CLIP (transformers.js) la primera vez que se usa.

## v53 · Cada plan, con lo suyo

Hasta ahora el mes gratis terminaba y no cambiaba nada, y el Esencial abría todo lo de Empresa. Ahora la app hace lo que dice la tabla de planes.

- **Al acabar el mes gratis, o un plan contratado**, la app se queda como archivo (`js/73-limites.js`): todo se ve y se descarga, se puede borrar y hacer copias, pero no se anota. Inicio, Anotar y Gestores dicen cómo seguir, y da igual si se llega desde un QR, un aviso o un archivo. Lo anotado sin cobertura antes de acabar se envía igual.
- **El mes empieza con lo primero que se anota**, no el día en que se abre la app, y en una organización compartida es el mismo para todos (`planGet`, `js/45-plan.js`).
- **Con un plan pedido se sigue anotando** 15 días, mientras llega la respuesta. Vale para todo el equipo, aunque lo pida una sola persona.
- **Sin respuesta del servidor no se cierra nada**: quien paga no se queda sin anotar por un fallo de red.
- **El Esencial no abre lo que es de Empresa** (`js/47-piloto.js`): ESG e informe anual, equipos, liga, retos, piloto automático, «Para dirección», panel de administración, descargar la carpeta y comparar o añadir sedes. En su sitio, una tarjeta dice qué es y cómo activarlo. En Inicio no hay tarjetas cerradas, y a quien solo anota no se le enseñan.
- **Lo guardado no se esconde**: los equipos ya dados de alta se ven y se descargan, y en las sedes que hubiera se sigue anotando.

El límite está en la app, no en el servidor. Qué incluye cada plan se cambia en `PLAN_INC` (`js/45-plan.js`) y en la tabla de `web/index.html`. Pruebas en `tests/v53.spec.js`. Todo lleva la versión 53.0.0.

## v52 · La web, en 3D

La web de presentación (`web/`) cuenta con maquetas lo que antes contaba con dibujos planos, también en el móvil. Todo se modela en el código con la misma librería que ya usa el mapa de la app: ninguna imagen ni modelo externo.

- **El recorrido de la portada** (`web/escena.js`) tiene seis pasos: el móvil lee el QR del contenedor, el edificio se abre por plantas, **el camión del gestor vuelca el contenedor y deja su albarán** (nuevo), los kilos caen en fardos y las hojas entran en la carpeta. En el móvil antes no se veía ninguna maqueta: el texto ocupaba toda la pantalla.
- **Para negocios como el vuestro** (`web/vitrinas.js`): seis contenedores que se abren al llegar y sacan un hotel, un bar, una tienda, unas oficinas, un taller y una consultora con sus clientes. La maqueta también es enlace.
- **Esto es lo que enseñáis** (`web/carpeta3d.js`): la carpeta de auditoría se abre al bajar y la hoja de la fila que se lee, se señala o se toca sale al frente. Es CSS 3D con texto de verdad: se lee nítida y no necesita tarjeta gráfica. Los datos son los del hotel inventado de `web/ejemplo/`.
- **¿Qué plan os encaja?** dibuja una calle con un edificio por sede, más alto cuantas más personas. Personas y sedes se cambian con más y menos.
- **Las páginas por sector** llevan la maqueta de ese negocio de pie sobre su tabla (`scripts/sectores.js`).
- **Vídeo nuevo**: la foto del albarán que rellena la entrega, en la galería y en su paso del recorrido para quien no pueda ver el 3D.
- **Sin tarjeta gráfica** no se carga nada de esto y queda la página de siempre, con los vídeos. Con «reducir movimiento», las maquetas se ven quietas. Una escena se prepara cuando falta poco para verla, solo dibuja mientras se ve y baja la resolución ella sola si el aparato no llega.
- **App**: al leer la foto de un albarán, los campos que rellena la app vuelven a verse en verde para revisarlos.

Las piezas (contenedor, camión, carpeta, hojas, móvil) están en `js/piezas3d.js`. Las máquinas sin tarjeta gráfica apagan el 3D; para probarlo ahí, `con3d` en `tests/ayuda.js`. Pruebas en `tests/v52.spec.js`. Todo lleva la versión 52.0.0.

## v51 · Más clara y más vuestra, para empresas y comercios

Cada pantalla vuelve a empezar por la pregunta de quien la abre: ¿qué toca hoy?, ¿qué me falta para una inspección?, ¿cómo va el mes?, ¿dónde tiro esto? Pensada con cuatro negocios delante (una frutería, un bar, un hotel y una asesoría), en el móvil del mostrador y en el portátil del despacho.

**Pantallas**

- **Inicio** (`js/68-inicio.js`): el titular dice cómo va el día y a quién le falta anotar, y el mes cabe en una tarjeta con sus días. Una sola lista de avisos, en la campana. En una tienda medía más de seis pantallas de móvil. «Personalizar» conserva todo lo demás, y quien lo tenía a su gusto puede recuperarlo.
- **Cierre del día** (`js/69-cierre-dia.js`): a los pocos días, la app sabe qué soléis tirar y lo propone como un tique: se corrige, se cierra y listo. Se deshace, se marca «Hoy no abrimos» y un día olvidado se recupera desde el calendario con su fecha. En un hotel, cada departamento cierra el suyo.
- **Carpeta de auditoría** con su sección en el menú (`js/67-carpeta-menu.js`) y aspecto de carpeta: lo que falta primero, con su botón; lo listo, detrás. Dentro están también Gestores, Informe y ESG. En el móvil, «Equipos» pasa a «Más».
- **Balance**: se toca un mes de la gráfica y todo lo de debajo pasa a ser de ese mes. La liga cuenta lo que se separa, sin el resto: antes subía quien más basura hacía.
- **«¿Dónde va?»** responde con el contenedor de su color, en grande, justo debajo de lo que se escribe.
- **Bienvenida y ejemplos** (`js/70-ejemplo.js`): cuatro cubos que abren la app como frutería, bar, hotel o asesoría, con semanas de datos inventados y un aviso para salir y crear la vuestra.
- **Alta** (`js/72-alta.js`): a qué os dedicáis se elige con dibujos y, según se rellena, aparecen vuestro rótulo y los contenedores que quedan listos. Departamentos y zonas se ponen y se quitan con un toque, o se pegan en una lista, y solo se sugieren los propios de ese negocio. «Siguiente» está siempre a la vista.
- **Sedes** (`js/50-sedes.js`): una fila por local, con su reparto en los colores de los contenedores, la raya del objetivo, sus cifras, sus avisos y su carpeta. Antes, las mismas cifras salían en una frase, en una clasificación y en una tarjeta.
- **Retos** por «mejor separación», que es lo que se propone: gana quien menos tira al resto, no quien más kilos hace. Cuenta a partir de 10 kg.
- **Inventario de equipos** (`js/06-equipos.js`): la lista va primero, cada aparato es una ficha con su estado y su siguiente paso, eliminar se deshace y el certificado de borrado lleva la cabecera de los demás informes.
- **Anotar** cabe entero en un portátil; **Gestores** se lee en el móvil (el cuadre se cortaba por la derecha) y tiene «Deshacer»; **Ajustes** empieza por la organización.
- **Modo pantalla** (`js/71-pantallas.js`): cabe en un móvil, un monitor y una tele, y a un comercio sin departamentos le enseña sus residuos en vez de una liga de uno. Las filas que no caben enteras no se pintan, y la maqueta gira sin salirse.
- **El primer día**, sin nada anotado, cada pantalla dice lo suyo una vez y no enseña cajas vacías: el modo pantalla se vuelve un cartel de qué va en cada contenedor, y el cuadre con el gestor espera a la primera entrega.
- **Kilos por zona** dice también cuánto separa cada una, y **ESG** lleva sus cifras en una sola tabla de fichas.
- **«Tu plan»**: los 30 días del piloto a la vista, el plan que encaja en su propia tarjeta y nada de ofrecer el que ya se tiene.
- **La página ya no salta sola hacia arriba** al recolocarse las tarjetas. En el iPhone pasaba siempre: Safari no guarda el sitio de quien está leyendo más abajo, y ahora lo guarda `tbLayout` (`js/24-tablero.js`).
- **Tarjetas que encajan**: en el ordenador, Inicio, «Para dirección» y Gestores ya no dejan medio panel en blanco.
- **Informes en PDF** con la letra de la marca (`fonts/pdf-*.ttf`, recortada con `scripts/letra-pdf.py`) y sin apartados vacíos; la hoja se ve antes de descargarla.

**v51.1 · El plan sale de la cuenta de la organización**

- Un plan de pago cuenta cuando lo confirma el servidor para la organización conectada (`planGet` en `js/45-plan.js`, `planServidor` en `js/53-pagos.js`). Ya no se elige en «Tu plan», ni llega con una copia de seguridad, ni se queda en un dispositivo que sale de la organización. Sin conexión vale la última respuesta del servidor.
- «Tu plan» pregunta al servidor cada vez que se abre y al volver de pagar, así que lo contratado aparece solo. A quien aún no tiene cuenta le ofrece crearla con lo que ya ha anotado, también después de pedir un plan.
- El panel de administración no entra en el piloto por ninguna de sus dos puertas (Ajustes y el menú de la organización).
- Los pagos de prueba de Stripe no activan nada, salvo en las organizaciones de `STRIPE_PRUEBAS`. Cómo activar un plan pagado por transferencia: [docs/pagos-stripe.md](docs/pagos-stripe.md).
- En las pruebas, `abrirEmpresa` da por confirmado el plan de pago que se le pide (`tests/ayuda.js`); de dónde sale de verdad se prueba en `tests/v51-plan.spec.js`.

**Por dentro**

- El estilo de esta versión está en `css/claridad.css`. `js/33-vida.js` (animaciones de entrada) ya no existe: en un móvil modesto, abrir Balance o Anotar tarda menos de la mitad. Cambiar de sección coloca la página dos veces menos (`go0` sube arriba antes de cambiar, no después).
- El orden de los botones de sector en el alta no es el de `SECT`: se buscan por su clave con `obPonSec("hosteleria")`.
- Una cifra que no cambia no se anima (`count()` en `js/04-interfaz.js`): al tocar un mes en Balance bailaban todas.
- Un residuo que se busca pero no se anota (medicamentos, cristal de ventana, varios) está en `CAT`, no en `T`.
- Con el teclado, el foco no se sale de la ventana abierta (`ventana()` en `js/71-pantallas.js`): Ajustes, el alta, el QR, el mapa y el modo pantalla lo dejaban seguir por la página de detrás.
- **Publicar ya no mezcla dos versiones.** Quien recargaba la app justo después de publicar abría la página nueva con archivos de la anterior, y daba errores hasta que se recargaba sola a los tres segundos. Ahora cada archivo lleva la versión en su dirección (`scripts/version.js`), el service worker no guarda la página de una versión con los archivos de otra y, si lo abierto ya es lo nuevo, no se recarga nada. Con tan poca cobertura que la página tarda más de 4 s, sale entera de la copia guardada, sin volver a esperar por cada archivo.
- Revisado en los cuatro idiomas, de 320 a 1440 px, en los tres temas (0 fallos WCAG A y AA con axe) y como quien lleva la organización y como quien solo anota.

## v50 · Que una empresa llegue, pruebe, contrate y siga

Pensada para quien tiene que **demostrar** qué hace con sus residuos: hoteles, hostelería con varios locales y empresas con ISO 14001. El objetivo es que lleguen por la ley, vean su carpeta llena en un mes y renueven porque dentro está su archivo.

**App**

- **Carpeta de auditoría** (Balance › Para dirección, `js/59-carpeta.js`): hasta ocho comprobaciones con su norma, cada una con lo que falta y un botón para resolverlo. Se rellena con lo que ya se anota. Guarda gestores con su n.º de autorización, el recibo de la tasa y el plan contra el desperdicio de comida (Ley 1/2025). Con plan de pago se descarga en un ZIP: índice en PDF, registros en Excel, informe anual y plan. También saca las fechas al calendario.
- **Informe del piloto** (`js/60-decidir.js`): dos páginas para quien decide, con lo recogido, lo que falta en la carpeta y el plan que encaja. Aparece en Inicio los últimos cinco días. Con plan contratado, el mismo informe sirve para renovar.
- **Contratar sin tarjeta:** el plan se pide desde la app en un minuto y llega por el camino de «Hablemos», con el código de la organización puesto. Los botones de tarjeta solo salen con enlaces reales de Stripe (ver `docs/pagos-stripe.md`).
- **La cuenta, de principio a fin** (`js/61-cuenta.js`): al abrir el enlace del correo, la organización se crea sola, también en otro dispositivo, y lo siguiente es invitar al equipo. «Ya tenemos cuenta» en la bienvenida, con el código o como responsable, y contraseña olvidada. Los correos necesitan el paso de `docs/correo-cuentas.md`.
- **Una cuenta, varias empresas:** quien lleva a varios clientes los tiene todos en el menú del logo, con cómo va la carpeta de cada uno, y crea la siguiente sin otra contraseña.
- **Cada sede, lo suyo** (`js/63-cada-sede.js`): crear una sede es escribir su nombre. Tiene sus zonas, su enlace y su cartel; quien entra por él anota solo en ella. Balance, informes, entregas y carpeta se miran enteros o por sede.
- **Quien anota ve lo suyo** (`js/62-quien-anota.js`): sin informes, avisos ni menús que no puede usar.
- **Residuos por su código LER** (`js/64-residuos-ler.js`): los de la lista europea se añaden por su nombre o su código, y el listado o el albarán del gestor crea los que falten. Doce vienen de serie para talleres, imprentas y fábricas. Son tipos `ler` + seis cifras y **no necesitan más SQL** que `supabase/v50_residuos_ler.sql`.
- **Residuos peligrosos** (`js/65-etiquetas-rp.js`): aviso un mes antes de los seis que se pueden guardar, etiqueta obligatoria de cada envase con lo que la app ya sabe, y ambas cosas en la carpeta. Avisa a quien lleva la organización, no a quien anota.
- **Los mismos ajustes en todos los dispositivos** (`js/66-mismos-ajustes.js`): contenedores, logo, kilos por bolsa, factores y tipos de residuo viajan con los ajustes compartidos (`XS.cf`). Antes, guardar Ajustes desde un segundo ordenador borraba los residuos de la empresa.
- **Una sola cifra:** el informe anual, el ESG y el cuadre con el gestor salen del destino de cada residuo y dan lo mismo. El cuadre compara lo anotado hasta la última entrega y, sin báscula, ajusta los kilos por bolsa con lo que certifica el gestor.
- **Abrir la app pide la mitad:** el arranque y los avisos de la sesión conectaban cada uno por su cuenta.
- **El tutorial cabe en cualquier móvil:** en pantallas de 360 px o en teléfonos lentos «Siguiente» quedaba fuera de la pantalla. Si se toca el menú durante el recorrido, se cierra y se va ahí.
- **Con un año de datos:** gráficos a escala con sus kilos, Balance sin huecos, entregas al gestor archivadas por meses y Evolución que compara lo mismo con lo mismo.

**Web**

- **«¿Qué os pide la ley?»** (`web/ley.js`): cuatro respuestas y sale la lista de lo que hay que poder enseñar, con su artículo. Desde ahí se empieza el alta con esos datos puestos (`?alta=1&neg=hotel&pers=45`).
- **Página por sector** (hoteles, restaurantes, comercios, oficinas, industria y consultoras). Se generan con `node scripts/sectores.js` a partir de la portada; `--comprobar` avisa si se han quedado atrás. No se editan a mano.
- **Dos herramientas gratis**, para quien busca en Google antes de buscar una app: los [códigos LER](web/codigos-ler.html) y la [etiqueta de residuo peligroso](web/etiqueta-residuo-peligroso.html). Las escribe el mismo `node scripts/sectores.js` (`scripts/herramientas.js` + `web/herramientas.js`), junto con `sitemap.xml`.
- **Carpeta de ejemplo** en PDF con datos inventados, y vídeos nuevos de la carpeta y del balance.
- **Textos legales** con el diseño de la web (salían sin estilo y la cabecera tapaba el título) y al día con los planes y con lo que guarda la carpeta. El contrato de datos (RGPD) va con los cuatro planes. El texto se escribe a mano en `legal/`; la cabecera, el índice y el pie los pone `node scripts/sectores.js`.

**Para mantenerla**

- `supabase/v50_residuos_ler.sql` se aplica en producción **antes** de publicar: sin él, el servidor rechaza los registros con código LER.
- Si cambia una norma o un plazo, está en tres sitios: `web/ley.js`, `CP_LEY` en `js/59-carpeta.js` y `scripts/sectores.js`.
- La lista europea (`js/ler.js`, 880 códigos con los cambios de pilas del 9 de diciembre de 2026) y los datos de la etiqueta (`js/etiqueta-rp.js`) los comparten la app y la web. Si cambian, hay que volver a ejecutar `node scripts/sectores.js`.
- `tests/nube.js` es un servidor de mentira para probar cuentas, varios dispositivos y varias empresas sin tocar el de verdad.

## v49 · Comercios

Preparada para negocios pequeños de muchos tipos. Probada simulando un mes en 40 empresas distintas.

- **Alta por tipo de negocio** (25: bar, panadería, carnicería, peluquería, farmacia, clínica, taller de coches, reformas…). Cada uno llega con sus residuos, grupos, zonas y objetivo. Los kilos por persona son una suposición orientativa.
- **Equipos de hasta 5 personas:** sin departamentos ni zonas. Se salta ese paso del alta, no se pregunta al anotar y no se ven liga ni retos.
- **Sin báscula:** en Inicio se suma una bolsa, un saco, un cubo, un palé o un neumático, y el registro queda como estimado.
- **Tipos nuevos opcionales:** restos de carne y pescado, neumáticos, residuos sanitarios y escombros. Necesita `supabase/v49_comercios.sql` **antes** de publicar.
- **Avisos:** si un negocio cierra un día fijo entre semana, ese día no cuenta como retraso (con dos semanas de datos). Parado, tampoco se sugiere otro objetivo.
- **Cumplimiento:** las fracciones que solo salen de vez en cuando no restan si no han aparecido, y hay notas según el negocio.
- **Buscador:** vocabulario de comercios, y entiende plurales en medio («cajas de zapatos»).

## v48 · Lo que falló al simular cinco empresas

Se simuló un mes de uso en una gestoría, un hotel, un taller, una consultora y tres tiendas. Esto es lo que se arregló:

- **QR sin compartir:** antes de imprimir etiquetas se avisa si la organización no está compartida. Un móvil sin organización que abre un QR sin código ve que la empresa no recibirá el registro y puede escribir el código.
- **Electrónica:** el formulario de Inicio pregunta si se recicla o se reutiliza. Por defecto, reciclada (antes se contaba como reutilizada e inflaba el ahorro y el CO2).
- **Para dirección:** los primeros días del mes se abre en el mes anterior, y al acabar el piloto, en «Todo el piloto».
- **Tipos opcionales:** metales, madera, aceite de cocina, textil y voluminosos. Se activan en el alta (por sector), en Ajustes o al importar un listado del gestor, que reconoce más códigos LER. Necesita `supabase/v48_tipos.sql` **antes** de publicar.
- **Buscador:** vocabulario de talleres, hostelería y tiendas. Si solo se parece a algo, pregunta en vez de dar un destino equivocado.
- **Avisos:** los días cerrados no cuentan y el plazo sigue el ritmo real. Si nadie anota en 7 días, un solo aviso.
- **Objetivo:** se propone por personas y sector, y a las dos semanas se sugiere otro si no encaja. Los kilos por persona del alta son una suposición orientativa.
- **Inicio:** sin recogidas solo se ve lo que sirve para empezar.

## v47 · Subir los datos de este dispositivo y descargar todo

- Al conectarse a una organización compartida como responsable, si el dispositivo tiene registros anotados antes (solo en local), la app ofrece **subirlos de una vez**. No duplica y los datos de ejemplo no suben; dice cuántos eran nuevos, cuántos ya estaban y cuántos no encajan con los grupos o zonas de la organización.
- Importar un CSV como responsable también va de golpe. Antes, por encima de 300 registros en una hora, el servidor rechazaba el resto y se perdían.
- **Ajustes › Descargar todo** (responsables): copia completa de la organización en Excel (registros, entregas al gestor y equipo) y en JSON (además, cifras de la empresa, inventario, sedes y retos, mapa, avisos y auditoría).
- Servidor: `supabase/v47_importar_exportar.sql` (`ep_import` y `ep_export` ampliado), ya aplicado en producción.

## v46 · Entregas al gestor y cifras de la empresa en la nube

- Con una organización compartida y una cuenta del equipo, las **entregas al gestor** (Balance › Gestores) y las **cifras de la empresa** (plantilla, factura del gestor, cuota) se guardan en Supabase y llegan a todos los dispositivos del equipo. Antes vivían solo en el navegador de quien las anotaba.
- Se siguen guardando también en el dispositivo: sin red se trabaja igual y se sube al volver. Los borrados también viajan.
- Solo las ve quien entra con su cuenta y está en el equipo. Escriben responsables y empleados; las cifras de la empresa, solo responsables. El código de 8 letras por sí solo no da acceso.
- Gestores dice dónde están guardadas las entregas.
- Servidor: `supabase/v46_nube.sql` (tabla `org_items`, funciones `ep_items_list` y `ep_items_put`), ya aplicado en producción.

## v45.1 · Etiquetas QR con el nombre de la empresa y el logo de EcoPunto

- **Logo de la empresa en el centro del QR y su nombre justo debajo**, en grande (si el nombre es largo, la letra se ajusta y ocupa hasta dos líneas). Debajo del nombre, el logo de EcoPunto (símbolo y nombre).
- Sin logo, en el centro va el símbolo de EcoPunto; sin nombre de organización, debajo del QR sale «EcoPunto».

## v45 · Etiquetas QR rediseñadas

- **QR grande.** Cuatro etiquetas por hoja A4, con el QR de 86 mm (antes 44 mm), para leerlo de lejos y con poca luz.
- **Logo de la empresa en el centro del QR** y **«EcoPunto» justo debajo.** El QR usa corrección de errores alta (H), así que se sigue leyendo con el logo encima. Sin logo, en el centro va el símbolo de EcoPunto y el nombre de la organización sale abajo.
- **Cabecera del color del contenedor** con el tipo de residuo, y abajo el nombre y la zona. Arreglado el fallo que dibujaba un icono enorme encima del texto y dejaba el QR diminuto.

## v44 · Menos cosas, más claras

- **Solo para empresas.** El alta ya no pregunta «¿Qué sois?» y la bienvenida ofrece una sola demo, de empresa. Las organizaciones guardadas como centro educativo u «Otro» pasan a empresa y conservan sus nombres, grupos y zonas.
- **Alta más rápida.** El primer paso pide también cuántas personas hay en la plantilla, para tener los kilos por persona desde el primer día.
- **Fuera lo que no vende.** Sin diploma del mes, logros ni página pública de impacto. La galería de temas se queda en Clarita, Noche y Alto contraste; quien usaba otro pasa a Clarita (Lima pasa a Noche).
- **Sin cifras repetidas.** Inicio oculta «Meta del mes», «Participación» y «Resumen para dirección», porque ya están en los indicadores de arriba (se recuperan en «Personalizar»). Fuera también el resumen del mes de la barra lateral, las cifras del widget «Informe del mes» y el «Ahorro estimado» repetido en «Coste y retorno».
- **Un solo menú.** Las vistas de Balance se eligen en sus pestañas; la barra lateral ya no las repite.
- **Web:** sin «centros educativos» ni página pública; entra el informe CSRD.

## v43 · Para empresas: gestor, sedes, CSRD, equipo y pagos
1. **Importar del gestor** (Balance › Gestores): el Excel, CSV o PDF del gestor autorizado se convierte en entregas. Detecta fecha, código LER, residuo, kilos o toneladas, documento y gestor; vista previa editable y aviso de las que ya estaban. Se lee en el dispositivo. Código: `js/49-gestores.js`.
2. **Cuadre con el gestor**: kilos anotados en la app frente a kilos certificados, por residuo y año, con CSV.
3. **Sedes**: ranking por separación, kilos por persona, constancia o kilos, con el puesto del periodo anterior; alertas por sede (días sin registrar, separación bajo el objetivo, caída de kilos) también en Avisos; CSV y texto para el comité. Código: `js/50-sedes.js`.
4. **Informe CSRD (ESRS E5-5)** en Balance › ESG: PDF y Excel con residuos generados, desviados de la eliminación (peligrosos y no peligrosos, por reutilización, reciclaje y otras valorizaciones), eliminación, no reciclados, año anterior, sedes, calidad del dato y metodología. Código: `js/51-csrd.js`.
5. **Equipo y papeles**: quien entra con su correo queda en el equipo como empleado; los responsables le cambian el papel (empleado, dirección de solo consulta, responsable) o lo sacan, en Ajustes y en `admin.html`. Nuevo permiso «solo quien entra con su cuenta» para anotar. Código: `js/52-equipo.js`; SQL: `supabase/v43_empresas.sql`.
6. **Pagos con tarjeta (Stripe)**: botones de pago en la web y en «Tu plan», función `supabase/functions/stripe-webhook` que guarda el plan pagado, y la app lo adopta al conectarse (renovación, impago y cancelación). Se activa al pegar los enlaces de Stripe: [docs/pagos-stripe.md](docs/pagos-stripe.md). Código: `js/53-pagos.js`.
7. Pruebas en `tests/v43.spec.js`.

## v42 · Pulido y errores
1. Arreglado: en el móvil, el medidor de la meta de Balance › Resumen se salía de la pantalla (fallo de v38.1).
2. Arreglado: la tabla ESG se cortaba en el móvil; ahora es más compacta y sin la columna «Peligroso» (el asterisco del LER ya lo indica).
3. La frase de «Para dirección» se arma por partes y se traduce entera (también en el PDF).
4. Fechas que empiezan en mayúscula («Viernes, 18 de diciembre») también se traducen.
5. Textos que faltaban por traducir en la app y en la web (cumplimiento, calidad, ahorro, maqueta 3D).
6. Lo que no entra en el piloto se explica con una tarjeta clara, con «Ver tu plan» y «Contratar».
7. Pruebas en `tests/v42.spec.js`.

## v41 · Piloto de un mes, con lo principal
1. El piloto gratuito dura un mes (30 días) en la app, la web y el kit de piloto.
2. El piloto trae lo principal: una sede y hasta 100 personas, anotar, mapa, balance, liga y retos y resumen para dirección.
3. ESG e informe anual, equipos y RAEE, control de cumplimiento y panel de administración se activan al contratar; la app lo explica y abre «Tu plan».
4. Fuera el plan Hogar gratuito y la sección «Para casa» de la web.
5. Pruebas en `tests/v41.spec.js`.

## v40 · Contratar con confianza (app y web)
1. Web: sección «Lo que la ley ya os pide» (Ley 7/2022): separar en origen, archivo cronológico, RAEE e información no financiera, y cómo lo cubre EcoPunto.
2. Web: calculadora «¿Qué plan os encaja?»: con personas y sedes recomienda plan, precio al mes, por persona y al año.
3. Web: «Un edificio, un plan» para comunidades de vecinos, comercios y asociaciones (la sección «Para casa» se quitó en v41).
4. Web: cada botón de plan deja ese plan elegido en el formulario y la solicitud llega con «[Plan: …]».
5. Web: cuatro preguntas nuevas (fin del piloto, permanencia y pago, Ley 7/2022, uso en casa) y precios en los datos estructurados.
6. App: plan Hogar gratuito (se quitó en v41).
7. App: cada vista que no entra en vuestro plan lo dice («Incluido en el plan Empresa · Ver tu plan»), sin bloquear nada.
8. App: Avisos recuerda el fin del piloto la última semana, con botón para ver el plan.
9. App: el texto de ESG ya manda a «Para dirección» para indicar cuántas personas sois.
10. Pruebas en `tests/v40.spec.js`.

## v39 · Tu plan de EcoPunto
1. El lateral y Ajustes muestran el plan de la organización (los de la web: Piloto gratuito, Esencial, Empresa, Corporativo) y, en el piloto, los días que quedan.
2. «Tu plan» enseña precio, desde cuándo, qué incluye y qué no, el uso frente a los límites (sedes y personas) y el plan que encaja según el uso.
3. Avisa cuando el piloto termina o se pasa de los límites del plan, sin cortar ninguna función.
4. La cuota de «Coste y retorno» sale del plan si nadie la ha cambiado. Con datos de ejemplo se enseña el plan Empresa.
5. «Tu plan» está en el buscador (Ctrl+K) y en el menú «Más» del móvil. Pruebas en `tests/v39.spec.js`.

## v38 · Lo que hace que una empresa pague cada mes (50 mejoras)

**Vista «Para dirección» en Balance**
1. Nueva vista «Para dirección», la primera de Balance: lo que pregunta un comité, en una pantalla.
2. Selector de periodo: este mes, mes anterior, este trimestre, este año y últimos 12 meses. Se recuerda.
3. Cada cifra se compara con el periodo anterior equivalente (los mismos días), y se dice con cuál.
4. Seis indicadores: residuos gestionados, tasa de separación, CO2 evitado, ahorro estimado, kilos por persona (o residuos peligrosos si no se sabe cuántas personas sois) y segunda vida.
5. Comparación con el mismo periodo del año anterior cuando hay datos.
6. Proyección del cierre del año en kilos y CO2.
7. Una frase de resumen lista para el comité.
8. «Copiar resumen» con la frase y las acciones, para pegar en un correo o en Teams.
9. PDF de una página para dirección: indicadores, tendencia, departamentos, acciones y calidad de los datos.
10. CSV de 12 meses: kilos, separado, resto, tasa, CO2, ahorro y recogidas por mes.
11. CSV por departamento y mes, listo para una tabla dinámica.
12. Tendencia de 12 meses con barras de separado y resto y la tasa de cada mes.
13. Tabla de departamentos: kilos, separación y variación frente al periodo anterior.
14. «Qué hacer ahora»: hasta 4 acciones por prioridad (departamentos que no anotan, separación bajo el objetivo, contenedores con retraso, peligrosos cerca del límite, objetivo en riesgo, kilos estimados, cifras que faltan), cada una con su botón.
15. Objetivo de tasa de separación (80 % por defecto), además del de kilos.

**Coste y retorno**
16. Coste por kilo gestionado, a partir de la factura mensual de gestores.
17. Retorno de EcoPunto: cuántas veces cubre el ahorro estimado la cuota mensual.
18. Las cifras de la empresa (personas, objetivo de separación, factura y cuota) se cambian en la misma vista, y el formulario no se cierra al guardar.

**Cumplimiento y calidad**
19. Fracciones que pide separar la Ley 7/2022, con las que tienen recogidas en los últimos 90 días.
20. Aviso de residuos peligrosos acumulados sin entrega a gestor, con el límite de 6 meses de almacenamiento.
21. En enero y febrero, recordatorio de la memoria resumen anual (antes del 1 de marzo).
22. Nota de calidad de los datos (A-D) según los kilos pesados, los días con datos y los departamentos que anotan.

**Widgets nuevos en Inicio**
23. «Resumen para dirección»: los cuatro números del mes frente al anterior.
24. «Lo que EcoPunto os ha dado»: recogidas, CO2, ahorro y tiempo de hojas de cálculo ahorrado.
25. «Tendencia»: los últimos 6 meses.
26. «Cumplimiento».
27. «Calidad de los datos».
28. A quien ya usaba la app, los widgets nuevos no le desordenan el Inicio: le esperan en Personalizar.
29. Cada widget nuevo lleva a su parte de «Para dirección».

**Personalizar**
30. Vistas preparadas: Operación diaria, Para dirección, Sostenibilidad y Todo.
31. Una vista preparada recoloca el tablero desde cero, sin huecos de posiciones antiguas.
32. La vista elegida queda marcada.
33. Catálogo de widgets ocultos con lo que hace cada uno.
34. La «luz» para arrastrar solo aparece al pasar el ratón, con el foco o al personalizar: el panel se ve más limpio.

**Menús**
35. Barra lateral: las vistas de Balance (Para dirección, Resumen, Informe, ESG y Gestores) a un clic.
36. La barra lateral marca la vista abierta.
37. Balance recuerda la última vista entre visitas.
38. Enlace directo a cada vista (`#resultados/esg`), que funciona al recargar y con Atrás.
39. Atajo D: «Para dirección», también en la ayuda de atajos.
40. Ctrl+K: resumen para dirección, cumplimiento, coste y retorno, y vista de Inicio para dirección.
41. Las mismas acciones en el menú «Más» del móvil, con su icono.

**Cierre de mes**
42. Los 7 primeros días de cada mes, en Inicio aparece la tarjeta «Cierre de noviembre» con kilos, % del objetivo, separación, CO2 y ahorro.
43. Un botón descarga el informe del mes anterior.
44. Otro lo abre en «Para dirección». Al cerrarla, no vuelve hasta el mes siguiente.

**Web y planes**
45. /web/: el plan Empresa incluye el resumen para dirección con coste, retorno y tendencia.
46. /web/: también el control de cumplimiento y la calidad de los datos, en la tarjeta y en la tabla comparativa.

**Calidad**
47. Todo lo nuevo está traducido a inglés, catalán y euskera.
48. La prueba del doble toque (v37) dependía de la velocidad del equipo. Ahora es fiable.
49. Accesibilidad: tabla de departamentos con cabeceras, gráficos descritos para lectores de pantalla y foco visible en los botones nuevos.
50. Pruebas nuevas en `tests/v38.spec.js`: periodos, exportaciones, coste, vistas preparadas, enlaces, atajo y cierre de mes.

### v38.1 · Cada widget en su sitio
1. Balance y el resto de tableros se colocan sin huecos: si nadie ha movido los widgets a mano, se prueba a reordenarlos (sin alejarlos de su sitio lógico) y se elige la colocación con menos huecos.
2. Cada widget se alarga hasta el que tiene debajo: ya no quedan cajas colgando al final ni espacios en blanco entre columnas.
3. Sin recogidas, Balance solo enseña el objetivo del mes y cómo empezar; las tarjetas que saldrían a cero vuelven solas con la primera recogida. Lo mismo en Inicio.
4. Las cifras de la empresa (personas, factura, cuota y € por kilo) viven solo en «Para dirección › Coste y retorno»; Gestores enlaza ahí.
5. Resumen indica qué cifras son de todo el historial y cuáles del mes.
6. Pruebas nuevas en `tests/orden.spec.js`.

## v37 · 50 mejoras

**Anotar recogidas**
1. El campo de kilos no deja escribir letras sueltas: solo cifras, coma, punto y unidades.
2. Entiende «2,5 kg», «2.5kg» o «3 kilos», y al salir del campo lo deja como «2,5».
3. Entiende gramos: «500 g» se guarda como 0,5 kg.
4. Se recuerda el último tipo de residuo elegido, como ya pasaba con el grupo y la zona.
5. Al tocar el campo de kilos se selecciona el número, para escribir encima sin borrarlo; en todos los campos de kilos (QR, widgets rápidos, gestores) sale el teclado numérico con la tecla «Hecho».
6. Un doble toque en «Guardar» ya no muestra el error de «escribe los kilos» justo después de guardar.
7. Si cierras la pestaña con kilos escritos sin guardar, el navegador pregunta antes.
8. «Como la última» ocupa todo el ancho del formulario en escritorio: antes dejaba un hueco grande en la columna izquierda.
9. Cada registro tiene un identificador único aunque se guarden dos en el mismo milisegundo.

**Inicio y Balance**
10. La previsión del mes es la misma en Inicio y en Balance (antes una decía 114 % y la otra 116 %).
11. La previsión de Inicio espera a tener datos de al menos tres días, igual que la de Balance, en lugar de decidirlo por el día del mes.
12. El objetivo mensual acepta decimales con coma («62,5»).
13. Si el objetivo no es un número válido, se dice en lugar de ignorarlo en silencio.
14. El objetivo se muestra con coma decimal, como el resto de cifras.

**Avisos**
15. Los avisos duran según lo largos que son (entre 2,2 y 8 segundos), para que dé tiempo a leerlos.
16. Un aviso se cierra al tocarlo.
17. Un aviso no desaparece mientras el ratón está encima.

**Datos**
18. Pestañas sincronizadas: lo que se anota en una pestaña aparece en las demás sin recargar.
19. También el objetivo mensual se sincroniza entre pestañas.
20. Si la app se queda abierta de un día para otro, al volver a ella se actualizan «hoy», la fecha y el mes.
21. Aviso cuando el espacio del dispositivo está casi lleno, con la recomendación de descargar una copia.
22. Los CSV llevan la marca UTF-8: Excel muestra bien «cartón» y «electrónica».
23. Los CSV están protegidos contra la inyección de fórmulas: un nombre que empiece por «=», «+» o «@» no se ejecuta en Excel. También en el panel de administración.

**Buscador «¿Dónde va?»**
24. Nuevo destino: medicamentos → Punto SIGRE de la farmacia.
25. Nuevo destino: ropa, calzado y textil → contenedor de ropa o entidad social.
26. Nuevo destino: muebles y voluminosos (sillas de oficina, archivadores, mamparas…).
27. Nuevo destino: escombros y restos de obra → punto limpio.
28. Vapeadores, cigarrillos electrónicos, patinetes y pequeños electrodomésticos → RAEE.
29. Mascarillas, guantes, toallitas, tickets y papel térmico → resto.
30. Tapas de yogur, pajitas, porexpán, aerosoles vacíos y más → envases.
31. Sobres con ventana, papel de regalo, tubos y cajas de cartón → papel.
32. Corcho, bolsitas de té, cáscaras de huevo, plantas → orgánico.
33. Pilas de botón y de reloj, baterías de patinete → pilas.
34. Pegamentos, siliconas, insecticidas, aceite de motor y termómetros de mercurio → químicos; tiras LED y focos → bombillas; cintas y cabezales de impresora → tóner.
35. Los destinos nuevos se traducen a inglés, catalán y euskera, y se encuentran buscando en esos idiomas («pills», «roba», «aulkia»…).

**Teclado**
36. Atajo «S»: escanear el QR de un contenedor.
37. Atajo «A»: abrir Ajustes.
38. Los dos aparecen en la ayuda de atajos («?»).

**App instalable, buscadores y accesibilidad**
39. El título de la pestaña del navegador dice la sección («Anotar · EcoPunto»).
40. Se quita la descripción duplicada de la página (había dos y los buscadores usaban una al azar).
41. Enlace canónico en la app y en /web/.
42. Mensaje claro si el navegador tiene JavaScript desactivado.
43. El manifiesto usa los colores del diseño actual (antes el cartón kraft de versiones antiguas) en la pantalla de arranque.
44. Atajos de la app instalada: «Anotar una recogida» y «Ver el balance», además de «Escanear».
45. Manifiesto con identificador y categorías, como piden las tiendas de PWA.
46. /web/ deja hacer zoom con los dedos (antes estaba bloqueado, un fallo de accesibilidad WCAG 1.4.4).
47. /web/ tiene datos estructurados (schema.org) para que Google muestre EcoPunto como aplicación.
48. Las imágenes de /web/ se decodifican sin bloquear el desplazamiento.
49. La página de impacto que se comparte tiene vista previa (título, descripción e imagen) en WhatsApp, LinkedIn o correo.
50. Las pruebas automáticas comprueban también la sintaxis de las traducciones, y hay pruebas nuevas en `tests/v37.spec.js`.

## v36 · Rutina diaria

- **«Últimos registros»** (Balance › Informe) dice de cuándo es cada uno: «hoy», «ayer», el día de la semana o la fecha.
- **«Como la última»** en Anotar: un toque deja tipo, grupo, zona y destino (en electrónica) como en la última recogida, pone el cursor en los kilos y recuerda cuántos fueron («La última vez: 4,5 kg»). Se esconde cuando el formulario ya coincide.
- Pruebas en `tests/v36.spec.js`.

## v35 · Los botones «×» vuelven a hacer lo suyo

- **Fallo corregido:** cada vez que se repintaba Balance, su código conectaba *todos* los botones «×» de la página a «borrar registro», no solo los de su lista. Si eso ocurría con otra cosa abierta:
  - en el historial, la × borraba sin refrescar la lista y el registro seguía viéndose;
  - «Borrar entrega» (Gestores) y «Quitar contenedor» (Ajustes) dejaban de hacer su función.
  
  Ahora solo se conectan los de «Últimos registros».
- Al volver al historial tras borrar o corregir, el foco y la vista vuelven al buscador.
- Pruebas de regresión en `tests/v34.spec.js` (bloque v35).

## v34 · Deshacer un borrado

- Borrar un registro, en Balance o en el historial, era definitivo: un toque en la × equivocada y se perdía. Ahora, durante 10 segundos, una barra «Registro borrado: 5,5 kg de envases… · Deshacer» lo recupera tal cual estaba.
  - **En este dispositivo:** vuelve el mismo registro, en su sitio por fecha.
  - **En una organización compartida:** se anota de nuevo con su fecha original, usando las mismas funciones del servidor que al anotar.
  - No sale al deshacer una recogida recién guardada, porque eso ya es un deshacer.
- Comprobado en la web publicada: funciona en los cuatro idiomas, sin errores, y sin conexión abre, guarda y genera el PDF.
- Pruebas en `tests/v34.spec.js`.

## v33 · Atajos de teclado

- En el ordenador: **N** anota, **/** busca dónde va un residuo, **1–4** cambian de sección, **H** abre el historial y **?** muestra la lista. **Ctrl+K** sigue abriendo el buscador de acciones, que ahora incluye «Atajos de teclado» (solo con ratón y teclado).
- No actúan mientras se escribe en un campo, con una ventana abierta ni con Ctrl, Alt o Cmd pulsados.
- Corregido el comentario del aviso de duplicados: el problema de la tecla Intro era que activaba «Guardar otra» al recibir el foco.
- Pruebas en `tests/v33.spec.js`.

## v32 · Nombres largos y uso sin conexión vigilado

- **Nombres largos en Anotar:** un departamento o una zona con nombre largo («Departamento de Administración y Finanzas Corporativas») se cortaba en su botón. Ahora el texto se parte en varias líneas y se lee entero.
- **Prueba de uso sin conexión:** cada script, estilo y librería que carga la página, más el generador de PDF, debe estar en la caché del service worker y existir en el repositorio. Si se añade un archivo y se olvida en `sw.js`, la prueba falla. El lector de códigos de barras y el OCR siguen guardándose la primera vez que se usan, porque pesan mucho.
- Pruebas en `tests/v31.spec.js` (bloque v32).

## v31 · ¿La misma recogida dos veces?

- En equipos pasa a menudo: dos personas vacían el mismo contenedor, o alguien pulsa dos veces, y la recogida se anota repetida e infla el balance. Ahora, si ya hay una recogida igual (mismo tipo, kilos, grupo y zona) de hace menos de 10 minutos, la app pregunta antes de guardar: «Hace 3 min ya se anotó lo mismo… ¿Es otra recogida?», con dos botones, «No, es la misma» y «Guardar otra». En una organización compartida avisa de que quizá la anotó otra persona.
- Solo con fecha «Hoy»: con fechas pasadas, dos recogidas iguales el mismo día son normales. Cambiar algo del formulario o pulsar Escape descarta la pregunta, y la tecla Intro en «Kilos» también pasa por la comprobación.
- Traducido el texto de la página pública de impacto, que se había quedado en castellano.
- Pruebas en `tests/v31.spec.js`.

## v30 · Repaso de idiomas

Revisión automática de toda la app en inglés buscando texto que se quedaba en castellano:
- **Fecha de Inicio** («Jueves, 17 de diciembre»): se escribía antes de cargar el idioma. Ahora Inicio se repinta en cuanto el idioma está listo.
- **Etiqueta para lectores de pantalla al mover tarjetas** («Mover X. Arrastra la luz…»), en todas las tarjetas del tablero: reescrita para que se pueda traducir.
- Traducidos: comparativa del mes en los KPI, «Quedan N días», participación, ganadores de la liga, nota de los factores CO2, estimación de ahorro en Gestión, tabla GRI, textos de Ajustes (PIN, contenedores, factores por defecto, ejemplo de nombre) e importación CSV.
- Historial, corrección de registros, fecha al anotar y copia de seguridad, traducidos a inglés, catalán y euskera.
- Prueba de regresión en inglés en `tests/v29.spec.js`.

## v29 · Que no se pierdan los datos del dispositivo

Sin organización compartida, todo vive en el navegador: borrar los datos de navegación (o que Safari limpie una web tras días sin abrirla) lo borra todo. La copia de seguridad ya existía, pero nadie la recordaba.
- **Aviso en la campana:** «Copia de seguridad», con botón «Descargar», si hay registros y la última copia tiene más de 30 días, o si nunca se ha hecho y el primer registro tiene más de 14. Al hacerla, el aviso desaparece. No sale en organizaciones compartidas, porque sus datos ya están en la nube.
- **«Copia de seguridad e importar»** muestra la fecha de la última copia.
- **Almacenamiento persistente:** tras las primeras recogidas, la app pide una vez al navegador que no borre sus datos por falta de espacio.
- Pruebas en `tests/v29.spec.js`.

## v28 · CSV del historial filtrado

- **«Descargar CSV» en el historial** exporta exactamente lo filtrado: por ejemplo, todo el vidrio de noviembre para el gestor de residuos, o lo de un departamento. El nombre del archivo dice qué lleva (`EcoPunto_Mi_empresa_historial_vidrio_2026-11.csv`). Usa el mismo formato que Balance › Datos, así que sirve para las mismas hojas de cálculo. Sin resultados, el botón se oculta.
- Pruebas en `tests/v27.spec.js` (bloque v28).

## v27 · Fecha al anotar

- **Hoy · Ayer · Otro día** en Anotar. Antes todo se guardaba con la hora del momento, así que quien anota el viernes lo de la semana (o lo de ayer, que se olvidó) repartía mal el balance mensual y la serie semanal.
  - «Hoy» es lo de siempre.
  - «Ayer» y «Otro día» guardan ese día a la hora actual. El calendario no deja elegir días futuros ni de hace más de 2 años.
  - Mientras no sea hoy, un aviso amarillo dice con qué fecha se guardará («Se guardará con fecha miércoles, 16 de diciembre»), y la confirmación lleva la fecha.
  - La elección se mantiene para anotar varias seguidas y vuelve sola a «Hoy» al salir de Anotar o tras 15 minutos sin anotar.
  - En organizaciones compartidas la fecha viaja al servidor; no hace falta cambiar la base de datos.
- Pruebas en `tests/v27.spec.js`.

## v26 · Corregir registros

- **«Corregir» en cada fila del historial** (✎ junto a ×). Antes, un 5 kg que era 0,5 o un departamento equivocado solo se arreglaba borrando y volviendo a anotar, y la fecha original se perdía. Ahora se abre el registro con sus datos: tipo, kilos (admite coma), fecha (no futura), departamento, zona, segunda vida y peso estimado.
  - **En este dispositivo:** se cambia en el sitio, con PIN si lo hay. Si cambias la fecha, el registro pasa a su sitio en el historial.
  - **En una organización compartida** (solo responsables, con conexión): se guarda el registro corregido con su fecha y luego se quita el original, con las mismas funciones del servidor que anotar y borrar. No hace falta cambiar la base de datos y el cambio queda en la actividad. Si el servidor rechaza la corrección, el original no se toca.
  - Los registros aún pendientes de enviar se corrigen en la cola.
- Diálogos revisados con axe en tema claro y oscuro: 0 problemas.
- Pruebas en `tests/v25.spec.js` (bloque v26), incluida una organización simulada.

## v25 · Historial completo de registros

- **Historial de registros.** En Balance › Informe solo se veían las 6 últimas recogidas, así que un error de la semana pasada no se podía encontrar para borrarlo. Ahora «Ver todo el historial» abre una ventana con:
  - buscador por tipo, departamento o zona, y filtros por tipo y por mes;
  - el total del filtro («12 registros · 48,5 kg»);
  - la lista por fechas, de 50 en 50;
  - borrado con los permisos de siempre: PIN en local, responsable en una organización compartida (a quien no lo es se le explica que lo pida). Tras borrar, el historial vuelve con los mismos filtros.
- También desde el buscador de acciones (Ctrl+K): «Historial de registros».
- Traducciones: quitadas dos filas duplicadas y una prueba que impide que vuelva a pasar.
- Código en `js/35-historial.js`; pruebas en `tests/v25.spec.js`.

## v24 · Datos a salvo y errores que se explican

- **Sin pérdidas silenciosas.** Si el navegador se queda sin espacio, la app avisa de que el último cambio no se ha guardado y propone la copia de seguridad o la nube. Antes fallaba sin decir nada.
- **Datos guardados revisados al cargar.** Kilos escritos con coma o como texto se convierten; se descartan los registros sin tipo conocido, sin fecha válida o con kilos fuera de lo razonable (más de 0 y hasta 10 000 kg, el mismo límite que al anotar). También al salir de una organización compartida.
- **Versión real en los avisos de error.** Los avisos automáticos de errores decían siempre «13.0.0»; ahora llevan la versión publicada (una prueba vigila que coincida con `sw.js`). La versión también sale al pie de Ajustes, para soporte.
- **Página pública de impacto.** Enlace mal copiado, página desactivada o sin conexión: cada caso tiene su título, una explicación y una salida («Reintentar», «Conocer EcoPunto»). Corregida la concordancia «la ha desactivado». La gráfica empieza en el primer mes con datos.
- **Modo pantalla:** la evolución mensual empieza en el primer mes con datos.
- Rendimiento comprobado con 10 000 recogidas: cada sección se pinta en menos de 0,15 s.
- Pruebas en `tests/v24.spec.js`.

## v23 · Informes de imprenta y pantallas sin texto cortado

- **Informe PDF.** Cada título reserva el sitio de lo que lleva debajo (tabla, barras o gráfico), así que ninguno se queda solo al pie de página. Las conclusiones van justo tras el análisis; el detalle de registros pasa a un **anexo** al final y las referencias salen en letra pequeña, como una bibliografía. Con la demo, 4 páginas en vez de 5.
- **Informe anual.** La columna «Fuente» de los factores de CO2 ya no se corta: el texto largo pasa a la línea siguiente. Los meses sin datos se ven como un hueco suave, no como barras grises llenas.
- **Vista previa del informe** sin meses vacíos delante y con el índice nuevo.
- **Balance → Resumen:** las cuatro cifras ocupan dos columnas del tablero y no se parten; la cifra de cada barra («31,3 kg») nunca se corta en dos líneas (también en ESG).
- **Balance → Gestores:** el formulario de entregas ocupa dos columnas; antes el campo «Residuo» se salía de la tarjeta.
- **Balance sin registros:** un aviso explica qué saldrá ahí y lleva a anotar la primera recogida, en vez de una pantalla de ceros.
- **Primeros pasos en el móvil:** solo el siguiente paso, con «Ver los 5 pasos» para desplegar; «Anotar recogida» queda a la vista. En pantallas anchas, cinco columnas más limpias.
- **Asistente «Compartir con tu equipo»:** se cierra con Escape y devuelve el foco a donde estaba.
- Equipos: los botones «Sin daños», «No enciende»… ya no tocan el borde. Textos de ejemplo más cortos en «Datos del informe».
- Revisión de accesibilidad automática (axe, WCAG 2.1 AA) en todas las secciones, con y sin datos: sin incidencias.
- Pruebas en `tests/v23.spec.js`.

## v22 · Primeros pasos, informe PDF mejor maquetado y arranque más ligero

- **Primeros pasos.** Una organización recién creada ya no ve indicadores a cero ni una «previsión 0 %» en rojo: el Inicio enseña una lista de puesta en marcha (primera recogida, objetivo del mes, contenedores con QR, compartir con el equipo y primer informe). Cada paso lleva a su sitio y se marca solo; la lista desaparece al completarla o con «Ocultar». No sale con datos de demostración.
- **Indicadores honestos.** Sin registros no se muestra la tira de indicadores; con pocos días de mes la previsión dice «previsión en unos días» en vez de un porcentaje engañoso.
- **Informe PDF.** Los títulos ya no se quedan solos al pie de una página, las tablas cortas no se parten, las largas repiten la cabecera en cada página, la evolución mensual empieza en el primer mes con datos y las referencias no ocupan una página casi vacía. Igual en el informe anual.
- **Arranque más ligero.** El generador de PDF (356 KB) se carga cuando hace falta (o en un momento libre tras abrir), no al arrancar. Funciona igual sin conexión: el service worker lo sigue guardando.
- Buscador «¿Dónde va?»: texto de ejemplo más corto, que ya no se corta.
- Código: final de `js/34-enfoque.js` y de `css/vida.css`, `pdfLoad()` en `js/01-base.js`; pruebas en `tests/v22.spec.js` (incluida una que comprueba que cada fila de traducciones tiene sus cuatro idiomas).

## v21 · Enfoque: datos fiables y un Inicio que va al grano

EcoPunto vende un informe en el que se pueda confiar (auditoría, ESG, CO2). Esta versión cuida eso:

- **Deshacer tras guardar.** Al anotar una recogida (Inicio, Anotar, QR o Equipos) aparece una barra con «Deshacer» durante 8 segundos. En una organización compartida se puede deshacer si el registro aún no ha salido del dispositivo o si eres responsable; si no, la barra indica que lo borre un responsable en Balance.
- **Aviso de kilos fuera de lo normal.** Si lo anotado es 5 veces la mediana de los últimos registros de ese tipo (y al menos 5 kg más), la barra se pone amarilla y lo dice, con «Deshacer» a mano. Evita el típico 45 por 4,5.
- **Inicio centrado en un dispositivo nuevo.** «Lo que puedes hacer», «Consejo del día», «Este mes» y «Ahorro estimado» repetían la navegación o los indicadores: empiezan guardados en Personalizar. Quien ya tenía su Inicio lo conserva tal cual.
- **Buscador Ctrl+K:** el cursor entra en el campo al momento (antes se podían perder las primeras teclas).
- Código: `js/34-enfoque.js`; estilos de la barra al final de `css/vida.css`; pruebas en `tests/v21.spec.js`.

## v20.1 · El tipo de residuo elegido se mueve

- En «Anotar recogida» (Inicio) y en la sección Anotar, el icono del tipo de residuo seleccionado se anima en bucle mientras está elegido (la bombilla brilla, el vidrio se balancea…). Los demás siguen quietos hasta pasar el ratón. Sin animación con «Movimiento reducido» o el modo calma.

## v20 · Movimiento suave y más personalidad

- Al abrir una sección las tarjetas entran subiendo un poco, escalonadas, y las barras se llenan desde cero. Lo hacía `js/33-vida.js` (se quitó en la v51) con la API de animaciones: así no vuelve a empezar (ni parpadea) cuando la app recoloca las tarjetas al cargar.
- Al abrir la app, las cifras de los indicadores suben desde cero hasta su valor.
- Iconos de cabecera en baldosa con relieve y el color de cada tarjeta; al pasar el ratón por la tarjeta, el icono se inclina con un rebote y su parte móvil se anima.
- Tarjetas que se elevan al pasar el ratón, botones que se hunden al pulsar y vuelven con rebote, el tipo de residuo elegido da un saltito y brilla en su color, y cada indicador lleva su franja de color.
- Nada se mueve solo en bucle: todo responde a algo. Con «Movimiento reducido» del sistema o el modo calma no hay animaciones. Estilos en `css/vida.css`.

## v19 · Acabado más sobrio y un arreglo de seguridad

- Todas las funciones siempre visibles: se retira el modo sencillo (y su selector en Ajustes y en Personalizar). Se borran `js/30-avanzado.js`, `css/avanzado.css` y la clave `ep_adv`.
- Seguridad: el logo de una configuración importada (enlace, QR o nube) se comprueba entero; antes solo se miraba el principio y se podía colar código en la página.
- Fechas: los CSV, el inventario, los nombres de archivo y la fecha por defecto de los formularios usan la fecha local (antes la de UTC: entre las 00:00 y las 02:00 salía el día anterior).
- El fondo con el nombre de la organización es mucho más tenue (y más aún en el móvil): ya no se cruza con los títulos.
- Acabado de oficina en toda la app: separadores finos y continuos (antes discontinuos de 2 px), recuadros interiores con borde fino y suave, e icono, título y enlace de cada tarjeta en una sola fila.
- El diploma del mes ya no se sale de su tarjeta cuando es estrecha.
- El punto para mover cada tarjeta es gris y solo toma color al pasar el ratón o al arrastrar.
- Las cifras que se escriben (kilos, objetivo) van en letra de texto: en la stencil el «0» parecía «()».
- Indicadores: «Participación» dice de cuántos grupos (p. ej. «3 / 3») y las subidas grandes se redondean («×70» en vez de «×70,3»).

## v18 · Un solo estilo, fondo con el nombre de la organización

- Se retira el estilo «divertido»: la app usa siempre el estilo profesional (ya no hay selector en Ajustes).
- Fondo en movimiento con el nombre de la organización: filas de letra grande y muy tenue que se desplazan despacio por detrás de las tarjetas. Se para con «Movimiento reducido» del sistema o con el modo calma.
- Rediseño: títulos de tarjeta en letra de texto (sin mayúsculas de cómic), esquinas más suaves, barras finas de color liso, botones con borde fino y etiquetas de campo discretas.

## v17.1 · Estilo profesional más estable y legible

- El estilo profesional sale de serie en todos los espacios, también en centros educativos (el divertido se elige en Ajustes → Apariencia).
- En el estilo profesional las secciones se desplazan como una página normal: ya no se encogen con zoom ni se recortan para caber en pantalla.
- Fuera los bucles que parpadeaban: luces de estado de los widgets, banda de la recomendación, rayas de las barras, olas y burbujas del cubo, giro del logo.
- Equipos rediseñado: «Pasos a seguir» siempre visible, etiquetas dentro de la ficha, inventario a dos columnas con la lista a todo lo ancho.
- Letra mínima de 13 px en las etiquetas pequeñas.

## v17 · Estilo profesional
- **Estilo profesional por defecto en empresas y oficinas** (y en «Otro»); los centros educativos siguen con el estilo divertido. Se cambia en Ajustes → Apariencia → **Estilo** (se guarda por dispositivo en `ep_estilo`).
- Misma identidad que la web (stencil y colores de contenedor), pero en versión de oficina: tarjetas con borde fino y sombra suave en vez de sombras de cómic, fondo liso sin animación ni nombre de la empresa desfilando, iconos quietos, avisos rectos y nada que salte al pasar el ratón.
- Titular «Panel de residuos» (si la frase de portada no se ha personalizado) y, encima, la organización y la fecha en vez del saludo.
- **Widget «Indicadores clave»**, justo después de «Anotar recogida» en estilo profesional: kilos del mes, tasa de separación, CO2 evitado, kilos por persona (o ahorro estimado), objetivo con previsión y participación. Cada cifra se compara con los mismos días del mes anterior. En móvil sale compacto para que Anotar siga a mano.
- Código: `js/32-profesional.js`, `css/profesional.css` y un script de una línea en el `<head>` de `index.html` que pone `html[data-pro]` antes de pintar.

## v13 · Lista para vender
- **Modo sencillo por defecto:** la app enseña anotar, contenedores, balance e informe. Ajustes → Apariencia → **Modo avanzado** (o Inicio → Personalizar) muestra equipos/RAEE, liga, retos, sedes, gestores, ESG, piloto automático y modo pantalla. Se guarda por dispositivo (`ep_adv`). Código: `js/30-avanzado.js`, `css/avanzado.css`.
- **Aviso de errores gratis:** `js/00-errores.js` manda los fallos de JavaScript (sin datos personales) a Supabase; los responsables los ven en `admin.html` → Errores de la app. SQL: `supabase/v13_errores.sql`.
- **Supabase siempre despierto y copia diaria cifrada:** `.github/workflows/supabase-despierto.yml` y `copia-seguridad.yml`. Secretos y restauración en [docs/copias-y-errores.md](docs/copias-y-errores.md).
- **Precios en la web** (`/web/#planes`): piloto gratis, Esencial, Empresa y Corporativo, mensual o anual. Los importes se cambian en `PRECIOS` al final de `web/web.js`.
- **Kit de piloto:** acuerdo, encuesta antes y después, informe final, caso de éxito y plan de pruebas en móviles reales en [docs/kit-piloto/](docs/kit-piloto/README.md).

## Espacios e Inicio con widgets (v5)

- Toca el logo de EcoPunto para cambiar de organización (centro, empresa, oficina, demo). Cada una guarda sus propios datos en el dispositivo; "main" conserva los datos de versiones anteriores.
- El Inicio es una rejilla de widgets que se pueden mover y ocultar con **Personalizar** (se guarda por espacio).
- Solo en organización: liga del mes, participación (quién falta por anotar y recordatorio), avisos que necesitan atención, código para invitar y **modo pantalla** para una tele.
- v5.1: en ordenador cada sección cabe en la pantalla sin bajar (el Inicio es un tablero con páginas: flechas, puntos, rueda del ratón o RePág/AvPág). Los widgets se mueven manteniéndolos pulsados y arrastrando (también en el móvil).
- v5.2: en ordenador no hay barras de desplazamiento: los widgets crecen hasta que cabe su contenido, las listas largas van por páginas dentro de su tarjeta y los desplegables que no caben se abren encima. Empresa: pestaña **Gestores** en Balance (archivo cronológico de entregas a gestor autorizado con n.º de documento y CSV para auditoría, cifras de la empresa: personas, €/kg) y widgets **Próximas recogidas** y **Ahorro estimado**.

## v8.2 · Idiomas

- La app está en **castellano, inglés, catalán y euskera**. Se elige en Ajustes → Apariencia → Idioma; la primera vez se usa el idioma del navegador.
- `js/22-idiomas.js` traduce lo que aparece en pantalla (textos, marcadores, etiquetas accesibles y avisos) con el diccionario `js/i18n/textos.js` (filas `[es, en, ca, eu]`), que solo se descarga si el idioma no es el castellano. Los números, meses y días se respetan.
- Lo que escribe cada organización (nombres de departamentos, zonas, contenedores) no se traduce. El buscador entiende también palabras en el idioma elegido (`I18N_KW`).
- Para añadir un texto nuevo: añade su fila a `js/i18n/textos.js`. Si un texto tiene números, escríbelo con `{0}`, `{1}`…
- v8.3: también se traducen los PDF (informe, informe anual y certificado de borrado), el Excel anual, el panel de administración y la web de presentación, que tienen su propio selector de idioma. Los nombres que pone la organización se mantienen y el resto de la frase se traduce (huecos `{s}` en el diccionario).
- Siguen en castellano los textos legales, que son borradores pendientes de revisión.

## v8.1 · Accesibilidad y tutorial

- **Revisión de accesibilidad** (WCAG 2.2 A y AA) con axe-core en todas las secciones, Ajustes, bienvenida, panel de administración, web y textos legales; queda como prueba automática (`tests/accesibilidad.spec.js`) para que no vuelva a fallar. Arreglado: contraste del botón «+ Anotar», tamaño de los puntos de página del Inicio (24 px), nombres accesibles del logo, la campana y la bienvenida, enlace «Saltar al contenido», gráficos mensuales y de reparto con descripción en texto, ventanas con foco atrapado, Escape y vuelta del foco, y cortes de palabra en los tipos de residuo del móvil. Declaración en [`legal/accesibilidad.html`](legal/accesibilidad.html).
- **Tutorial interactivo** la primera vez que alguien entra (también en la demo): ilumina Anotar, ¿Dónde va?, las secciones, Avisos, Ajustes y el selector de organización. Se recorre con botones o flechas, se salta con Escape y se puede repetir en Ajustes → Ver el tutorial.

## v8 · Sedes, retos, avisos, albaranes e informe anual

- **Varias sedes.** Ajustes → Sedes: cada sede (oficina, nave, centro) con su ciudad, sus personas y sus zonas. Balance → **Sedes** las compara por kilos, kilos por persona, % separado del resto, CO2 evitado, recogidas, días con registro y evolución de 6 meses, con periodo elegible. Widget **Sedes** en Inicio. Las recogidas se asignan a la sede por su zona, así no cambia nada al anotar.
- **Retos entre departamentos** con el premio que pone la empresa: residuo (o todo lo separado), métrica (kilos, recogidas, días anotando o kilos por persona), fechas y quién participa. Clasificación en directo en Balance → Departamentos y logros y widget **Reto** en Inicio; al terminar muestra el ganador.
- **Avisos** (campana junto a Ajustes): contenedores que toca vaciar (según el mapa y la frecuencia de cada residuo), departamentos que llevan días sin anotar (los días se eligen) y retos que terminan o ya tienen ganador. Cada aviso tiene su acción (anotar, enviar recordatorio, ver el reto). **Notificaciones** del navegador opcionales en cada dispositivo; con la app instalada en Chrome, el service worker avisa en segundo plano de los contenedores que vencen (sincronización periódica).
- **Foto del albarán** en Balance → Gestores: la app lee el texto en el dispositivo (Tesseract.js, `vendor/tesseract/`, unos 6 MB que solo se descargan la primera vez) y rellena fecha, kilos (prefiere el peso neto, pasa toneladas a kilos), residuo por su **código LER**, n.º de documento y gestor. La foto no sale del dispositivo. Nuevo campo LER en las entregas y en el CSV.
- **Informe anual** en Balance → Informe: **PDF** para la memoria de sostenibilidad (portada, indicadores **GRI 306-3, 306-4 y 306-5**, por tipo, mes a mes, sedes, departamentos, retos, entregas a gestor con LER, equipos dados de salida y metodología con los factores de CO2) y **Excel (.xlsx)** con una hoja por apartado y todos los registros del año. El Excel se genera en el navegador sin librerías.
- **Servidor:** `supabase/v8_empresas.sql` (también al final de `ecopunto_supabase.sql`) añade las solicitudes de demo y los ajustes compartidos (`org_settings`, `ep_xs_get`, `ep_xs_put`, solo responsables, con control de versión). Va después de v6 y v7. Sin aplicarlo, sedes y retos se guardan en el dispositivo.

## v11 · El mapa del edificio en 3D

- Al pulsar **Listo** en el editor del mapa, el plano se levanta como una maqueta: las plantas suben, las paredes crecen y los contenedores caen en su sitio.
- Cada contenedor lleva un aro con su estado (al día, pronto, toca vaciar); los que toca vaciar tienen además un haz de luz que se ve desde lejos.
- Arrastrar gira, la rueda o el pellizco acercan, y tocar un contenedor abre su ficha. Botones para ver todas las plantas apiladas, la vista desde arriba y recentrar. Interruptor 2D / 3D en la cabecera (se recuerda).
- El widget del mapa muestra una captura en 3D de la planta y el modo pantalla enseña la maqueta girando sola.
- Código en `js/25-mapa3d.js` y estilos al final de `css/mapa.css`. Usa un paquete reducido de three.js 0.187.0 (MIT, `vendor/three-ep.min.js`, unos 145 KB comprimido) que solo se descarga la primera vez que se abre la vista 3D. Sin WebGL, el mapa sigue en 2D.

## v7.1 · Web de presentación, textos legales y pruebas automáticas

- **Web de presentación** en [`web/`](https://julentellocervantes.github.io/ecopunto/web/): qué hace, para quién, cómo se pone en marcha, planes (piloto gratuito) y formulario para **pedir una demo**. Las solicitudes se guardan en Supabase (tabla `demo_requests`, función `ep_demo_request` de `supabase/v8_empresas.sql`) y se consultan desde el panel de Supabase. El botón «Probarla ahora» abre la app con `?demo=emp`.
- **Textos legales** en [`legal/`](legal/): política de privacidad, condiciones de uso, **contrato de encargo de tratamiento (art. 28 RGPD)** y declaración de accesibilidad. Son borradores para que los revise un abogado; los huecos marcados se rellenan con los datos del titular.
- **Pruebas automáticas** (`tests/`, Playwright) en escritorio y móvil: la app abre sin errores, demo, anotar, secciones, buscador, ajustes, PDF y CSV, panel de administración, web y enlaces legales. GitHub Actions (`.github/workflows/pruebas.yml`) las ejecuta en cada pull request y en `main`; un cambio solo se une a `main` con las pruebas en verde. En local: `npm install`, `npx playwright install chromium` y `npm test`.
- El service worker ya no devuelve la app al abrir otras páginas del sitio (web y textos legales).

## v7 · Mapa del edificio

- **Mapa por plantas.** Widget «Mapa del edificio» en Inicio y fila en Ajustes. Cada planta tiene sus salas (con nombre y zona) y sus contenedores colocados en su sitio. Hasta 12 plantas; se pueden duplicar si son iguales.
- **Tres formas de empezar:** subir un **boceto o plano** (foto, imagen o PDF), una **plantilla** (pasillo central, oficina diáfana, nave con oficinas, edificio en U) o **dibujar a mano** arrastrando sobre la cuadrícula.
- **Detección del boceto** (`js/17-plano.js`, todo en el navegador, la imagen no sale del dispositivo): umbral adaptativo para fotos con sombras, quita letras y manchas, endereza la foto, cierra los huecos de las puertas prolongando las paredes, convierte cada espacio cerrado en una sala (las salas en L se parten en rectángulos unidos) y lo ajusta a la cuadrícula. Se puede elegir el tamaño de los huecos de las puertas y dejar el dibujo de fondo en suave. Después se escribe el nombre de cada sala en una lista; si coincide con una zona, se asigna sola.
- **Editor:** mover y cambiar el tamaño de las salas (los contenedores de dentro se mueven con ellas), deshacer (Ctrl+Z), Supr para borrar, flechas para ajustar. Los contenedores de Ajustes se colocan tocando y luego tocando el mapa, o todos de golpe en la sala de su zona. Los nuevos se añaden también a la lista de contenedores para imprimir su QR.
- **Estado de cada contenedor:** verde (al día), ámbar (pronto), rojo con pulso (toca vaciarlo) o gris (sin datos), según el tiempo desde la última recogida y cada cuánto se vacía ese tipo (se puede cambiar por contenedor). Al tocarlo: últimas recogidas, cómo de lleno se vacía de media, **Anotar recogida** y su QR.
- **Modo pantalla:** el mapa en directo, rotando por las plantas.
- **Compartido:** con organización compartida, el mapa se guarda en el servidor (`supabase/v7_mapa.sql`, tabla `maps`, funciones `ep_map_get` y `ep_map_put` con control de versión para no pisar cambios de otro dispositivo). Sin esas funciones en el servidor, se guarda en el dispositivo. Permiso nuevo en el panel de administración: quién puede cambiar el mapa.
- Lectura de PDF con pdf.js 6.5 (Apache 2.0, `vendor/pdfjs/`), que solo se descarga al subir un PDF.

## v6 · Lista para empresas

- **Solo organizaciones.** Se quita el modo personal: la app se centra en empresas, oficinas y centros. Si un dispositivo tenía datos en el antiguo espacio Personal, se conservan como una organización llamada «Mi casa»; si estaba vacío, desaparece.
- **Inventario de equipos en la nube.** Con organización compartida, cada equipo (alta, borrado de datos certificado, salida) se guarda en el servidor y lo ven todos los responsables. Funciona sin conexión: los cambios esperan en el móvil y se envían al volver. La primera vez que un móvil entra en una organización, sube los equipos que tenía guardados solo en él.
- **Panel de administración** en [`admin.html`](https://julentellocervantes.github.io/ecopunto/admin.html) (también desde Ajustes → Responsables): resumen, responsables (añadir con código, quitar), permisos (quién puede anotar y quién gestiona el inventario), cambiar el código de acceso o el de responsable, **historial de cambios** (quién borró qué y cuándo) y **exportación para auditoría** (JSON completo y CSV de registros con quién los anotó, inventario e historial).
- **Un solo widget «Este mes»** con kilos y comparación, reparto por tipo, CO2 evitado con equivalencias y las últimas 8 semanas (sustituye a «Este mes», «Semana a semana» e «Impacto»).
- **8 temas (v14)**: Clarita (por defecto), Noche, Bosque, Océano, Atardecer, Lavanda, Lima y Alto contraste, todos con fondo animado propio. Quien tenía «Automático» pasa a Clarita (Medianoche pasa a Noche).
- **Escáner**: en modo «código de barras o QR» con ZXing, algunos QR de contenedor no se leían al reducir la imagen; ahora se prueba también jsQR sobre la imagen entera.
- **Código separado en archivos**: `css/` (base, vivo, secciones, widgets, organización, ajustes y temas, admin) y `js/` (numerados en el orden en que se cargan). Siguen siendo scripts normales sin compilación: las funciones y variables son globales y cada archivo puede usar lo de los anteriores. El service worker pide `css/` y `js/` primero a la red.
- Guía para un piloto con una empresa: [docs/piloto-empresa.md](docs/piloto-empresa.md).

### Estructura

| Archivo | Qué contiene |
|---|---|
| `index.html` | La app (marcado) y dos scripts pequeños que se ejecutan antes de pintar (tema y bienvenida) |
| `admin.html`, `js/admin.js`, `css/admin.css` | Panel de administración |
| `js/01-base.js` | Utilidades, espacios, tipos de residuo, configuración de la organización, CO2 |
| `js/02-iconos.js` | Iconos animados propios |
| `js/03-buscar.js` · `05-clasificar.js` | Buscador tolerante, foto, códigos de barras, catálogo |
| `js/04-interfaz.js` | Registros, accesibilidad, pestañas |
| `js/06-equipos.js` | Diagnóstico, registrar, inventario RAEE y certificado |
| `js/07-balance.js` | Balance, liga, logros e informe |
| `js/08-animacion.js` | Fondo vivo y respuesta al toque |
| `js/09-nube.js` | Datos compartidos (Supabase) e inventario en la nube |
| `js/10-widgets.js` · `11-mejoras.js` | Inicio con widgets, selector de organización, modo pantalla, gestores |
| `js/12-ajustes.js` | Ajustes, temas, primeros pasos, PIN |
| `js/13-anotar-qr.js` · `14-configuracion.js` · `15-arranque.js` | Anotar por bolsas, QR de contenedores, escáner, configuración, instalación y arranque |
| `js/16-mapa.js` · `17-plano.js`, `css/mapa.css` | Mapa del edificio y detección de bocetos y planos |
| `js/18-empresa.js` · `19-albaran.js` · `20-informe-anual.js`, `css/empresa.css` | Sedes, retos, avisos, diálogo accesible, foto del albarán e informe anual con Excel |
| `supabase/` | SQL del servidor (`ecopunto_supabase.sql` completo; `v6_inventario_auditoria.sql` y `v7_mapa.sql` para actualizar, en ese orden) |

## v5.7 · Móvil legible

- El ajuste de pantalla ya no encoge la app en móviles (antes bajaba la letra hasta un 84 % según el alto). Solo puede agrandarla un poco en pantallas anchas.
- Letra mínima en textos pequeños de widgets, Balance y Ajustes; los títulos de los widgets pasan a dos líneas en vez de cortarse.
- Anotar en móvil: 4 tipos por fila (3 en pantallas muy estrechas) con nombres completos, kilos y selects a ancho completo.
- Tablet: los widgets grandes ocupan todo el ancho. Los contenidos dejan sitio para el botón flotante.
- Los controles segmentados nuevos quedan solo en Ajustes (en Anotar y Equipos aplastaban las listas).

## v5.6 · Ajustes rediseñados y temas

- **Ajustes** como panel lateral (hoja inferior en móvil) con tarjetas: Apariencia, Herramientas, Organización compartida y Datos y privacidad.
- Las opciones son filas con icono, título, descripción y flecha; los desplegables también. Los selectores (tamaño de texto, animaciones…) son controles segmentados.
- **Galería de temas**: se guarda por espacio y se aplica al instante, también al abrir la app. Desde v14 son 8, todos con fondo animado: Clarita (por defecto), Noche, Bosque, Océano, Atardecer, Lavanda, Lima y Alto contraste. Los datos de cada tema (colores, manchas y motivo del fondo) están en `THX` (`js/08-animacion.js`); sus variables CSS, en `css/ajustes-temas.css`.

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

## v9 · Siguiente ronda

- **Previsión del mes**: en Inicio y en Balance, «a este ritmo cerraréis el mes con X kg, el Y % del objetivo».
- **Rachas**: cada grupo muestra cuántas semanas seguidas lleva anotando (liga del Inicio y de Balance).
- **Avisos desde el QR**: al escanear un contenedor se puede avisar de que está lleno, roto o mal separado. Sale en la campana, pone el contenedor en rojo en el mapa y aparece en el panel de administración. Un aviso de «lleno» se resuelve solo al anotar la recogida.
- **Página pública de impacto** (`impacto.html`): un responsable la activa en Ajustes y obtiene un enlace propio (no el código de la organización) y una insignia para incrustar en la web. Solo muestra totales.
- **Indicadores ESG (GRI 306)** en Balance → ESG: residuos generados, no destinados y destinados a eliminación, tasa de valorización, peligrosos, kg por persona y tabla con código LER orientativo. CSV y texto para la memoria de sostenibilidad.
- **Resumen semanal** para Teams, WhatsApp o correo; **diploma PDF** del ganador del mes; **recogidas al calendario** (.ics).
- **Copia de seguridad** completa del dispositivo e **importar histórico** desde CSV (Ajustes).
- **Ctrl+K** (o Cmd+K) abre un buscador de acciones en el ordenador.
- Servidor: `supabase/v9_mejoras.sql` (también al final de `ecopunto_supabase.sql`).
