/* Páginas por sector de la web (web/hoteles.html, web/restaurantes.html…) y las dos herramientas gratuitas
   (web/codigos-ler.html y web/etiqueta-residuo-peligroso.html, con su texto en scripts/herramientas.js).
   La cabecera, el comprobador «¿Qué os pide la ley?» y el pie se copian de web/index.html, así que
   solo se mantienen allí. Aquí va lo propio de cada sector.

     node scripts/sectores.js              escribe las ocho páginas, web/residuos.js y sitemap.xml
     node scripts/sectores.js --comprobar  no escribe: falla si alguna no está al día (lo usa tests/v50.spec.js)

   Los códigos LER son los habituales; el que vale es el del documento de cada gestor.
   Tasas: «Las tasas de residuos en España 2026», Fundació ENT (134 municipios). */
const fs = require("fs"), path = require("path"), { HERR, paginas } = require("./herramientas.js"), { conVersion } = require("./version.js");
const WEB = path.join(__dirname, "..", "web"), URL_WEB = "https://julentellocervantes.github.io/ecopunto/web/";
const ENT = "https://www.fiscalidadresiduos.org/wp-content/uploads/2026/10/tasas_2026.pdf";
const MAPA = "https://servicio.mapa.gob.es/ca/alimentacion/temas/desperdicio/cuestionariodepreguntasyrespuestassobrelaleydeldesperdicio_tcm34-707324.pdf";

