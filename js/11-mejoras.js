/* =====================================================================
   v5.2 · Sin barras de desplazamiento en ordenador: los widgets crecen,
   las listas largas van por páginas y los desplegables se abren encima.
   Utilidades de empresa: entregas a gestor, próximas recogidas, ahorro.
   ===================================================================== */
const FITL=["#rl","#ilist","#lg","#bt","#bz","#bc2","#dout .steps","#gl","#pv .pl"];
let fitBusy=false,fitT=0;
function fitList(L){if(!L)return;const card=L.closest(".box,.w,.rcol,.cols>*");if(!card)return;
 const its=[...L.children].filter(x=>!x.classList.contains("lpg"));let pg=L.nextElementSibling&&L.nextElementSibling.classList.contains("lpg")?L.nextElementSibling:null;
 its.forEach(x=>x.style.display="");if(pg)pg.hidden=true;
 if(!boardOn()||!L.offsetParent||its.length<2)return;
 if(card.scrollHeight<=card.clientHeight+2){L._pages=null;return}
 if(!pg){pg=document.createElement("div");pg.className="lpg";pg.innerHTML=`<button type="button" data-d="-1" aria-label="Anteriores">‹</button><span></span><button type="button" data-d="1" aria-label="Siguientes">›</button>`;L.after(pg);
  pg.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!L._pages)return;L._p=Math.max(0,Math.min(L._pages.length-1,(L._p||0)+ +b.dataset.d));fitShow(L,pg,1)})}
 pg.hidden=false;const avail=card.clientHeight-(card.scrollHeight-L.offsetHeight)-4;
 const tops=its.map(x=>x.getBoundingClientRect()),base=L.getBoundingClientRect().top,pages=[];let cur=[],start=0;
 its.forEach((x,i)=>{const bottom=tops[i].bottom-base;if(cur.length&&bottom-start>avail){pages.push(cur);cur=[];start=tops[i].top-base}cur.push(x)});if(cur.length)pages.push(cur);
 L._pages=pages;const op=its.findIndex(x=>x.open);if(op>=0)L._p=pages.findIndex(p=>p.includes(its[op]));if(!(L._p>=0)||L._p>=pages.length)L._p=0;fitShow(L,pg,0)}
function fitShow(L,pg,anim){const P=L._pages;P.forEach((p,i)=>p.forEach(x=>x.style.display=i===L._p?"":"none"));pg.querySelector("span").textContent=(L._p+1)+" / "+P.length;
 pg.querySelector('[data-d="-1"]').disabled=L._p===0;pg.querySelector('[data-d="1"]').disabled=L._p===P.length-1;
 if(anim&&!calm)P[L._p].forEach((x,i)=>x.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:300,delay:i*25,easing:"ease-out",fill:"backwards"}))}
const FITC="#p4 .dash>.box,#p4 .dash>.stats,#p3 .cols>.box,#p3 .rcol,#p2 [data-ev=dia]>.cols>*,#p2 [data-ev=inv]>.cols>*,#p2 [data-ev=inv]>.box";
function fitScale(card,min){if(card.querySelector("#ilist,#rl,#gl"))return;const ch=[...card.children].filter(c=>!c.classList.contains("lpg"));ch.forEach(c=>c.style.zoom="");if(!boardOn()||!card.offsetParent)return;let f=1;while(card.scrollHeight>card.clientHeight+2&&f>(min||.8)){f=Math.round((f-.04)*100)/100;ch.forEach(c=>c.style.zoom=f)}}
function fitAll(){if(fitBusy)return;fitBusy=true;try{FITL.forEach(s=>$$(s).forEach(L=>{[...L.children].forEach(x=>{if(!x.classList.contains("lpg"))x.style.display=""});const pg=L.nextElementSibling;if(pg&&pg.classList.contains("lpg"))pg.hidden=true}));
 $$(FITC).forEach(c=>fitScale(c));FITL.forEach(s=>$$(s).forEach(fitList))}finally{fitBusy=false;fitMO&&fitMO.takeRecords()}}
const fitSoonL=()=>{clearTimeout(fitT);fitT=setTimeout(fitAll,70)};
var fitMO=null;try{fitMO=new MutationObserver(ms=>{if(fitBusy)return;if(ms.some(m=>!(m.target.closest&&m.target.closest(".lpg,#wg,.ic"))))fitSoonL()});fitMO.observe($("#main"),{childList:true,subtree:true})}catch(e){}
window.addEventListener("resize",fitSoonL);
$("#main").addEventListener("toggle",e=>{const d=e.target;if(!(d instanceof HTMLDetailsElement))return;
 if(d.open&&boardOn()&&d.matches("#co2b details,#rest,.dash details,#w-co2 details")&&!d.closest(".fitm")){const card=d.closest(".box,.w");if(card&&card.scrollHeight>card.clientHeight+2)fitModal(d)}else fitSoonL()},true);
/* Un desplegable que no cabe se abre en una ventana encima y vuelve a su sitio al cerrar */
function fitModal(d){const ov=document.createElement("div");ov.className="fitm";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");
 const sm=d.querySelector("summary"),kids=[...d.childNodes].filter(n=>n!==sm);ov.innerHTML=`<div class="fitc"><div class="top"><h2>${esc(sm?sm.textContent:"")}</h2><button type="button" class="cl" aria-label="Cerrar">×</button></div><div class="fitb"></div></div>`;
 const b=ov.querySelector(".fitb");kids.forEach(n=>b.appendChild(n));document.body.appendChild(ov);
 const close=()=>{kids.forEach(n=>d.appendChild(n));d.open=false;ov.remove();document.removeEventListener("keydown",k)},k=e=>{if(e.key==="Escape")close()};
 ov.querySelector(".cl").onclick=close;ov.addEventListener("click",e=>{if(e.target===ov)close()});document.addEventListener("keydown",k);setTimeout(()=>{if(ov.contains(document.activeElement))return;const f=b.querySelector("input,button,select");(f||ov.querySelector(".cl")).focus()},30)}
