/* =====================================================================
   v50 · Carpeta de auditoría
   Lo que pueden pedir el ayuntamiento, un inspector o el auditor de la
   ISO 14001, reunido con los datos de la organización y con lo que falta a la vista.
   1. La caja «Cumplimiento» de «Para dirección» pasa a ser la carpeta: cada
      punto con su estado y un botón para completarlo.
   2. Se descarga en un ZIP: índice en PDF, registros en Excel, informe anual y,
      en hostelería y alimentación, el plan contra el desperdicio de comida.
   3. Fechas clave (auditoría, contratos, peligrosos, cierre de mes) con un
      archivo .ics: avisa el calendario de cada uno, sin depender de la app.
   En el piloto se ve el estado; descargarla entra en el plan Empresa.
   Todo se guarda con las cifras de la empresa (BIZ.aud → ep_biz): con organización
   compartida y cuenta de responsable, llega a todos los dispositivos.
   Orientativo. Ley 7/2022: arts. 20 (acreditar la gestión), 25 (fracciones) y 64
   (archivo cronológico). Ley 1/2025: art. 6 (plan contra el desperdicio).
   ===================================================================== */
const cpA=()=>BIZ.aud||{};
function cpSet(o){BIZ.aud=Object.assign({},BIZ.aud,o);S.set("ep_biz",BIZ);cpTodo()}
function cpTodo(){try{dirCumView()}catch(e){}try{wRender()}catch(e){}try{avRun()}catch(e){}}
const cpFecha=f=>new Date(f+(/^\d{4}-\d\d-\d\d$/.test(f)?"T00:00:00":"")).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
const cpDias=f=>{const h=new Date();h.setHours(0,0,0,0);return Math.round((new Date(f+"T00:00:00")-h)/DAY)};
/* Quién se lleva los residuos: gestor privado, ayuntamiento o los dos */
const CP_Q=[["gestor","Un gestor privado"],["ayto","El ayuntamiento"],["mixto","Los dos"]];
const cpQuien=()=>cpA().q||((GES||[]).length?"gestor":"");
/* Código LER habitual de cada residuo: la misma tabla que la vista ESG (js/23-v9.js), para que la carpeta y los
   informes digan lo mismo. Manda el que ponga el gestor en el documento (el de la última entrega).
   En comercio, hostelería y talleres el «papel» son sobre todo cajas, que van con los envases (15 01 01),
   y el textil de un hotel o una lavandería son tejidos (20 01 11), no ropa. */
Object.defineProperty(ESG.papel,0,{configurable:true,enumerable:true,get:()=>["tienda","hosteleria","taller"].includes(CFG.sec)?"15 01 01":"20 01 01"});
Object.defineProperty(ESG.textil,0,{configurable:true,enumerable:true,get:()=>["hotel","lavanderia","residencia"].includes(CFG.neg)?"20 01 11":"20 01 10"});
/* ts: fecha de lo que se clasifica. Los códigos de pilas cambiaron el 9 de diciembre de 2026: antes de ese día vale el antiguo
   y después no se arrastra el de una entrega vieja (LER_FUERA, en 64) */
const cpLer=(k,ts)=>{const v=ts&&ts<PILAS26,g=(GES||[]).find(g=>g.t===k&&g.l&&(v||!LER_FUERA[g.l.replace(/\D/g,"")]));return g?lerCod(g.l)||g.l:esgLer(k,v?ts:Infinity)};
/* Gestores: los de las entregas y los apuntados a mano, con su autorización y el fin del contrato */
function cpGestores(){const m=new Map(),gs=cpA().gs||{},add=(n,g)=>{n=String(n||"").trim();if(!n)return;const k=norm(n);if(!m.has(k))m.set(k,{k,n,kg:0,e:0,a:"",v:""});if(g){const x=m.get(k);x.kg+=g.kg;x.e++}};
 (GES||[]).forEach(g=>add(g.g,g));Object.values(gs).forEach(x=>add(x.n));
 return [...m.values()].map(x=>Object.assign(x,gs[x.k]||{},{n:x.n}))}