const S = [
{ f: "hoteles.html", c: "#7B4A26", t: "#fff", neg: "hotel", pers: 45, sedes: 1, rec: "gestor", nav: "Hoteles",
  title: "Gestión de residuos en hoteles: registro, gestor y auditoría · EcoPunto",
  desc: "Qué residuos salen de un hotel, qué os pide la ley y cómo tener la carpeta lista para la inspección o la ISO 14001. Un mes gratis y sin tarjeta.",
  h1: "Los residuos del hotel, demostrados",
  lead: "Cocina, bar, pisos y mantenimiento tiran cosas distintas a horas distintas. EcoPunto lo junta todo, planta a planta, en una carpeta lista para la inspección, la ISO 14001 o la etiqueta ambiental que estéis buscando.",
  ht: "Qué se tira en un hotel y dónde",
  zonas: [
    ["Cocina", "Restos de comida", "20 01 08"], ["Cocina", "Aceite de freír", "20 01 25"], ["Bar y comedor", "Botellas de vidrio", "15 01 07"], ["Bar y comedor", "Envases de plástico, lata y brik", "15 01 06"],
    ["Pisos", "Papel, folletos y cartón", "20 01 01"], ["Lavandería", "Sábanas y toallas viejas", "20 01 11"], ["Mantenimiento", "Fluorescentes y bombillas", "20 01 21*"], ["Mantenimiento", "Pilas y baterías", "20 01 42*"],
    ["Habitaciones", "Televisores, neveras y secadores rotos", "20 01 35*"], ["Habitaciones", "Colchones y muebles", "20 03 07"]],
  hd: "Un día cualquiera",
  dia: [["09:30", "Mantenimiento cambia tres fluorescentes.", "Los anota y empieza la cuenta de seis meses: EcoPunto avisa un mes antes de que se pasen."],
    ["12:00", "Pisos baja el papel y los envases de las plantas.", "Escanean el QR del cuarto de basuras, ponen las bolsas y listo. Sin cuenta y sin báscula."],
    ["16:30", "Cocina vacía el orgánico del mediodía.", "31 kg. Al cabo de un mes se ve qué días y en qué servicio se tira más."],
    ["18:00", "El gestor se lleva el aceite.", "Una foto al albarán y la entrega queda con sus kilos, su código y su documento."],
    ["Fin de mes", "Dirección abre el resumen.", "Kilos, coste, qué falta en la carpeta y un PDF de una página para el comité."]],
  dato: ["1.589 € al año", "es la tasa de residuos media de un hotel en 2026. Uno de cada cuatro municipios la baja a los negocios que separan bien o tiran menos comida: preguntad en el vuestro qué prueba piden."],
  plan: "Un hotel que tiene que demostrarlo va con el plan <b>Empresa, 79 € al mes</b>: carpeta para descargar, informe anual y hasta cinco hoteles. Si solo queréis medir en uno, el Esencial cuesta 29 €.",
  faq: [["¿Qué superficie cuenta para el plan contra el desperdicio de comida?", `La de restauración, no la de todo el hotel. Si varios hoteles comparten CIF, se suma la de todos: por encima de 1.300 m² os toca. Lo aclara el <a href="${MAPA}" target="_blank" rel="noopener">Ministerio de Agricultura</a>.`],
    ["¿El personal de pisos necesita una cuenta?", "No. Escanea el QR del cuarto de basuras con su móvil o con el de la empresa, elige el tipo y las bolsas y guarda. No se pide nombre ni correo."],
    ["Tenemos varios hoteles. ¿Cómo se ven?", "Cada hotel es una sede, con sus zonas, su enlace para anotar y su carpeta de auditoría. El Balance los compara por kilos y por persona."],
    ["¿Sirve si el gestor nos manda un Excel cada mes?", "Sí. Se importa y las entregas se rellenan solas. También vale con fotos de los albaranes."]] },

{ f: "restaurantes.html", c: "#F2C21F", t: "#16181A", neg: "restaurante", pers: 14, sedes: 2, rec: "mixto", nav: "Restaurantes y bares",
  title: "Residuos en restaurantes y bares: comida, aceite y la ley · EcoPunto",
  desc: "Qué os pide la ley si servís comida: separar, aceite usado, plan contra el desperdicio y sobras para llevar. Con un registro que se hace en dos toques.",
  h1: "Lo que se tira en cocina, apuntado y en regla",
  lead: "Restos de comida, aceite, vidrio y envases, en un local o en diez. Se anota al cerrar el turno, en dos toques y sin báscula, y queda la prueba para cuando la pidan.",
  ht: "Qué se tira en un restaurante y dónde",
  zonas: [["Cocina", "Restos de comida", "20 01 08"], ["Cocina", "Aceite de freír", "20 01 25"], ["Cocina", "Latas y botes de metal", "15 01 04"], ["Barra", "Botellas y tarros de vidrio", "15 01 07"], ["Barra", "Envases de plástico, lata y brik", "15 01 06"],
    ["Sala", "Servilletas y restos mezclados", "20 03 01"], ["Almacén", "Cajas de cartón", "15 01 01"], ["Almacén", "Productos de limpieza peligrosos", "20 01 29*"]],
  hd: "Un turno cualquiera",
  dia: [["12:30", "Llega el pedido y sobran cajas.", "El cartón se anota por bolsas o por cubos. No hace falta pesarlo."],
    ["16:45", "Cocina cierra el servicio del mediodía.", "Se vacía el orgánico y se apunta en dos toques. Queda con su hora y su zona."],
    ["17:15", "Viene la empresa del aceite.", "Foto al justificante: kilos, fecha y documento entran solos en la carpeta."],
    ["00:40", "La barra saca el vidrio.", "Se anota aunque no haya cobertura en el sótano. Se envía al volver la red."],
    ["Lunes", "Se mira la semana.", "Qué día se tiró más comida, en qué local y cuánto cuesta. De ahí sale qué cambiar en la carta."]],
  dato: ["788 € al año", "es la tasa de residuos media de un restaurante en 2026; la de un bar, 544 €. Uno de cada cuatro municipios la baja a los negocios que separan bien o tiran menos comida: preguntad en el vuestro qué prueba piden."],
  plan: "Con un solo local basta el plan <b>Esencial, 29 € al mes</b>. Con varios, o si queréis descargar la carpeta para una inspección, el <b>Empresa, 79 € al mes</b>, sirve hasta para cinco locales.",
  faq: [["Somos seis en el equipo. ¿Nos toca el plan contra el desperdicio?", "No, si facturáis hasta 2 millones de euros al año: las empresas de menos de 10 personas quedan fuera. A partir de ahí solo os toca si vuestros locales suman más de 1.300 m²."],
    ["¿Tenemos que dejar que el cliente se lleve las sobras?", `Sí, sin cobrar más que el envase. No se aplica al bufé libre. Lo explica el <a href="${MAPA}" target="_blank" rel="noopener">Ministerio de Agricultura</a>.`],
    ["¿Qué hay que guardar del aceite usado?", "La fecha, los kilos, la empresa que se lo lleva con su número de autorización y el justificante. EcoPunto lo saca de una foto."],
    ["Tenemos varios locales. ¿Cómo se lleva?", "Cada local es una sede, con sus zonas, su enlace para anotar y su cartel. El Balance los compara por kilos y por persona, y cada uno tiene su carpeta de auditoría."],
    ["¿Y si en un turno no se apunta nada?", "Se puede anotar después con su fecha. Y la carpeta avisa si un residuo lleva demasiado tiempo sin salir."]] },

{ f: "comercios.html", c: "#1F5FAF", t: "#fff", neg: "ropa", pers: 6, sedes: 1, rec: "ayto", nav: "Comercios",
  title: "Residuos en comercios y tiendas: tasa, cartón y qué guardar · EcoPunto",
  desc: "Tenéis una tienda y dudas con los residuos: qué separar, qué papel guardar si os recoge el ayuntamiento y qué cambia si contratáis un gestor.",
  h1: "El cartón de la tienda, con su prueba",
  lead: "Si os recoge el ayuntamiento, hay que separar y guardar el recibo. Si contratáis una empresa, hay que demostrar qué se lleva. EcoPunto sirve para las dos cosas, también si sois tres.",
  ht: "Qué se tira en una tienda y dónde",
  zonas: [["Almacén", "Cajas de cartón", "15 01 01"], ["Almacén", "Plástico de los embalajes", "15 01 02"], ["Almacén", "Palés y cajas de madera", "15 01 03"], ["Tienda", "Ropa que no se vende", "20 01 10"], ["Tienda", "Bombillas y focos", "20 01 21*"], ["Caja", "Pilas de los clientes y del local", "20 01 42*"],
    ["Frescos", "Fruta, pan y comida caducada", "20 01 08"], ["Frescos", "Restos de carne y pescado", "02 02 02"]],
  hd: "Una semana cualquiera",
  dia: [["Lunes", "Llega la mercancía.", "Se pliegan las cajas y se anota un cubo de 240 litros. EcoPunto calcula los kilos sin báscula."],
    ["Miércoles", "El contenedor de plástico está lleno.", "Quien pasa escanea el QR y avisa. Os llega sin llamadas."],
    ["Viernes", "Se tira lo caducado.", "Queda con su fecha, y a final de mes se ve cuántos kilos se tiran y qué días."],
    ["Enero", "Llega el recibo de la tasa.", "Se marca en la carpeta y ya está la prueba de que usáis el servicio municipal."]],
  dato: ["1.034 € al año", "es la tasa de residuos media de un supermercado en 2026; una tienda de alimentación paga 406 € y una de ropa, 250 €. Uno de cada cuatro municipios la baja a los comercios que separan bien o tiran menos comida."],
  plan: "Para una tienda, el plan <b>Esencial, 29 € al mes</b>. Con varias tiendas, el <b>Empresa, 79 € al mes</b>, sirve hasta para cinco y añade la carpeta para descargar.",
  faq: [["Nos recoge el ayuntamiento. ¿Tenemos que hacer algo más?", "Separar como pide su ordenanza y guardar el recibo de la tasa. Con eso demostráis que usáis el servicio público."],
    ["¿Cuándo conviene contratar un gestor?", "Cuando generáis mucho de un mismo residuo, como cartón o plástico: puede salir gratis o incluso cobrarse. A cambio, tenéis que guardar un documento por cada recogida."],
    ["Somos tres. ¿No es demasiado?", "Hasta cinco personas, EcoPunto quita los departamentos y la liga: se elige el residuo, se ponen las bolsas y se guarda."],
    ["¿Vale para una tienda de alimentación?", "Sí. Añade restos de carne y pescado, madera y el plan contra el desperdicio, que es obligatorio si pasáis de 1.300 m² y sois 10 personas o más."]] },

{ f: "oficinas.html", c: "#5E6366", t: "#fff", neg: "oficina", pers: 80, sedes: 2, rec: "mixto", nav: "Oficinas",
  title: "Residuos en oficinas: ISO 14001, equipos y memoria anual · EcoPunto",
  desc: "Papel, tóner, ordenadores con datos y los indicadores de la memoria anual. Cómo medir los residuos de una oficina sin perseguir a nadie.",
  h1: "Los residuos de la oficina, listos para la memoria",
  lead: "El dato que falta cada diciembre: cuántos kilos, de qué y adónde han ido. EcoPunto lo recoge durante el año y lo entrega con los indicadores GRI 306, los equipos retirados y su borrado de datos.",
  ht: "Qué se tira en una oficina y dónde",
  zonas: [["Mesas y salas", "Papel y cartón", "20 01 01"], ["Office", "Envases de plástico, lata y brik", "15 01 06"], ["Office", "Restos de comida y posos de café", "20 01 08"], ["Impresoras", "Tóner y cartuchos", "08 03 18"], ["Informática", "Portátiles, pantallas y móviles", "20 01 35*"], ["Informática", "Pilas y baterías", "20 01 42*"], ["Mantenimiento", "Fluorescentes y bombillas", "20 01 21*"], ["Mudanzas", "Mesas y sillas", "20 03 07"]],
  hd: "Un año cualquiera",
  dia: [["Enero", "Se pone un QR en cada contenedor.", "La empresa de limpieza escanea y anota al vaciar. No hay que perseguir a nadie."],
    ["Marzo", "Informática retira doce portátiles.", "Cada uno con su destino y su certificado de borrado, antes de salir del edificio."],
    ["Junio", "Viene el auditor de la ISO 14001.", "Se descarga la carpeta: registros, gestores, entregas y lo que ha cambiado desde la última vez."],
    ["Diciembre", "Toca la memoria anual.", "Residuos generados, desviados de vertedero y eliminados, en PDF y Excel, comparados con el año pasado."]],
  dato: ["10 toneladas al año", "de residuos no peligrosos, unos 830 kg al mes, es el punto a partir del cual la Ley 7/2022 os pide un archivo cronológico si los lleva una empresa gestora. Midiendo un mes ya sabéis de qué lado estáis."],
  plan: "Para informes ESG y varias sedes, el plan <b>Empresa, 79 € al mes</b>. Para medir en una sola oficina de hasta 100 personas, el <b>Esencial, 29 € al mes</b>.",
  faq: [["¿Qué indicadores salen?", "Los de GRI 306: residuos generados, no destinados a eliminación y destinados a eliminación, por tipo y por sede. Hay además un informe con los de la norma europea ESRS E5-5."],
    ["¿Qué hace falta para tirar un ordenador?", "Que no lleve datos personales y que lo recoja un gestor de aparatos eléctricos. EcoPunto guarda el método de borrado, quién lo hizo y el certificado en PDF."],
    ["¿Quién lo anota?", "Quien vacía el contenedor, normalmente la limpieza. Tarda unos segundos y no necesita cuenta."],
    ["¿Se puede ver por departamentos?", "Sí. Cada recogida lleva su departamento, y hay una liga y retos para quien quiera animar a la gente."]] },

{ f: "industria.html", c: "#C23A2C", t: "#fff", neg: "coches", pers: 18, sedes: 1, rec: "gestor", nav: "Talleres e industria",
  title: "Residuos en talleres e industria: peligrosos, plazos y archivo · EcoPunto",
  desc: "Aceite de motor, disolventes, filtros, chatarra y madera: códigos LER, el plazo de seis meses y los documentos que hay que guardar.",
  h1: "Aceites, filtros y chatarra, con fecha y documento",
  lead: "Lo peligroso no puede pasar más de seis meses en el taller. EcoPunto cuenta los días desde que se anota, avisa antes de que se pasen y guarda cada entrega con su documento.",
  ht: "Qué se tira en un taller y dónde",
  zonas: [["Foso", "Aceite de motor usado", "13 02 08*"], ["Foso", "Filtros de aceite", "16 01 07*"], ["Foso", "Baterías de plomo", "16 06 01*"], ["Pintura", "Disolventes", "14 06 03*"], ["Pintura", "Botes con restos de pintura", "15 01 10*"], ["Taller", "Trapos y absorbentes sucios", "15 02 02*"], ["Taller", "Chatarra y piezas", "16 01 17"], ["Almacén", "Neumáticos", "16 01 03"], ["Almacén", "Palés y cajas de madera", "15 01 03"], ["Almacén", "Cajas de cartón", "15 01 01"]],
  hd: "Un trimestre cualquiera",
  dia: [["Día 1", "Se estrena el bidón de aceite.", "Se anota, empieza la cuenta y la app hace su etiqueta de residuo peligroso con la fecha puesta."],
    ["Cada semana", "Trapos, filtros y chatarra.", "Un QR en cada bidón. Se apunta con guantes: dos toques."],
    ["Día 80", "Viene el gestor de peligrosos.", "Foto al documento de identificación: código LER, kilos y número quedan en la carpeta. La app recuerda cambiar la etiqueta del bidón vacío."],
    ["Mes 5", "Queda disolvente sin recoger.", "EcoPunto avisa: falta un mes para el límite."]],
  dato: ["6 meses", "es lo máximo que se puede guardar un residuo peligroso desde que se empieza a almacenar; la comunidad autónoma puede ampliarlo otros seis en casos justificados. Los no peligrosos tienen dos años si se van a reciclar y uno si van a vertedero."],
  plan: "Si generáis residuos peligrosos, el plan que os encaja es <b>Empresa, 79 € al mes</b>: carpeta para descargar, archivo en Excel y varias naves. El Esencial, 29 €, sirve para medir en una.",
  faq: [["¿Hace las etiquetas de los bidones?", `Sí: con el código LER, los peligros, los pictogramas, vuestros datos y la fecha, y con un QR para anotar. Si solo queréis una suelta, <a href="etiqueta-residuo-peligroso.html">hacedla gratis aquí</a>, sin cuenta.`],
    ["¿Qué es el archivo cronológico y quién lo lleva?", "Un registro por fechas de lo que generáis y entregáis. Os toca si estáis registrados como productores de residuos peligrosos o si pasáis de 10 toneladas de no peligrosos al año. Se guarda cinco años."],
    ["¿EcoPunto sustituye al documento de identificación?", "No. El documento lo hace el gestor o el operador del traslado. EcoPunto lo guarda junto a la entrega y os dice de cuáles falta."],
    ["¿Hay que avisar a la comunidad autónoma?", "Sí, quien produce residuos peligrosos tiene que comunicarlo antes de empezar. Es un trámite de vuestra comunidad; EcoPunto no lo hace por vosotros, pero guarda el número que os dan (NIMA) y lo pone en las etiquetas."],
    ["¿Y la memoria anual de residuos peligrosos?", "La ley la pide antes del 1 de marzo a quien los produce. Varias comunidades la dan por hecha con los traslados que ya constan en el sistema del Ministerio (eSIR): preguntad en la vuestra. Los kilos por código LER salen de EcoPunto en Excel."],
    ["¿Funciona en una nave sin cobertura?", "Sí. Se anota sin conexión y se envía cuando el móvil vuelve a tener red."]] },

{ f: "consultoras.html", c: "#2B8150", t: "#fff", neg: "industria", pers: 60, sedes: 1, rec: "gestor", nav: "Consultoras y gestores",
  title: "Software de residuos para consultoras ambientales y gestores · EcoPunto",
  desc: "Los residuos de cada cliente anotados por el propio cliente y su carpeta lista antes de la auditoría. Una cuenta para entrar en todos.",
  h1: "Vuestros clientes anotan. Vosotros, revisáis.",
  lead: "La semana antes de la auditoría no debería ir de buscar albaranes. Con EcoPunto cada cliente apunta lo suyo durante el año y vosotros entráis en su carpeta y veis qué le falta.",
  ht: "Qué hace cada uno",
  cols: ["Cuándo", "Qué pasa", "Quién"],
  zonas: [["Cada día", "Escanear el QR y anotar la recogida", "Cliente"], ["Cada recogida del gestor", "Foto al albarán o importar el Excel", "Cliente o gestor"], ["Cada mes", "Mirar qué falta en la carpeta y pedirlo", "Consultora"], ["Antes de la auditoría", "Descargar la carpeta y revisarla", "Consultora"], ["Fin de año", "Informe anual con GRI 306", "Consultora"]],
  hd: "Cómo se empieza con un cliente",
  dia: [["Primero", "Abrís su organización.", "Nombre, sector y personas: salen puestos los residuos y las zonas de ese tipo de negocio."],
    ["Después", "Le mandáis el enlace.", "Su equipo entra con un código, sin cuentas ni contraseñas, y pega los QR."],
    ["Luego", "Os quedáis como responsables.", "Con una sola cuenta pasáis de un cliente a otro desde el logo, y ahí mismo veis cómo va la carpeta de cada uno."],
    ["Al mes", "Le enseñáis su informe.", "Un PDF con lo que ha medido y lo que le falta. Es la mejor forma de que siga."]],
  dato: ["21.096 certificados", "ISO 14001 había en España en 2025. En cada uno, alguien reúne todos los años los registros de residuos, los gestores autorizados y las entregas con su documento."],
  datoFuente: ["ISO Survey 2025, recogido por DQS", "https://www.dqsglobal.com/es/acerca-de/sala-de-prensa/iso-survey-2025-las-certificaciones-iso-crecen-un-11-en-el-mundo-y-un-28-en-espana"],
  plan: "Cada cliente tiene su plan: <b>Esencial, 29 € al mes</b>, o <b>Empresa, 79 € al mes</b>, y el primer mes es gratis. Se empieza con uno y, cuando tenga plan, añadís los demás con la misma cuenta.",
  faq: [["¿El cliente ve los datos de otros?", "No. Cada organización tiene su código y sus datos, y solo entra quien vosotros o el cliente añadáis."],
    ["¿De quién son los datos?", "Del cliente. Puede descargarlos en PDF, Excel y CSV cuando quiera, también si deja de trabajar con vosotros."],
    ["Somos gestores autorizados. ¿Nos sirve?", "Sí: vuestros clientes importan el Excel que ya les mandáis y sus entregas quedan con vuestro número de autorización y su documento."],
    ["¿Se puede importar lo que ya tiene?", "Sí. Desde Excel o CSV entran las recogidas y las entregas de años anteriores."]] }
];

