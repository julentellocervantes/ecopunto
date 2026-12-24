/* =====================================================================
   v38 · Lo que hace que una empresa pague cada mes
   1. Balance › Dirección: resumen ejecutivo de una pantalla con periodo, comparación,
      tendencia de 12 meses, departamentos, acciones, calidad de datos, cumplimiento,
      coste y retorno. Se copia, se descarga en PDF de una página y en CSV.
   2. Widgets nuevos en Inicio: Resumen para dirección, Valor del mes, Tendencia,
      Cumplimiento y Calidad de los datos.
   3. Personalizar: vistas preparadas (Operación, Dirección, Sostenibilidad, Todo) y
      catálogo con lo que hace cada widget.
   4. Menús: subsecciones de Balance en la barra lateral, enlaces directos (#resultados/dir),
      Balance recuerda la última vista, atajo D y acciones nuevas en Ctrl+K y en «Más».
   5. Cierre de mes: los primeros días de cada mes, tarjeta con el resultado del mes anterior.
   ===================================================================== */

/* ---------- Cálculos ---------- */
const DIR_BIZ0={gest:0,cuota:79,sepm:80};
function dirBiz(){return Object.assign({},DIR_BIZ0,{gest:+BIZ.gest||0,cuota:BIZ.cuota===undefined?DIR_BIZ0.cuota:+BIZ.cuota||0,sepm:+BIZ.sepm>0&&+BIZ.sepm<=100?+BIZ.sepm:DIR_BIZ0.sepm})}
const DIRP=[["mes","Este mes"],["pmes","Mes anterior"],["tri","Este trimestre"],["ytd","Este año"],["12m","Últimos 12 meses"]];
/* v48 · «Todo el piloto»: solo mientras el plan es el piloto. Al terminar, se queda en sus 30 días */
const dirPil=()=>{try{const p=planGet();return p.id==="piloto"&&p.src!=="cancelado"?planPiloto(p):null}catch(e){return null}};
const dirOpc=()=>dirPil()?[["pil","Todo el piloto"]].concat(DIRP):DIRP;
/* Ventana [a,b) del periodo y la del periodo anterior comparable (mismos días) */
function dirWin(p,now){now=now||new Date();const y=now.getFullYear(),m=now.getMonth(),t=now.getTime(),M=(yy,mm)=>new Date(yy,mm,1).getTime();
 let a,b,pa,pb,yA,yB;
 if(p==="pmes"){a=M(y,m-1);b=M(y,m);pa=M(y,m-2);pb=a}
 else if(p==="pil"&&dirPil()){const k=dirPil();a=new Date(planGet().ini+"T00:00:00").getTime();b=k.acabado?Math.min(t,k.fin.getTime()+DAY):t;pa=a-(b-a);pb=a}
 else if(p==="tri"){const q=Math.floor(m/3)*3;a=M(y,q);b=t;pa=M(y,q-3);pb=Math.min(a,pa+(b-a))}
 else if(p==="ytd"){a=M(y,0);b=t;pa=M(y-1,0);pb=new Date(y-1,m,now.getDate(),now.getHours(),now.getMinutes()).getTime()}
 else if(p==="12m"){a=M(y,m-11);b=t;pa=M(y,m-23);pb=a}
 else{a=M(y,m);b=t;pa=M(y,m-1);pb=Math.min(a,new Date(y,m-1,now.getDate(),now.getHours(),now.getMinutes()).getTime())}
 /* mismo periodo del año anterior */
 const ly=x=>{const d=new Date(x);d.setFullYear(d.getFullYear()-1);return d.getTime()};yA=ly(a);yB=ly(b);
 /* v50 · meses con datos dentro del periodo: la cuota y la factura del gestor se comparan con lo ahorrado en ese mismo
    tiempo (antes, nueve días de ahorro contra un mes entero, o dos meses contra los doce del año) */
 return{a,b,pa,pb,yA,yB,meses:Math.max(.1,(Math.min(b,t)-Math.max(a,Math.min(recDesde(),t)))/(30.44*DAY))}}
function dirCalc(L){const kg=L.reduce((s,r)=>s+r.kg,0),resto=L.filter(r=>r.tipo==="resto").reduce((s,r)=>s+r.kg,0),
 reu=L.filter(r=>r.tipo==="electronica"&&r.reuse).reduce((s,r)=>s+r.kg,0),ele=L.filter(r=>r.tipo==="electronica").reduce((s,r)=>s+r.kg,0),
 est=L.filter(r=>r.est).reduce((s,r)=>s+r.kg,0),co=L.reduce((s,r)=>s+co2(r),0),peM={};L.forEach(r=>{if(DIR_PEL.includes(r.tipo))peM[r.tipo]=(peM[r.tipo]||0)+r.kg});
 const pelK=Object.keys(peM).sort((a,b)=>peM[b]-peM[a]),pel=pelK.reduce((s,k)=>s+peM[k],0);
 return{kg,resto,rec:kg-resto,sep:kg?(kg-resto)/kg*100:null,reu,ele,est,co2:co,eur:bizCalc(L).eur,n:L.length,pel,pelT:pelK[0]||"",top:Object.entries(L.reduce((m,r)=>(m[r.tipo]=(m[r.tipo]||0)+r.kg,m),{})).sort((a,b)=>b[1]-a[1])[0]||null,
  grp:new Set(L.map(r=>r.clase).filter(Boolean)).size,dias:new Set(L.map(r=>isoD(r.ts))).size}}