/* ---------- Empresa: entregas a gestor autorizado ---------- */
let GES=S.get("ep_ges",[]);if(!Array.isArray(GES))GES=[];
const BIZ0={pers:0,tasa:0.1,reu:60};let BIZ=Object.assign({},BIZ0,S.get("ep_biz",{}));
function gesInit(){if(!$("#gform")||$("#gform").dataset.ok)return;$("#gform").dataset.ok=1;
 $("#gt").innerHTML=gtOpts($("#gt").value);$("#gf").value=isoD();
 $("#gadd").onclick=()=>{const kg=parseFloat($("#gk").value.replace(",",".")),g=$("#gg").value.trim(),f=$("#gf").value,e=$("#gerr");
  if(!f||!(kg>0)||!g){e.textContent="Pon la fecha, los kilos y el nombre del gestor.";return}e.textContent="";
  GES.unshift({id:"g"+Date.now(),f,t:$("#gt").value,kg,g:g.slice(0,80),n:$("#gn").value.trim().slice(0,40),o:$("#go").value.trim().slice(0,120)});S.set("ep_gg",g);S.set("ep_ges",GES);
  $("#gk").value="";$("#gn").value="";$("#go").value="";fx($("#gadd"));toast("✓ Entrega registrada");gesRender()};
 $("#gg").value=S.get("ep_gg","");
 $("#gcsv").onclick=()=>{const rows=[["Fecha","Residuo","Kg","Gestor","Documento","Observaciones"]].concat(GES.map(x=>[x.f,T[x.t]?T[x.t].n:x.t,String(x.kg).replace(".",","),x.g,x.n,x.o]));
  const csv="﻿"+rows.map(r=>r.map(csvQ).join(";")).join("\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="entregas-gestor.csv";a.click()};
 ["bpers","btasa","breu"].forEach(id=>{const el=$("#"+id),k={bpers:"pers",btasa:"tasa",breu:"reu"}[id];el.value=BIZ[k]||"";el.onchange=()=>{const v=parseFloat(el.value.replace(",","."));BIZ[k]=v>=0?v:BIZ0[k];S.set("ep_biz",BIZ);home();bizRender()}})}
/* v50 · Las entregas más recientes primero, y solo unas pocas a la vista: con un año de datos la lista ocupaba nueve pantallas */
let GESV=false;const gesN=()=>innerWidth>=900?14:8;
function gesRender(){gesInit();const l=$("#gl");if(!l)return;const tot={};GES.forEach(x=>tot[x.t]=(tot[x.t]||0)+x.kg);const GO=GES.slice().sort((a,b)=>String(b.f).localeCompare(String(a.f)));
 l.innerHTML=GO.slice(0,GESV?1e6:gesN()).map(x=>`<div class="rec"><span aria-hidden="true">${T[x.t]?T[x.t].e:"🗑️"}</span><span>${esc(T[x.t]?T[x.t].n:x.t)} · ${fmt(x.kg)} kg<small>${new Date(x.f).toLocaleDateString("es-ES")} · ${esc(x.g)}${x.n?" · doc. "+esc(x.n):""}${x.s&&sdNom(x.s)?" · "+esc(sdNom(x.s)):""}</small></span><button type="button" class="x" data-gid="${esc(x.id)}" aria-label="Borrar entrega">×</button></div>`).join("")||'<p class="empty">Aún no hay entregas. Registra aquí cada retirada de un gestor autorizado (RAEE, tóner, pilas, químicos…) con su documento.</p>';
 if(GO.length>gesN()){l.insertAdjacentHTML("beforeend",`<button type="button" class="btn ghost" id="glm">${GESV?"Ver solo las últimas":`Ver todas las entregas (${GO.length})`}</button>`);
  $("#glm").onclick=()=>{GESV=!GESV;gesRender();try{tbSoon(30)}catch(e){}const b=$("#glm");if(b)b.focus({preventScroll:GESV})}}
 $$("#gl [data-gid]").forEach(b=>b.onclick=async()=>{if(!(await askPin("Escribe el PIN para borrar la entrega.")))return;GES=GES.filter(x=>x.id!==b.dataset.gid);S.set("ep_ges",GES);gesRender()});
 $("#gsum").innerHTML=Object.keys(tot).length?Object.entries(tot).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="gch" style="--c:${T[k]?T[k].c:"#777"}">${esc(T[k]?T[k].n:k)} <b>${fmt(v)} kg</b></span>`).join(""):"";bizRender()}
function bizCalc(L){L=L||recs;const rec=L.filter(r=>r.tipo!=="resto").reduce((a,r)=>a+r.kg,0),reu=L.filter(r=>r.tipo==="electronica"&&r.reuse).reduce((a,r)=>a+r.kg,0);return{eur:rec*BIZ.tasa+reu*BIZ.reu,rec,reu}}
function bizRender(){const b=$("#bizk");if(!b)return;const n=new Date(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),m=bizCalc(recs.filter(r=>r.ts>=M0)),t=bizCalc(),s=stats();
 b.innerHTML=`<div class="stat"><b>${Math.round(m.eur).toLocaleString("es-ES")} €</b><small>ahorro estimado este mes</small></div><div class="stat"><b>${Math.round(t.eur).toLocaleString("es-ES")} €</b><small>ahorro estimado total</small></div>${BIZ.pers>0?`<div class="stat"><b>${fmt(s.mes/BIZ.pers)} kg</b><small>por persona este mes</small></div><div class="stat"><b>${fmt(s.co2/BIZ.pers)} kg</b><small>CO2 evitado por persona</small></div>`:""}`}
/* Widgets de empresa: próximas recogidas y ahorro */
const FRQ={Diaria:1,Semanal:7,Quincenal:14,Mensual:30};
/* ---------- v48 · Ritmo real de recogida ----------
   Antes, un residuo «diario» sin recoger desde el viernes salía atrasado cada lunes. Ahora:
   · los días que la organización no abre no cuentan (Ajustes, o se deduce de los registros);
   · con dos o más días anotados, el plazo es el ritmo real si es más largo que la frecuencia teórica. */
let DIASQ={k:"",v:5};
function diasAb(){if(CFG.dias)return CFG.dias;const k=recs.length+":"+(recs[0]?recs[0].ts:0)+":"+Math.floor(Date.now()/36e5);if(DIASQ.k===k)return DIASQ.v;
 const d0=Date.now()-60*DAY,ds={},w=[0,0,0,0,0,0,0];recs.forEach(r=>{if(r.ts>=d0)ds[isoD(r.ts)]=new Date(r.ts).getDay()});Object.values(ds).forEach(x=>w[x]++);
 /* Hasta que pasa el primer fin de semana, lo normal del sector; después, lo que digan los registros */
 const t0=recs.reduce((a,r)=>r.ts>=d0?Math.min(a,r.ts):a,Date.now()),sm=Math.floor(Math.round((new Date().setHours(12)-new Date(t0).setHours(12))/DAY)/7),min=sm>=3?2:1;
 DIASQ={k,v:sm<1?({hosteleria:7,tienda:6}[CFG.sec]||(w[0]?7:w[6]?6:5)):w[0]>=min?7:w[6]>=min?6:5};return DIASQ.v}
/* v49 · Días de cierre entre semana (bares que cierran los lunes, heladerías de fin de semana): si en las últimas
   semanas anotadas un día no tiene ninguna recogida, cuenta como cerrado. Hacen falta dos semanas de datos. */
let CERQ={k:"",v:new Set()};
function diasCer(){const k=recs.length+":"+(recs[0]?recs[0].ts:0)+":"+CFG.dias;if(CERQ.k===k)return CERQ.v;const v=new Set();
 if(!CFG.dias&&recs.length>5){let a=Infinity,z=0;recs.forEach(r=>{if(r.ts<a)a=r.ts;if(r.ts>z)z=r.ts});a=Math.max(a,z-28*DAY);
  if(z-a>=13*DAY){const w=Array(7).fill(0);recs.forEach(r=>{if(r.ts>=a)w[new Date(r.ts).getDay()]++});w.forEach((x,i)=>{if(!x)v.add(i)})}}
 CERQ={k,v};return v}
const cierra=(ms,n)=>{const x=new Date(ms).getDay();return (n<7&&(x===0||(n<6&&x===6)))||(n<9&&diasCer().has(x))};/* n=9: días de calendario, para lo semanal o más */
/* Días abiertos entre dos momentos: fuera las horas de los días cerrados */
function diasHab(a,b,n){n=n||diasAb();let t=(b-a)/DAY;if(n>=9||(n===7&&!diasCer().size)||t<=0)return Math.max(0,t);if(t>400)return t*n/7;
 let s=a;while(s<b){const d=new Date(s),e=Math.min(b,new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime());if(cierra(s,n))t-=(e-s)/DAY;s=e}return Math.max(0,t)}
/* L = registros de un residuo o contenedor · f = frecuencia teórica en días → {last,el,ev} */
function ritmo(L,f,fijo){const n=f<7?diasAb():9;if(!L.length)return{last:0,el:0,ev:f,n:0};
 const ds=[...new Set(L.map(r=>isoD(r.ts)))].sort().slice(-13),last=L.reduce((a,r)=>Math.max(a,r.ts),0);let ev=f;
 if(!fijo&&ds.length>=2){const m=x=>new Date(x+"T12:00:00").getTime(),g=ds.slice(1).map((x,i)=>diasHab(m(ds[i]),m(x),n)).sort((a,b)=>a-b);ev=Math.min(f*4,Math.max(f,g[g.length>>1]))}
 return{last,el:diasHab(last,Date.now(),n),ev,n:ds.length}}
/* Un solo día anotado no marca un ritmo: se espera el triple, y lo ocasional (una caja de electrónica) no se reclama */
const tarde=(r,x)=>r.last>0&&(r.n>1||(r.ev<14&&r.el>r.ev*3))&&r.el>Math.max(r.ev*(x||1.15),r.ev+.5);
const ritTipo=k=>ritmo(recs.filter(r=>r.tipo===k),FRQ[T[k].f]);
/* Momento en que vencerá (para el aviso en segundo plano) */
function vence(r,f){const n=f<7?diasAb():9;let t=r.last,q=r.ev*DAY;for(let i=0;i<800&&q>0;i++){const d=new Date(t),e=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime(),h=e-t;if(cierra(t,n)){t=e;continue}if(h>=q)return t+q;q-=h;t=e}return t}
function wReco(){const b=$("#w-reco");if(!b)return;const now=Date.now(),A=TON.filter(k=>FRQ[T[k].f]).map(k=>{const R0=ritTipo(k),last=R0.last,due=last?vence(R0,FRQ[T[k].f]):0;return{k,last,due,d:!last?-999:tarde(R0)?Math.min(-1,Math.ceil((due-now)/DAY)):Math.max(0,Math.ceil((due-now)/DAY))}}),
 L=(A.some(x=>x.last)?A.filter(x=>x.last):A).sort((a,b)=>a.d-b.d).slice(0,5);/* v50 · lo que no se genera (tóner en un restaurante) no sale en rojo como «Sin registros» */
 b.innerHTML=`<ul class="wrc">${L.map(x=>`<li style="--c:${T[x.k].c}"><span class="dot" aria-hidden="true">${T[x.k].e}</span><span><b>${esc(T[x.k].n)}</b><small>${esc(T[x.k].f)} · ${esc(T[x.k].r)}</small></span><em class="${x.d<0?"late":x.d===0?"today":""}">${!x.last?"Sin registros":x.d<0?"Atrasada "+(-x.d)+" d":x.d===0?"Hoy":x.d===1?"Mañana":"En "+x.d+" d"}</em></li>`).join("")}</ul>`}
function wAhorro(){const b=$("#w-ahorro");if(!b)return;const n=new Date(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),m=bizCalc(recs.filter(r=>r.ts>=M0)),t=bizCalc(),s=stats();
 b.innerHTML=`<div class="wn big">${Math.round(m.eur).toLocaleString("es-ES")}<small> € este mes</small></div><p class="wsub">${Math.round(t.eur).toLocaleString("es-ES")} € en total: residuos que no pagan como resto y equipos reutilizados en vez de comprados.</p>${BIZ.pers>0?`<p class="wsub"><b>${fmt(s.mes/BIZ.pers)} kg</b> por persona este mes</p>`:`<button type="button" class="wmini" id="wbz">Ajustar cifras de la empresa</button>`}`;
 const z=$("#wbz");if(z)z.onclick=()=>{tab(3);setView("ges")}}
/* =====================================================================
   v5.3 · La app gira en torno a anotar: widget protagonista, botón
   "+ Anotar" siempre a mano y fondo propio en modo organización
   ===================================================================== */
const ORGM=true;
function qToday(){const d0=new Date();d0.setHours(0,0,0,0);const L=recs.filter(r=>r.ts>=d0.getTime());return{n:L.length,kg:L.reduce((a,r)=>a+r.kg,0)}}
function qBuild(b){if(!b)return;if(!WQK||!TON.includes(WQK.t))WQK={t:TON.includes(R.t)?R.t:TON[0]};
 if(!b.dataset.ok){b.dataset.ok=1;
  b.innerHTML=`<div class="qtd"><span class="qtn2"></span><span class="qtk"></span></div>
  <div class="qt" role="radiogroup" aria-label="¿Qué has recogido?">${TON.map(k=>`<button type="button" role="radio" data-k="${k}" style="--c:${T[k].c}" aria-label="${esc(T[k].n)}"><span class="qti" aria-hidden="true">${T[k].e}</span><small>${esc(T[k].n.split(/ y | \(| de cocina| usad/)[0])}</small></button>`).join("")}</div>
  <div class="qkw"><div class="qkr"><button type="button" class="kb" data-qd="-0.5" aria-label="Medio kilo menos">−</button><label class="qkin"><input class="qkg" type="text" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Kilos"><span>kg</span></label><button type="button" class="kb" data-qd="0.5" aria-label="Medio kilo más">+</button></div>
  <div class="qps">${[0.5,1,2,5,10].map(v=>`<button type="button" data-qp="${v}">${fmt(v)}</button>`).join("")}</div></div>
  <div class="qbg"><span class="qbl">Sin báscula, por bolsas:</span><div class="qbs"></div></div>
  <div class="qre" hidden><span id="${b.id||"q"}rel">¿Qué va a pasar con la electrónica?</span><div class="qreb" role="radiogroup" aria-labelledby="${b.id||"q"}rel"><button type="button" role="radio" data-re="0">Se recicla</button><button type="button" role="radio" data-re="1">Se reutiliza o repara</button></div></div>
  ${(`<div class="qsel"><label><span class="qgl"></span><select class="qg"></select></label><label><span>Zona</span><select class="qz"></select></label></div>`)}
  <div class="qact"><button type="button" class="btn qsv"><span>Guardar registro</span></button>${(`<button type="button" class="qqr" aria-label="Escanear el QR del contenedor"><span aria-hidden="true">🔳</span></button>`)}</div><div class="qrec" aria-live="polite"></div>`;
  b.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;const i=b.querySelector(".qkg");
   if(x.dataset.re){WQK.re=x.dataset.re==="1";$$(".qform").forEach(qSync);return}
   if(x.dataset.qb){/* v49 · suma el peso estimado de una bolsa, un cubo o una unidad */
     const v=WQK.est?parseFloat(i.value.replace(",","."))||0:0;i.value=String(Math.round((v+ +x.dataset.qb)*10)/10).replace(".",",");WQK.est=true;i.classList.remove("bad");vib(6);return}
   if(x.dataset.k){if(WQK.est){i.value="";WQK.est=false}WQK.t=x.dataset.k;WQK.re=false;$$(".qform").forEach(qSync);vib(6);return}
   if(x.dataset.qp){WQK.est=false;i.value=String(x.dataset.qp).replace(".",",");i.classList.remove("bad");return}
   if(x.dataset.qd){WQK.est=false;const v=parseFloat(i.value.replace(",","."));i.value=String(Math.max(.5,Math.round(((isNaN(v)?0:v)+ +x.dataset.qd)*10)/10)).replace(".",",");return}
   if(x.classList.contains("qsv"))qSave2(b);if(x.classList.contains("qqr")){qlClose();$("#rsc").click()}});
  b.querySelector(".qkg").addEventListener("input",()=>{WQK.est=false});
  b.querySelector(".qkg").addEventListener("keydown",e=>{if(e.key==="Enter")qSave2(b)});
  b.addEventListener("change",e=>{if(e.target.classList.contains("qg")){R.c=e.target.value;S.set("ep_rc",R.c)}if(e.target.classList.contains("qz")){R.z=e.target.value;S.set("ep_rz",R.z)}$$(".qform").forEach(qSync)})}
 b.classList.add("qform");qSync(b)}
/* v49 · Pesos orientativos para quien no tiene báscula: kilos por litro de 13-anotar-qr.js (o los calibrados en Ajustes).
   SUPOSICIÓN: un palé europeo pesa unos 25 kg y un neumático de coche, unos 8 kg y un saco de obra, unos 25 kg. */
const QUN={madera:[["Palé",25]],neumaticos:[["Neumático",8]],escombros:[["Saco de obra",25]],aceite:[["Garrafa 5 L",4.5],["Bidón 25 L",22.5]],pilas:[],metal:[],electronica:[],toner:[],bombillas:[],quimicos:[],voluminosos:[],sanitario:[]};
lerEach((k,d)=>{QUN[k]=d.u});
/* v50 · Las unidades (un neumático, un filtro) también siguen lo que se ajuste en Ajustes o con los kilos del gestor */
function qBolsas(t){const m=kgL(t)/(DENS[t]||.1);return QUN[t]?QUN[t].map(([n,k])=>[n,m===1?k:r1(k*m)]):[["Bolsa 30 L",30],["Saco 100 L",100],["Cubo 240 L",240]].map(([n,l])=>[n,r1(l*kgL(t))])}
function qSync(b){const bg=b.querySelector(".qbg");if(bg){const B=typeof r1==="function"?qBolsas(WQK.t):[];bg.hidden=!B.length;bg.querySelector(".qbl").textContent=QUN[WQK.t]?"Sin báscula:":"Sin báscula, por bolsas:";
  bg.querySelector(".qbs").innerHTML=B.map(([n,k])=>`<button type="button" data-qb="${k}">+ ${n}<small>≈ ${fmt(k)} kg</small></button>`).join("")}
 const Z=zonasV();if(!Z.includes(R.z)&&Z.length)R.z=Z[0];const qs=b.querySelector(".qsel");if(qs){const g1=CLASES.length<2,z1=Z.length<2;qs.hidden=g1&&z1;qs.children[0].hidden=g1;qs.children[1].hidden=z1}
 b.querySelectorAll(".qt button").forEach(x=>{const on=x.dataset.k===WQK.t;x.classList.toggle("on",on);x.setAttribute("aria-checked",String(on))});
 const re=b.querySelector(".qre");if(re){re.hidden=WQK.t!=="electronica";re.querySelectorAll("[data-re]").forEach(x=>{const on=(x.dataset.re==="1")===!!WQK.re;x.classList.toggle("on",on);x.setAttribute("aria-checked",String(on))})}
 const g=b.querySelector(".qg"),z=b.querySelector(".qz");if(g){g.innerHTML=CLASES.map(c=>`<option${c===R.c?" selected":""}>${esc(c)}</option>`).join("");b.querySelector(".qgl").textContent=GL}
 if(z)z.innerHTML=Z.map(c=>`<option value="${esc(c)}"${c===R.z?" selected":""}>${esc(zonaC(c))}</option>`).join("");
 const t=qToday();b.querySelector(".qtn2").innerHTML=`<b>${t.n}</b> ${t.n===1?"registro":"registros"} hoy`;b.querySelector(".qtk").innerHTML=`<b>${fmt(t.kg)}</b> kg`;
 const L=recs.slice(0,3),qr=b.querySelector(".qrec");if(qr)qr.innerHTML=L.length?`<span class="qrh">Últimos</span>`+L.map(r=>`<span class="qri" style="--c:${(T[r.tipo]||T.resto).c}"><i aria-hidden="true"></i><b>${fmt(r.kg)} kg</b> ${esc((T[r.tipo]||{n:r.tipo}).n.split(/ y | \(| de cocina| usad/)[0])}<small>${qAgo(r.ts)}</small></span>`).join(""):`<span class="qrh">Aún no hay registros. ¡Anota el primero!</span>`}
function qAgo(ts){const m=Math.round((Date.now()-ts)/6e4);return m<1?"ahora":m<60?"hace "+m+" min":m<1440?"hace "+Math.round(m/60)+" h":new Date(ts).toLocaleDateString("es",{day:"numeric",month:"short"})}
function qSave2(b){const i=b.querySelector(".qkg"),raw=i.value.trim().replace(",","."),kg=parseFloat(raw);
 if(!/^\d+(\.\d+)?$/.test(raw)||!(kg>0)||kg>10000){i.classList.add("bad");i.closest(".qkr").animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:260,iterations:2});toast("Escribe los kilos, por ejemplo 2,5");i.focus();return}
 i.classList.remove("bad");i.value="";const t=WQK.t,it={id:rid(),ts:Date.now(),clase:R.c,zona:R.z,tipo:t,kg,reuse:t==="electronica"&&!!WQK.re,est:!!WQK.est},sv=b.querySelector(".qsv");fx(sv);
 sv.classList.add("ok");sv.querySelector("span").textContent="✓ Guardado";setTimeout(()=>{sv.classList.remove("ok");sv.querySelector("span").textContent="Guardar registro"},1400);
 const tile=b.querySelector(`.qt [data-k="${t}"]`);if(tile&&!calm)tile.animate([{transform:"translateY(-3px) scale(1)"},{transform:"translateY(-18px) scale(1.18) rotate(-8deg)"},{transform:"translateY(-3px) scale(1)"}],{duration:520,easing:"cubic-bezier(.3,1.5,.5,1)"});
 if(cloud()){cloudAdd(it)}else{recs.unshift(it);saveLocal();rsum();home();const c=co2(it);toast("✓ "+(it.est?"≈ ":"")+fmt(kg)+" kg de "+T[t].n.toLowerCase()+(c>0?" · "+fmt(c)+" kg CO2 evitados":""))}
 WQK.re=false;WQK.est=false;$$(".qform").forEach(qSync);if(b.closest(".qlm"))setTimeout(qlClose,700)}