const idx = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const trozo = (a, b) => { const i = idx.indexOf(a), j = idx.indexOf(b, i); if (i < 0 || j < 0) throw new Error("No encuentro " + a + " en web/index.html"); return idx.slice(i, j + b.length) };
const fuera = h => h.replace(/href="#(?!main)/g, 'href="./#');
const cab = fuera(trozo('<header class="top"', "</header>")), pie = fuera(trozo('<footer class="foot"', "</footer>")), comp = trozo('<div class="lwrap">', "<p class=\"ley-note\">").replace(/\s*<p class="ley-note">$/, "");
const nota = trozo('<p class="ley-note">', "</p>");
const plano = h => h.replace(/<[^>]+>/g, "");

/* El vídeo de cada página: la carpeta de auditoría, y en una tienda el cierre del día en el móvil del mostrador */
/* el edificio de cada página en «Un día cualquiera» (js/negocios3d.js) */
const VITRINA = { "hoteles.html": "hotel", "restaurantes.html": "restaurante", "comercios.html": "comercio", "oficinas.html": "oficina", "industria.html": "industria", "consultoras.html": "consultora" };
const video = s => s.f === "comercios.html"
  ? `<video class="sh-v mov" src="video/movil.mp4" poster="video/movil.jpg" width="390" height="844" muted loop playsinline preload="metadata" data-auto aria-label="Vídeo: en el móvil de una frutería se cierra el día con lo de siempre ya puesto y cada cosa cae en su contenedor; al preguntar dónde va un brik de leche, se abre el amarillo"></video>`
  : `<video class="sh-v" src="video/carpeta.mp4" poster="video/carpeta.jpg" width="1280" height="800" muted loop playsinline preload="metadata" data-auto aria-label="Vídeo: la carpeta de auditoría con lo que está listo y lo que falta; se añade la autorización del gestor y queda completa"></video>`;

/* Los objetos en 3D (css/objetos3d.css y web/giro.js): el contenedor de cada residuo según su código LER, y uno por cada momento del día */
const o3 = k => `<i class="o3 o3-${k}" aria-hidden="true"></i>`, gi = k => `<i class="gi" data-g="${k}" aria-hidden="true"></i>`;
const CONT = { "20 01 08": "organico", "20 01 25": "aceite", "15 01 07": "vidrio", "15 01 06": "envases", "15 01 02": "envases", "20 01 01": "papel", "15 01 01": "papel", "20 01 11": "textil", "20 01 10": "textil", "20 01 21*": "bombillas",
  "20 01 42*": "pilas", "20 01 35*": "electronica", "20 03 07": "voluminosos", "15 01 04": "metal", "16 01 17": "metal", "20 03 01": "resto", "20 01 29*": "quimicos", "15 01 03": "madera", "02 02 02": "animal", "08 03 18": "toner", "16 01 03": "neumaticos",
  "13 02 08*": "ler130208", "16 01 07*": "ler160107", "16 06 01*": "ler160601", "14 06 03*": "ler140603", "15 01 10*": "ler150110", "15 02 02*": "ler150202" };
const PASOS = ["x-qr", "x-hoja", "x-carpeta", "x-escudo", "x-trofeo"];
/* «Un día cualquiera», en movimiento (web/acera.js y js/acera3d.js). c: los contenedores de la escena y su nivel al empezar. Después, una línea por
   momento, con la hora y lo que pasa: cae=tipo*veces · camion=tipo+tipo · avisa=tipo · mira=tipo · visto · pega · ola · renace · barras ·
   negocio=clave+clave · epoca=inv, pri, ver u oto */
const VIVE = {
  "hoteles.html": ["papel:.3 envases:.35 organico:.2 aceite:.85 vidrio:.5 bombillas:.1", "9.5 mira=bombillas cae=bombillas*3 mira", "12 cae=papel*2 cae=envases*2", "16.5 cae=organico*3", "18.4 camion=aceite", "11 barras"],
  "restaurantes.html": ["papel:.2 envases:.4 organico:.25 aceite:.85 vidrio:.2 resto:.3", "12.5 cae=papel*3", "16.75 cae=organico*3", "17.6 camion=aceite", "0.7 cae=vidrio*4", "10.5 barras"],
  "comercios.html": ["papel:.15 envases:.55 madera:.3 textil:.35 organico:.2 animal:.2", "9.5 cae=papel*3", "13 cae=envases*2 avisa=envases", "19.6 cae=organico*2 cae=animal*2", "10 epoca=inv camion=envases+papel"],
  "oficinas.html": ["papel:.35 envases:.3 organico:.25 electronica:.1 toner:.3 pilas:.4", "10 epoca=inv pega ola", "12.5 epoca=pri mira=electronica cae=electronica*4 mira", "11 epoca=ver visto", "17.8 epoca=inv barras"],
  "industria.html": ["ler130208:.1 ler160107:.3 ler150202:.25 ler160601:.6 ler140603:.7 metal:.35", "9 mira=ler130208 cae=ler130208*2 mira", "13 cae=ler150202*2 cae=ler160107*2 cae=metal*2", "11 camion=ler130208+ler160601", "18.6 cae=ler140603 avisa=ler140603"],
  "consultoras.html": ["papel:.3 envases:.35 vidrio:.4 organico:.25 metal:.3 ler130208:.4", "9.5 renace", "12 pega ola", "16.5 negocio=hotel+restaurante+comercio+industria", "18.6 barras visto"] };
const DIA = { "hoteles.html": ["bulb", "x-qr", "c-organico", "x-camion", "x-trofeo"], "restaurantes.html": ["c-papel", "c-organico", "oil", "c-vidrio", "x-calendario"], "comercios.html": ["box", "x-campana", "x-reloj", "x-carpeta"],
  "oficinas.html": ["x-qr", "laptop", "x-carpeta", "x-hoja"], "industria.html": ["drum", "rag", "x-camion", "solvent"], "consultoras.html": ["x-edificio", "x-qr", "x-carpeta", "x-hoja"] };
const objeto = (s, i) => { const k = s.cols ? PASOS[i] : CONT[s.zonas[i][2]] && "c-" + CONT[s.zonas[i][2]]; if (!k) throw new Error("Sin contenedor en 3D: " + s.zonas[i]); return o3(k) };

function comprobador(s) {
  let h = comp.replace(/ selected(?=>)/g, "").replace(`value="${s.neg}"`, `value="${s.neg}" selected`)
    .replace(/(id="lfp"[^>]*value=")\d+/, "$1" + s.pers).replace(/(id="lfs"[^>]*value=")\d+/, "$1" + s.sedes)
    .replace(/(name="lfr" value="\w+") checked/g, "$1").replace(`name="lfr" value="${s.rec}"`, `name="lfr" value="${s.rec}" checked`);
  return h;
}

function pagina(s) {
  const u = URL_WEB + s.f, neg = s.neg === "oficina" ? "sec=oficina" : "neg=" + s.neg, app = "../index.html?alta=1" + (s.f === "consultoras.html" ? "" : "&amp;" + neg);
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plano(a) } })) };
  const migas = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "EcoPunto", item: URL_WEB }, { "@type": "ListItem", position: 2, name: s.nav, item: u }] };
  const cols = s.cols || ["Dónde", "Qué", "Código LER"];
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<script src="politica.js?v=54.0.0"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${s.title}</title>
<meta name="description" content="${s.desc}">
<meta property="og:title" content="${s.h1} · EcoPunto">
<meta property="og:description" content="${s.desc}">
<meta property="og:image" content="${URL_WEB}img/og.jpg?v=58">
<meta property="og:url" content="${u}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${s.c}">
<link rel="icon" href="../icons/icon-192.png">
<link rel="canonical" href="${u}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(migas)}</script>
<link rel="preload" href="../fonts/bigshoulders-stencil.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="web.css">
<link rel="stylesheet" href="../css/marca.css">
<link rel="stylesheet" href="../css/objetos3d.css">
<link rel="stylesheet" href="relieve.css">
</head>
<body class="sector" style="--c:${s.c};--t:${s.t}">
<!-- Generada con «node scripts/sectores.js». No la edites a mano. -->
<a class="skip" href="#main">Saltar al contenido</a>

