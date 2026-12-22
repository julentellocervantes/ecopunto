/* =====================================================================
   v49 · Comercios
   1. Alta por tipo de negocio (bar, panadería, carnicería, peluquería, taller de
      coches…): cada uno con sus residuos, grupos, zonas y objetivo.
   2. Equipos de hasta 5 personas: un solo grupo y una sola zona, sin el paso de
      «Grupos y zonas» y sin preguntarlo cada vez que se anota.
   3. Cumplimiento: notas según el negocio.
   (Los tipos nuevos y el vocabulario están en 01; «Sin báscula», en 11.)
   ===================================================================== */

/* ---------- 1. Tipos de negocio ---------- */
/* ex = tipos opcionales que se activan · off = tipos habituales que se esconden (se recuperan en Ajustes)
   kg = kilos por persona y mes. SUPOSICIÓN orientativa: a las dos semanas se corrige con los datos reales. */
const NEG={
 hotel:{s:"hosteleria",n:"Hotel o alojamiento",ex:["aceite","textil"],kg:50,g:SECT.hosteleria.g,z:SECT.hosteleria.z},
 restaurante:{s:"hosteleria",n:"Bar o restaurante",ex:["aceite"],off:["toner"],kg:60,g:["Cocina","Sala","Barra"],z:["Cocina","Comedor","Barra","Almacén"]},
 cafeteria:{s:"hosteleria",n:"Cafetería o heladería",ex:["aceite"],off:["toner"],kg:40,g:["Barra","Obrador","Sala"],z:["Barra","Obrador","Sala","Almacén"]},
 alimentacion:{s:"tienda",n:"Supermercado o alimentación",ex:["animal","madera"],off:["toner"],kg:60,g:["Tienda","Frescos","Almacén"],z:["Tienda","Frescos","Almacén"]},
 fruteria:{s:"tienda",n:"Frutería",ex:["madera"],off:["toner","quimicos"],kg:60,g:["Tienda","Almacén"],z:["Tienda","Almacén"]},
 carniceria:{s:"tienda",n:"Carnicería o pescadería",ex:["animal"],off:["toner"],kg:50,g:["Mostrador","Obrador"],z:["Mostrador","Obrador","Cámara"]},
 panaderia:{s:"tienda",n:"Panadería o pastelería",ex:["aceite"],off:["toner"],kg:40,g:["Obrador","Tienda"],z:["Obrador","Tienda","Almacén"]},
 ropa:{s:"tienda",n:"Ropa, calzado o complementos",ex:["textil"],off:["quimicos"],kg:15,g:SECT.tienda.g,z:SECT.tienda.z},
 peluqueria:{s:"tienda",n:"Peluquería o estética",ex:[],off:["toner"],kg:8,g:["Peluquería","Estética"],z:["Salón","Cabinas","Almacén"]},
 farmacia:{s:"tienda",n:"Farmacia o parafarmacia",ex:[],kg:10,g:["Mostrador","Almacén"],z:["Mostrador","Almacén"]},
 clinica:{s:"tienda",n:"Clínica, dentista o veterinaria",ex:["sanitario"],kg:8,g:["Consulta","Recepción"],z:["Consultas","Sala de espera","Almacén"]},
 floristeria:{s:"tienda",n:"Floristería",ex:[],off:["toner"],kg:30,g:["Tienda","Almacén"],z:["Tienda","Almacén"]},
 ferreteria:{s:"tienda",n:"Ferretería o bricolaje",ex:["metal","madera"],kg:20,g:SECT.tienda.g,z:SECT.tienda.z},
 informatica:{s:"tienda",n:"Informática o telefonía",ex:[],kg:12,g:["Tienda","Taller"],z:["Tienda","Taller","Almacén"]},
 hogar:{s:"tienda",n:"Muebles o decoración",ex:["madera","voluminosos"],off:["quimicos"],kg:30,g:SECT.tienda.g,z:SECT.tienda.z},
 lavanderia:{s:"tienda",n:"Lavandería o tintorería",ex:["textil"],off:["toner"],kg:12,g:["Mostrador","Lavado"],z:["Mostrador","Lavado","Almacén"]},
 gimnasio:{s:"tienda",n:"Gimnasio",ex:["textil"],off:["quimicos"],kg:12,g:["Sala","Recepción","Mantenimiento"],z:["Sala","Vestuarios","Recepción"]},
 industria:{s:"taller",n:"Industria o fabricación",ex:["metal","madera","ler130208","ler120109","ler150202","ler150110"],off:["toner"],kg:15,g:SECT.taller.g,z:SECT.taller.z},
 reformas:{s:"taller",n:"Reformas, obra o instalaciones",ex:["metal","madera","escombros"],kg:80,g:["Obra","Oficina"],z:["Obra","Almacén","Oficina"]},
 imprenta:{s:"taller",n:"Imprenta o artes gráficas",ex:["madera","metal","ler080312","ler140603","ler150202","ler150110"],off:["quimicos","vidrio"],kg:60,g:["Taller","Oficina"],z:["Taller","Almacén","Oficina"]},
 almacen:{s:"taller",n:"Almacén o transporte",ex:["madera","neumaticos"],kg:40,g:["Almacén","Reparto","Oficina"],z:["Almacén","Muelle","Oficina"]},
 academia:{s:"otro",n:"Academia, autoescuela o guardería",ex:[],off:["quimicos"],kg:5,g:["Aulas","Recepción"],z:["Aulas","Recepción","Almacén"]},
 residencia:{s:"otro",n:"Residencia o centro de día",ex:["aceite","textil","sanitario"],kg:40,g:["Cocina","Cuidados","Limpieza","Recepción"],z:["Cocina","Habitaciones","Comedor","Lavandería"]},
 asociacion:{s:"otro",n:"Asociación o entidad social",ex:["textil"],off:["quimicos"],kg:5,g:["Oficina","Actividades"],z:["Oficina","Sala","Almacén"]},
 coches:{s:"taller",n:"Taller de coches o motos",ex:["metal","neumaticos","ler130208","ler160107","ler160601","ler160113","ler160114","ler150202","ler150110","ler140603","ler160504"],off:["vidrio","organico","pilas","toner","quimicos"],kg:60,g:["Taller","Recepción"],z:["Taller","Almacén","Oficina"]}};