/* El plan contra el desperdicio solo va con quien vende o sirve comida */
const cpComida=()=>CFG.sec==="hosteleria"||["alimentacion","fruteria","carniceria","panaderia","residencia"].includes(CFG.neg);
const CP_BASE=["papel","envases","vidrio","organico"];
/* Puntos de la carpeta. e: ok · ojo (a medias) · falta · na (no os toca) */
function cpData(){const A=cpA(),now=Date.now(),y=new Date().getFullYear(),d1=now-365*DAY,q=cpQuien(),L=[],N=n=>n.toLocaleString("es-ES"),
  R=recs.filter(r=>r.ts>=d1),G=(GES||[]).filter(g=>new Date(g.f).getTime()>=d1),add=(id,n,e,d,a,h)=>L.push({id,n,e,d,a,h}),ir=v=>()=>{tab(3);setView(v)};
 const ult=R.reduce((m,r)=>Math.max(m,r.ts),0),dd=Math.floor((now-ult)/DAY);
 add("reg","Registro de recogidas",!R.length?"falta":dd>31?"ojo":"ok",!R.length?"Aún no hay recogidas de los últimos 12 meses.":dd>31?`La última recogida es de hace ${dd} días.`:`Recogidas de los últimos 12 meses: ${N(R.length)}, con fecha, kilos y código LER.`,!R.length||dd>31?["Anotar",()=>tab(1)]:null);
 /* Los peligrosos van siempre con un gestor autorizado, aunque lo demás se lo lleve el ayuntamiento (una clínica dental) */
 const pg=q==="gestor"||q==="mixto",pe=q==="ayto"&&typeof cpProd==="function"&&cpProd();
 if(pg||pe&&G.length){const s=G.filter(g=>!g.n).length;
  add("ent","Entregas al gestor, con su documento",!G.length?"falta":s?"ojo":"ok",!G.length?"Pedid los albaranes a vuestro gestor o importad su Excel.":s?`Entregas sin n.º de documento: ${s} de ${G.length}.`:`Entregas de los últimos 12 meses: ${G.length}, todas con su documento.`,!G.length?["Añadir",ir("ges")]:s?["Completar",cpDocDlg]:null)}
 if(pg||pe){const T0=cpGestores(),sa=T0.filter(g=>!g.a).length,fin=T0.find(g=>g.v&&cpDias(g.v)<0);
  add("gst","Gestor autorizado",!T0.length||sa===T0.length?"falta":sa||fin?"ojo":"ok",!T0.length?"Poned quién es y su n.º de autorización.":sa?(T0.length===1?"Falta su n.º de autorización: viene en el contrato o en el documento.":`Gestores sin n.º de autorización: ${sa} de ${T0.length}.`):fin?`Un contrato terminó el ${cpFecha(fin.v)}.`:`Gestores con su n.º de autorización: ${T0.length}.`,[!T0.length||sa||fin?"Completar":"Ver",cpGesDlg])}
 if(q==="ayto"||q==="mixto")add("tas","Recibo de la tasa de residuos",A.tasa===y?"ok":"falta",A.tasa===y?`Guardado el de ${y}.`:`Guardad el de ${y}: demuestra que usáis el servicio del ayuntamiento.`,A.tasa===y?["Quitar",()=>cpSet({tasa:0})]:["Lo tenemos",()=>cpSet({tasa:y})],"Preguntad si vuestro ayuntamiento la rebaja por separar bien: lo hace uno de cada cuatro.");
 const C=dirCumple(),B=C.F.filter(f=>CP_BASE.includes(f.k)),no=B.filter(f=>!f.ok);
 if(B.length)add("fra","Separación por fracciones",no.length===B.length?"falta":no.length?"ojo":"ok",no.length?["Sin recogidas en 90 días:",...no.map(f=>T[f.k].n)]:`Las ${B.length} fracciones básicas, con recogidas en los últimos 90 días.`,no.length?["Anotar",()=>tab(1)]:null);
 if(R.some(r=>DIR_PEL.includes(r.tipo))||G.some(g=>DIR_PEL.includes(g.t))){const p=C.pel[0];
  add("pel","Residuos peligrosos en plazo",!p||p.dd<150?"ok":p.fin<now?"falta":"ojo",!p?"Todo lo anotado está entregado al gestor.":`Lo más antiguo: ${T[p.k].n}, ${p.dd} días guardado. El máximo son 6 meses.`,p&&p.dd>=150?["Registrar entrega",ir("ges")]:null)}
 const I=typeof INV!=="undefined"?INV:[];
 if(I.length){const pb=I.filter(it=>needW(it)&&!it.bor&&!it.sal).length,sl=I.filter(it=>it.sal).length;add("rae","Equipos retirados",pb?"ojo":"ok",pb?`Equipos pendientes del borrado de datos: ${pb}.`:`Equipos con su destino registrado: ${sl} de ${I.length}.`,["Ver",()=>tab(2)])}
 if(cpComida()){const d=A.des,o=d&&!d.no&&cpDias(d.f)<-365;
  add("des","Plan contra el desperdicio de comida",d&&d.no?"na":!d?"falta":o?"ojo":"ok",d&&d.no?"No os toca, según lo que indicasteis.":!d?"Obligatorio para muchos negocios desde abril de 2026. Se hace en dos minutos.":o?`Toca revisarlo: es del ${cpFecha(d.f)}.`:`Revisado el ${cpFecha(d.f)}.`,[!d?"Preparar":d.no?"Cambiar":"Abrir",cpDesDlg])}
 const V=L.filter(x=>x.e!=="na");return{L,q,ok:V.filter(x=>x.e==="ok").length,tot:V.length,falta:V.filter(x=>x.e!=="ok"),C}}