${cab.replace('href="../index.html?alta=1"', `href="${app}"`)}

<main id="main">
<section class="sh" aria-labelledby="h1">
 <div class="sh-txt">
  <h1 id="h1">${s.h1}</h1>
  <p class="lead">${s.lead}</p>
  <div class="btns"><a class="btn pri" href="${app}" data-app>Pedir el piloto gratis</a><a class="btn alt" href="#ley">¿Qué os pide la ley?</a></div>
  <p class="sh-n">Un mes gratis y sin tarjeta. Después, desde 29 € al mes.</p>
 </div>
 ${video(s)}
</section>

<section class="szon" aria-labelledby="h-zon">
 <h2 id="h-zon">${s.ht}</h2>
 <div class="stab"><table>
  <thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead>
  <tbody>
${s.zonas.map((z, i) => `   <tr${i && z[0] === s.zonas[i - 1][0] ? ' class="ig"' : ""}><th scope="row">${z[0]}</th><td><div class="o3r">${objeto(s, i)}<span>${z[1]}</span></div></td><td>${z[2]}</td></tr>`).join("\n")}
  </tbody></table></div>${s.cols ? "" : `
 <p class="szon-n">Los códigos con asterisco son residuos peligrosos. El código que vale es el que ponga vuestro gestor en su documento. ¿Os falta alguno? Está en el <a href="codigos-ler.html">buscador de códigos LER</a>.</p>`}