const MINI={max:5,g:"Equipo",z:"Local"};
/* Oficinas y otras actividades de 6 a 15 personas: ocho departamentos serían más que mesas */
const POCO={max:15,g:["Oficina","Atención al público"],z:["Oficina","Office y cocina","Almacén"]};
const obPoco=()=>Math.round(parseFloat($("#obpe").value))<=POCO.max;
const obNeg=()=>!OB?null:OB.neg&&NEG[OB.neg]?NEG[OB.neg]:SECT[OB.sec]||null;
const obMini=()=>{const p=Math.round(parseFloat($("#obpe").value));return p>0&&p<=MINI.max};
const obListas=k=>Object.values(SECT).concat(Object.values(NEG)).map(x=>x[k]).filter(Boolean).concat([[k==="g"?MINI.g:MINI.z],POCO[k]]);
function obNegUI(){const w=$("#obnegw"),s=$("#obneg"),L=Object.keys(NEG).filter(k=>NEG[k].s===OB.sec);w.hidden=!L.length;
 if(OB.neg&&!L.includes(OB.neg))OB.neg="";
 s.innerHTML='<option value="">Elige…</option>'+L.map(k=>`<option value="${k}"${k===OB.neg?" selected":""}>${esc(NEG[k].n)}</option>`).join("")}
{const o0=obSector;obSector=function(){obNegUI();o0.apply(this,arguments);$("#obmini").hidden=!obMini()};
 const n0=openOnb;openOnb=function(){const r=n0.apply(this,arguments);OB.neg=CFG.neg||"";obNegUI();$("#obmini").hidden=true;return r}}
$("#obneg").addEventListener("change",e=>{OB.neg=e.target.value;obSector()});
$("#obpe").addEventListener("input",()=>{if(OB&&OB.sec)obSector()});

/* ---------- 2. Equipos pequeños ---------- */
/* Con un solo grupo y una sola zona no hay nada que elegir: se salta ese paso del alta */
const obSalta=()=>obMini()&&$("#obgr").value.trim()===MINI.g&&$("#obz").value.trim()===MINI.z;
{const f=$("#obf"),f0=f.onclick,b=$("#obb"),b0=b.onclick;
 f.onclick=function(){if(OB.st===0&&$("#obn").value.trim()&&obSalta())return obGo(2);return f0.apply(this,arguments)};
 b.onclick=function(){if(OB.st===2&&obSalta())return obGo(0);return b0.apply(this,arguments)}}
/* La liga y los retos entre grupos no tienen sentido con uno solo */
function unSolo(){document.body.classList.toggle("unsolo",CLASES.length<2);
 [["#rc",CLASES],["#rz",zonasV()]].forEach(([s,L])=>{const i=$(s),f=i&&i.closest(".field");if(f)f.hidden=L.length<2})}
{const h0=home;home=function(){unSolo();return h0.apply(this,arguments)};unSolo();$$(".qform").forEach(qSync);try{tbSoon(60)}catch(e){}}

/* ---------- 3. Cumplimiento según el negocio (orientativo) ----------
   Ley 1/2025 de desperdicio alimentario: arts. 6 y 8 (preguntas y respuestas del Ministerio de Agricultura).
   Subproductos animales: Reglamento (CE) 1069/2009 y RD 1528/2012. */
function negNotas(){const n=CFG.neg,N=[],host=CFG.sec==="hosteleria",com=["alimentacion","fruteria","carniceria","panaderia"].includes(n);
 if(host)N.push("Si un cliente lo pide, tiene que poder llevarse la comida que no ha consumido, salvo en los bufés libres (Ley 1/2025).");
 if(host||com)N.push("El plan de prevención del desperdicio alimentario no es obligatorio si vuestros locales suman menos de 1.300 m² (Ley 1/2025).");
 if(TON.includes("animal"))N.push("Los restos de carne y pescado son subproductos animales: van con un gestor autorizado y no se mezclan con la basura.");
 if(TON.includes("sanitario"))N.push("Agujas y material punzante van en un contenedor rígido y con un gestor autorizado. Los plazos dependen de cada comunidad autónoma.");
 return N.length?`<ul class="dirneg">${N.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}