/* nombre corto de un residuo, como en los botones de anotar */
const tipoC=k=>T[k].n.split(/ y | \(| de cocina| usad/)[0];
const dirIn=(a,b)=>recs.filter(r=>r.ts>=a&&r.ts<b);
function dirData(p){const w=dirWin(p),cmp=compOk(w.pa,w.pb),c=dirCalc(dirIn(w.a,w.b)),pr=dirCalc(cmp?dirIn(w.pa,w.pb):[]),ly=dirCalc(compOk(w.yA,w.yB)?dirIn(w.yA,w.yB):[]);return{p,w,c,pr,ly,cmp}}
const DIR_PEL=["pilas","electronica","bombillas","quimicos","toner","sanitario"];lerEach((k,d)=>{if(d.p)DIR_PEL.push(k)});
const dirEur=v=>Math.round(v).toLocaleString("es-ES")+" €";
/* neu: la cifra ni es mejor ni peor por subir o bajar (los kilos dependen de la actividad), así que no lleva color */
function dirDelta(a,b,pts,inv,neu){if(a===null||b===null||b===undefined)return"";if(pts){const d=a-b;if(Math.abs(d)<.5)return`<em class="kpd eq">= igual</em>`;
  return`<em class="kpd ${(d>0)!==!!inv?"up":"dn"}">${d>0?"▲":"▼"} ${fmt(Math.abs(d))} pts</em>`}
 if(!b)return"";const d=(a-b)/b*100;if(Math.abs(d)<1)return`<em class="kpd eq">= igual</em>`;
 return`<em class="kpd ${neu?"nt":(d>0)!==!!inv?"up":"dn"}">${d>0?"▲":"▼"} ${Math.abs(d)>300?"×"+fmt(a/b):Math.round(Math.abs(d))+" %"}</em>`}
function dirPLabel(p){return p==="pil"?"Todo el piloto":(DIRP.find(x=>x[0]===p)||DIRP[0])[1]}
function dirCmpLabel(p){return p==="mes"?"los mismos días del mes anterior":p==="pmes"?"el mes anterior a ese":p==="pil"?"los mismos días antes del piloto":p==="tri"?"los mismos días del trimestre anterior":p==="ytd"?"el mismo periodo del año pasado":"los 12 meses anteriores"}
/* Meses de los últimos n (el actual incluido) */
function dirMeses(n){const now=new Date(),out=[];for(let i=n-1;i>=0;i--){const a=new Date(now.getFullYear(),now.getMonth()-i,1),b=new Date(now.getFullYear(),now.getMonth()-i+1,1);
 const c=dirCalc(dirIn(a.getTime(),b.getTime()));out.push(Object.assign(c,{a:a.getTime(),lab:a.toLocaleDateString("es-ES",{month:"short"}).replace(".",""),y:a.getFullYear()}))}return out}
/* Departamentos: kilos, tasa y variación */
function dirGrupos(d){const g=(L)=>{const o={};L.forEach(r=>{const k=r.clase||"—";(o[k]=o[k]||[]).push(r)});return o},A=g(dirIn(d.w.a,d.w.b)),B=g(d.cmp?dirIn(d.w.pa,d.w.pb):[]);
 const ks=[...new Set((typeof CLASES!=="undefined"?CLASES:[]).concat(Object.keys(A)))];
 return ks.map(k=>{const c=dirCalc(A[k]||[]),p=dirCalc(B[k]||[]);return{k,c,p}}).sort((x,y)=>y.c.kg-x.c.kg)}

/* ---------- Calidad de los datos (0-100) ---------- */
function dirCalidad(d){const c=d.c,w=d.w,dias=Math.max(1,Math.round((Math.min(w.b,Date.now())-w.a)/DAY)),lab=Math.max(1,Math.round(dias*5/7));
 const pes=c.kg?(c.kg-c.est)/c.kg:0,cob=Math.min(1,c.dias/Math.min(lab,22)),G=(typeof CLASES!=="undefined"&&CLASES.length)||1,part=Math.min(1,c.grp/G);
 const s=c.n?Math.round(pes*40+cob*35+part*25):0,nota=s>=85?"A":s>=70?"B":s>=50?"C":"D";
 return{s,nota,pes:Math.round(pes*100),dias:c.dias,lab:Math.min(lab,22),grp:c.grp,G}}

/* ---------- Cumplimiento (orientativo, no es asesoramiento jurídico) ----------
   Fracciones que la Ley 7/2022 de residuos pide recoger por separado y plazos de almacenamiento
   de los productores: peligrosos, 6 meses como máximo; no peligrosos, 2 años si van a valorización.
   Los productores de residuos peligrosos presentan la memoria resumen antes del 1 de marzo. */
const DIR_FR=[["papel","Papel y cartón"],["envases","Envases"],["vidrio","Vidrio"],["organico","Biorresiduos (orgánico)"],["metal","Metales"],["aceite","Aceite de cocina usado"],["textil","Textiles"],["pilas","Pilas y baterías"],["electronica","Aparatos eléctricos (RAEE)"],["bombillas","Lámparas y fluorescentes"],["quimicos","Residuos peligrosos (químicos)"],["animal","Restos de carne y pescado"],["neumaticos","Neumáticos usados"],["sanitario","Residuos sanitarios"],["escombros","Escombros y restos de obra"]];
lerEach(k=>DIR_FR.push([k,T[k].n]));
/* Lo que queda por entregar de un residuo: desde cuándo se guarda (ini), cuántos kilos y el día de la última entrega (ult).
   Lo anotado el mismo día que pasa el gestor se va con él: muchos apuntan al vaciar, no al llenar */
function enCasa(k){const ult=(GES||[]).reduce((a,x)=>x.t===k&&x.f>a?x.f:a,""),L=recs.filter(r=>r.tipo===k&&(!ult||isoD(r.ts)>ult));
 return{ult,ini:L.length?L.reduce((a,r)=>Math.min(a,r.ts),Infinity):0,kg:L.reduce((s,r)=>s+r.kg,0)}}
/* v50 · Hasta cuándo puede estar guardado lo peligroso: seis meses desde el primer día (art. 21). Del 31 de agosto, al 28 de febrero */
const pelTope=ini=>{const d=new Date(ini),n=d.getDate();d.setHours(0,0,0,0);d.setMonth(d.getMonth()+6);if(d.getDate()!==n)d.setDate(0);return d};
function dirCumple(){const now=Date.now(),d90=now-90*DAY,act=TON;
 /* v49 · Lo que solo se genera de vez en cuando (pilas, lámparas, aparatos…) no resta mientras no haya aparecido */
 const F=DIR_FR.filter(([k])=>act.includes(k)).map(([k,n])=>{const L=recs.filter(r=>r.tipo===k);return{k,n,ok:L.some(r=>r.ts>=d90),ever:L.length>0,oc:!L.length&&!["papel","envases","vidrio","organico"].includes(k)}});
 /* peligrosos recogidos y no entregados a gestor desde hace casi 6 meses */
 const pel=DIR_PEL.filter(k=>act.includes(k)).map(k=>{const c=enCasa(k),dd=c.ini?Math.floor((now-c.ini)/DAY):0;return{k,dd,last:c.ult,ini:c.ini,fin:pelTope(c.ini)}}).filter(x=>x.dd>0).sort((a,b)=>b.dd-a.dd);
 const n=new Date(),mem=n.getMonth()<2?Math.ceil((new Date(n.getFullYear(),2,1)-n)/DAY):null;
 return{F,ok:F.filter(f=>f.ok).length,tot:F.filter(f=>!f.oc).length,pel,mem}}

/* ---------- Acciones recomendadas ---------- */
function dirAcciones(d){const A=[],c=d.c,biz=dirBiz();
 const sin=(typeof CLASES!=="undefined"?CLASES:[]).filter(g=>!dirIn(d.w.a,d.w.b).some(r=>r.clase===g));
 if(sin.length&&sin.length<((CLASES||[]).length||99))A.push([3,`${sin.length===1?"«"+esc(sin[0])+"» no ha":sin.length+" "+esc(GP.toLowerCase())+" no han"} anotado nada en este periodo.`,"Ver la liga",()=>{setView("cla")}]);
 if(c.sep!==null&&Math.round(c.sep)<biz.sepm){/* v54.6 · dónde se pierde y cuánto falta: «revisa el resto» no decía por dónde empezar */
  const Z={};dirIn(d.w.a,d.w.b).forEach(r=>{if(r.tipo==="resto")Z[r.zona]=(Z[r.zona]||0)+r.kg});const z=Object.entries(Z).sort((a,b)=>b[1]-a[1])[0],fa=fmt(sepFalta(c.kg,c.resto,biz.sepm));
  A.push([3,z&&ZONAS.length>1?`Para llegar al ${biz.sepm} % hay que separar ${fa} kg más de los que van a resto. Donde más se junta es en ${esc(zonaL(z[0]))}.`:`Para llegar al ${biz.sepm} % hay que separar ${fa} kg más de los que van a resto.`,"Ver por zona",()=>setView("res")])}
 try{const late=TON.filter(k=>FRQ[T[k].f]).filter(k=>tarde(ritTipo(k),1.5));
  if(late.length)A.push([2,`${late.length===1?esc(T[late[0]].n)+" lleva":late.length+" tipos de residuo llevan"} más tiempo del previsto sin vaciarse.`,"Ver próximas recogidas",()=>{tab(0)}])}catch(e){}
 const cu=dirCumple();if(cu.pel.length&&cu.pel[0].dd>=150)A.push([3,`${esc(T[cu.pel[0].k].n)}: ${cu.pel[0].dd} días guardado sin entregar al gestor. El máximo son 6 meses.`,"Registrar entrega",()=>setView("ges"),1]);
 const q=dirCalidad(d);if(c.n&&q.pes<60){const cal=Object.keys(CFG.cal||{}).length;if(!cal)A.push([1,`El ${100-q.pes} % de los kilos son estimados. Pesad una vez una bolsa llena de cada residuo y apuntadlo en Ajustes: las estimaciones serán las vuestras.`,"Ajustar pesos",()=>openCfg()])}
 if(!BIZ.pers)A.push([1,"Indica cuántas personas sois para ver los kilos y el CO2 por persona.","Poner cifras",()=>{const i=$("#dirpers");if(i){i.scrollIntoView({block:"center"});i.focus()}}]);
 if(!c.n)A.push([3,"No hay recogidas en este periodo.","Anotar una",()=>tab(1)]);
 return A.sort((a,b)=>b[0]-a[0]).slice(0,4)}

/* ---------- Frase para el comité ---------- */
function dirFrase(d){const c=d.c,org=v9org(),pl=dirPLabel(d.p).toLowerCase();if(!c.n)return`${org}: sin recogidas registradas (${pl}).`;
 const dk=d.pr.kg?Math.round((c.kg-d.pr.kg)/d.pr.kg*100):null;
 return`${org} · ${dirPLabel(d.p)}: ${fmt(c.kg)} kg de residuos gestionados${dk!==null?` (${dk>=0?"+":""}${dk} % frente ${("a "+dirCmpLabel(d.p)).replace(/^a el /,"al ")})`:""}, `+
  `con una tasa de separación del ${Math.round(c.sep)} %. Se evitaron ${fmt(c.co2)} kg de CO2e y el ahorro estimado es de ${dirEur(c.eur)}`+
  (BIZ.pers>0?`; ${fmt(c.kg/BIZ.pers)} kg por persona`:"")+"."}

/* ---------- Vista Dirección en Balance ---------- */
let DIRPER=S.get("ep_dirp","");if(DIRPER!=="pil"&&!DIRP.some(x=>x[0]===DIRPER))DIRPER="";
/* v48 · Periodo de entrada. El día 1 «Este mes» salía a cero: si nadie ha elegido periodo (o el elegido aún está
   vacío), al acabar el piloto se enseña el piloto entero y, los primeros días del mes, el mes anterior. */
function dirAuto(){const pl=dirPil(),hay=p=>{const w=dirWin(p);return dirIn(w.a,w.b).length};
 if(DIRPER&&DIRPER!=="mes"&&(DIRPER!=="pil"||pl))return DIRPER;
 if(DIRPER==="mes"&&hay("mes"))return"mes";
 if(pl&&(pl.quedan<=5||pl.acabado)&&hay("pil"))return"pil";
 return new Date().getDate()<=7&&hay("pmes")>hay("mes")?"pmes":"mes"}
const dirMes=()=>new Date().getDate()<=7&&!dirIn(dirWin("mes").a,Date.now()).length&&dirIn(dirWin("pmes").a,dirWin("pmes").b).length?"pmes":"mes";
(function(){const st=$("#p4 .subtabs"),dash=$("#p4 .dash");if(!st||!dash||$('#p4 .subtabs [data-v="dir"]'))return;
 const b=document.createElement("button");b.type="button";b.dataset.v="dir";b.className="org-only";b.setAttribute("aria-pressed","false");b.textContent="Para dirección";
 st.prepend(b);b.onclick=()=>setView("dir");
 const mk=(cls,h,id)=>{const x=document.createElement("div");x.className=cls+" org-only";x.dataset.s="dir";x.innerHTML=(h?`<h3>${esc(h)}</h3>`:"")+`<div id="${id}"></div>`;return x};
 [mk("box wide dirtop","Resumen para dirección","dirsum"),mk("box wide","Tendencia de 12 meses","dirtr"),mk("box","Qué hacer ahora","diracc"),
  mk("box wide",GP||"Departamentos","dirgr"),mk("box","Coste y retorno","dircost"),mk("box","Cumplimiento","dircum"),mk("box","Calidad de los datos","dircal")].reverse().forEach(x=>dash.prepend(x))})();
function dirKpis(d){const c=d.c,p=d.pr,biz=dirBiz(),per=BIZ.pers>0;
 const K=[["Residuos gestionados",fmt(c.kg)+" kg",dirDelta(c.kg,p.kg,false,false,true),c.n===1?"1 recogida":`${c.n} recogidas`],
  ["Tasa de separación",c.sep===null?"—":Math.round(c.sep)+" %",dirDelta(c.sep,p.sep,true),`objetivo ${biz.sepm} %`],
  ["CO2 evitado",fmt(c.co2)+" kg",dirDelta(c.co2,p.co2,false,false,true),"según los factores de Ajustes"],
  ["Ahorro estimado",dirEur(c.eur),dirDelta(c.eur,p.eur,false,false,true),"frente a tirarlo todo a resto"],
  per?["Kilos por persona",fmt(c.kg/BIZ.pers)+" kg",dirDelta(c.kg/BIZ.pers,p.kg/BIZ.pers,false,false,true),`${BIZ.pers} personas`]:["Residuos peligrosos",fmt(c.pel)+" kg",dirDelta(c.pel,p.pel,false,false,true),c.pelT?`Sobre todo: ${tipoC(c.pelT)}`:"Los que llevan * en la lista europea"],
  c.ele||p.ele||!c.n?["Segunda vida",fmt(c.reu)+" kg",dirDelta(c.reu,p.reu),c.ele?`${Math.round(c.reu/c.ele*100)} % de la electrónica`:"electrónica reutilizada o reparada"]:
   ["Lo que más generáis",esc(tipoC(c.top[0])),"",`${Math.round(c.top[1]/c.kg*100)} % de los kilos`]];/* v50 · sin aparatos electrónicos, «Segunda vida» era siempre 0 kg */
 return`<div class="dirk">${K.map(k=>`<div class="dirkt"><small>${esc(k[0])}</small><b>${k[1]}</b>${k[2]}<span>${esc(k[3])}</span></div>`).join("")}</div>`}
function dirView(){const box=$("#dirsum");if(!box)return;const per=dirAuto(),d=dirData(per),c=d.c,biz=dirBiz();
 const ly=d.ly.n&&d.p!=="12m"?`<p class="dirly">Mismo periodo del año pasado: <b>${fmt(d.ly.kg)} kg</b>${d.ly.sep!==null?`, separación del ${Math.round(d.ly.sep)} %`:""} ${dirDelta(c.kg,d.ly.kg,false,false,true)}</p>`:"";
 let proj="";if(d.p==="ytd"||d.p==="mes"){const now=new Date(),y0=new Date(now.getFullYear(),0,1).getTime(),y1=new Date(now.getFullYear()+1,0,1).getTime(),yk=dirCalc(dirIn(y0,Date.now())),va=Date.now()-Math.max(y0,recDesde()),x=1+(y1-Date.now())/va;
  if(va>=28*DAY&&yk.kg)proj=`<p class="dirly">A este ritmo, el año cerrará con unos <b>${fmt(yk.kg*x)} kg</b> y <b>${fmt(yk.co2*x)} kg de CO2e</b> evitados.</p>`}
 box.innerHTML=`<div class="dirbar"><label for="dirper">Periodo</label><select id="dirper">${dirOpc().map(([k,l])=>`<option value="${k}"${k===per?" selected":""}>${l}</option>`).join("")}</select>
  <span class="dircmp">${d.cmp?"Comparado con "+esc(dirCmpLabel(d.p)):"Aún no hay un periodo anterior completo con el que comparar"}</span></div>${dirKpis(d)}
  ${ly}${proj}
  <div class="dirbt"><button type="button" class="btn" id="dirpdf">PDF de una página</button><button type="button" class="btn ghost" id="dircp">Copiar resumen</button><button type="button" class="btn ghost" id="dircsv">CSV de 12 meses</button>${CLASES.length>1?`<button type="button" class="btn ghost" id="dircsvg">CSV por ${esc(GL.toLowerCase())} y mes</button>`:""}</div>`;
 $("#dirper").onchange=e=>{DIRPER=e.target.value;S.set("ep_dirp",DIRPER);dirView()};
 $("#dircp").onclick=async()=>{const t=dirFrase(d)+"\n"+dirAcciones(d).map(a=>"· "+a[1].replace(/<[^>]+>/g,"").replace(/&[a-z]+;/g,m=>({"&laquo;":"«","&raquo;":"»","&amp;":"&","&quot;":'"',"&lt;":"<","&gt;":">"}[m]||m))).join("\n");
  try{await navigator.clipboard.writeText(t);toast("✓ Resumen copiado: pégalo en un correo o en Teams")}catch(e){toast("No se pudo copiar")}};
 $("#dirpdf").onclick=()=>dirPdf(d);$("#dircsv").onclick=dirCsv12;{const x=$("#dircsvg");if(x)x.onclick=dirCsvGrupos}$("#dirgr").closest(".box").toggleAttribute("data-sin",CLASES.length<2);
 dirTrend();dirAccView(d);dirGrView(d);dirCostView(d);dirCumView();dirCalView(d)}
function dirTrend(){const b=$("#dirtr");if(!b)return;const M0=dirMeses(12),M=M0.slice(Math.max(0,M0.findIndex(x=>x.n))),mx=Math.max(1,...M.map(x=>x.kg)),box=b.closest(".box");
 /* v51 · Empieza en el primer mes con recogidas (antes, una empresa nueva veía nueve meses vacíos) y con un solo mes no hay tendencia que enseñar */
 const con=M.filter(x=>x.n).length;box.toggleAttribute("data-sin",con===1);const h=box.querySelector("h3");if(h)h.textContent=con>11?"Tendencia de 12 meses":"Tendencia mes a mes";
 b.innerHTML=con?`<div class="dirtr" style="--n:${M.length}" role="img" aria-label="Kilos de los últimos ${M.length} meses: ${M.map(x=>x.lab+" "+fmt(x.kg)+" kg").join(", ")}">${M.map(x=>`<div class="dirm"><span class="dirv">${kgCorto(x.kg,mx)}</span><i style="--k:${(x.kg/mx).toFixed(3)}"><s style="--r:${x.kg?x.resto/x.kg*100:0}%"></s></i><small>${esc(x.lab)}</small>${x.sep!==null?`<em>${Math.round(x.sep)} %</em>`:"<em></em>"}</div>`).join("")}</div>
 <p class="dirleg"><b><span class="dl1"></span>Separado</b><b><span class="dl2"></span>Resto</b><i>Debajo, la tasa de separación de cada mes</i></p>`:'<p class="empty">Aún no hay meses con recogidas.</p>'}
/* a[4]: lo dice también la carpeta de auditoría, que en la pantalla está al lado (en el PDF y al copiar, no) */
function dirAccView(d){const b=$("#diracc");if(!b)return;const L=dirAcciones(d),A=L.filter(a=>!a[4]);
 b.innerHTML=A.length?`<ul class="dirac">${A.map((a,i)=>`<li class="p${a[0]}"><span>${a[1]}</span>${a[2]?`<button type="button" class="wmini" data-da="${i}">${esc(a[2])}</button>`:""}</li>`).join("")}</ul>`:`<p class="dirok">${L.length?"Nada más: lo pendiente está en la carpeta de auditoría.":"Todo en orden: nada urgente en este periodo."}</p>`;
 b.querySelectorAll("[data-da]").forEach(x=>x.onclick=()=>{const f=A[+x.dataset.da][3];if(f)f()})}
function dirGrView(d){const b=$("#dirgr");if(!b)return;const G=dirGrupos(d).filter(g=>g.c.n||g.p.n),mx=Math.max(1,...G.map(g=>g.c.kg));
 b.innerHTML=G.length?`<table class="dirtb"><thead><tr><th scope="col">${esc(GL)}</th><th scope="col">kg</th><th scope="col">Separación</th><th scope="col">Antes</th></tr></thead><tbody>${G.map(g=>`<tr><th scope="row"><span class="dirbn" style="--w:${g.c.kg/mx*100}%">${esc(g.k)}</span></th><td>${fmt(g.c.kg)}</td><td>${g.c.sep===null?"—":Math.round(g.c.sep)+" %"}</td><td>${dirDelta(g.c.kg,g.p.kg,false,false,true)||"—"}</td></tr>`).join("")}</tbody></table>`:'<p class="empty">Sin datos en este periodo.</p>'}
function dirCostView(d){const b=$("#dircost");if(!b)return;const od=b.querySelector(".dircfg"),abierto=od?od.open:!BIZ.pers;const biz=dirBiz(),c=d.c,m=d.w.meses,gest=biz.gest*m,cuo=biz.cuota*m,roi=cuo>0?c.eur/cuo:0;
 b.innerHTML=`<div class="dirk dirk2">${cuo>0||(gest>0&&c.kg)?"":`<div class="dirkt"><small>Ahorro estimado</small><b>${dirEur(c.eur)}</b><span>${esc(dirPLabel(d.p).toLowerCase())}</span></div>`}
  ${gest>0&&c.kg?`<div class="dirkt"><small>Coste por kg gestionado</small><b>${(gest/c.kg).toLocaleString("es-ES",{maximumFractionDigits:2})} €</b><span>${dirEur(gest)} de gestores</span></div>`:""}
  ${cuo>0?`<div class="dirkt"><small>Retorno de EcoPunto</small><b>${roi>=1?"×"+fmt(roi):Math.round(roi*100)+" %"}</b><span>${roi>=1?"el ahorro estimado cubre la cuota":"de la cuota cubierta por el ahorro"}</span></div>`:""}</div>
  <details class="dircfg"${abierto?" open":""}><summary>Cifras de la empresa</summary>
  <div class="f2"><div class="field"><label for="dirpers">Personas</label><input id="dirpers" type="text" inputmode="numeric" value="${BIZ.pers||""}" placeholder="45" autocomplete="off"></div>
  <div class="field"><label for="dirsepm">Objetivo de separación (%)</label><input id="dirsepm" type="text" inputmode="numeric" value="${biz.sepm}" autocomplete="off"></div></div>
  <div class="f2"><div class="field"><label for="dirgest">Factura de gestores (€/mes)</label><input id="dirgest" type="text" inputmode="decimal" value="${biz.gest?String(biz.gest).replace(".",","):""}" placeholder="120" autocomplete="off"></div>
  <div class="field"><label for="dircuota">Cuota de EcoPunto (€/mes)</label><input id="dircuota" type="text" inputmode="decimal" value="${String(biz.cuota).replace(".",",")}" autocomplete="off"></div></div>
  <p class="hint"></p></details>`;
 const num=v=>{const x=String(v).trim().replace(",",".");return /^\d+(\.\d+)?$/.test(x)?parseFloat(x):NaN};
 [["dirpers","pers",v=>v>=0&&v<1e6],["dirsepm","sepm",v=>v>0&&v<=100],["dirgest","gest",v=>v>=0&&v<1e7],["dircuota","cuota",v=>v>=0&&v<1e6]].forEach(([id,k,ok])=>{const i=$("#"+id);if(!i)return;
  i.onchange=()=>{const v=i.value.trim()===""?0:num(i.value);if(!ok(v)&&!(k!=="sepm"&&v===0)){i.setAttribute("aria-invalid","true");toast("Revisa ese número");return}i.removeAttribute("aria-invalid");
   BIZ[k]=k==="pers"?Math.round(v):v;S.set("ep_biz",BIZ);try{bizRender()}catch(e){}const bp=$("#bpers");if(bp&&k==="pers")bp.value=BIZ.pers||"";dirView();try{wRender()}catch(e){}}})}
function dirCumView(){const b=$("#dircum");if(!b)return;const C=dirCumple();
 b.innerHTML=`<p class="dirok2">${C.ok} de ${C.tot} fracciones con recogidas en los últimos 90 días</p><ul class="dircu">${C.F.map(f=>`<li class="${f.ok?"ok":f.oc?"oc":f.ever?"old":"no"}"><span aria-hidden="true">${f.ok?"✓":f.oc?"–":"!"}</span>${esc(f.n)}<small>${f.ok?"al día":f.ever?"sin recogidas en 90 días":f.oc?"solo si se genera":"sin recogidas"}</small></li>`).join("")}</ul>
 ${C.pel.length?`<p class="dirwarn">${C.pel.slice(0,3).map(x=>`${esc(T[x.k].n)}: ${x.dd} días sin entrega a gestor`).join(" · ")}. Los residuos peligrosos no deben almacenarse más de 6 meses.</p>`:""}
 ${C.mem!==null?`<p class="dirwarn">Si producís residuos peligrosos, la memoria resumen del año se presenta antes del 1 de marzo (quedan ${C.mem} días).</p>`:""}
 ${typeof negNotas==="function"?negNotas():""}
 <p class="hint">Orientativo, según la Ley 7/2022 de residuos. No sustituye el asesoramiento de vuestro gestor o de la administración.</p>`}
function dirCalView(d){const b=$("#dircal");if(!b)return;const q=dirCalidad(d);
 b.innerHTML=`<div class="dircal"><b class="n${q.nota}">${q.nota}</b><div><p><b>${q.s}/100</b></p><p class="dirnt">Cuanto mejor es la nota, más fiable es el informe.</p><ul><li>${q.pes} % de los kilos pesados con báscula</li><li>${q.dias>q.lab?`Recogidas en ${q.dias} días`:`Recogidas en ${q.dias} de ~${q.lab} días laborables`}</li>${q.G>1?`<li>${q.grp} de ${q.G} ${esc(GP.toLowerCase())} anotan</li>`:""}</ul></div></div>`}
{const sv=setView;setView=function(v){sv.apply(this,arguments);try{S.set("ep_bv",v);if(v==="dir")dirView();if(curTab===3&&location.hash.indexOf("#resultados")===0)history.replaceState(history.state,"","#resultados"+(v&&v!=="res"?"/"+v:""))}catch(e){}}}
{const p0=panel;panel=function(){const r=p0.apply(this,arguments);try{if($("#p4").dataset.v==="dir")dirView()}catch(e){}return r}}
/* Balance recuerda la última vista y abre la que diga el enlace (#resultados/esg) */
function dirHashView(){const m=location.hash.match(/^#resultados\/(\w+)$/);return m&&$(`#p4 .subtabs [data-v="${m[1]}"]`)?m[1]:null}
{const hv=dirHashView(),bv=S.get("ep_bv","");if(hv){go(3);setView(hv)}else if(bv&&$(`#p4 .subtabs [data-v="${bv}"]`)&&bv!=="res"){$("#p4").dataset.v=bv;$$("#p4 .subtabs button").forEach(b=>{const o=b.dataset.v===bv;b.classList.toggle("on",o);b.setAttribute("aria-pressed",String(o))});if(curTab===3)setView(bv)}}
/* v50 · Esa vista se pinta con los ficheros cargados hasta aquí: al acabar de cargar se repinta con todo (informe CSRD, códigos LER, cuadre…) */
alCargar(()=>{if(curTab===3)setView($("#p4").dataset.v||"res")});
addEventListener("popstate",e=>{const v=dirHashView();if(v){e.stopImmediatePropagation();go(3);setView(v)}},true);

/* ---------- PDF de una página y CSV ---------- */
function dirPdf(d){const J=window.jspdf&&window.jspdf.jsPDF;if(!J){pdfLoad(()=>dirPdf(d));return}
 const doc=new J({unit:"mm",format:"a4"}),c=d.c,W=210,M=16;let y=18;
 const tx=(t,x,yy,sz,b,col,al)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz);doc.setTextColor(...(col||[31,26,20]));doc.text(String(t),x,yy,al?{align:al}:undefined)};
 docCab(doc,{k:"direccion",h:36,cab:"ECOPUNTO · RESUMEN PARA DIRECCIÓN",tit:v9org(),sub:cpTr(dirPLabel(d.p))+" · "+new Date(d.w.a).toLocaleDateString("es-ES")+" – "+new Date(Math.min(d.w.b,Date.now())).toLocaleDateString("es-ES")});y=46;
 const K=[["Residuos gestionados",fmt(c.kg)+" kg",d.pr.kg],["Tasa de separación",c.sep===null?"—":Math.round(c.sep)+" %"],["CO2e evitado",fmt(c.co2)+" kg",d.pr.co2],["Ahorro estimado",dirEur(c.eur),d.pr.eur],c.ele?["Segunda vida",fmt(c.reu)+" kg"]:["Recogidas",String(c.n)],["Peligrosos",fmt(c.pel)+" kg"]];
 K.forEach((k,i)=>{const x=M+(i%3)*60,yy=y+Math.floor(i/3)*26;doc.setDrawColor(217,206,187);doc.roundedRect(x,yy,56,22,2,2);tx(k[0],x+4,yy+6,8,false,[91,77,59]);tx(k[1],x+4,yy+15.5,15,true)});
 y+=58;doc.setFont("helvetica","normal");doc.setFontSize(10);const fr=doc.splitTextToSize(dirFrase(d),W-2*M);doc.setTextColor(31,26,20);doc.text(fr,M,y);y+=fr.length*5+6;
 tx("Tendencia mes a mes",M,y,13,true);y+=5;const M12=dirMeses(12),MM=M12.slice(Math.max(0,M12.findIndex(x=>x.n))),mx=Math.max(1,...MM.map(x=>x.kg)),bw=Math.min(30,(W-2*M)/MM.length);
 MM.forEach((x,i)=>{const h=x.kg/mx*32,rh=x.kg?x.resto/x.kg*h:0,xx=M+i*bw+1.5;doc.setFillColor(43,129,80);doc.rect(xx,y+32-h,bw-3,h-rh,"F");doc.setFillColor(140,143,138);doc.rect(xx,y+32-rh,bw-3,rh,"F");tx(x.lab,xx+(bw-3)/2,y+37,7,false,[91,77,59],"center")});y+=48;
 if(!sinGrupos()){tx(GP,M,y,13,true);y+=7;dirGrupos(d).filter(g=>g.c.n).slice(0,8).forEach(g=>{tx(g.k,M,y,9);tx(fmt(g.c.kg)+" kg",M+90,y,9,true,null,"right");if(g.c.sep!==null)tx(Math.round(g.c.sep)+" % separado",M+128,y,9,false,null,"right");y+=5.5});y+=5}
 const A=dirAcciones(d);if(A.length){tx("Qué hacer ahora",M,y,13,true);y+=7;A.forEach(a=>{doc.setFont("helvetica","normal");doc.setFontSize(10);const t=doc.splitTextToSize("• "+a[1].replace(/<[^>]+>/g,"").replace(/&laquo;/g,"«").replace(/&raquo;/g,"»").replace(/&amp;/g,"&"),W-2*M);doc.setTextColor(31,26,20);doc.text(t,M,y);y+=t.length*4.8+1.5})}
 const q=dirCalidad(d);tx(`Calidad de los datos: ${q.nota} (${q.s}/100) · ${q.pes} % pesado con báscula. Generado con EcoPunto el ${new Date().toLocaleDateString("es-ES")}.`,M,287,7.5,false,[112,97,76]);
 if(recs.some(r=>String(r.id).startsWith("s")))tx("Incluye datos de demostración.",W-M,287,7.5,true,[180,60,40],"right");
 saveFile("EcoPunto_"+fslug()+"_direccion_"+d.p+".pdf",doc.output("blob"))}
function dirCsv12(){const M=dirMeses(12),h=["mes","kg","separado_kg","resto_kg","tasa_separacion_pct","co2e_evitado_kg","ahorro_estimado_eur","recogidas"];
 saveFile("EcoPunto_"+fslug()+"_12_meses.csv",[h.join(",")].concat(M.map(x=>[isoD(x.a).slice(0,7),x.kg.toFixed(1),x.rec.toFixed(1),x.resto.toFixed(1),x.sep===null?"":x.sep.toFixed(1),x.co2.toFixed(1),Math.round(x.eur),x.n].join(","))).join("\n"))}
function dirCsvGrupos(){const now=new Date(),ms=[];for(let i=11;i>=0;i--)ms.push(new Date(now.getFullYear(),now.getMonth()-i,1));
 const G=[...new Set((CLASES||[]).concat(recs.map(r=>r.clase).filter(Boolean)))],rows=[[GL.toLowerCase()].concat(ms.map(m=>isoD(m).slice(0,7))).map(csvQ).join(",")];
 G.forEach(g=>rows.push([csvQ(g)].concat(ms.map(m=>{const b=new Date(m.getFullYear(),m.getMonth()+1,1).getTime();return recs.filter(r=>r.clase===g&&r.ts>=m.getTime()&&r.ts<b).reduce((s,r)=>s+r.kg,0).toFixed(1)})).join(",")));
 saveFile("EcoPunto_"+fslug()+"_por_"+norm(GL).replace(/\s+/g,"_")+".csv",rows.join("\n"))}

/* ---------- Widgets nuevos en Inicio ---------- */
const WNEW={dir:["Resumen para dirección","📄","Abrir","Los indicadores del mes frente al anterior, en una tarjeta."],
 valor:["Lo que EcoPunto os ha dado","🏅","","Recogidas, CO2 evitado, ahorro y tiempo ahorrado este mes."],
 tend:["Tendencia","🌱","12 meses","Los kilos de los últimos 6 meses, separados y resto."],
 cumple:["Carpeta de auditoría","🔒","Ver","Lo que tenéis listo para una auditoría y lo que falta."],
 cal:["Calidad de los datos","✓","Ver","Qué fiable es el informe: kilos pesados, días con datos y participación."]};
const WDESC={find:"Busca dónde va cualquier residuo o hazle una foto.",meta:"El objetivo de separación y cómo vais este mes.",quick:"Anota una recogida sin salir de Inicio.",liga:"Clasificación de "+(typeof GP==="string"?GP.toLowerCase():"grupos")+" del mes.",
 part:"Cuántos "+(typeof GP==="string"?GP.toLowerCase():"grupos")+" han anotado este mes.",last:"Las últimas recogidas anotadas.",aten:"Lo que conviene revisar hoy.",reco:"Qué contenedores toca vaciar y cuáles van con retraso.",
 ahorro:"Lo que ahorráis frente a tirarlo todo a resto.",team:"Invita al equipo para que todos sumen.",bins:"Estado de los contenedores con QR.",tip:"Un consejo de reciclaje distinto cada día.",
 app:"Accesos a todo lo que hace la app.",mes:"Resumen del mes en cifras.",inf:"El informe del mes listo para descargar.",inv:"Equipos y RAEE pendientes de borrado o salida.",mapa:"El plano del edificio con cada contenedor."};
(function(){const g=$("#wg");if(!g)return;const s=wState(),nuevos=[];
 Object.keys(WNEW).forEach(k=>{WDEF[k]=[WNEW[k][0],"",WNEW[k][1],WNEW[k][2]];if($(`#wg>.w[data-w="${k}"]`))return;
  const a=document.createElement("article");a.className="w org-only";a.dataset.w=k;a.style.setProperty("--wc",{dir:"var(--azul)",valor:"var(--verde)",tend:"var(--verde)",cumple:"var(--rojo)",cal:"var(--amar)"}[k]);
  a.innerHTML=`<div class="wb" id="w-${k}"></div>`;const h=document.createElement("header");h.className="wh";
  h.innerHTML=`<span class="wi" aria-hidden="true">${WNEW[k][1]}</span><h2>${esc(WNEW[k][0])}</h2>${WNEW[k][2]?`<button type="button" class="wlk" data-wn="${k}">${esc(WNEW[k][2])} <span aria-hidden="true">→</span></button>`:""}<span class="wctl"><button type="button" data-wm="-1" aria-label="Mover antes">‹</button><button type="button" data-wm="1" aria-label="Mover después">›</button><button type="button" data-wx aria-label="Ocultar">×</button></span>`;
  a.prepend(h);g.appendChild(a);nuevos.push(k)});
 try{if(typeof ICO!=="undefined"&&ICO.apply)ICO.apply(g)}catch(e){}
 /* A quien ya usaba la app, los widgets nuevos le aparecen en Personalizar (sin desordenar su Inicio), salvo el de dirección */
 if(!S.get("ep_w38",0)){S.set("ep_w38",1);if(S.get("ep_home",null))["valor","tend","cumple","cal"].forEach(k=>{if(!s.h.includes(k))s.h.push(k)});else ["tend","cumple","cal"].forEach(k=>{if(!s.h.includes(k))s.h.push(k)});wSave()}
 g.addEventListener("click",e=>{const b=e.target.closest("[data-wn]");if(!b)return;const k=b.dataset.wn;if(k==="cumple"){cpIr();return}tab(3);setView(k==="cumple"||k==="cal"||k==="dir"||k==="tend"?"dir":"res");
  if(k!=="dir")setTimeout(()=>{const t=$({cumple:"#dircum",cal:"#dircal",tend:"#dirtr"}[k]);if(t)t.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"})},350)})})();
function wDir(){const b=$("#w-dir");if(!b)return;const d=dirData(dirMes()),c=d.c,p=d.pr;
 b.innerHTML=`<div class="wdk">${[["kg",fmt(c.kg),dirDelta(c.kg,p.kg,false,false,true)],["separación",c.sep===null?"—":Math.round(c.sep)+" %",dirDelta(c.sep,p.sep,true)],["kg CO2e",fmt(c.co2),dirDelta(c.co2,p.co2)],["ahorro",dirEur(c.eur),dirDelta(c.eur,p.eur)]].map(x=>`<div><b>${x[1]}</b><small>${x[0]}</small>${x[2]}</div>`).join("")}</div><p class="wsub">${d.p==="pmes"?"Datos del mes anterior: este mes aún no hay recogidas.":"Frente a los mismos días del mes anterior."}</p>`}
function wValor(){const b=$("#w-valor");if(!b)return;const d=dirData("mes"),c=d.c,mins=Math.round(c.n*2+(c.n?45:0));/* ~2 min por recogida en hoja de cálculo + ~45 min de informe mensual */
 b.innerHTML=`<ul class="wval"><li><b>${c.n}</b><span>recogidas registradas con fecha, ${esc(GL.toLowerCase())} y zona</span></li><li><b>${fmt(c.co2)} kg</b><span>de CO2e evitado, listos para la memoria ESG</span></li><li><b>${dirEur(c.eur)}</b><span>de ahorro estimado</span></li><li><b>${mins>=60?fmt(mins/60)+" h":mins+" min"}</b><span>de hojas de cálculo e informes que no habéis tenido que hacer</span></li></ul>`}
function wTend(){const b=$("#w-tend");if(!b)return;const M=dirMeses(6),mx=Math.max(1,...M.map(x=>x.kg));
 b.innerHTML=`<div class="dirtr dirtr6" role="img" aria-label="Kilos de los últimos 6 meses: ${M.map(x=>x.lab+" "+fmt(x.kg)+" kg").join(", ")}">${M.map(x=>`<div class="dirm"><span class="dirv">${kgCorto(x.kg,mx)}</span><i style="--k:${(x.kg/mx).toFixed(3)}"><s style="--r:${x.kg?x.resto/x.kg*100:0}%"></s></i><small>${esc(x.lab)}</small></div>`).join("")}</div>`}
function wCal(){const b=$("#w-cal");if(!b)return;const q=dirCalidad(dirData("mes"));
 b.innerHTML=`<div class="dircal"><b class="n${q.nota}">${q.nota}</b><div><p><b>${q.s}/100</b></p><ul><li>${q.pes} % pesado</li><li>${q.dias} días con datos</li><li>${q.grp}/${q.G} ${esc(GP.toLowerCase())}</li></ul></div></div>`}
{const wr=wRender;wRender=function(){const r=wr.apply(this,arguments);try{wDir();wValor();wTend();wCumple();wCal()}catch(e){}return r};try{wDir();wValor();wTend();wCumple();wCal()}catch(e){}}

/* ---------- Personalizar: vistas preparadas y catálogo con descripción ---------- */
const WPRE=[["op","Operación diaria","Para quien anota y vacía",["quick","find","reco","bins","last","aten","mapa","team"]],
 ["dir","Para dirección","Cifras, retorno y tendencia",["dir","valor","tend","meta","liga","part","ahorro","cumple","aten"]],
 ["sos","Sostenibilidad","ESG, cumplimiento y calidad",["dir","tend","cumple","cal","mes","meta","inf","inv","ahorro"]],
 ["all","Todo","Todos los widgets a la vista",null]];
function wPreset(id){const p=WPRE.find(x=>x[0]===id);if(!p)return;const ids=wIds(),L=p[3]?p[3].filter(k=>ids.includes(k)):ids;
 WST.o=L.concat(ids.filter(k=>!L.includes(k)));WST.h=p[3]?ids.filter(k=>!L.includes(k)):[];WST.pre=id;wSave();
 try{Object.keys(TBP).forEach(k=>{if(k.indexOf("ini")===0)delete TBP[k]});tbSave()}catch(e){}
 wLayout();try{wRender()}catch(e){}toast("Vista «"+p[1]+"» aplicada. Puedes seguir moviendo y ocultando widgets.")}
{const wl=wLayout;wLayout=function(){const r=wl.apply(this,arguments);try{wTray()}catch(e){}return r}}
function wTray(){const t=$("#wtrc");if(!t)return;
 t.querySelectorAll("[data-wa]").forEach(b=>{const k=b.dataset.wa,d=WNEW[k]?WNEW[k][3]:WDESC[k];if(d&&!b.querySelector("small")){b.classList.add("wcat");b.title=d;const s=document.createElement("small");s.textContent=d;b.appendChild(s)}});
 let p=$("#wpre");if(!p){p=document.createElement("div");p.id="wpre";p.className="wpre";p.setAttribute("role","group");p.setAttribute("aria-label","Vistas preparadas");
  p.innerHTML=`<p class="wpreh">Vistas preparadas</p><div class="wprel">${WPRE.map(x=>`<button type="button" class="wprb" data-wp="${x[0]}"><b>${esc(x[1])}</b><small>${esc(x[2])}</small></button>`).join("")}</div><p class="wpreh">Widgets ocultos</p>`;
  t.before(p);p.addEventListener("click",e=>{const b=e.target.closest("[data-wp]");if(b)wPreset(b.dataset.wp)})}
 const cur=wState().pre;p.querySelectorAll("[data-wp]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.wp===cur)))}
try{wLayout()}catch(e){}

/* ---------- Menús ---------- */
/* Barra lateral (escritorio): las vistas de Balance a un clic */
(function(){const side=$(".side");if(!side)return;const bal=side.querySelector('[data-t="3"]');if(!bal||$("#sbsub"))return;
 const L=[["dir","Para dirección"],["res","Resumen"],["inf","Informe"],["esg","ESG"],["ges","Gestores"]].filter(([v])=>$(`#p4 .subtabs [data-v="${v}"]`));
 const n=document.createElement("div");n.id="sbsub";n.className="sbsub org-only";n.setAttribute("role","group");n.setAttribute("aria-label","Vistas de Balance");
 n.innerHTML=L.map(([v,l])=>`<button type="button" data-sv="${v}">${esc(l)}</button>`).join("");bal.after(n);
 n.addEventListener("click",e=>{const b=e.target.closest("[data-sv]");if(!b)return;tab(3);setView(b.dataset.sv)});
 const mark=()=>{const v=$("#p4").dataset.v,on=curTab===3;n.querySelectorAll("[data-sv]").forEach(b=>{const o=on&&b.dataset.sv===v;b.classList.toggle("sbon",o);if(o)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")})};
 new MutationObserver(mark).observe($("#p4"),{attributes:true,attributeFilter:["data-v","class"]});mark()})();
/* Ctrl+K y «Más» en el móvil */
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(!Array.isArray(A))return A;
 A.unshift(["Resumen para dirección","direccion dirección ejecutivo resumen comite comité kpi indicadores retorno coste",()=>{tab(3);setView("dir")}]);
 A.push(["Cumplimiento de residuos","cumplimiento ley 7/2022 legal peligrosos memoria",()=>{tab(3);setView("dir");setTimeout(()=>{const t=$("#dircum");if(t)t.scrollIntoView({block:"center"})},350)}],
  ["Coste y retorno","coste retorno roi factura gestor cuota ahorro",()=>{tab(3);setView("dir");setTimeout(()=>{const t=$("#dircost");if(t)t.scrollIntoView({block:"center"})},350)}],
  ["Vista de Inicio para dirección","vista widgets dirección personalizar inicio",()=>{tab(0);wPreset("dir")}]);return A}}
try{if(typeof mvLinks==="function"){const ml=mvLinks;mvLinks=function(){return ml.apply(this,arguments).map(a=>a[1]==="Resumen para dirección"?["doc",a[1],a[2]]:a[1]==="Cumplimiento de residuos"?["leaf",a[1],a[2]]:a)}}}catch(e){}
/* Atajo D: Dirección */
if(typeof ATJ!=="undefined"&&Array.isArray(ATJ))ATJ.splice(ATJ.length-1,0,["D","Resumen para dirección"]);
document.addEventListener("keydown",e=>{if(typeof atjOcupado!=="function"||atjOcupado(e))return;if(e.key==="d"||e.key==="D"){e.preventDefault();tab(3);setView("dir")}});

/* ---------- Cierre de mes ---------- */
function cierreMes(){const now=new Date(),old=$("#cierre");if(old)old.remove();if(now.getDate()>7)return;
 const a=new Date(now.getFullYear(),now.getMonth()-1,1),b=new Date(now.getFullYear(),now.getMonth(),1),key=isoD(a).slice(0,7);if(S.get("ep_cierre","")===key)return;
 const c=dirCalc(dirIn(a.getTime(),b.getTime()));if(!c.n)return;const mes=a.toLocaleDateString("es-ES",{month:"long"});
 const el=document.createElement("section");el.id="cierre";el.className="cierre org-only";el.setAttribute("aria-labelledby","cierreh");
 el.innerHTML=`<div><h2 id="cierreh">Cierre de ${esc(mes)}</h2><p><b>${fmt(c.kg)} kg</b> · separación del <b>${Math.round(c.sep)} %</b> (objetivo, ${dirBiz().sepm} %) · <b>${fmt(c.co2)} kg</b> de CO2e evitado · ${dirEur(c.eur)} de ahorro estimado.</p></div>
 <div class="cierreb"><button type="button" class="btn" id="cierrepdf">Informe de ${esc(mes)}</button><button type="button" class="btn ghost" id="cierredir">Ver el resumen para dirección</button><button type="button" class="x" id="cierrex" aria-label="Cerrar el cierre de ${esc(mes)}">×</button></div>`;
 const g=$("#wg");if(!g)return;g.before(el);
 $("#cierrex").onclick=()=>{S.set("ep_cierre",key);el.remove()};
 $("#cierredir").onclick=()=>{DIRPER="pmes";S.set("ep_dirp",DIRPER);tab(3);setView("dir")};
 $("#cierrepdf").onclick=()=>{tab(3);setView("inf");const s=$("#mper");if(s){s.value="pmes";s.dispatchEvent(new Event("change"))}setTimeout(()=>{const p=$("#dpdf");if(p)p.click()},300)}}
{const h0=home;home=function(){const r=h0.apply(this,arguments);try{cierreMes()}catch(e){}return r};try{cierreMes()}catch(e){}}