</section>

<section class="ley" id="ley" aria-labelledby="h-ley">
 <div class="ley-hd">${gi("escudo")}<h2 id="h-ley">¿Qué os pide la ley?</h2>
  <p>${s.f === "consultoras.html" ? "Poned los datos de un cliente y sale lo que tiene que poder enseñar, con su artículo delante. La lista se copia para mandársela." : "Cambiad las respuestas por las vuestras y os decimos qué tenéis que poder enseñar, con su artículo delante."}</p></div>
 ${comprobador(s)}
 ${nota}
</section>

<section class="sdia" aria-labelledby="h-dia">
 <h2 id="h-dia">${s.hd}</h2>
 <div class="sd">
 <div class="sd3" data-neg="${VITRINA[s.f]}" data-c="${VIVE[s.f][0]}"></div>
 <ol>
${s.dia.map((d, i) => `  <li data-v="${VIVE[s.f][i + 1]}">${o3(DIA[s.f][i])}<b>${d[0]}</b><div><h3>${d[1]}</h3><p>${d[2]}</p></div></li>`).join("\n")}
 </ol>
 </div>
</section>

<section class="sdat" aria-label="Cifras y precio">
 <div><p class="sdat-n">${s.dato[0]}</p><p>${s.dato[1]}</p>${s.datoFuente ? `<p class="sdat-f"><a href="${s.datoFuente[1]}" target="_blank" rel="noopener">${s.datoFuente[0]}</a></p>` : /tasa/.test(s.dato[1]) ? `<p class="sdat-f"><a href="${ENT}" target="_blank" rel="noopener">Las tasas de residuos en España 2026, Fundació ENT</a></p>` : `<p class="sdat-f"><a href="https://www.boe.es/buscar/act.php?id=BOE-A-2022-5809" target="_blank" rel="noopener">Ley 7/2022, artículo ${/archivo/.test(s.dato[1]) ? "64" : "21"}</a></p>`}</div>
 <div><h2>Cuánto cuesta</h2><p>${s.plan}</p><p>Precios sin IVA y sin permanencia. <a href="./#planes">Ver los planes completos</a></p></div>
