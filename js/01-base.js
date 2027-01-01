const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* Fecha local AAAA-MM-DD (toISOString da la de UTC: entre las 00:00 y las 02:00 en España saldría el día anterior) */
const isoD=(d=new Date())=>{d=new Date(d);return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();
const hsh=s=>{let h=5381;for(const c of "ep·"+s)h=((h*33)^c.charCodeAt(0))>>>0;return h.toString(36)};
/* ---------- Espacios: cada organización con sus propios datos ----------
   ep_spaces = [{id,k:"org",n}] · ep_space = espacio actual. Las claves de SPK se guardan con prefijo por espacio
   ("main" no lleva prefijo para conservar los datos de antes). */
const SPK=new Set(["ep_cfg","ep_recs","ep_goal","ep_meta","ep_org","ep_inv","ep_bd","ep_rc","ep_rz","ep_home","ep_reto","ep_ges","ep_biz","ep_gg","ep_ext","ep_metx"]);
const SP=(function(){const g=k=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}},s=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const px=id=>id==="main"?"":id+":";
 let L=g("ep_spaces"),cur=g("ep_space");if(!Array.isArray(L))L=[];
 /* v6: la app es solo para organizaciones. El antiguo espacio "Personal" se conserva como una organización
    más si tenía registros (no se pierde nada); si estaba vacío, se quita. */
 const pp=L.find(x=>x&&x.k==="per");
 if(pp){const r=g(px(pp.id)+"ep_recs"),inv=g(px(pp.id)+"ep_inv");
  if((Array.isArray(r)&&r.length)||(Array.isArray(inv)&&inv.length)){pp.k="org";pp.n="Mi casa";const c=g(px(pp.id)+"ep_cfg");if(c&&c.tp==="per"){c.tp="otr";c.nombre=c.nombre||"Mi casa";s(px(pp.id)+"ep_cfg",c)}}
  else L=L.filter(x=>x!==pp);s("ep_spaces",L)}
 if(!L.length){L=[{id:"main",k:"org",n:((g("ep_cfg")||{}).nombre)||"Mi organización"}];s("ep_spaces",L)}
 if(!L.some(x=>x.id===cur)){cur=(L.find(x=>x.id===g("ep_lastorg"))||L[0]).id;s("ep_space",cur)}
 const peek=(id,k)=>g((SPK.has(k)?px(id):"")+k),put=(id,k,v)=>s((SPK.has(k)?px(id):"")+k,v);
 const me=()=>L.find(x=>x.id===cur);
 return{get list(){return L.slice()},get id(){return cur},get cur(){return me()},get per(){return false},px,peek,put,
  key:k=>SPK.has(k)?px(cur)+k:k,
  go(id){cur=id;s("ep_space",id);if((L.find(x=>x.id===id)||{}).k==="org")s("ep_lastorg",id)},
  add(o){L=L.filter(x=>x.id!==o.id).concat([o]);s("ep_spaces",L);return o},
  name(id,n){const x=L.find(y=>y.id===id);if(x&&n&&x.n!==n){x.n=n;s("ep_spaces",L)}},
  newId(){return L.some(x=>x.id==="main")?"o"+Date.now().toString(36):"main"},
  del(id){const p=px(id);SPK.forEach(k=>{try{localStorage.removeItem(p+k)}catch(e){}});L=L.filter(x=>x.id!==id);if(!L.length)L=[{id:"main",k:"org",n:"Mi organización"}];s("ep_spaces",L);if(cur===id){cur=L[0].id;s("ep_space",cur)}return cur}}})();
/* v54 · La app solo se abre con la cuenta o el código de una empresa. La demo, solo en un dispositivo que ya tiene alguna.
   Esto decide qué se enseña; lo que de verdad protege los datos y el piloto está en el servidor (supabase/v54_acceso.sql).
   En una copia local para desarrollar o probar (localhost) no hay puerta. */
const PUERTA=!/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const accEn=id=>{const c=SP.peek(id,"ep_org");return!!c&&!!SP.peek(id,"ep_orgc_"+c)};
const accOk=()=>!PUERTA||(SP.id==="demo"?SP.list.some(x=>x.id!=="demo"&&accEn(x.id)):accEn(SP.id));
/* La dirección de la app. Aquí porque la sesión puede responder antes de que carguen los demás archivos */
const defBase=()=>location.protocol.startsWith("http")?location.origin+location.pathname.replace(/index\.html$/,""):"";
document.documentElement.dataset.sp=SP.id==="demo"?"demo":"org";
const S={get(k,d){try{const v=localStorage.getItem(SP.key(k));return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(SP.key(k),JSON.stringify(v));return true}catch(e){
 /* v24: si el navegador se queda sin espacio, avisar en vez de perder el cambio sin decir nada */
 if(!S.warned&&e&&(e.name==="QuotaExceededError"||e.code===22||e.code===1014)){S.warned=true;setTimeout(()=>{if(typeof toast==="function")toast("No queda espacio en este dispositivo y el último cambio no se ha guardado. Descarga una copia de seguridad en Ajustes o comparte la organización para guardar en la nube.");const t=document.getElementById("toast");if(t){clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),10000)}},0)}
 return false}}};
