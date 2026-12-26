/* EcoPunto · web: «¿Qué os pide la ley?»
   Unas pocas respuestas y la carpeta de la derecha enseña qué hay que poder demostrar, con su artículo. El nombre se escribe en la
   carpeta y en el rótulo (web/acera.js) y espera en el alta; no sale del navegador.
   Las mismas respuestas viajan a la app: el botón abre el alta ya rellena (js/60-decidir.js, altaWeb).
   Orientativo y revisado en diciembre de 2026. Si cambia una norma, se cambia aquí y en js/59-carpeta.js:
     Ley 7/2022      arts. 20 (entregar y acreditar), 21 (plazos de almacenamiento), 25 (fracciones),
                     35 (comunicación de peligrosos) y 64 (archivo cronológico)
     Ley 1/2025      art. 6 (plan contra el desperdicio; fuera: menos de 10 personas o hasta 1.300 m²)
     RD 110/2015     aparatos eléctricos y electrónicos
     Dir. 2024/825   alegaciones ambientales, aplicable desde el 27 de septiembre de 2026
     Tasas           «Las tasas de residuos en España 2026», Fundació ENT: 24,6 % de 134 municipios */
const LEY_URL={
 l7:"https://www.boe.es/buscar/act.php?id=BOE-A-2022-5809",
 l1:"https://www.boe.es/buscar/act.php?id=BOE-A-2025-6597",
 raee:"https://www.boe.es/buscar/act.php?id=BOE-A-2015-1762",
 dir:"https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024L0825",
 ent:"https://www.fiscalidadresiduos.org/wp-content/uploads/2026/10/tasas_2026.pdf"};
/* Negocios que sirven o venden comida, y los que casi siempre generan residuos peligrosos */
const LEY_COMIDA=["hotel","restaurante","cafeteria","alimentacion","fruteria","carniceria","panaderia","residencia"];
const LEY_SIRVE=["hotel","restaurante","cafeteria"];
const LEY_PELIG=["coches","industria","imprenta","clinica","lavanderia"];
const LEY_DATOS=["hotel","oficina","clinica","farmacia","informatica","academia","residencia","asociacion","industria","otro"];
const LEY_MARCA=["hotel","restaurante","cafeteria","alimentacion","panaderia","ropa","peluqueria","floristeria","hogar","lavanderia","industria"];