</section>

<section class="faq" id="preguntas" aria-labelledby="h-faq">
 <div class="faq-h"><h2 id="h-faq">Lo que suelen preguntarnos</h2>${gi("bocadillo")}</div>
 <div class="faq-list">
${s.faq.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join("\n")}
 </div>
</section>

<section class="sfin" aria-labelledby="h-fin">
 <h2 id="h-fin">Un mes para comprobarlo</h2>
 <p>Empezáis hoy, con vuestros residuos y vuestro equipo. Al terminar tenéis un informe para decidir.</p>
 <div class="btns"><a class="btn pri" href="${app}" data-app>Pedir el piloto gratis</a><a class="btn alt" href="./#contacto">Pedir una presentación</a></div>
 ${gi("movil")}
</section>
</main>

${pie}
<script src="../js/00-errores.js"></script>
<script src="web.js"></script>
<script src="ley.js"></script>
<script src="../js/vida3d.js"></script>
<script src="giro.js"></script>
<script src="../js/25a-maqueta3d.js"></script>
<script src="../js/piezas3d.js"></script>
<script src="../js/negocios3d.js"></script>
<script src="residuos.js"></script>
<script src="acera.js"></script>
</body>
</html>
`;
}

/* Los residuos que salen puestos al dar de alta cada negocio, con su nombre corto y su color. Se leen de la app para que la web enseñe lo mismo */
function deLaApp() {
  const lee = (f, ini, da = {}) => { const s = fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"), a = s.indexOf(ini); if (a < 0) throw new Error("No está " + ini + " en " + f);
    let i = a + ini.length, n = 0; for (;; i++) { const c = s[i]; if (c === "/" && s[i + 1] === "*") { i = s.indexOf("*/", i) + 1; continue; } if (c === '"' || c === "'" || c === "`") { for (i++; s[i] !== c; i++) if (s[i] === "\\") i++; continue; }
      if (c === "{" || c === "[") n++; else if ((c === "}" || c === "]") && !--n) break; }
    return Function(...Object.keys(da), "return (" + s.slice(a + ini.length, i + 1) + ")")(...Object.values(da)); };
  const T = lee("01-base.js", "const T="), LER = lee("01-base.js", "const LERT="), SECT = lee("57-arreglos.js", "const SECT="), NEG = lee("58-comercios.js", "const NEG=", { SECT });
  const EXTRA = lee("01-base.js", "const EXTRA="); for (const c in LER) { T["ler" + c] = { ...LER[c], p: 1 }; EXTRA.push("ler" + c); }
  /* primero lo propio de ese negocio y después lo de todos, de lo que más se tira a lo que menos */
  const DE = ["organico", "papel", "envases", "vidrio", "resto"], corto = t => ({ "Baterías de plomo": "Baterías", "Envases contaminados": "Envases con restos", "Residuos sanitarios": "Sanitarios", "Restos de carne y pescado": "Carne y pescado", "Productos químicos": "Químicos" })[t.n] || t.n.split(/ y | \(| de cocina| usad|, /)[0], base = Object.keys(T).filter(k => !EXTRA.includes(k)), orden = [...DE, ...base.filter(k => !DE.includes(k))];
  const de = n => [...n.ex, ...orden.filter(k => !(n.off || []).includes(k))];
  const N = { ...Object.fromEntries(Object.entries(NEG).map(([k, n]) => [k, de(n)])), oficina: de(SECT.oficina), otro: de(SECT.otro) }, usa = new Set(Object.values(N).flat());
  return `/* Hecho por scripts/sectores.js con lo que hay en la app (js/01-base.js, js/57-arreglos.js y js/58-comercios.js): no lo cambies a mano.
   RESI: cada residuo con su nombre corto, su color y si es peligroso · RESN: los que salen puestos al dar de alta cada negocio */
const RESI={${Object.keys(T).filter(k => usa.has(k)).map(k => `${k}:${JSON.stringify([corto(T[k]), T[k].c, ...(T[k].p ? [1] : [])])}`).join(",\n")}};
const RESN={${Object.entries(N).map(([k, l]) => `${k}:"${l.join(" ")}"`).join(",\n")}};
`;
}