/* Botón flotante y ventana rápida */
function qlOpen(){let m=$("#qlm");if(!m){m=document.createElement("div");m.id="qlm";m.className="qlm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-labelledby","qlt");
  m.innerHTML=`<div class="qlc"><div class="top"><h2 id="qlt">Anotar</h2><button type="button" class="cl" aria-label="Cerrar">×</button></div><div class="qlb"></div></div>`;document.body.appendChild(m);
  m.querySelector(".cl").onclick=qlClose;m.addEventListener("click",e=>{if(e.target===m)qlClose()});m.addEventListener("keydown",e=>{if(e.key==="Escape")qlClose()})}
 qBuild(m.querySelector(".qlb"));m.hidden=false;document.body.classList.add("qlon");setTimeout(()=>{const i=m.querySelector(".qkg");if(i&&matchMedia("(hover:hover)").matches)i.focus()},60)}
function qlClose(){const m=$("#qlm");if(!m||m.hidden)return;m.hidden=true;document.body.classList.remove("qlon")}
/* El botón flotante «+ Anotar» se quitó (Julen, v12.0.1): Anotar ya está en la barra inferior y en el menú lateral */
/* Fondo con el nombre de la empresa en movimiento */
function orgMarquee(){let m=$("#omq");;const nm=((cloud()?ORG.name:CFG.nombre)||"EcoPunto").replace(/\s*\(demo\)$/,"").toUpperCase();
 if(m&&m.dataset.n===nm)return;if(!m){m=document.createElement("div");m.id="omq";m.className="omq";m.setAttribute("aria-hidden","true");document.body.insertBefore(m,document.body.firstChild)}
 m.dataset.n=nm;const row=Array(8).fill(esc(nm)).join('<i>✦</i>');m.innerHTML=Array.from({length:7},(_,i)=>`<div class="omr${i%2?" rv":""}" style="--d:${150+i*22}s"><span>${row}<i>✦</i></span><span>${row}<i>✦</i></span></div>`).join("")}