const tc=c=>{const v=[1,3,5].map(i=>{const x=parseInt(c.substr(i,2),16)/255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]>.3?"#07131E":"#fff"};
const fmt=n=>(Math.round(n*10)/10).toLocaleString("es-ES"),fq=n=>n>=10?Math.round(n).toLocaleString("es-ES",{useGrouping:true}):fmt(n);
/* v37 · Celda de CSV entre comillas. Si empieza por = + @ o «-» seguido de letra, Excel la ejecutaría como
   fórmula (inyección de fórmulas): se antepone un apóstrofo para que se lea como texto. */
const csvQ=v=>{let s=String(v==null?"":v);if(/^[=+@\t\r]|^-[^\d.,]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
/* v37 · Identificador de registro único aunque se guarden dos en el mismo milisegundo */
const rid=(()=>{let n=0;return()=>"r"+Date.now()+(n=(n+1)%1296).toString(36).padStart(2,"0")+Math.random().toString(36).slice(2,4)})();
/* v60 · Kilos escritos a mano. «1.200» se guardaba como 1,2: con un punto y tres cifras detrás no se sabe si son mil doscientos o lo que marca
   una báscula de gramos, así que no se adivina, se pregunta. En inglés pasa lo mismo con la coma. kgRaw deja el número listo para leerlo
   («?» si es dudoso) y kgMal da el aviso que toca */
const kgDuda=v=>(document.documentElement.lang==="en"?/^[1-9]\d{0,2}[.,]\d{3}$/:/^[1-9]\d{0,2}\.\d{3}$/).test(String(v).trim());
const kgRaw=v=>{const s=String(v).trim();return kgDuda(s)?"?":/^[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(s)?s.replace(/\./g,"").replace(",","."):s.replace(",",".")};
const kgMal=(v,m)=>{if(!kgDuda(v))return m;const s=String(v).trim();return`¿Son ${s.replace(/[.,]/,"")} o ${s.replace(/[.,]/,",").replace(/,?0+$/,"")} kilos? Escríbelo sin separar los miles.`};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* ---------- Datos ---------- */
const T={
papel:{n:"Papel y cartón",e:"📄",c:"#1F5FAF",cont:"Contenedor azul",f:"Semanal",r:"Delegados de clase",d:"Contenedor azul de reciclado",t:"Pliega las cajas de cartón y no metas papel sucio de grasa.",k:["papel","carton","folio","cuaderno","revista","periodico","libro","apuntes","folleto","caja de carton","sobre","folios usados","hoja","papel de oficina","post it","nota adhesiva","carpeta de carton","tarjeta de visita","agenda","bolsa de papel","huevera de carton"]},
envases:{n:"Envases y plásticos",e:"🥫",c:"#F2C21F",cont:"Contenedor amarillo",f:"Semanal",r:"Delegados de clase",d:"Contenedor amarillo",t:"Vacía y aplasta el envase. Mejor reutilizable: botella o fiambrera.",k:["lata","brick","plastico","botella de plastico","bolsa de plastico","envase","tapon","bandeja","yogur","botella","vaso de plastico","papel de aluminio","aluminio","tetra brik","tetrabrik","tetra pak","brik de leche","brik de zumo","lata de refresco","bote de champu","film transparente","bolsa de patatas","envoltorio","bote de plastico","garrafa"]},
vidrio:{n:"Vidrio",e:"🍾",c:"#2B8150",cont:"Contenedor verde",f:"Semanal",r:"Cafetería y limpieza",d:"Contenedor verde",t:"Sin tapón. Los cristales rotos de ventanas o espejos no son vidrio de envase.",k:["botella de vidrio","vidrio","frasco","tarro","botella de cristal","tarro de cristal","frasco de cristal","bote de cristal","botella de vino","botella de cerveza","botella de aceite","frasco de perfume"]},
organico:{n:"Orgánico",e:"🍎",c:"#7B4A26",cont:"Contenedor marrón",f:"Diaria",r:"Cafetería y limpieza",d:"Contenedor marrón",t:"Restos de comida, fruta y posos de café. Sin bolsas de plástico.",k:["restos de comida","fruta","manzana","platano","cafe","posos","cascara","bocadillo","comida","pan","naranja","mandarina"]},
pilas:{n:"Pilas y baterías",e:"🔋",c:"#C23A2C",cont:"Depósito en punto limpio",f:"Quincenal",r:"Alumnado de informática",d:"Punto limpio",t:"Nunca al gris. Aísla los bornes con cinta; si la batería está hinchada, sepárala y avisa al profesorado.",k:["pila","bateria","acumulador","pila boton","bateria hinchada","pila recargable","powerbank","bateria externa","bateria de portatil"]},
electronica:{n:"Electrónica (RAEE)",e:"💻",c:"#D9711C",cont:"Caja rotulada en el aula de informática",f:"Quincenal",r:"Alumnado de informática",d:"Taller de informática; si no tiene arreglo, punto limpio",t:"No lo tires: apúntalo en Equipos y RAEE. Hay que borrar sus datos antes de que salga del centro.",k:["cable","raton","teclado","portatil","sobremesa","monitor","monitor led","disco duro","ssd","placa base","router","movil","impresora","ordenador","pendrive","usb","cargador","auriculares","ram","memoria ram","tarjeta grafica","fuente de alimentacion","tablet","altavoz","webcam","consola","proyector","servidor","switch","sai","nas","smartwatch","reloj inteligente","camara","tarjeta sd","tv","television","raspberry pi","arduino","hub","escaner","microfono","mando","cable hdmi","cable de red","regleta","alargador","cd","dvd","gpu","procesador","ventilador","disco","smartphone","telefono","laptop","pantalla","telefono fijo","calculadora","disco duro externo","teclado inalambrico","auricular","cascos","lector de tarjetas","destructora de papel","cafetera","hervidor","microondas","ventilador de sobremesa","pc","ordenador portatil"]},
toner:{n:"Tóner y cartuchos",e:"🖨️",c:"#5B3E8C",cont:"Caja en reprografía",f:"Mensual",r:"Reprografía",d:"Punto limpio o gestor del fabricante",t:"Guárdalo en su bolsa para que no se derrame el polvo.",k:["toner","cartucho","cartucho de tinta","tinta"]},
bombillas:{n:"Bombillas y lámparas",e:"💡",c:"#E3B53C",cont:"Punto limpio",f:"Según necesidad",r:"Profesorado",d:"Punto limpio",t:"Los fluorescentes contienen mercurio: no los rompas y llévalos enteros.",k:["bombilla","fluorescente","lampara","halogeno","bombilla led","tubo fluorescente"]},
quimicos:{n:"Productos químicos",e:"🧪",c:"#A8326A",cont:"Armario cerrado del taller",f:"Mensual",r:"Profesorado de taller",d:"Punto limpio (residuos peligrosos)",t:"Bien cerrado, lejos del calor y sin mezclar. Nunca por el desagüe.",k:["alcohol isopropilico","pasta termica","quimico","disolvente","aerosol","spray","pintura","limpiador","lejia","producto de limpieza","acetona","desengrasante"]},
/* v48 · Tipos que solo se enseñan si la organización los activa (EXTRA): talleres, hostelería y tiendas */
metal:{n:"Metales y chatarra",e:"🔩",c:"#5F7486",cont:"Contenedor de metales",f:"Mensual",r:"Mantenimiento",d:"Chatarrero o gestor autorizado; en pequeñas cantidades, punto limpio",t:"Separa hierro, aluminio y cobre si podéis: el gestor suele pagarlos. Las virutas con aceite o taladrina son residuo peligroso.",k:["metal","chatarra","viruta","viruta de acero","viruta metalica","recorte de metal","recorte de chapa","chapa","tornillo","tuerca","tornilleria","alambre","cobre","laton","bronce","perfil de aluminio","somier","estructura metalica"]},
madera:{n:"Madera y palets",e:"🪵",c:"#A0713D",cont:"Zona de palets o contenedor de madera",f:"Mensual",r:"Almacén",d:"Devolver el palet al proveedor o gestor autorizado; en pequeñas cantidades, punto limpio",t:"Los palets en buen estado se devuelven o se venden. No mezcles madera barnizada o tratada con la limpia.",k:["madera","palet","pale","palet roto","palet de madera","caja de madera","caja de fruta de madera","tabla de madera","tablon","tablero","aglomerado","contrachapado","liston"]},
aceite:{n:"Aceite de cocina usado",e:"🫒",c:"#D9711C",cont:"Contenedor naranja de aceite o punto limpio",f:"Quincenal",r:"Cocina o limpieza",d:"Contenedor naranja de aceite (en la calle), punto limpio o gestor autorizado",t:"Déjalo enfriar y guárdalo en una botella de plástico bien cerrada. Nunca por el fregadero: un litro contamina miles de litros de agua.",k:["aceite","aceite usado","aceite de cocina","aceite de freir","aceite frito","aceite de freidora","aceite de la freidora","aceite de oliva usado","aceite de girasol usado"]},
textil:{n:"Ropa, calzado y textil",e:"👕",c:"#8A4F9E",cont:"Contenedor de ropa (calle) o entidad social",f:"Según necesidad",r:"Cada persona",d:"Contenedor de ropa o entidad social; si está muy estropeado, punto limpio",t:"Limpio y en una bolsa cerrada. Lo que está en buen estado se puede donar; los uniformes con logotipo, mejor al punto limpio.",k:["ropa","camiseta","pantalon","zapatos","zapatillas","calzado","chaqueta","abrigo","textil","trapos","sabanas","toalla","uniforme","mochila","bolso","cortina","sabana","sabana vieja","mantel","manta","edredon","almohada","vestido","falda","camisa","jersey","vaquero","ropa defectuosa","retal","tela","cinturon"]},
voluminosos:{n:"Muebles y voluminosos",e:"🪑",c:"#6B5B45",cont:"Recogida de voluminosos o punto limpio",f:"Según necesidad",r:"Mantenimiento",d:"Servicio municipal de recogida de voluminosos o punto limpio",t:"Pide cita al ayuntamiento o llévalo al punto limpio. Antes, mira si otro departamento o una entidad social puede aprovecharlo.",k:["silla","silla de oficina","mesa","escritorio","armario","estanteria","sofa","colchon","archivador","cajonera","mueble","perchero","pizarra","corcho de pared","mampara","biombo","taburete","mostrador","maniqui","pizarra blanca","taquilla","vitrina","expositor","cama","mesilla"]},
/* v49 · Tipos de algunos comercios: carnicerías y pescaderías, talleres de coches, clínicas y veterinarias */
animal:{n:"Restos de carne y pescado",e:"🍖",c:"#B4483C",cont:"Cubo cerrado en la cámara",f:"Diaria",r:"Mostrador",d:"Gestor autorizado de subproductos animales (SANDACH)",t:"Huesos, grasa, piel y vísceras, en frío y en un cubo cerrado. No los mezcles con la basura ni con los restos de comida ya cocinada.",k:["restos de carne","restos de pescado","hueso","huesos","huesos de vaca","hueso de jamon","grasa animal","grasa de carne","sebo","tripa","tripas","visceras","casqueria","piel de pollo","piel de cerdo","cabeza de pescado","cabezas de pescado","raspa","raspas de pescado","espinas","carne","pescado","carne caducada","pescado caducado","recortes de carne","plumas"]},
neumaticos:{n:"Neumáticos usados",e:"🛞",c:"#3F474C",cont:"Zona de neumáticos, bajo techo",f:"Mensual",r:"Taller",d:"Gestor autorizado o sistema de recogida de neumáticos; los particulares, punto limpio",t:"Apílalos a cubierto para que no acumulen agua. Los que se puedan recauchutar o vender de segunda mano, aparte.",k:["neumatico","rueda","rueda de coche","rueda de moto","rueda de bici","cubierta de bicicleta","cubierta de rueda","camara de aire","camara de bicicleta"]},
sanitario:{n:"Residuos sanitarios",e:"💉",c:"#C7A008",cont:"Contenedor rígido de residuos sanitarios",f:"Mensual",r:"Responsable de la consulta",d:"Gestor autorizado de residuos sanitarios",t:"Agujas y cuchillas, siempre en el contenedor rígido y sin volver a ponerles el capuchón. Los plazos de recogida dependen de cada comunidad autónoma.",k:["aguja","jeringuilla","jeringa","bisturi","lanceta","gasa","gasas","gasa con sangre","algodon con sangre","vendaje","venda","amalgama","amalgama dental","vacuna","vial","cateter","sonda","aguja de tatuaje","aguja de acupuntura","residuo sanitario","material punzante"]},
escombros:{n:"Escombros y restos de obra",e:"🧱",c:"#9A6B4F",cont:"Punto limpio",f:"Según necesidad",r:"Mantenimiento",d:"Punto limpio (pequeñas cantidades) o gestor de residuos de construcción",t:"Nunca al contenedor gris ni al de envases. Si son muchos, la empresa de obras debe gestionarlos.",k:["escombro","escombros","ladrillo","azulejo","baldosa","yeso","cemento","restos de obra","placa de pladur","pladur","teja","marmol"]},
resto:{n:"Resto",e:"🗑️",c:"#5E6366",cont:"Contenedor gris",f:"Diaria",r:"Limpieza",d:"Contenedor gris",t:"Es el último recurso: antes de tirar, comprueba si es reciclable.",k:["servilleta","chicle","panuelo","panuelo usado","colilla","polvo","panal","servilleta usada","bolsa de aspiradora","boligrafo","boli","rotulador","lapiz","goma de borrar","grapa","clip","cinta adhesiva","celo","papel sucio","servilleta de papel"]}};
/* v50 · Residuos con su propio código LER (Lista Europea de Residuos)
   Un taller, una imprenta o una fábrica no pueden meter el aceite de motor, los filtros y los trapos en «Productos
   químicos»: cada uno va en su bidón, con su plazo de seis meses y su documento. La clave es «ler» y las seis cifras, así
   que el servidor acepta cualquiera sin conocer la lista. Los doce de aquí los activan el alta (NEG, en 58) o Ajustes;
   los demás los añade cada organización por su código (64-residuos-ler.js) y viajan en CFG.mis.
   o: destino habitual (ESGD, en 23) · dn: kg por litro · u: medidas sin báscula. SUPOSICIÓN: una batería de turismo pesa
   15 kg y un filtro, medio kilo · kx: palabras que solo valen si el tipo general (el primero) no está activo: en un
   taller, «aceite» a secas es el del motor, no el de freír */
const LERT={
"130208":{n:"Aceite de motor usado",e:"🛢️",c:"#8A6A12",cont:"Bidón de aceite usado",t:"Al bidón, sin mezclar con disolvente, anticongelante ni agua. Bajo techo y sobre una bandeja que recoja los derrames.",o:"rec",dn:.9,u:[["Garrafa 5 L",4.5],["Bidón 200 L",180]],k:["aceite de motor","aceite de motor usado","aceite lubricante","aceite industrial","aceite hidraulico","aceite de maquina","aceite de caja de cambios","aceite de transmision","valvulina","bidon de aceite"],kx:["aceite",["aceite","aceite usado"]]},
"160107":{n:"Filtros de aceite",e:"🌀",c:"#6C7A3A",cont:"Bidón de filtros",t:"Déjalos escurrir sobre el bidón de aceite y guárdalos en el suyo, con tapa.",o:"rec",dn:.5,u:[["Filtro",.5],["Bidón 60 L",30]],k:["filtro de aceite","filtro de aceite de motor","filtro usado"]},
"160601":{n:"Baterías de plomo",e:"🪫",c:"#7D2E2E",cont:"Cubeta de baterías",t:"De pie, bajo techo y en una cubeta que aguante el ácido. Quien os vende la nueva suele llevarse la vieja.",o:"rec",dn:1.5,u:[["Batería de coche",15]],k:["bateria de coche","bateria de moto","bateria de camion","bateria de plomo","bateria de carretilla","bateria de arranque"],kx:["pilas",["bateria","bateria usada"]]},
"160113":{n:"Líquido de frenos",e:"🧴",c:"#B5541F",cont:"Garrafa de líquido de frenos",t:"En su propia garrafa: si cae en el bidón de aceite, lo estropea entero.",o:"eli",dn:1,u:[["Garrafa 5 L",5],["Bidón 25 L",25]],k:["liquido de frenos","liquido de embrague"]},
"160114":{n:"Anticongelante",e:"🧊",c:"#1D8A99",cont:"Garrafa de anticongelante",t:"En su garrafa y nunca por el desagüe: es tóxico.",o:"eli",dn:1,u:[["Garrafa 5 L",5],["Bidón 25 L",25]],k:["anticongelante","liquido refrigerante","refrigerante","refrigerante de motor"]},
"150202":{n:"Trapos y absorbentes sucios",e:"🧻",c:"#9C5A7B",cont:"Bidón de trapos, con tapa",t:"Trapos, papel y sepiolita manchados de aceite o disolvente. Aparte de la basura y con tapa: pueden arder.",o:"eli",dn:.2,u:[["Bolsa 30 L",6],["Bidón 60 L",12]],k:["trapo con aceite","trapos con aceite","trapo sucio de grasa","trapos sucios de grasa","trapo con grasa","trapos con grasa","trapo con disolvente","trapos sucios","absorbente","absorbente contaminado","sepiolita","papel con aceite"],kx:["textil",["trapo","trapos"]]},
"150110":{n:"Envases contaminados",e:"🪣",c:"#C7502E",cont:"Zona de envases contaminados",t:"Latas de pintura, garrafas de aceite y botes de producto, aunque parezcan vacíos. Con su tapón y sin aplastar.",o:"eli",dn:.05,u:[["Bolsa 30 L",1.5],["Saco 100 L",5]],k:["envase contaminado","lata de pintura","bote de pintura","botes de pintura","bidon","bidon vacio","bidon de disolvente","garrafa de aceite","bote de disolvente","bidon de aceite vacio"]},
"140603":{n:"Disolventes",e:"⚗️",c:"#7A4FB5",cont:"Bidón de disolvente",t:"En su bidón, cerrado y lejos de chispas y calor. Muchos gestores lo destilan y se vuelve a usar.",o:"rec",dn:.85,u:[["Garrafa 5 L",4.3],["Bidón 25 L",21]],k:["disolvente","aguarras","acetona","desengrasante","alcohol isopropilico"]},
"080111":{n:"Restos de pintura y barniz",e:"🎨",c:"#3E7CB1",cont:"Bidón de restos de pintura",t:"Solo lo líquido o pastoso. La lata vacía va con los envases contaminados.",o:"eli",dn:1.2,u:[["Bidón 25 L",30]],k:["pintura","barniz","resto de pintura","restos de pintura","esmalte","imprimacion","decapante"]},
"120109":{n:"Taladrina",e:"💧",c:"#2F8F7B",cont:"Bidón de taladrina",t:"Nunca por el desagüe. Si se le quita a menudo el aceite que flota, dura más y sale menos residuo.",o:"eli",dn:1,u:[["Bidón 25 L",25],["Bidón 200 L",200]],k:["taladrina","aceite de corte","fluido de corte","liquido de corte"]},
"160504":{n:"Aerosoles",e:"💨",c:"#A3324A",cont:"Bidón de aerosoles",t:"Sin agujerear y lejos del calor, aunque parezcan vacíos.",o:"eli",dn:.15,u:[["Bote",.1],["Bidón 60 L",9]],k:["aerosol","spray","bote de spray","spray de pintura","limpiafrenos"]},
"080312":{n:"Restos de tinta",e:"🖌️",c:"#35507A",cont:"Bidón de tinta",t:"Sin mezclar con agua ni con el disolvente de limpiar las máquinas.",o:"eli",dn:1,u:[["Garrafa 5 L",5],["Bidón 25 L",25]],k:["tinta de imprenta","tinta de offset","restos de tinta","tinta"]}};
/* LERD: los que conoce este dispositivo, {c:"16 01 07*",p:peligroso,…}. Cada tabla de la app (plazos, destinos, densidades…)
   dice con lerEach cómo aprende un residuo nuevo, venga de aquí o lo añada la organización con la app abierta */
const LERD={},LERF=[],lerEach=f=>{LERF.push(f);Object.keys(LERD).forEach(k=>f(k,LERD[k]))};
const LERC=["#B23A48","#5B6B8C","#7A6A3A","#4E7D6B","#8C4F7A","#A0622D"];
/* Apunta un residuo por su código, sin activarlo. x: nombre y si es peligroso, cuando no es de los doce de arriba */
function lerReg(c,x){c=String(c||"").replace(/\D/g,"");const k="ler"+c,b=LERT[c],d=b||x;if(c.length!==6||!d||!d.n)return"";if(T[k])return k;
 const p=b||d.p?1:0,n=String(d.n).trim().slice(0,60),r=T.resto;delete T.resto;
 T[k]=b?{n,e:b.e,c:b.c,cont:b.cont,f:"Según necesidad",r:"Taller",d:"Gestor autorizado de residuos peligrosos",t:b.t,k:b.k}:
  {n,e:p?"⚠️":"📦",c:LERC[+c%LERC.length],cont:p?"Zona de residuos peligrosos":"Contenedor propio",f:"Según necesidad",r:"Mantenimiento",d:p?"Gestor autorizado de residuos peligrosos":"Gestor autorizado",
   t:p?"Cerrado, con su etiqueta y bajo techo. Como máximo, seis meses desde que se empieza a guardar.":"Guardadlo como pida vuestro gestor y apuntad cada entrega con su documento.",k:[norm(n)]};
 T.resto=r;LERD[k]={c:c.slice(0,2)+" "+c.slice(2,4)+" "+c.slice(4)+(p?"*":""),p,o:b?b.o:["rec","val"].includes(d.o)?d.o:"eli",dn:b?b.dn:.3,u:b?b.u:[],kx:b&&b.kx||null,m:b?0:1};
 LERF.forEach(f=>f(k,LERD[k]));return k}
/* En este orden salen al anotar: primero, lo de cada día en un taller */
["130208","160107","150202","150110","160601","160113","160114","140603","080111","120109","160504","080312"].forEach(c=>lerReg(c));
const DEV=[["portatil","💻 Portátil",2],["sobremesa","🖥️ Sobremesa",2],["movil","📱 Móvil",2],["tablet","📲 Tablet",2],["disco","💾 Disco/SSD",2],["servidor","🗄️ Servidor/NAS",2],["consola","🎮 Consola",2],["smartwatch","⌚ Reloj smart",2],["camara","📷 Cámara/SD",2],["tv","📺 Smart TV",2],["router","📡 Router",1,"Restablece la configuración de fábrica para borrar claves wifi y credenciales."],["switch","🔀 Switch",1,"Restablece la configuración y borra las contraseñas de gestión."],["impresora","🖨️ Impresora",1,"Comprueba que no conserve documentos en su memoria interna."],["proyector","📽️ Proyector",1,"Comprueba que no guarde redes wifi ni cuentas."],["monitor","🔲 Monitor",0],["teclado","⌨️ Teclado/ratón",0],["sai","🔌 SAI/cargador",0],["placa","🧩 Placa/GPU/RAM",0],["cables","🔗 Cables/hub",0]];
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const T0=JSON.parse(JSON.stringify(T));
lerEach(k=>{if(T0[k])return;const r=T0.resto;delete T0.resto;T0[k]=JSON.parse(JSON.stringify(T[k]));T0.resto=r});
/* Tipos opcionales: apagados salvo que la organización los active (alta, Ajustes o importando del gestor) */
const EXTRA=["metal","madera","aceite","textil","voluminosos","animal","neumaticos","sanitario","escombros"];lerEach(k=>{if(!EXTRA.includes(k))EXTRA.push(k)});
/* ---------- Organización configurable (centro educativo, empresa u oficina…) ---------- */
const PRE={
 edu:{n:"Centro educativo",gL:"Clase",gP:"clases",lu:"Un centro más limpio, entre todos",tag:"",
  zonas:["Aulas y pasillos","Cafetería y zonas comunes","Aula de informática","Reprografía y administración","Taller de hardware","Biblioteca y sala de profesores"],
  grupos:["1A SMR","1B SMR","2A SMR","2B SMR","1A DAM","2A DAM","1A ASIR","2A ASIR","Profesorado","Cafetería"],tx:{}},
 emp:{n:"Empresa u oficina",gL:"Departamento",gP:"departamentos",lu:"Una oficina más limpia, entre todos",tag:"",
  zonas:["Planta baja","Planta 1","Planta 2","Office y cocina","Salas de reuniones","Recepción","Almacén"],
  grupos:["Dirección","Administración","Comercial","Marketing","IT","Operaciones","Personas (RR. HH.)","Mantenimiento"],
  tx:{papel:{r:"Limpieza"},envases:{r:"Limpieza"},vidrio:{r:"Limpieza"},organico:{r:"Limpieza"},pilas:{cont:"Bote de pilas",r:"Mantenimiento"},electronica:{cont:"Caja de aparatos (RAEE)",r:"Mantenimiento"},toner:{cont:"Caja junto a la impresora",r:"Administración"},bombillas:{r:"Mantenimiento"},quimicos:{cont:"Armario de limpieza cerrado",r:"Mantenimiento"}}},
 otr:{n:"Otro",gL:"Grupo",gP:"grupos",lu:"Menos residuos, entre todos",tag:"",zonas:["Zona 1","Zona 2","Zona 3"],grupos:["Grupo 1","Grupo 2","Grupo 3"],tx:{}},
};
function defCfg(k){const p=PRE[k];return{v:1,tp:k,nombre:"",tag:p.tag,gL:p.gL,gP:p.gP,lu:p.lu,zonas:p.zonas.slice(),grupos:p.grupos.slice(),off:[],tx:JSON.parse(JSON.stringify(p.tx)),cal:{},cald:{},fac:{},bins:[],base:"",logo:"",logoR:1,pin:"",ex:[],sec:"",neg:"",dias:0,mis:[]}}
/* Residuos que la organización ha añadido por su código LER: {c:"120118",n:"Lodos de rectificado",p:1,o:"eli"} */
const misFix=a=>(Array.isArray(a)?a:[]).map(m=>m&&/^\d{6}$/.test(m.c||"")&&!LERT[m.c]&&String(m.n||"").trim()?{c:m.c,n:String(m.n).trim().slice(0,60),p:m.p?1:0,o:["rec","val","eli"].includes(m.o)?m.o:""}:null).filter((m,i,L)=>m&&L.findIndex(x=>x&&x.c===m.c)===i).slice(0,30);
function fixCfg(c){const d=defCfg("emp");if(!c||typeof c!=="object")return d;
 const o=d,str=(v,n,df)=>typeof v==="string"?v.trim().slice(0,n):df;
 o.nombre=str(c.nombre,80,"");o.tag=str(c.tag,12,d.tag);o.gL=str(c.gL,20,"")||d.gL;o.gP=str(c.gP,24,"")||d.gP;o.lu=str(c.lu,60,"")||d.lu;o.base=str(c.base,300,"");
 ["zonas","grupos"].forEach(k=>{const a=(Array.isArray(c[k])?c[k]:[]).map(s=>String(s).trim().slice(0,80)).filter(Boolean).slice(0,60);if(a.length)o[k]=[...new Set(a)]});
 o.mis=misFix(c.mis);o.mis.forEach(m=>lerReg(m.c,m));
 o.off=(Array.isArray(c.off)?c.off:[]).filter(k=>T[k]);o.ex=(Array.isArray(c.ex)?c.ex:[]).filter(k=>EXTRA.includes(k));
 if(!o.ex.length&&Object.keys(T).every(k=>EXTRA.includes(k)||o.off.includes(k)))o.off=[];o.sec=typeof c.sec==="string"&&/^[a-z]{1,12}$/.test(c.sec)?c.sec:"";o.neg=typeof c.neg==="string"&&/^[a-z]{1,16}$/.test(c.neg)?c.neg:"";o.dias=[5,6,7].includes(+c.dias)?+c.dias:0;
 if(c.tx&&typeof c.tx==="object"){o.tx={};Object.keys(c.tx).forEach(k=>{if(!T[k]||!c.tx[k])return;const x={};["cont","r"].forEach(f=>{if(typeof c.tx[k][f]==="string"&&c.tx[k][f].trim())x[f]=c.tx[k][f].trim().slice(0,60)});if(Object.keys(x).length)o.tx[k]=x})}
 if(c.cal&&typeof c.cal==="object")Object.keys(c.cal).forEach(k=>{const n=+c.cal[k];if(T[k]&&n>0&&n<20)o.cal[k]=n});
 /* v50 · desde cuándo vale cada peso: el ajuste con los kilos del gestor (49-gestores.js) no corrige dos veces lo mismo */
 if(c.cald&&typeof c.cald==="object")Object.keys(c.cald).forEach(k=>{if(T[k]&&/^\d{4}-\d\d-\d\d$/.test(c.cald[k]))o.cald[k]=c.cald[k]});
 o.bins=(Array.isArray(c.bins)?c.bins:[]).filter(b=>b&&T[b.t]).slice(0,60).map(b=>({n:String(b.n||T[b.t].n).slice(0,40),z:String(b.z||"").slice(0,60),t:b.t,l:Math.min(1000,Math.max(1,+b.l||30)),k:Math.min(1000,Math.max(0,+b.k||0))}));
 if(c.fac&&typeof c.fac==="object")Object.keys(c.fac).forEach(k=>{const n=+c.fac[k];if(n>=0&&n<1000)o.fac[k]=n});
 o.logo=typeof c.logo==="string"&&/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(c.logo)&&c.logo.length<200000?c.logo:"";o.logoR=+c.logoR>0&&+c.logoR<20?+c.logoR:1;o.pin=typeof c.pin==="string"&&/^[0-9a-z]{1,16}$/.test(c.pin)?c.pin:"";
 return o}
const CFG=fixCfg(S.get("ep_cfg",null));
/* Textos de centro educativo -> empresa u oficina */
const EMP=CFG.tp!=="edu",LUG=EMP?"espacio de trabajo":"centro",ORGF=EMP?"Empresa u organización":"Centro educativo";
const ADM=[["Taller de hardware","Departamento de IT"],["Taller de informática","Departamento de IT"],["Caja rotulada en el aula de informática","Caja rotulada en el departamento de IT"],["Armario cerrado del taller","Armario cerrado de mantenimiento"],["Delegados de clase","Responsables de cada planta"],["Alumnado de informática","Equipo de IT"],["Profesorado de taller","Mantenimiento"],["Profesorado","Mantenimiento"],["al profesorado","a mantenimiento"],["Cafetería y limpieza","Limpieza"],["Caja en reprografía","Caja en la sala de impresión"],["Reprografía","Sala de impresión"],["salga del centro","salga de la empresa"],["Aula o donación","Otro puesto o donación"]];
const AD=s=>EMP?ADM.reduce((a,[f,t])=>a.split(f).join(t),s):s;
Object.values(T).forEach(t=>["cont","r","d","t"].forEach(f=>t[f]=AD(t[f])));
Object.keys(CFG.tx).forEach(k=>{const x=CFG.tx[k];if(x.cont){T[k].cont=x.cont;T[k].d=x.cont}if(x.r)T[k].r=x.r});
const extOn=c=>[...new Set((Array.isArray(c.ex)?c.ex:[]).concat(c===CFG?S.get("ep_ext",[])||[]:[]))].filter(k=>EXTRA.includes(k));
const tipoOn=(c,k)=>EXTRA.includes(k)?extOn(c).includes(k):!c.off.includes(k);
let ZONAS=CFG.zonas.slice(),CLASES=CFG.grupos.slice();
/* v50 · Con varias sedes, al anotar solo se ofrecen las zonas de la sede en la que se está: lo decide 63-cada-sede.js.
   zonasV: las que se ofrecen · zonaC: nombre corto, dentro de su sede · zonaL: nombre completo, fuera de ella */
let zonasV=()=>ZONAS,zonaC=z=>z,zonaL=z=>z,sdNom=()=>"";
/* El nombre de la organización, también mientras se pinta una sola de sus sedes */
let orgNom=()=>typeof ORG!=="undefined"&&ORG?ORG.name:CFG.nombre;
/* ---------- Impacto climático: kg de CO2 equivalente evitados por cada kg ----------
   Factores de reciclaje de EPA WARM v16 (dic. 2023), pasados de t CO2e/tonelada corta a kg/kg (÷0,907).
   Los marcados como estimación no tienen factor directo. Se pueden cambiar en Ajustes. */
const FAC0={papel:3.9,envases:1.9,vidrio:0.3,organico:0.2,pilas:0,electronica:1,toner:1,bombillas:0.3,quimicos:0,metal:2,madera:0,aceite:0,textil:0,voluminosos:0,animal:0,neumaticos:0,sanitario:0,escombros:0,resto:0,reuso:20};lerEach(k=>{if(!(k in FAC0))FAC0[k]=0});
const FAC=Object.assign({},FAC0);Object.keys(CFG.fac).forEach(k=>{const v=Number(CFG.fac[k]);if(k in FAC0&&v>=0&&v<1000)FAC[k]=v});lerEach(k=>{if(!(k in FAC))FAC[k]=+CFG.fac[k]||0});
const FNOTE={papel:"EPA WARM, papel mezclado",envases:"estimación: 90 % plásticos (1,0) y 10 % latas de aluminio (10,1)",vidrio:"EPA WARM, vidrio",organico:"EPA WARM, compostaje de restos de comida",pilas:"sin factor de CO2: su beneficio es evitar metales tóxicos",electronica:"EPA WARM, electrónica mezclada reciclada",toner:"estimación: como plásticos mezclados",bombillas:"estimación: como vidrio",quimicos:"sin factor de CO2: su beneficio es evitar contaminación",metal:"EPA WARM, latas de acero (prudente: el aluminio y el cobre evitan más)",madera:"sin factor de CO2 en la app",aceite:"sin factor de CO2 en la app",textil:"sin factor de CO2 en la app",voluminosos:"sin factor de CO2 en la app",animal:"sin factor de CO2 en la app",escombros:"sin factor de CO2 en la app",neumaticos:"sin factor de CO2 en la app",sanitario:"sin factor de CO2: su beneficio es evitar contagios",resto:"no se recicla, no evita CO2",reuso:"estimación prudente: fabricar un portátil nuevo emite unos 200-300 kg de CO2e, más de 100 kg por kilo; se cuenta solo una quinta parte porque no todo equipo reutilizado evita comprar otro"};
lerEach((k,d)=>{FNOTE[k]=d.p?"sin factor de CO2: su beneficio es evitar contaminación":"sin factor de CO2 en la app"});
const FNAME=k=>k==="reuso"?"Electrónica reutilizada o reparada":T[k].n;
const co2=r=>r.kg*(r.tipo==="electronica"&&r.reuse?FAC.reuso:(FAC[r.tipo]||0));
const EQV=[["🚗","km en coche",0.15,"un coche medio emite unos 150 g de CO2 por km"],["🌳","árboles absorbiendo CO2 durante un año",22,"un árbol adulto absorbe unos 22 kg de CO2 al año"]];const TON=Object.keys(T).filter(k=>tipoOn(CFG,k));
/* Para las entregas al gestor se puede elegir cualquier tipo; al usarlo, se activa (57-arreglos.js) */
const GTON=()=>TON.concat(Object.keys(T).filter(k=>!TON.includes(k)));
/* v50 · Los ejemplos del buscador son de lo que tira cada negocio: en un taller, el filtro de aceite y no la cápsula de café */
const EJT={ler130208:"aceite de motor",ler160107:"filtro de aceite",ler150202:"trapo con grasa",ler150110:"lata de pintura",ler120109:"taladrina",ler080312:"tinta de imprenta",ler160601:"batería de coche",ler140603:"disolvente",
 animal:"huesos de vaca",aceite:"aceite de freír",sanitario:"jeringuilla",neumaticos:"rueda de coche",madera:"palé",textil:"sábana",metal:"tornillo",escombros:"azulejo",voluminosos:"silla rota"};
const EJ=[],ejSet=()=>EJ.splice(0,EJ.length,...[...Object.keys(EJT).filter(k=>TON.includes(k)).slice(0,3).map(k=>EJT[k]),...[["lata de refresco","envases"],["cápsula de café","envases"],["pila","pilas"],["portátil viejo","electronica"],["bombilla","bombillas"],["pañuelo usado","resto"]].filter(e=>TON.includes(e[1])).map(e=>e[0])].slice(0,6));

/* ---------- Clasificador v2: catálogo ampliable + búsqueda tolerante ---------- */
/* Destinos que se muestran al clasificar pero NO se registran en kg (no están en T) */
const X={
cristal_plano:{n:"Cristal plano, espejo o vajilla",e:"🪞",c:"#8C8F8A",cont:"Punto limpio",f:"Según necesidad",r:"Mantenimiento o limpieza",d:"Punto limpio (si son trozos pequeños, bien envueltos al contenedor gris)",t:"No es vidrio de envase: funde a otra temperatura y estropea el reciclado del contenedor verde. Envuelve los trozos para que nadie se corte.",k:["cristal de ventana","ventana","espejo","cristal roto","vaso de cristal","copa","copa de cristal","plato","taza","ceramica","porcelana","vajilla","pyrex","cristal de gafas"]},
/* v37 · Más destinos que se preguntan a menudo en oficinas y centros */
medicamentos:{n:"Medicamentos",e:"💊",c:"#2E7D6B",cont:"Punto SIGRE de la farmacia",f:"Según necesidad",r:"Cada persona",d:"Punto SIGRE de cualquier farmacia",t:"Con su caja y su prospecto. Los blísteres vacíos y las cajas de medicamentos también van al SIGRE, no al azul ni al amarillo.",k:["medicamento","medicamentos","medicina","pastillas","jarabe","blister","blister de pastillas","caja de medicamentos","ibuprofeno","paracetamol","antibiotico","crema medicinal","pomada"]},
varios:{n:"Objetos de punto limpio",e:"♻️",c:"#2E7D6B",cont:"Punto limpio",f:"Según necesidad",r:"Mantenimiento",d:"Punto limpio; si funciona o está en buen estado, dónalo",t:"No va en ningún contenedor de la calle. Llévalo al punto limpio fijo o móvil de tu municipio.",k:["gafas","juguete","radiografia","sarten","olla","cazuela","cubiertos","cuchillo","tarjeta de credito","tarjeta de plastico","paraguas","cd de musica","extintor"]}};
/* v37 · Objetos frecuentes que el buscador no reconocía */
[["resto",["mascarilla","guantes de latex","guantes de nitrilo","bastoncillo","toallita","toallita humeda","compresa","maquinilla de afeitar","cepillo de dientes","esponja","estropajo","vaso de papel de cafe","taza de cafe para llevar","envoltorio de chicle","etiqueta adhesiva","papel de cocina usado","papel encerado","ticket","ticket de compra","recibo","papel termico"]],
 ["envases",["tapa de yogur","bolsa de basura","bolsa de pan de plastico","cubiertos de plastico","pajita","sobre de ketchup","bote de desodorante","aerosol vacio","spray vacio","tarrina","bandeja de corcho blanco","porexpan","poliespan","papel film","blister de plastico","bolsa de congelados"]],
 ["papel",["sobre con ventana","papel de regalo","cono de papel","rollo de papel higienico","tubo de carton","caja de pizza limpia","caja de zapatos","papel de periodico","bloc de notas","calendario de papel"]],
 ["organico",["corcho","tapon de corcho","bolsita de te","infusion","cascara de huevo","huesos","espinas","flores","plantas","hojas secas","serrin","palillo","servilleta con comida","mondas"]],
 ["electronica",["vapeador","cigarrillo electronico","vaper","patinete electrico","bicicleta electrica","lampara de escritorio","secador de pelo","plancha","tostadora","batidora","termometro digital","bascula","teclado roto","mando a distancia","disco duro roto","tarjeta de red","modem","decodificador","dispensador de agua","nevera","frigorifico"]],
 ["pilas",["pila de reloj","pila de boton","bateria de movil","bateria de patinete","bateria de litio","pilas aa","pilas aaa"]],
 ["toner",["cartucho de toner","toner vacio","cinta de impresora","cabezal de impresion"]],
 ["bombillas",["bajo consumo","bombilla de bajo consumo","tira led","foco"]],
 ["quimicos",["tinta china","pegamento","silicona","barniz","insecticida","matamoscas","ambientador","quitamanchas","liquido de frenos","anticongelante","aceite de motor","termometro de mercurio"]]
].concat(/* v48 · Palabras de talleres, hostelería, tiendas y despachos */[
 ["envases",["film de palet","film de cocina","film alimentario","plastico de burbujas","plastico de embalar","fleje","fleje de plastico","percha","percha de plastico","bandeja de porexpan","lata de conserva","bidon de plastico vacio","garrafa vacia","bolsa de envio","cubo de plastico","saco de plastico","botella de detergente","corcho blanco","brik","bote de jabon","bote de gel","caja de plastico"]],
 ["resto",["guantes usados","guante","guantes de trabajo","grapadora","grapadora rota","perforadora","jabon","pastilla de jabon","precinto","etiqueta","etiqueta de ropa","gel de silice","bolsita de gel de silice","fregona","bayeta","lija","disco de corte","vaso de cafe","vaso de cafe para llevar","vaso de carton con cafe","percha rota","trapo de cocina sucio","cepillo","excremento","excremento de animal","tampon","pelo","escoba","lana de vidrio"]],
 ["papel",["documento confidencial","documentos confidenciales","documentos","factura","contrato","expediente","papel de seda","papel triturado","caja","caja de folios","catalogo","manual","manual de instrucciones","cartel","etiqueta de carton","archivador de carton"]],
 ["organico",["bolsa compostable","poda","restos de poda","raspa","raspas de pescado","verdura","restos de verdura","carne","pescado","piel de fruta","borra de cafe","caja de fruta estropeada","cubiertos de madera"]],
 ["vidrio",["botella de cava","botella de licor","botellin","botellin de cerveza","tarro de mermelada"]],
 ["electronica",["electrodomestico","juguete electronico","alarma antirrobo","alarma","datafono","caja registradora","lector de codigos","lector de codigos de barras","impresora de tickets","taladro","radial","amoladora","soldador","herramienta electrica","minibar","secador","horno","freidora","lavavajillas","lavadora","aire acondicionado","motor electrico","bateria de herramienta sin pila"]],
 ["pilas",["bateria de carretilla","bateria de coche","bateria de taladro","bateria de plomo","pila de litio"]],
 ["bombillas",["foco led","tubo led","plafon led"]],
 ["quimicos",["taladrina","aceite de corte","aceite hidraulico","aceite industrial","aceite lubricante","aceite de maquina","grasa industrial","trapo con aceite","trapos con aceite","trapo sucio de grasa","trapos sucios de grasa","absorbente contaminado","sepiolita","filtro de aceite","filtro de aceite de motor","liquido refrigerante","refrigerante","lata de pintura","bidon","bidon vacio","bidon de aceite","bidon de disolvente","viruta con aceite","viruta con taladrina","pintura","decapante","resina","cola de contacto","acido","sosa caustica","gasoil","gasolina","bombona de gas","amoniaco"]]
 ])/* fin v48 */.concat(/* v49 · Palabras de comercios de barrio */[
 ["envases",["celofan","malla","malla de naranjas","maceta de plastico","bandeja de poliestireno","caja de pescado de corcho","caja de corcho","caja de botellas de plastico","bote de laca","laca","bote de proteinas","bote de tinte","tubo de crema","bolsa de cafe","saco de pienso","blonda de plastico","capsula de aluminio","botella de agua","botella de suavizante"]],
 ["papel",["saco de harina","caja de pasteles","caja de carton de fruta","carton de huevos","etiqueta de precio","bolsa de papel de pan","caja de zapato","albaran","prospecto"]],
 ["resto",["papel de horno","papel de carnicero","papel de charcuteria","manga pastelera","mantel de papel","pajita de papel","pelo cortado","papel de aluminio con tinte","guantes con tinte","cuchilla","cuchilla de afeitar","brocha","rodillo de pintar","espuma floral","esterilla","test de covid","test de antigenos","filtro de aire","filtro de cabina","pastilla de freno","zapata de freno","arena de gato","algodon","lima de unas","pinza de depilar","cera de depilar","tira de cera"]],
 ["organico",["pan duro","pan del dia anterior","masa","masa de pan","harina","harina caducada","bolleria","bolleria del dia anterior","pastel","tarta","sobras","sobras de comida","sobras del menu","lechuga","hojas de lechuga","fruta podrida","ramo","ramo de flores","rama","ramas","tierra de maceta","tierra","cascara de gamba","marisco","huevo","huevo roto","queso","embutido"]],
 ["quimicos",["tinte","tinte de pelo","tubo de tinte","agua oxigenada","decolorante","quitaesmalte","esmalte de unas","trapo con grasa","trapos con grasa","bote de pintura","botes de pintura","aguarras","fitosanitario","herbicida","abono quimico","percloroetileno","liquido de limpieza en seco"]],
 ["electronica",["plancha del pelo","rizador","maquina de cortar el pelo","maquina de cafe","cortadora de fiambre","balanza","balanza electronica","tpv","camara frigorifica","vitrina refrigerada","bici estatica","cinta de correr","cartel luminoso","sillon dental","autoclave"]],
 ["metal",["cadena","barril de cerveza","barril","bandeja de horno","llanta","disco de freno","tubo de escape","clavo","candado","llave","estanteria metalica","persiana metalica"]],
 ["voluminosos",["parachoques","sillon","sillon de peluqueria","carro de la compra","probador","toldo"]],
 ["cristal_plano",["luna","luna rota","luna de coche","parabrisas","escaparate","vitrina de cristal rota"]],
 ["medicamentos",["medicamento caducado","caja de medicinas"]],
 /* guía de residuos de Alicante */
 ["envases",["chapa de botella","biberon","redecilla","bolsa del supermercado","bolsa de supermercado","film de polietileno","botella de zumo de plastico"]],
 ["papel",["guia telefonica","propaganda","flyer"]],["organico",["arroz","pasta cocida","alpiste","restos de poda y plantas"]],
 ["vidrio",["botella de sidra","botella de zumo de cristal","botella de champan"]],["resto",["tirita","papel fotografico","foto"]],
 ["voluminosos",["banera","libreria","puerta"]],["electronica",["calentador","televisor","termo electrico"]]]).forEach(([k,a])=>{const L=X[k]?X[k].k:T[k].k;a.forEach(w=>{if(!L.includes(w))L.push(w)})});
const CAT=Object.assign({},T,X);lerEach(k=>{CAT[k]=T[k]});
/* Palabras ambiguas: preguntamos en vez de adivinar */
const AMB={
cristal:{p:"¿Qué tipo de cristal es?",o:[["vidrio","🍾 Botella, tarro o frasco"],["cristal_plano","🪞 Vaso, ventana, espejo o plato"]]},
botella:{p:"¿De qué material es la botella?",o:[["envases","🥤 Plástico"],["vidrio","🍾 Vidrio"]]},
vaso:{p:"¿De qué es el vaso?",o:[["envases","🥤 Plástico de un solo uso"],["cristal_plano","🥛 Cristal"]]},
capsula:{p:"¿De qué es la cápsula de café?",o:[["envases","🥫 Plástico o aluminio (la mayoría)"],["organico","🍎 Compostable (lo pone en la caja)"]]},
bote:{p:"¿De qué es el bote?",o:[["envases","🥫 Plástico o lata"],["vidrio","🍯 Vidrio"]]}};
AMB["capsula de cafe"]=AMB["monodosis de cafe"]=AMB.capsula;
let CUS=S.get("ep_kw_custom",[]);if(!Array.isArray(CUS))CUS=[];CUS=CUS.filter(x=>Array.isArray(x)&&CAT[x[1]]&&typeof x[0]==="string");
let KWX=[];function buildKW(){KWX=[["capsula","envases"],["capsula de cafe","envases"],["monodosis de cafe","envases"]];/* v49 · En una carnicería, un hueso no es orgánico: si ese tipo está activo, manda; si no, no se usa */
 /* v50 · Los residuos con código LER solo cuentan si la organización los usa; entonces mandan sobre «Productos químicos» */
 const an=TON.includes("animal"),le=Object.keys(LERD).filter(id=>TON.includes(id)),ks=le.concat(Object.keys(CAT).filter(id=>id!=="animal"&&!LERD[id]));if(an)ks.unshift("animal");ks.forEach(id=>CAT[id].k.forEach(k=>KWX.push([k,id])));
 le.forEach(id=>{const x=LERD[id].kx;if(x&&!TON.includes(x[0]))x[1].forEach(w=>KWX.unshift([w,id]))});CUS.forEach(([k,id])=>KWX.push([norm(k),id]))}buildKW();
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");

/* v22 · El generador de PDF (356 KB) ya no se carga al abrir la app: se pide la primera vez que hace falta
   y, por si acaso, unos segundos después de abrir, cuando el móvil está libre. */
let pdfP=null;
/* v51 · Los PDF salen con la letra de la marca (fonts/pdf-*.ttf, 54 KB en total): la de la app para el texto y la rotulada para títulos y
   cifras grandes. Si no se pueden cargar, con la Helvetica de siempre. Se generan con scripts/letra-pdf.py */
async function pdfLetra(){try{const b64=b=>{const u=new Uint8Array(b);let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
  const F=await Promise.all(["texto","texto-negrita","titulos"].map(async n=>{const r=await fetch(`fonts/pdf-${n}.ttf`);if(!r.ok)throw new Error(n);return b64(await r.arrayBuffer())}));
  const J=window.jspdf.jsPDF,W=function(...a){const d=new J(...a),t0=d.text;
   d.text=function(...r){const f=d.getFont(),z=d.getFontSize();if(z<13||f.fontName!=="helvetica"||f.fontStyle!=="bold")return t0.apply(this,r);
    d.setFont("titulos","normal");d.setFontSize(z*1.18);try{return t0.apply(this,r)}finally{d.setFont("helvetica","bold");d.setFontSize(z)}};return d};
  J.API.events.push(["addFonts",function(){[["texto","helvetica","normal"],["negrita","helvetica","bold"],["titulos","titulos","normal"]].forEach(([n,f,s],i)=>{this.addFileToVFS(n+".ttf",F[i]);this.addFont(n+".ttf",f,s)})}]);
  Object.assign(W,J);W.API=J.API;window.jspdf.jsPDF=W}catch(e){}}
function pdfLoad(cb){if(window.jspdf&&window.jspdf.jsPDF){if(cb)cb();return Promise.resolve()}
 if(!pdfP){pdfP=new Promise((ok,ko)=>{const s=document.createElement("script");s.src="vendor/jspdf.umd.min.js";s.onload=ok;s.onerror=()=>{pdfP=null;s.remove();ko()};document.head.appendChild(s)})
  .then(pdfLetra).then(()=>typeof ilu3==="function"?ilu3():0).then(()=>{if(typeof i18nDocs==="function"&&typeof I18N!=="undefined"&&I18N.ready)i18nDocs()})}
 return pdfP.then(()=>{if(cb)cb()},()=>{if(typeof toast==="function")toast("No se pudo cargar el generador PDF")})}
addEventListener("load",()=>{const f=()=>pdfLoad().catch(()=>{});setTimeout(()=>"requestIdleCallback" in window?requestIdleCallback(f,{timeout:8000}):f(),5000)});