/* q = {neg, pers, sedes, rec: ayto|gestor|mixto, m2: no|si|ns} → puntos en orden: os toca, según el caso, no os toca */
function leyDe(q){
 const L=[],add=(id,c,e,n,d,eco,f,u)=>L.push({id,c,e,n,d,eco,f,u}),priv=q.rec!=="ayto",muni=q.rec!=="gestor",come=LEY_COMIDA.includes(q.neg);
 add("sep","#2B8150","si","Separar cada residuo por su lado",
  "Papel, plástico, metal, vidrio, restos de comida, aceite de cocina, textil, muebles y todo lo peligroso, sin mezclar.",
  "Un QR en cada contenedor: quien lo vacía lo anota en dos toques.","Ley 7/2022, artículo 25","l7");
 if(priv)add("ent","#1F5FAF","si","Demostrar qué entregáis y a quién",
  "Por cada recogida del gestor: fecha, kilos, código LER y el documento que la acompaña.",
  "Foto al albarán y la entrega se rellena sola. La carpeta dice cuáles no tienen documento.","Ley 7/2022, artículo 20","l7");
 if(priv)add("gst","#1F5FAF","si","Trabajar con gestores autorizados",
  "Guardad el número de autorización de cada uno y hasta cuándo vale el contrato.",
  "Queda en la ficha de cada gestor, y la fecha del contrato va a vuestro calendario.","Ley 7/2022, artículo 20","l7");
 if(muni)add("tas","#1F5FAF","si","Guardar el recibo de la tasa de residuos",
  "Es la prueba de que usáis el servicio del ayuntamiento. Separad como diga su ordenanza.",
  "La carpeta os pide el recibo de cada año.","Ley 7/2022, artículo 20","l7");
 if(muni)add("desc","#2B8150","caso","Pedir que os bajen la tasa de residuos",
  "Uno de cada cuatro municipios la rebaja a los negocios que separan bien o tiran menos comida. Preguntad en el vuestro qué prueba piden.",
  "Los kilos separados mes a mes, en un PDF para adjuntar.","Las tasas de residuos en España 2026, Fundació ENT","ent");
 const pel=LEY_PELIG.includes(q.neg);
 add("pel","#C23A2C",pel?"si":"caso","Sacar lo peligroso antes de seis meses",
  (pel?"Aceites de motor, disolventes, tintas, químicos o material sanitario.":"Fluorescentes, pilas, sprays, disolventes o productos de limpieza peligrosos.")+" Quien los genera como actividad tiene que comunicarlo a su comunidad autónoma.",
  "Cuenta los días desde que se anotan y avisa un mes antes.","Ley 7/2022, artículos 21 y 35","l7");
 if(come){const micro=q.pers<10,e=micro||q.m2==="no"?"no":q.m2==="si"?"si":"caso";
  add("des","#7B4A26",e,"Tener un plan contra el desperdicio de comida",
   micro?"Con menos de 10 personas y hasta 2 millones de euros al año quedáis fuera."
    :q.m2==="no"?"Hasta 1.300 m² de zona de comida entre todos los locales quedáis fuera."
    :"Obligatorio desde abril de 2026 si la zona de comida pasa de 1.300 m² sumando los locales del mismo CIF.",
   e==="no"?"Si crecéis, se prepara en dos minutos.":"Se prepara en dos minutos y se revisa cada año.","Ley 1/2025, artículo 6","l1")}
 if(LEY_SIRVE.includes(q.neg))add("llevar","#7B4A26","si","Dejar que el cliente se lleve lo que no ha comido",
  "Sin coste, salvo el del envase. El bufé libre queda fuera.",
  "Lo que se tira por zona y por día os dice si está funcionando.","Ley 1/2025","l1");
 if(priv)add("arc","#F2C21F","caso","Llevar un archivo cronológico",
  "Si pasáis de 10 toneladas de residuos no peligrosos al año (unos 830 kg al mes) o estáis registrados como productores. Se guarda cinco años.",
  "Se escribe solo con cada recogida y se descarga en Excel.","Ley 7/2022, artículo 64","l7");
 if(LEY_DATOS.includes(q.neg))add("dat","#5E6366","caso","Tirar ordenadores y móviles sin datos dentro",
  "Al retirarlos: sin datos personales y entregados como aparatos eléctricos.",
  "Cada equipo con su destino y un certificado de borrado en PDF.","Real Decreto 110/2015","raee");
 if(LEY_MARCA.includes(q.neg))add("cla","#5E6366","caso","Probar lo que decís de vuestra sostenibilidad",
  "Desde el 27 de septiembre de 2026 no vale anunciarse como «verde» o «sostenible» a secas: hay que concretar y poder demostrarlo.",
  "Os da la cifra concreta: qué parte separáis, con sus registros.","Directiva (UE) 2024/825","dir");
 if(q.pers>=50||q.sedes>1||["hotel","industria"].includes(q.neg))add("iso","#5E6366","caso","Dar los datos de residuos a un auditor o a un cliente",
  "Kilos por tipo, destino y evolución, para la ISO 14001, la memoria anual o el cuestionario de un cliente grande.",
  "Informe anual en PDF y Excel con los indicadores GRI 306.","","");
 const o={si:0,caso:1,no:2};return L.map((x,i)=>[x,i]).sort((a,b)=>o[a[0].e]-o[b[0].e]||a[1]-b[1]).map(x=>x[0])}

/* Enlace a la app con las respuestas puestas */
function leyApp(q){const p=new URLSearchParams({alta:"1"});
 if(q){if(q.neg==="oficina"||q.neg==="otro")p.set("sec",q.neg);else if(q.neg)p.set("neg",q.neg);if(q.pers)p.set("pers",q.pers);if(q.sedes>1)p.set("sedes",q.sedes);if(q.rec)p.set("rec",q.rec)}
 return"../index.html?"+p}