go=(function(o){return function(i,f){const r=o(i,f);document.body.dataset.tab=i;return r}})(go);document.body.dataset.tab=typeof curTab=="number"?curTab:0;
(function(){const s=S.get("ep_home",null);if(s&&s.o&&!s.q8){s.q8=1;s.o=["quick"].concat(s.o.filter(k=>k!=="quick"));if(Array.isArray(s.h))s.h=s.h.filter(k=>k!=="quick");S.set("ep_home",s)}})();
/* =====================================================================
   v5.4 · Más widgets que enseñan lo que hace la app e informe renovado
   ===================================================================== */
function wGo(t,v){tab(t);if(v)setTimeout(()=>setView(v),0)}
function wApp(){const b=$("#w-app");if(!b)return;
 const L=[["🔳","Escanear producto","Código de barras o QR del contenedor",()=>openScan("all")],["📷","Foto del objeto","La cámara te dice a qué contenedor va",()=>$("#ph").click()],["💻",("Equipos y RAEE"),("Inventario, borrado seguro y certificado"),()=>wGo(2)],
  ...(([["📄","Informe PDF","Listo para dirección y auditoría",()=>wGo(3,"inf")],["🗑","Gestores","Archivo de entregas y DI",()=>wGo(3,"ges")],["📺","Modo pantalla","Para la tele de la oficina",()=>kioOpen()]]))];
 if(!b.dataset.ok){b.dataset.ok=1;b.innerHTML=`<div class="wapp">${L.map((x,i)=>`<button type="button" data-ai="${i}"><span class="wai" aria-hidden="true">${x[0]}</span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></button>`).join("")}</div>`;
  b.addEventListener("click",e=>{const x=e.target.closest("[data-ai]");if(x){vib(8);L[+x.dataset.ai][3]()}})}}