const salida = [...S.map(s => [s.f, pagina(s)]), ...paginas({ cab, pie, URL_WEB, V: 50 })].map(([f, h]) => [path.join(WEB, f), conVersion(h)]);
salida.push([path.join(WEB, "residuos.js"), deLaApp()]);
salida.push([path.join(__dirname, "..", "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", ...S.map(s => s.f), ...HERR.map(s => s.f)].map(f => ` <url><loc>${URL_WEB}${f}</loc></url>`).join("\n")}
</urlset>
`]);

/* Los textos legales se escriben a mano en legal/. De aquí solo salen su cabecera, su índice y su pie, los mismos que en el resto de la web */
const LEGAL = path.join(__dirname, "..", "legal");
const TEXTOS = [["privacidad.html", "Privacidad"], ["condiciones.html", "Condiciones de uso"], ["encargo-tratamiento.html", "Contrato de datos (RGPD)"], ["accesibilidad.html", "Accesibilidad"]];
const desdeLegal = h => h.replace(/href="\.\/(#[^"]*)?"/g, (m, a) => `href="../web/${a || ""}"`).replace(/href="(?=[a-z-]+\.html")/g, 'href="../web/').replace(/href="\.\.\/legal\//g, 'href="');
TEXTOS.forEach(([f]) => {
  const donde = path.join(LEGAL, f);
  const indice = `<nav class="dind" aria-label="Textos legales">${TEXTOS.map(([g, t]) => `<a href="${g}"${g === f ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>\n`;
  salida.push([donde, conVersion(fs.readFileSync(donde, "utf8"))
    .replace(/<header class="top"[\s\S]*?<\/header>/, () => desdeLegal(cab))
    .replace(/<nav class="dind"[\s\S]*?<\/nav>\n/, "").replace(/<main id="main" class="doc">\n/, m => m + indice)
    .replace(/<footer class="foot"[\s\S]*?<\/footer>/, () => desdeLegal(pie))]);
});

if (process.argv.includes("--comprobar")) {
  const mal = salida.filter(([f, h]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== h).map(([f]) => path.basename(f));
  if (mal.length) { console.error("Sin actualizar: " + mal.join(", ") + ". Ejecuta: node scripts/sectores.js"); process.exit(1) }
  console.log("Las páginas por sector, las herramientas y los textos legales están al día.");
} else { salida.forEach(([f, h]) => fs.writeFileSync(f, h)); console.log("Escritas: " + salida.map(([f]) => path.basename(f)).join(", ")) }