(function(){
 const f=document.getElementById("lf");if(!f)return;
 const $=id=>document.getElementById(id),tr=s=>typeof i18nStr==="function"?i18nStr(s):s,RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const lista=$("lfl"),antes=new Map();let tocado=false,primera=true;
 /* cada grupo es un apartado de la hoja: lo que os toca, lo que depende y lo que no */
 const TIT={si:n=>n===1?"1 cosa que poder enseñar":n+" cosas que poder enseñar",caso:n=>n===1?"Y 1 más, según vuestro caso":"Y "+n+" más, según vuestro caso",no:()=>"Esto no os toca"};
 const val=n=>{const r=f.querySelector(`[name="${n}"]:checked`);return r?r.value:""};
 const lee=()=>({neg:$("lfn").value,pers:Math.max(1,Math.min(99999,Math.round(+$("lfp").value||1))),sedes:Math.max(1,Math.min(999,Math.round(+$("lfs").value||1))),rec:val("lfr"),m2:val("lfm")||"ns"});

 function pinta(){const q=lee(),L=leyDe(q),de=e=>L.filter(x=>x.e===e);
  $("lfm2").hidden=!LEY_COMIDA.includes(q.neg)||q.pers<10;
  $("lfv").textContent=TIT.si(de("si").length)+". "+(de("caso").length?TIT.caso(de("caso").length)+".":"");
  const ab=new Set(primera?[]:[...lista.querySelectorAll("details[open]")].map(d=>d.dataset.id));if(primera){ab.add(L[1]?L[1].id:"");primera=false}
  lista.innerHTML=["si","caso","no"].filter(e=>de(e).length).map(e=>`<h3 class="lfh lfh-${e}">${TIT[e](de(e).length)}</h3><ul>${de(e).map(x=>`<li><details class="lfi" data-id="${x.id}" data-e="${e}" style="--c:${x.c}"${ab.has(x.id)?" open":""}><summary>${x.n}</summary><div class="lfi-d"><p>${x.d}</p><p class="lfi-k"><b>Con EcoPunto</b> <span>${x.eco}</span></p>${x.u?`<p class="lfi-f"><a href="${LEY_URL[x.u]}" target="_blank" rel="noopener">${x.f}</a></p>`:""}</div></details></li>`).join("")}</ul>`).join("");
  /* lo que entra o cambia al tocar una respuesta se desliza dentro de la carpeta */
  if(tocado&&!RM)L.forEach(x=>{if(antes.get(x.id)!==x.e)lista.querySelector(`[data-id="${x.id}"]`).parentNode.classList.add("entra")});
  antes.clear();L.forEach(x=>antes.set(x.id,x.e));
  $("lfgo").href=leyApp(q);
  if(tocado){window.LEYQ=q;document.querySelectorAll("a[data-app]").forEach(a=>{a.href=leyApp(q)});sincroniza(q)}}

 /* Las respuestas valen también para la calculadora del plan y para el formulario */
 function sincroniza(q){const P=$("cp"),S=$("cs");if(P&&S){P.value=q.pers;S.value=q.sedes;P.dispatchEvent(new Event("input"))}
  const t=$("dp"),s=$("ds");if(t)t.selectedIndex=q.pers>500?3:q.pers>100?2:q.pers>25?1:0;if(s)s.selectedIndex=q.sedes>5?2:q.sedes>1?1:0}

 /* El nombre: en la solapa de la carpeta, en el formulario de contacto y, al abrir la app, ya puesto en el alta (js/60-decidir.js) */
 const N=$("lfno"),guarda=v=>{try{v?sessionStorage.setItem("ep_alta_nombre",v):sessionStorage.removeItem("ep_alta_nombre")}catch(e){}};
 function solapa(){const v=N?N.value.trim():"",t=$("lft");if(t)t.textContent=v?tr("Carpeta de {0}").replace("{0}",v):tr("Vuestra carpeta");const o=$("do");if(o&&(!o.value||o.dataset.de==="1")){o.value=v;o.dataset.de="1"}}
 if(N){try{N.value=N.value||sessionStorage.getItem("ep_alta_nombre")||""}catch(e){}N.addEventListener("input",()=>{guarda(N.value.trim());solapa()});const o=$("do");o&&o.addEventListener("input",()=>{o.dataset.de=""});solapa()}

 f.addEventListener("input",()=>{tocado=true;pinta()});f.addEventListener("submit",e=>e.preventDefault());

 /* La lista en texto, para mandársela a quien decide */
 $("lfcp").onclick=async()=>{const q=lee(),L=leyDe(q),b=$("lfcp"),u=location.origin+location.pathname+"?"+new URLSearchParams({neg:q.neg,pers:q.pers,sedes:q.sedes,rec:q.rec,m2:q.m2})+"#ley";
  const g=(e,t)=>{const X=L.filter(x=>x.e===e);return X.length?[tr(t),...X.map(x=>"- "+tr(x.n)+(x.f?" ("+tr(x.f)+")":"")),""]:[]};
  const txt=[tr("Residuos: qué tenemos que poder enseñar"),"",...g("si","Nos toca"),...g("caso","Según el caso"),u].join("\n");
  let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){const t=document.createElement("textarea");t.value=txt;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();try{ok=document.execCommand("copy")}catch(x){}t.remove()}
  b.textContent=ok?"Lista copiada":"No se ha podido copiar";clearTimeout(b._t);b._t=setTimeout(()=>{b.textContent="Copiar la lista"},2600)};

 /* Enlace con las respuestas puestas: ?neg=hotel&pers=45&sedes=3&rec=gestor */
 {const P=new URLSearchParams(location.search),n=P.get("neg");
  if(n&&[...$("lfn").options].some(o=>o.value===n)){$("lfn").value=n;tocado=true;
   if(+P.get("pers")>0)$("lfp").value=Math.round(+P.get("pers"));if(+P.get("sedes")>0)$("lfs").value=Math.round(+P.get("sedes"));
   [["lfr","rec"],["lfm","m2"]].forEach(([k,p])=>{const r=[...f.querySelectorAll(`[name="${k}"]`)].find(x=>x.value===P.get(p));if(r)r.checked=true})}}
 pinta();
})();