/* Este mes: une los antiguos «Este mes», «Semana a semana» e «Impacto» en un solo widget */
function wMes(){const b=$("#w-mes");if(!b)return;const n=new Date(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),P0=new Date(n.getFullYear(),n.getMonth()-1,1).getTime();
 const cur=recs.filter(r=>r.ts>=M0),prv=recs.filter(r=>r.ts>=P0&&r.ts<M0),day=n.getDate(),pk=prv.filter(r=>new Date(r.ts).getDate()<=day).reduce((a,r)=>a+r.kg,0);
 const by={};cur.forEach(r=>by[r.tipo]=(by[r.tipo]||0)+r.kg);const tot=cur.reduce((a,r)=>a+r.kg,0),arr=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const dv=pk>0?Math.round((tot/pk-1)*100):null,c2=cur.reduce((a,r)=>a+co2(r),0);
 const w0=wkStart(Date.now()),W=[];for(let i=7;i>=0;i--){const a=w0-i*7*DAY;W.push({a,kg:recs.filter(r=>r.ts>=a&&r.ts<a+7*DAY).reduce((x,r)=>x+r.kg,0)})}const mx=Math.max(1,...W.map(x=>x.kg));
 const wk=`<div class="wkb wmk" aria-label="Kilos por semana, últimas 8 semanas">${W.map((x,i)=>{const dt=new Date(x.a);return `<div class="${i===7?"now":""}" title="Semana del ${dt.getDate()}/${dt.getMonth()+1}: ${fmt(x.kg)} kg"><i style="--h:${Math.max(3,x.kg/mx*100)}%"></i><small>${i===7?"Hoy":dt.getDate()+"/"+(dt.getMonth()+1)}</small></div>`}).join("")}</div>`;
 b.innerHTML=tot>0?`<div class="wmg"><div class="wmc"><div class="wn">${fmt(tot)}<small> kg en ${MES[n.getMonth()]}</small></div>${dv===null?"":`<span class="wdv ${dv>=0?"up":"dn"}">${dv>=0?"▲":"▼"} ${Math.abs(dv)} % vs. ${MES[(n.getMonth()+11)%12]} a estas alturas</span>`}
  <div class="wstk" role="img" aria-label="Reparto por tipo: ${esc(arr.map(([k,v])=>(T[k]||T.resto).n+" "+fmt(v)+" kg").join(", "))}">${arr.map(([k,v])=>`<i style="--c:${(T[k]||T.resto).c};flex:${v}"></i>`).join("")}</div>
  <ul class="wleg">${arr.slice(0,4).map(([k,v])=>`<li><i style="--c:${(T[k]||T.resto).c}"></i>${esc((T[k]||{n:k}).n.split(/ y | \(| de cocina| usad/)[0])}<b>${Math.round(v/tot*100)} %</b></li>`).join("")}</ul></div>
  <div class="wmc"><div class="wmco"><b>${fmt(c2)}</b><small> kg CO<sub>2</sub>e evitados</small></div><div class="weq">${EQV.map(([e,t,f])=>`<div><span aria-hidden="true">${e}</span><b>${fq(c2/f)}</b><small>${esc(t)}</small></div>`).join("")}</div>${wk}</div></div>`
  :`<p class="wempty">Aún no hay kilos este mes. Lo que anotes aparecerá aquí: reparto por tipo, CO2 evitado y las últimas 8 semanas.</p>${wk}`}
function wInf(){const b=$("#w-inf");if(!b)return;const n=new Date(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),L=recs.filter(r=>r.ts>=M0),s=stats(L);
 b.innerHTML=`<div class="wrep"><div class="wrep-h"><b>${("Informe")} de ${MES[n.getMonth()]}</b><small>${esc((meta.centro||CFG.nombre||"Organización"))}</small></div><div class="wrep-k"><span><b>${fmt(s.tot)}</b>kg</span><span><b>${fmt(s.co2)}</b>kg CO2e</span><span><b>${L.length}</b>registros</span></div></div>
 <div class="wrow"><button type="button" class="wmini wpri" id="wipdf">${("Descargar PDF")}</button><button type="button" class="wmini" id="wiver">Ver informe</button></div>`;
 $("#wipdf").onclick=()=>{if(($("#mper")))$("#mper").value="mes";$(("#dpdf")).click()};$("#wiver").onclick=()=>wGo(3,"inf")}
function wInv(){const b=$("#w-inv");if(!b)return;const inn=INV.filter(i=>!i.sal),pend=inn.filter(i=>needW(i)&&!i.bor).length,out=INV.length-inn.length;
 b.innerHTML=`<div class="winv"><span><b>${inn.length}</b>en inventario</span><span class="${pend?"warn":""}"><b>${pend}</b>pendientes de borrar datos</span><span><b>${out}</b>con salida</span></div><button type="button" class="wmini wpri" id="wiadd">${INV.length?"Gestionar equipos":"Registrar el primer equipo"}</button>`;
 $("#wiadd").onclick=()=>wGo(2)}
/* Vista previa del informe con aspecto de documento */
function pvr(){const pe=PER(),s=stats(pe.L),mm=(()=>{let m=monthly(6);while(m.length>2&&!m[0].n)m=m.slice(1);return m})(),mx=Math.max(1,...mm.map(x=>x.kg)),org=meta.centro||CFG.nombre||"Organización";
 $("#pv").innerHTML=`<div class="rpp"><div class="rpp-h"><small>EcoPunto · Informe de gestión de residuos</small><b>${esc(org)}</b><span>${esc(pe.lb)}${s.demo?" · incluye datos de ejemplo":""}</span></div><i class="rpp-bar"></i>
 <div class="rpp-k">${[[fmt(s.tot),"kg totales"],[fmt(s.co2),"kg CO2e evitados"],...(s.ek?[[fmt(s.sl),"kg con 2.ª vida"]]:[[pe.L.length,"recogidas"]]),[(s.tot?Math.round((s.tot-s.resto)/s.tot*100):0)+" %","separado del resto"]].map(k=>`<div><b>${k[0]}</b><small>${k[1]}</small></div>`).join("")}</div>
 <div class="rpp-c"><div><h4>Por tipo</h4><div class="wstk">${s.bt.map(([k,v])=>`<i style="--c:${(T[k]||T.resto).c};flex:${v}"></i>`).join("")}</div><ul class="wleg">${s.bt.slice(0,4).map(([k,v])=>`<li><i style="--c:${(T[k]||T.resto).c}"></i>${esc((T[k]||{n:k}).n.split(/ y | \(| de cocina| usad/)[0])}<b>${s.tot?Math.round(v/s.tot*100):0} %</b></li>`).join("")}</ul></div>
 <div><h4>Evolución mensual</h4><div class="rpp-m">${mm.map(x=>`<span><i style="--h:${Math.max(3,x.kg/mx*76).toFixed(1)}%"></i><small>${x.k.split(" ")[0]}</small></span>`).join("")}</div></div></div>
 <ol class="rpp-t">${["Resumen ejecutivo","Indicadores y objetivos","Impacto climático","Kilos por tipo y zona","Liga de "+GP.toLowerCase(),"Evolución mensual","Conclusiones","Anexo: detalle de registros"].map(t=>`<li>${esc(t)}</li>`).join("")}</ol></div>`}
(function(){const s=S.get("ep_home",null);if(s&&s.o&&!s.q9){s.q9=1;const o=s.o.filter(k=>!["app","mes","inf","inv"].includes(k)),i=Math.min(2,o.length);o.splice(i,0,"app","mes");s.o=o.concat(["inf","inv"]);S.set("ep_home",s);WST=null}})();
/* =====================================================================
   v5.5 · Bienvenida, logo, modo pantalla renovado y widgets sin cortes
   ===================================================================== */
const LOGO=`<svg class="bm lgm" viewBox="0 0 48 48" aria-hidden="true"><rect class="lb" x="1.5" y="1.5" width="45" height="45" rx="13"/><g class="lr"><path class="la la0" d="M27.4 10.4A14 14 0 0 1 37.5 27.9"/><path class="lh la0" d="M33.8 26.8L36.3 31.9L41.1 28.9z"/><path class="la la1" d="M34.1 33.7A14 14 0 0 1 13.9 33.7"/><path class="lh la1" d="M16.7 31.1L11.0 30.7L11.2 36.4z"/><path class="la la2" d="M10.5 27.9A14 14 0 0 1 20.6 10.4"/><path class="lh la2" d="M21.5 14.1L24.7 9.4L19.7 6.7z"/></g><circle class="ld" cx="24" cy="24" r="5"/></svg>`;
/* Bienvenida: al tocar se difumina y desaparece */
(function(){const i=$("#intro");if(!i)return;let gone=false;const go2=()=>{if(gone)return;gone=true;try{sessionStorage.setItem("ep_intro","1")}catch(e){}vib(10);i.classList.add("out");document.documentElement.classList.remove("introon");setTimeout(()=>{i.remove();try{wPack()}catch(e){}},calm?250:1000)};
 i.addEventListener("click",go2);i.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "||e.key==="Escape"){e.preventDefault();go2()}});setTimeout(()=>{try{i.focus({preventScroll:true})}catch(e){}},50)})();
/* Widgets sin cortes: se vuelve a medir cuando terminan de cargar letras e iconos */
(function(){const wp0=wPack;let busy=false;const again=()=>{if(busy)return;busy=true;try{wp0()}finally{busy=false}};
 wPack=function(){wp0();clearTimeout(wPack.a);clearTimeout(wPack.b);wPack.a=setTimeout(again,350);wPack.b=setTimeout(again,1500)};
 try{document.fonts.ready.then(()=>setTimeout(again,50))}catch(e){}
 const ws0=wShow;wShow=function(d){ws0(d);setTimeout(()=>{if(!boardOn())return;if($$("#wg>.w").some(w=>w.offsetParent&&w.scrollHeight>w.clientHeight+2))again()},80)}})();
(function(){const fa0=fitAll;fitAll=function(){fa0();if(!boardOn())return;$$(FITC+",#p4 .dash .stat").forEach(c=>{if(c.offsetParent&&c.scrollHeight>c.clientHeight+2)fitScale(c,.6)})}})();
/* Modo pantalla para la tele */
function kioClock(){if(!KIO)return;const n=new Date(),t=KIO.querySelector(".kclock time");if(t)t.textContent=n.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}
function kioRender(){if(!KIO)return;const s=stats(),n=new Date(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),mr=recs.filter(r=>r.ts>=M0),g={};mr.forEach(r=>g[r.clase]=(g[r.clase]||0)+r.kg);
 const e=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=e.length?e[0][1]:1,pr=Math.min(1,s.mes/goal),ids=TON.length?TON:Object.keys(T),t=T[ids[(Math.floor(Date.now()/DAY)+TIPI)%ids.length]],nm=(cloud()?ORG.name:CFG.nombre)||"EcoPunto";
 const td=qToday(),mm=(()=>{let m=monthly(6);while(m.length>2&&!m[0].n)m=m.slice(1);return m})(),mmx=Math.max(1,...mm.map(x=>x.kg)),last=recs.slice(0,5),first=!KIO.dataset.r,R=54,C=2*Math.PI*R,qr=cloud()?(()=>{try{return qrSVG(invUrl(),"M")}catch(x){return""}})():"";
 KIO.dataset.r=1;KIO.classList.toggle("kfirst",first);KIO.classList.toggle("kwq",!!qr);
 const row=Array(6).fill(esc(nm.toUpperCase())).join("<i>✦</i>");
 KIO.innerHTML=`<div class="kmq" aria-hidden="true">${[0,1,2,3].map(i=>`<div class="omr${i%2?" rv":""}" style="--d:${160+i*30}s"><span>${row}<i>✦</i></span><span>${row}<i>✦</i></span></div>`).join("")}</div>
 <button type="button" class="kx" aria-label="Salir del modo pantalla">×</button>
 <header class="kh"><div class="kbrand">${LOGO}<div><span class="kw">EcoPunto · en directo</span><b>${esc(nm)}</b></div></div><div class="kclock"><time>${n.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}</time><small>${n.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"})}</small></div></header>
 <section class="kgrid">
 <div class="kc kring" style="--i:0"><p>Meta de ${MES[n.getMonth()]}</p><div class="krg"><svg viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="${R}" class="kt"/><circle cx="64" cy="64" r="${R}" class="kp" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-pr)}"/></svg><span class="kn">${Math.round(pr*100)}<small>%</small></span></div><small>${fmt(s.mes)} de ${fmt(goal)} kg</small></div>
 <div class="kc kk" style="--i:1"><p>Hoy</p><span class="kn">${fmt(td.kg)}<small> kg</small></span><small>${td.n} ${td.n===1?"registro":"registros"} desde esta mañana</small></div>
 <div class="kc kk kco" style="--i:2"><p>CO<sub>2</sub> evitado</p><span class="kn">${fmt(s.co2)}<small> kg</small></span><small>como ${fq(s.co2/0.15)} km sin coche</small></div>
 ${qr?`<div class="kc kqr" style="--i:3"><p>Únete y anota</p><div class="kq">${qr}</div><span class="kcode">${esc(ORG.code)}</span></div>`:""}
 <div class="kc klg" style="--i:4"><p>Liga de ${esc(GP.toLowerCase())} · ${MES[n.getMonth()]}</p>${e.length?e.map(([c,v],i)=>`<div class="kr" style="--w:${v/mx*100}%;--d:${i*90}ms"><span>${i+1}</span><b>${esc(c)}</b><em>${fmt(v)} kg</em></div>`).join(""):"<small>Aún sin registros este mes</small>"}</div>
 <div class="kc kch" style="--i:5"><p>Evolución mensual</p><div class="kbars">${mm.map((x,i)=>`<span><em>${fmt(x.kg)}</em><i style="--h:${Math.max(2,x.kg/mmx*100)}%;--d:${i*80}ms"></i><small>${x.k.split(" ")[0]}</small></span>`).join("")}</div></div>
 <div class="kc klast" style="--i:6"><p>Últimas recogidas</p>${last.length?`<ul>${last.map(r=>`<li style="--c:${(T[r.tipo]||T.resto).c}"><i></i><b>${fmt(r.kg)} kg</b><span>${esc((T[r.tipo]||{n:r.tipo}).n.split(/ y | \(| de cocina| usad/)[0])} · ${esc(r.clase)}</span><em>${ago(r.ts)}</em></li>`).join("")}</ul>`:"<small>Todavía no hay recogidas</small>"}</div>
 <div class="kc ktip" style="--c:${t.c};--i:7"><p>¿Sabías que…?</p><b>${esc(t.n)}</b><span>${esc(t.t)}</span></div>
 </section><footer class="kft"><span>Se actualiza solo cada 15 segundos</span><span>Esc o × para salir</span></footer>`;
 KIO.querySelector(".kx").onclick=kioClose}
(function(){const st=$("#st");if(!st||$("#hkio"))return;const b=document.createElement("button");b.type="button";b.id="hkio";b.className="org-only";b.title="Modo pantalla para la tele";
 b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M10 8.5v4l3.5-2z" fill="currentColor" stroke="none"/></svg>Modo pantalla`;b.onclick=()=>{vib(8);kioOpen()};st.before(b)})();
/* vuelta a la versión anterior al rediseño: los widgets que aquel cambio guardó vuelven a la portada */
(function(){try{const s=S.get("ep_home",null);if(s&&s.q16){if(Array.isArray(s.h))s.h=s.h.filter(k=>!["meta","mes","app","tip","bins","inf","team","part"].includes(k));delete s.q16;S.set("ep_home",s);if(typeof WST!=="undefined")WST=null}}catch(e){}})();