/* En los PDF, las frases que se juntan se traducen antes por separado */
const cpTr=s=>typeof i18nStr==="function"?i18nStr(s):s;
const cpTxt=x=>Array.isArray(x.d)?cpTr(x.d[0])+" "+x.d.slice(1).map(cpTr).join(", ")+".":x.d;
const cpHtml=x=>Array.isArray(x.d)?`<span>${esc(x.d[0])}</span> ${x.d.slice(1).map(n=>`<span>${esc(n)}</span>`).join(", ")}.`:esc(x.d);
const CP_E={ok:[`<svg viewBox="0 0 16 16" width="14" height="14"><path d="M3 8.6 6.6 12 13 4.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,"Listo"],ojo:["!","A medias"],falta:["!","Falta"],na:["–","No os toca"]};
const cpFrase=C=>!C.falta.length?"Lista para enseñar.":C.falta.length===1?"Si mañana os la pidieran, faltaría 1 cosa.":`Si mañana os la pidieran, faltarían ${C.falta.length} cosas.`;

/* ---------- 1. La caja, en el sitio de «Cumplimiento» ---------- */
{const h=$("#dircum"),b=h&&h.closest("#p4 .dash>*");if(b){b.classList.add("wide","cpbox");b.dataset.s="carp"}}
const cpPil=()=>{try{return plnPil()&&plnFalta(9)}catch(e){return false}};
/* v51 · Dos cajas: la carpeta (qué falta y qué está listo, cada punto con su separador de color) y, al lado, lo que se hace
   con ella: descargarla, sus fechas y quién se lleva los residuos */
const CP_COL={reg:"var(--azul)",ent:"var(--verde)",gst:"var(--marron)",tas:"var(--gris)",fra:"var(--amar)",pel:"var(--rojo)",rae:"var(--naran)",des:"var(--marron)"};
{const b=$("#dircum"),x=b&&b.closest("#p4 .dash>*");if(x&&!$("#cpside")){const d=document.createElement("div");d.className="box org-only cpcos";d.dataset.s="carp";d.innerHTML=`<h3>Para enseñarla</h3><div id="cpside"></div>`;x.after(d)}}
function cpLi(C,x){const i=C.L.indexOf(x);return`<li class="cp-${x.e}" data-cp="${x.id}" style="--c:${CP_COL[x.id]||"var(--gris)"}"><span class="cpi" aria-hidden="true">${CP_E[x.e][0]}</span><span class="cpt"><b>${x.n}</b><span class="vh">${CP_E[x.e][1]}:</span> <small>${cpHtml(x)}${x.h?` <span>${esc(x.h)}</span>`:""}</small></span>${x.a?`<button type="button" class="${x.e==="ok"||x.e==="na"?"lnk":"wmini"}" data-cpa="${i}" aria-label="${esc(x.a[0]+": "+x.n)}">${esc(x.a[0])}</button>`:""}</li>`}
/* El progreso, un tramo por punto: lleno si está, a medias o vacío si falta */
const cpTramos=C=>`<span class="cpseg" aria-hidden="true">${C.L.filter(x=>x.e!=="na").map(x=>`<i class="cp-${x.e}" style="--c:${CP_COL[x.id]||"var(--gris)"}"></i>`).join("")}</span>`;
/* En la solapa, el nombre de la organización y el año, como en una carpeta de verdad */
function cpSolapa(){const h=$(".cpbox>h3"),n=(cloud()?ORG.name:CFG.nombre)||"";if(h)h.innerHTML=`<span class="vh">Estado de la carpeta</span><span data-noi18n aria-hidden="true">${esc(n||"EcoPunto")}</span><small aria-hidden="true">${new Date().getFullYear()}</small>`}
dirCumView=function(){const b=$("#dircum");if(!b)return;cpSolapa();const C=cpData(),pil=cpPil(),D=C.C,od=$("#p4 .cpdet"),ab=od&&od.open,A=cpA(),da=A.f?cpDias(A.f):null,
  F=C.L.filter(x=>x.e==="falta"||x.e==="ojo"),K=C.L.filter(x=>x.e==="ok"),N=C.L.filter(x=>x.e==="na");
 b.innerHTML=`<div class="cphoja"><p class="cpint">Lo que os pueden pedir el ayuntamiento, un inspector o el auditor de la ISO 14001, reunido con vuestros datos.</p>
 <div class="cptop"><p class="cpn"><b>${C.ok}</b> <span>de ${C.tot}</span></p><div><p class="cpfr">${cpFrase(C)}</p>${cpTramos(C)}${da!==null&&da>=0?`<p class="cpau">${da===0?"La auditoría es hoy.":da===1?"La auditoría es mañana.":`Faltan ${da} días para la auditoría.`}</p>`:""}</div></div>
 ${C.q?"":`<div class="cpq" role="group" aria-labelledby="cpqh"><p id="cpqh">¿Quién se lleva vuestros residuos?</p><div>${CP_Q.map(([k,l])=>`<button type="button" class="wmini" data-cpq="${k}">${l}</button>`).join("")}</div></div>`}
 ${F.length?`<h4 class="cph">Lo que falta</h4><ul class="cpl">${F.map(x=>cpLi(C,x)).join("")}</ul>`:""}
 ${K.length?`<h4 class="cph">Lo que ya está</h4><ul class="cpl">${K.map(x=>cpLi(C,x)).join("")}</ul>`:""}
 ${N.length?`<ul class="cpl cpl-na">${N.map(x=>cpLi(C,x)).join("")}</ul>`:""}</div>`;
 const z=$("#cpside"),L=cpFechas().slice(0,3);
 if(z)z.innerHTML=`<button type="button" class="btn" id="cpzip">${pil?xic("lock"):""}<span>Descargar la carpeta</span></button>
 ${pil?`<p class="cpno"><span>Os la podéis descargar entera con el plan</span> <b>Empresa</b>. <button type="button" class="lnk" id="cppl">Ver tu plan</button></p>`:`<p class="hint">Un ZIP con el índice en PDF, los registros en Excel y el informe anual.</p>`}
 <h4 class="cph">Fechas clave</h4>${cpLista(L)}<button type="button" class="btn ghost" id="cpfec">Ver todas y pasarlas al calendario</button>
 ${C.q?`<div class="cpqs"><label for="cpqs">Quién se lleva los residuos</label><select id="cpqs">${CP_Q.map(([k,l])=>`<option value="${k}"${k===C.q?" selected":""}>${l}</option>`).join("")}</select></div>`:""}
 ${pil?"":`<details class="cpdet"${ab?" open":""}><summary>Todas las fracciones y sus plazos</summary><p class="dirok2">${D.ok} de ${D.tot} fracciones con recogidas en los últimos 90 días</p>
  <ul class="dircu">${D.F.map(f=>`<li class="${f.ok?"ok":f.oc?"oc":f.ever?"old":"no"}"><span aria-hidden="true">${f.ok?"✓":f.oc?"–":"!"}</span>${esc(f.n)}<small>${f.ok?"al día":f.ever?"sin recogidas en 90 días":f.oc?"solo si se genera":"sin recogidas"}</small></li>`).join("")}</ul>
  ${typeof negNotas==="function"?negNotas():""}</details>`}
 <p class="hint">Orientativo, según las leyes 7/2022 y 1/2025. No sustituye el asesoramiento de vuestro gestor o de la administración.</p>`;
 b.querySelectorAll("[data-cpa]").forEach(x=>x.onclick=()=>C.L[+x.dataset.cpa].a[1]());
 b.querySelectorAll("[data-cpq]").forEach(x=>x.onclick=()=>{cpSet({q:x.dataset.cpq});const y=$("#cpqs");if(y)y.focus({preventScroll:true})});
 const s=$("#cpqs");if(s)s.onchange=()=>{cpSet({q:s.value});const y=$("#cpqs");if(y)y.focus({preventScroll:true})};
 if(z){$("#cpzip").onclick=cpZip;$("#cpfec").onclick=cpFecDlg;const pl=$("#cppl");if(pl)pl.onclick=()=>planAbre()}
 if(!S.get("ep_carp",0)&&curTab===3&&$("#p4").dataset.v==="carp"&&!$("#app").inert)S.set("ep_carp",1);
 try{tbSoon(40)}catch(e){}};
/* Una lista de fechas: el día en grande, como en un calendario de mesa */
function cpLista(L){return`<ul class="cpf">${L.map(e=>`<li><time datetime="${isoD(e.d)}"><b>${e.d.getDate()}</b><span>${e.d.toLocaleDateString("es-ES",{month:"short"}).replace(".","")}</span></time><span>${Array.isArray(e.t)?`<span>${esc(e.t[0])}</span> <span>${esc(e.t[1])}</span>`:`<span>${esc(e.t)}</span>`}${e.rr?` <small>cada mes</small>`:""}</span></li>`).join("")}</ul>`}
SPK.add("ep_carp");
function cpIr(){cpAbre("carp")}
/* En el piloto la carpeta se ve (lo que no entra es descargarla): sobra la línea de arriba y no se esconde la caja */
{const b0=pilBloquea;pilBloquea=function(){const r=b0.apply(this,arguments),c=$("#dircum"),b=c&&c.closest("#p4 .dash>*");if(b)b.removeAttribute("data-plbloq");return r}}
{const b0=plnBalance;plnBalance=function(){if(plnPil()&&["dir","carp"].includes($("#p4").dataset.v)){const n=$("#plnb");if(n)n.remove();return}return b0.apply(this,arguments)}}
/* Inicio: el widget dice lo mismo que la carpeta */
wCumple=function(){const b=$("#w-cumple");if(!b)return;const C=cpData(),f=C.falta[0];
 b.innerHTML=`<div class="wn big">${C.ok}<small> de ${C.tot} listo</small></div><p class="wsub">${f?`<b>${f.n}.</b> <span>${cpHtml(f)}</span>`:"Lista para enseñar."}</p>`};
/* «Qué hacer ahora» (y el PDF para dirección): cuánto le falta a la carpeta, si no hay nada más urgente */
{const a0=dirAcciones;dirAcciones=function(){const A=a0.apply(this,arguments);try{if(A.length<4&&recs.length){const n=cpData().falta.length;if(n)A.push([1,n===1?"A la carpeta de auditoría le falta 1 cosa.":`A la carpeta de auditoría le faltan ${n} cosas.`,"Ver la carpeta",cpIr,1])}}catch(e){}return A}}
/* Orden de «Para dirección»: primero las cifras y la carpeta; el resto se coloca detrás sin huecos */
{const D=$("#p4 .dash"),caja=id=>{const x=$("#"+id);return x&&x.closest("#p4 .dash>*")},L=["dirsum","diracc","dircost","dirtr","dirgr","dircal"].map(caja).filter(Boolean);L.slice().reverse().forEach(x=>D.prepend(x));
 L.slice(0,1).forEach(x=>x.dataset.fijo="1");const q=caja("dircal");if(q)q.classList.add("wide")}

/* ---------- Completar lo que falta ---------- */
function cpDocDlg(){const L=(GES||[]).filter(g=>!g.n&&new Date(g.f).getTime()>=Date.now()-365*DAY).slice(0,40);
 xDlg("Documentos que faltan",`<p class="wsub">Escribid el n.º del documento de identificación o del albarán de cada retirada. Si no lo tenéis, pedídselo a vuestro gestor.</p>
 <div class="cpdocs">${L.map((g,i)=>`<div class="field"><label for="cpd${i}"><span>${esc(T[g.t]?T[g.t].n:g.t)}</span> · <span>${fmt(g.kg)} kg</span> · <span>${cpFecha(g.f)}</span></label><input id="cpd${i}" data-g="${i}" type="text" maxlength="40" autocomplete="off" placeholder="DI o albarán"></div>`).join("")}</div>
 <button type="button" class="btn" id="cpdok">Guardar</button>`);
 $("#cpdok").onclick=()=>{const v={};document.querySelectorAll(".cpdocs [data-g]").forEach(i=>{const t=i.value.trim();if(t)v[L[+i.dataset.g].id]=t.slice(0,40)});const n=Object.keys(v).length;
  if(n){GES=GES.map(g=>v[g.id]?Object.assign({},g,{n:v[g.id]}):g);S.set("ep_ges",GES);gesRender()}xDlgClose();cpTodo();if(n)toast("✓ Documentos guardados")}}
function cpGesDlg(){const L=cpGestores(),b=(g,i)=>`<fieldset class="cpg"><legend>${g?esc(g.n):"Añadir otro gestor"}</legend>${g?"":`<div class="field"><label for="cpgn">Nombre de la empresa gestora</label><input id="cpgn" type="text" maxlength="80" autocomplete="off"></div>`}
  <div class="f2"><div class="field"><label for="cpga${i}">N.º de autorización o NIMA</label><input id="cpga${i}" type="text" maxlength="60" autocomplete="off" value="${esc(g?g.a||"":"")}"></div>
  <div class="field"><label for="cpgv${i}">El contrato termina el (opcional)</label><input id="cpgv${i}" type="date" value="${esc(g?g.v||"":"")}"></div></div></fieldset>`;
 xDlg("Gestores autorizados",`<p class="wsub">El n.º de autorización viene en el contrato de tratamiento o en el documento de cada retirada. Es de lo primero que se comprueba.</p>${L.map(b).join("")}${b(null,L.length)}<button type="button" class="btn" id="cpgok">Guardar</button>`);
 $("#cpgok").onclick=()=>{const gs=Object.assign({},cpA().gs),pon=(n,i)=>{const a=$("#cpga"+i).value.trim().slice(0,60),v=$("#cpgv"+i).value;n=n.trim().slice(0,80);if(n)gs[norm(n)]={n,a,v}};L.forEach((g,i)=>pon(g.n,i));pon($("#cpgn").value,L.length);
  xDlgClose();cpSet({gs});toast("✓ Gestores guardados")}}

/* ---------- Plan contra el desperdicio de comida (Ley 1/2025) ----------
   Orden de prioridad de la ley: prevenir, donar, alimentación animal y, lo último, reciclar. */
const CP_DES=[["Prevenir",[["compra","Ajustar las compras a las reservas o ventas previstas",1],["cad","Revisar las caducidades a diario y usar primero lo más antiguo",1],["rac","Ofrecer raciones de distinto tamaño",0],["bufe","Reponer el bufé en bandejas pequeñas al final del servicio",0],["desc","Vender con descuento lo que está cerca de caducar",0],["apro","Aprovechar en otros platos lo que está en buen estado",0]]],
 ["Donar",[["dona","Acuerdo para donar lo que sobra a un banco de alimentos o entidad social",0]]],
 ["Que se lo lleven",[["llevar","Ofrecer envases para llevarse lo que no se ha consumido",1]]],
 ["Lo que ya no se puede comer",[["animal","Entregar lo apto para alimentación animal",0],["compost","Separar el resto en el contenedor de orgánico, para compost o biogás",1]]]];
function cpDesDatos(){const d=Date.now()-90*DAY,L=recs.filter(r=>["organico","animal"].includes(r.tipo)&&r.ts>=d);if(!L.length)return null;const t0=Math.min(...L.map(r=>r.ts)),s=Math.max(1,(Date.now()-t0)/DAY/7),kg=L.reduce((a,r)=>a+r.kg,0);return{kg,sem:kg/s,n:L.length}}
function cpDesDlg(){const d=cpA().des,D=d&&!d.no?d:null,W=cpDesDatos(),pil=cpPil();
 xDlg("Plan contra el desperdicio de comida",`<p class="wsub">La Ley 1/2025 lo pide a quien vende o sirve comida. Quedan fuera los negocios de menos de 10 personas (hasta 2 millones de euros al año) y los locales de hasta 1.300 m², si no sumáis más con el mismo CIF. En un hotel solo cuenta la zona de comida.</p>
 <p class="cpdw">${W?`<span>Orgánico anotado: ${fmt(W.sem)} kg a la semana.</span> <span>Es el punto de partida del plan.</span>`:"<span>Aún no hay orgánico anotado: el plan saldrá sin punto de partida.</span>"}</p>
 ${CP_DES.map(([h,M])=>`<fieldset class="cpm"><legend>${h}</legend>${M.map(([k,t,x])=>`<label class="cpck"><input type="checkbox" data-m="${k}"${(D?(D.m||[]).includes(k):x)?" checked":""}><span>${t}</span></label>`).join("")}</fieldset>`).join("")}
 <div class="f2"><div class="field"><label for="cpdr">Responsable del plan</label><input id="cpdr" type="text" maxlength="80" autocomplete="off" value="${esc(D?D.r||"":"")}" placeholder="Jefatura de cocina"></div>
 <div class="field"><label for="cpde">Entidad para donar (opcional)</label><input id="cpde" type="text" maxlength="80" autocomplete="off" value="${esc(D?D.e||"":"")}"></div></div>
 <div class="field"><label for="cpdo">Reducir el orgánico en 12 meses (%)</label><input id="cpdo" type="number" min="1" max="90" inputmode="numeric" value="${D?D.o||10:10}"></div>
 <div class="v9row"><button type="button" class="btn" id="cpdg">${pil?"Guardar el plan":"Guardar y descargar en PDF"}</button><button type="button" class="btn ghost" id="cpdn">No nos toca</button></div>${pil?`<p class="hint">El PDF se descarga con el plan Empresa.</p>`:""}`);
 $("#cpdn").onclick=()=>{xDlgClose();cpSet({des:{no:1}})};
 $("#cpdg").onclick=async()=>{const o=Math.round(+$("#cpdo").value),des={m:[...document.querySelectorAll("[data-m]:checked")].map(i=>i.dataset.m),r:$("#cpdr").value.trim().slice(0,80),e:$("#cpde").value.trim().slice(0,80),o:o>0&&o<=90?o:10,f:isoD(),kg:W?Math.round(W.sem*10)/10:0};
  if(!des.m.length){toast("Marcad al menos una medida");return}xDlgClose();cpSet({des});toast("✓ Plan guardado");if(!pil){await pdfLoad();saveFile("Plan_desperdicio_"+fslug()+".pdf",cpDesPdf(des))}}}

/* ---------- Documento PDF con el estilo de los informes ---------- */
function cpDoc(cab,tit,sub){const d=new window.jspdf.jsPDF({unit:"mm",format:"a4"}),W=210,M=16,CW=178,o={d,M,CW,y:0};
 const tx=o.tx=(t,x,y,sz,b,c,al)=>{d.setFont("helvetica",b?"bold":"normal");d.setFontSize(sz);d.setTextColor(...(c||[20,30,24]));d.text(String(t),x,y,al?{align:al}:undefined)},fl=c=>d.setFillColor(...c),chk=o.chk=h=>{if(o.y+h>276){d.addPage();o.y=22;return true}return false};
 fl([17,20,18]);d.rect(0,0,W,44,"F");fl([22,163,74]);d.rect(0,44,W,2.4,"F");let lx=M;
 if(CFG.logo)try{const h=18,w=Math.min(40,h*(CFG.logoR||1));fl([255,255,255]);d.roundedRect(M,13,w+4,h+4,2,2,"F");d.addImage(CFG.logo,"PNG",M+2,15,w,h);lx=M+w+10}catch(e){}
 tx(cab,lx,17,9,1,[134,239,172]);d.setFontSize(19);d.setFont("helvetica","bold");tx(d.splitTextToSize(tit,W-lx-M)[0],lx,28,19,1,[255,255,255]);tx(sub,lx,37,9.5,0,[200,214,204]);o.y=52;
 o.H=(t,s=24)=>{chk(14+s);o.y+=6;tx(t,M,o.y,13,1,[17,20,18]);fl([22,163,74]);d.rect(M,o.y+2.2,14,1.2,"F");fl([226,230,226]);d.rect(M+14,o.y+2.6,CW-14,.5,"F");o.y+=9.5};
 o.P=(t,c)=>{d.setFont("helvetica","normal");d.setFontSize(10);const l=d.splitTextToSize(t,CW);chk(l.length*4.8+2);d.setTextColor(...(c||[50,62,56]));d.text(l,M,o.y);o.y+=l.length*4.8+2};
 o.li=(t,col)=>{d.setFont("helvetica","normal");d.setFontSize(10);const l=d.splitTextToSize(t,CW-7);chk(l.length*4.8+2);fl(col||[22,163,74]);d.circle(M+1.6,o.y-1.3,1.1,"F");d.setTextColor(40,52,46);d.text(l,M+6,o.y);o.y+=l.length*4.8+1.4};
 o.K=(K,n)=>{const w=(CW-(n-1)*4)/n;K.forEach((k,i)=>{if(i&&i%n===0)o.y+=27;if(i%n===0)chk(27);const x=M+(i%n)*(w+4);fl([244,246,243]);d.roundedRect(x,o.y,w,23,2.5,2.5,"F");tx(k[0],x+5,o.y+11.5,15,1,[17,20,18]);tx(k[1],x+5,o.y+18.5,8,0,[80,94,86])});o.y+=30};
 o.T=(cols,rows)=>{chk(rows.length<=10?16+rows.length*6.4:36);const head=()=>{fl([17,20,18]);d.roundedRect(M,o.y-4.6,CW,7.4,1.5,1.5,"F");let x=M+2;cols.forEach(c=>{tx(c[0],c[2]?x+c[1]-4:x,o.y,8.5,1,[255,255,255],c[2]?"right":0);x+=c[1]});o.y+=7.4};head();
  rows.forEach((r,i)=>{d.setFont("helvetica","normal");d.setFontSize(8.5);const L=r.map((v,j)=>d.splitTextToSize(String(v),cols[j][1]-4).slice(0,4)),n=Math.max(1,...L.map(l=>l.length)),rh=6.4+(n-1)*3.8;if(chk(rh+.6))head();
   if(i%2){fl([244,246,243]);d.rect(M,o.y-4.4,CW,rh,"F")}let x=M+2;L.forEach((l,j)=>{const c=cols[j];l.forEach((s,k)=>tx(s,c[2]?x+c[1]-4:x,o.y+k*3.8,8.5,!!c[3],c[3]?c[3](r):[30,40,34],c[2]?"right":0));x+=c[1]});o.y+=rh});o.y+=3};
 o.fin=pie=>{const N=d.getNumberOfPages();for(let i=1;i<=N;i++){d.setPage(i);fl([22,163,74]);d.rect(M,287,CW,.5,"F");tx(pie,M,292,8,0,[100,116,106]);tx(i+" / "+N,W-M,292,8,0,[100,116,106],"right")}
  if(recs.some(r=>String(r.id)[0]==="s")){d.setPage(1);tx("Incluye datos de ejemplo",W-M,10,8.5,1,[253,224,71],"right")}return d.output("blob")};
 return o}
/* Lo peligroso que hay hoy en el almacén: es lo primero que mira quien viene a comprobarlo */
const cpPelig=()=>DIR_PEL.filter(k=>T[k]).map(k=>({k,...enCasa(k)})).filter(x=>x.ini).map(x=>({n:T[x.k].n,l:cpLer(x.k),kg:x.kg,a:new Date(x.ini),b:pelTope(x.ini)})).sort((x,y)=>x.b-y.b);
/* De dónde sale cada punto. Los enlaces a cada artículo están en la web (web/ley.js) */
const CP_LEY={reg:"Ley 7/2022, art. 64",ent:"Ley 7/2022, art. 20",gst:"Ley 7/2022, art. 20",tas:"Ordenanza municipal",fra:"Ley 7/2022, art. 25",pel:"Ley 7/2022, art. 21",rae:"RD 110/2015",des:"Ley 1/2025, art. 6"};
const cpHoy=()=>new Date().toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"});
const cpCol=r=>r[1]==="Listo"?[21,128,61]:[180,83,9];
function cpIndicePdf(n){const C=cpData(),d1=Date.now()-365*DAY,R=recs.filter(r=>r.ts>=d1),G=(GES||[]).filter(g=>new Date(g.f).getTime()>=d1),o=cpDoc("ECOPUNTO · CARPETA DE AUDITORÍA",orgName(),`Preparada el ${cpHoy()} · datos de los últimos 12 meses`);
 o.y+=6;o.P(cpTr(cpFrase(C))+(C.q?" "+cpTr({gestor:"Los residuos los recoge un gestor privado.",ayto:"Los residuos los recoge el servicio del ayuntamiento.",mixto:"Los residuos los recogen un gestor privado y el servicio del ayuntamiento."}[C.q]):""));
 o.H("Estado de la carpeta");o.T([["Comprobación",48],["Estado",20,0,cpCol],["Detalle",70],["Norma",40]],C.L.map(x=>[x.n,CP_E[x.e][1],cpTxt(x),CP_LEY[x.id]||""]));
 const by={};R.forEach(r=>{(by[r.tipo]=by[r.tipo]||{a:0,g:0,n:0}).a+=r.kg});G.forEach(g=>{const b=by[g.t]=by[g.t]||{a:0,g:0,n:0};b.g+=g.kg;b.n++});
 o.H("Residuos de los últimos 12 meses");o.T([["Residuo",60],["Código LER",30],["Anotado (kg)",30,1],["Entregado (kg)",32,1],["Entregas",26,1]],Object.entries(by).sort((a,b)=>b[1].a-a[1].a).map(([k,b])=>[T[k]?T[k].n:k,cpLer(k),fmt(b.a),b.g?fmt(b.g):"—",b.n||"—"]));
 const pg=cpPelig(),fc=d=>d.toLocaleDateString("es-ES");if(pg.length){o.H("Residuos peligrosos guardados hoy");o.T([["Residuo",60],["Código LER",28],["Kilos",22,1],["Guardado desde el",32,1],["Entregar antes del",36,1,r=>r.tarde?[180,83,9]:[30,40,34]]],pg.map(x=>Object.assign([x.n,x.l,fmt(x.kg),fc(x.a),fc(x.b)],{tarde:x.b<Date.now()})))}
 const gs=cpGestores();if(gs.length){o.H("Gestores");o.T([["Gestor",66],["N.º de autorización o NIMA",50],["Contrato hasta",32],["Entregado (kg)",30,1]],gs.map(g=>[g.n,g.a||"Falta",g.v?new Date(g.v+"T00:00:00").toLocaleDateString("es-ES"):"—",g.kg?fmt(g.kg):"—"]))}
 const F=cpFechas().filter(x=>!/^(cierre|piloto|renovar)$/.test(x.id)).slice(0,6);
 if(F.length){o.H("Fechas clave");o.T([["Fecha",46],["Qué",132]],F.map(x=>[x.d.toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}),cpTit(x,cpTr)]))}
 o.H("Qué hay en esta carpeta");n.forEach(x=>o.li(x));
 o.H("Revisión");o.T([["Revisado por",78],["Fecha",40],["Firma",60]],[["","",""],["","",""]]);
 o.y+=3;o.P("El código LER que vale es el que figura en el documento de cada entrega. Este índice se genera con los datos anotados por la organización y es orientativo: no sustituye a los contratos, los documentos de identificación ni el asesoramiento profesional.",[100,116,106]);
 return o.fin(("EcoPunto · Carpeta de auditoría · "+orgName()).slice(0,95))}
function cpDesPdf(D){const o=cpDoc("ECOPUNTO · LEY 1/2025",orgName(),`Plan de prevención de las pérdidas y el desperdicio alimentario · ${cpHoy()}`);o.y+=4;
 o.H("Punto de partida");o.P(D.kg?`Orgánico anotado en EcoPunto: ${fmt(D.kg)} kg a la semana de media en los últimos 90 días.`:"Aún no hay orgánico anotado. La primera medida del plan es anotarlo.");
 o.H("Objetivo");o.P(`Reducir el orgánico un ${D.o} % en 12 meses`+(D.kg?`, hasta unos ${fmt(D.kg*(1-D.o/100))} kg a la semana.`:"."));
 o.H("Medidas, por orden de prioridad");CP_DES.forEach(([h,M])=>{const m=M.filter(x=>(D.m||[]).includes(x[0]));if(!m.length)return;o.chk(14);o.tx(h,o.M,o.y,10.5,1);o.y+=5.6;m.forEach(x=>o.li(x[0]==="dona"&&D.e?cpTr(x[1])+" ("+D.e+").":x[1]+"."));o.y+=2});
 if(!(D.m||[]).includes("dona"))o.P("Donación: la ley pide llegar a acuerdos para donar lo que sobra, salvo que se justifique que no es posible. Este plan aún no incluye ninguno.");
 o.H("Seguimiento");o.T([["Qué",60],["Quién",59],["Cuándo",59]],[["Anotar el orgánico","Toda la plantilla","Cada retirada"],["Comparar los kilos con el objetivo",D.r||"Por decidir","Cada mes, en EcoPunto"],["Revisar el plan",D.r||"Por decidir","Dentro de 12 meses"]]);
 o.y+=2;o.P("Documento de trabajo hecho con los datos de la organización. Revisadlo con quien lleve la seguridad alimentaria: cada comunidad autónoma puede pedir más.",[100,116,106]);
 return o.fin(("EcoPunto · Plan contra el desperdicio · "+orgName()).slice(0,95))}

/* ---------- 2. Descargar la carpeta ---------- */
function cpXlsx(){const R=recs.slice().sort((a,b)=>b.ts-a.ts),y=new Date().getFullYear(),tn=k=>T[k]?T[k].n:k,sh=[];
 const sd=XS.sedes.length>1,S1=sd?["Sede"]:[],sz=r=>sd?[(sedeOf(r.zona)||{}).n||""]:[],sg=g=>sd?[sdNom(g.s)]:[];
 sh.push({n:"Recogidas",h:[0],w:[12,...(sd?[20]:[]),26,12,10,24,24,12],rows:[["Fecha",...S1,"Residuo","Código LER","Kg",GL,"Zona","Medición"],...R.map(r=>[isoD(r.ts),...sz(r),tn(r.tipo),cpLer(r.tipo,r.ts),r.kg,r.clase||"",zonaC(r.zona||""),r.est?"Estimado":"Báscula"])]});
 sh.push({n:"Entregas al gestor",h:[0],w:[12,...(sd?[20]:[]),26,12,10,30,20,18,30],rows:[["Fecha",...S1,"Residuo","Código LER","Kg","Gestor","N.º de documento","Autorización","Observaciones"],...(GES||[]).map(g=>[g.f,...sg(g),tn(g.t),lerCod(g.l)||g.l||cpLer(g.t,new Date(g.f).getTime()),g.kg,g.g,g.n||"Falta",(cpGestores().find(x=>x.k===norm(g.g))||{}).a||"",g.o||""])]});
 sh.push({n:"Gestores",h:[0],w:[34,28,16,14,12],rows:[["Gestor","N.º de autorización o NIMA","Contrato hasta","Kg entregados","Entregas"],...cpGestores().map(g=>[g.n,g.a||"Falta",g.v||"",g.kg,g.e])]});
 const P=cpPelig();if(P.length)sh.push({n:"Peligrosos guardados",h:[0],w:[30,14,12,18,20],rows:[["Residuo","Código LER","Kilos","Guardado desde el","Entregar antes del"],...P.map(x=>[x.n,x.l,x.kg,isoD(x.a),isoD(x.b)])]});
 sh.push({n:"Cuadre "+y,h:[0],w:GCU_W,rows:gCuFilas(y,v=>v,v=>({v:v/100,s:3}))});
 const I=typeof INV!=="undefined"?INV:[];if(I.length)sh.push({n:"Equipos",h:[0],w:[22,26,18,16,14,26],rows:[["Equipo","Modelo","N.º de serie","Borrado de datos","Salida","Destino"],...I.map(it=>[devOf(it.tipo)[1].replace(/^\S+\s/,""),it.mod||"",it.ser||"",it.bor?"Sí":needW(it)?"Pendiente":"No hace falta",it.sal?it.sal.fecha||"":"",it.sal?lab(SALS,it.sal.dest):""])]});
 return xlsx(sh)}
/* Lo que otras funciones descargan (el informe anual) se recoge para meterlo en el ZIP */
let CPCAP=null;{const s0=saveFile;saveFile=function(n,d){if(CPCAP){CPCAP.push(d instanceof Blob?d:new Blob([d]));return Promise.resolve()}return s0.apply(this,arguments)}}
function cpAnual(y){CPCAP=[];try{anPDF(y);return CPCAP[0]||null}catch(e){return null}finally{CPCAP=null}}
/* Los documentos de la carpeta, todos de una vez (63-cada-sede.js los pide para una sola sede) */
function cpArma(){const hoy=new Date(),y=hoy.getFullYear(),D=cpA().des,F=[],ind=["1-indice.pdf: este documento, con el estado de cada punto."];
  F.push(["2-registros.xlsx",cpXlsx()]);ind.push("2-registros.xlsx: recogidas, entregas al gestor (archivo cronológico), gestores y cuadre de kilos.");
  let n=3;(hoy.getMonth()<3?[y-1,y]:[y]).forEach(a=>{if(!recs.some(r=>new Date(r.ts).getFullYear()===a))return;const p=cpAnual(a);if(p){F.push([`${n}-informe-anual-${a}.pdf`,p]);ind.push(`${n}-informe-anual-${a}.pdf: kilos, destino y CO2 con los indicadores GRI 306.`);n++}});
  if(cpComida()&&D&&!D.no){F.push([`${n}-plan-desperdicio.pdf`,cpDesPdf(D)]);ind.push(`${n}-plan-desperdicio.pdf: plan contra el desperdicio de comida.`);n++}
  F.unshift(["1-indice.pdf",cpIndicePdf(ind)]);
  return{n:`Carpeta_auditoria_${fslug()}_${isoD()}`,F}}
async function cpZip(){if(pilNo(9))return;const b=$("#cpzip");if(b)b.disabled=true;
 try{await pdfLoad();const{n,F}=cpArma(),B=await Promise.all(F.map(async([k,v])=>[k,new Uint8Array(await v.arrayBuffer())]));
  await saveFile(n+".zip",new Blob([zipStore(B)],{type:"application/zip"}))}
 catch(e){toast("No se ha podido preparar la carpeta. Probad de nuevo con conexión.")}finally{const x=$("#cpzip");if(x)x.disabled=false}}

/* ---------- 3. Fechas clave ---------- */
function cpFechas(){const A=cpA(),L=[],h=new Date();h.setHours(0,0,0,0);const y=h.getFullYear(),D=f=>new Date(f+"T00:00:00"),add=(id,d,t,al,rr)=>{if(d&&!isNaN(d)&&d>=h)L.push({id,d,t,al,rr})};
 add("cierre",new Date(y,h.getMonth()+1,1),"Cerrar el mes y mandar el resumen a dirección",0,"FREQ=MONTHLY;BYMONTHDAY=1");
 if(A.f)add("auditoria",D(A.f),"Auditoría de residuos",14);
 cpGestores().forEach(g=>{if(g.v)add("contrato-"+g.k.replace(/\W+/g,"-"),D(g.v),["Termina el contrato con",g.n],30)});
 const P=dirCumple().pel;P.slice(0,3).forEach(p=>{add("pel-"+p.k,p.fin,["Último día para entregar al gestor:",T[p.k].n],21)});
 if(P.length||recs.some(r=>DIR_PEL.includes(r.tipo)&&r.ts>=Date.now()-365*DAY)){let m=new Date(y,2,0);if(m<h)m=new Date(y+1,2,0);add("memoria",m,"Último día para la memoria anual de residuos peligrosos, si vuestra comunidad la pide",30)}
 if(A.des&&A.des.f&&!A.des.no){const d=D(A.des.f);d.setFullYear(d.getFullYear()+1);add("desperdicio",d,"Revisar el plan contra el desperdicio de comida",14)}
 try{const p=planGet();if(p.id==="piloto"){if(!planPiloto(p).acabado)add("piloto",planPiloto(p).fin,"Termina el piloto gratuito de EcoPunto",3)}else if(p.hasta)add("renovar",D(String(p.hasta).slice(0,10)),"Se renueva el plan de EcoPunto",15)}catch(e){}
 return L.sort((a,b)=>a.d-b.d)}
const cpTit=(e,f)=>Array.isArray(e.t)?f(e.t[0])+" "+f(e.t[1]):f(e.t);
/* Archivo de calendario (RFC 5545): fechas de día completo y aviso a las 9:00 */
function cpIcs(L){const p=n=>String(n).padStart(2,"0"),D=d=>d.getFullYear()+p(d.getMonth()+1)+p(d.getDate()),st=new Date().toISOString().replace(/[-:]|\.\d+/g,""),ex=s=>s.replace(/([\\;,])/g,"\\$1");
 const plega=s=>{const o=[];while(s.length>60){o.push(s.slice(0,60));s=" "+s.slice(60)}o.push(s);return o.join("\r\n")},url=location.origin+location.pathname+"#resultados/carp",sl=fslug().toLowerCase();
 return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//EcoPunto//Fechas clave//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH",...L.flatMap(e=>{const fin=new Date(e.d);fin.setDate(fin.getDate()+1);const t=ex(cpTit(e,cpTr));
  return["BEGIN:VEVENT","UID:"+e.id+"-"+sl+"@ecopunto","DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+D(e.d),"DTEND;VALUE=DATE:"+D(fin),"SUMMARY:"+t,"DESCRIPTION:"+ex("EcoPunto: "+url),"TRANSP:TRANSPARENT",...(e.rr?["RRULE:"+e.rr]:[]),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+t,"TRIGGER:"+(e.al?`-P${e.al-1}DT15H`:"PT9H"),"END:VALARM","END:VEVENT"]}),"END:VCALENDAR"].map(plega).join("\r\n")+"\r\n"}
function cpFecDlg(){const A=cpA(),pinta=()=>cpLista(cpFechas());
 xDlg("Fechas clave",`<div class="field"><label for="cpau">¿Cuándo es la próxima auditoría o inspección?</label><input id="cpau" type="date" value="${esc(A.f||"")}" min="${isoD()}"><p class="hint">Si aún no tiene fecha, dejadlo vacío.</p></div>
 <div id="cpfl">${pinta()}</div><button type="button" class="btn" id="cpics">Añadir a mi calendario</button><p class="hint">Descarga un archivo que abren Google Calendar, Outlook y el calendario del móvil. Os avisará aunque no abráis EcoPunto.</p>`);
 $("#cpau").onchange=e=>{const v=e.target.value;cpSet({f:/^\d{4}-\d\d-\d\d$/.test(v)?v:""});$("#cpfl").innerHTML=pinta()};
 $("#cpics").onclick=()=>saveFile("EcoPunto_fechas_"+fslug()+".ics",new Blob([cpIcs(cpFechas())],{type:"text/calendar;charset=utf-8"}))}
/* Avisos: auditoría cerca con la carpeta a medias, y contratos que terminan */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{const A=cpA();
 if(A.f){const d=cpDias(A.f);if(d>=0&&d<=30){const n=cpData().falta.length;if(n)L.push({id:"cp:aud:"+A.f+":"+(d<=7?7:30),k:"carpeta",ic:xic("doc"),t:"Auditoría de residuos",d:d<2?"Es ya: revisad la carpeta.":`Faltan ${d} días y a la carpeta le falta algo: ${n}.`,a:{cp:1}})}}
 const q=cpQuien();if(q==="gestor"||q==="mixto")cpGestores().forEach(g=>{if(!g.v)return;const d=cpDias(g.v);if(d<=30&&d>=-60)L.push({id:"cp:con:"+g.k+":"+g.v+(d<0?":x":""),k:"carpeta",ic:xic("doc"),t:"Contrato con el gestor",d:d<0?`Terminó el ${cpFecha(g.v)}.`:`Termina el ${cpFecha(g.v)}.`,a:{cp:1}})})}catch(e){}return L}}
{const a0=avOpen;avOpen=function(){const r=a0.apply(this,arguments);try{const L=avList(),d=document.querySelector(".xdlg:last-of-type");L.forEach((x,i)=>{if(!x.a||!x.a.cp)return;const b=d&&d.querySelector(`[data-av="${i}"]`);
 if(b){b.removeAttribute("data-av");b.textContent="Ver la carpeta";b.onclick=()=>{xDlgClose(true);cpIr()}}})}catch(e){}return r}}
/* Nombres propios que el traductor no toca: los gestores */
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(!Array.isArray(A))return A;
 const i=A.findIndex(a=>a[0]==="Cumplimiento de residuos");if(i>=0)A.splice(i,1);/* arriba, detrás del resumen: es a lo que vienen */const F=["Carpeta de auditoría","carpeta auditoria auditoría cumplimiento inspeccion inspección iso 14001 ley 7/2022 legal peligrosos memoria documentos",cpIr];A.splice(A.findIndex(a=>a[0]==="Resumen para dirección")+1,0,F);
 A.push(["Fechas clave","fechas calendario auditoria contrato memoria ics recordatorio",cpFecDlg],["Gestores autorizados","gestor autorizacion autorización nima contrato",cpGesDlg]);if(cpComida())A.push(["Plan contra el desperdicio de comida","desperdicio alimentario ley 1/2025 comida plan donar",cpDesDlg]);return A}}
if(typeof mvLinks==="function"){const ml=mvLinks;mvLinks=function(){return ml.apply(this,arguments).map(a=>a[1]==="Carpeta de auditoría"?["doc",a[1],a[2]]:a)}}
plnTodo();try{dirCumView();wCumple()}catch(e){}
