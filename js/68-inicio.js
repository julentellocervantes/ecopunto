/* =====================================================================
   v51 · Inicio, al grano
   En el móvil de una frutería, Inicio medía más de seis pantallas: once tarjetas del mismo tamaño y seis indicadores que
   no cabían. Quien abre la app viene a una de tres cosas, y ahora son lo primero:
     1. anotar lo de hoy (el cierre del día, en 69, y los residuos que más usáis, delante),
     2. ver qué le falta a la carpeta de auditoría,
     3. ver cómo va el mes.
   - El titular dice cómo va el día, no «Panel de residuos». Quien puso el suyo en Ajustes lo conserva.
   - El mes reúne en una tarjeta lo que decían la franja de indicadores, «Este mes» y «Meta».
   - Lo demás (consejos, accesos, piloto automático, contenedores…) sigue en Personalizar, y lo guardado no se calcula.
   ===================================================================== */
["ep_qo"].forEach(k=>SPK.add(k));

/* ---------- 1. Qué hay en Inicio y en qué orden ---------- */
const INI_ORD=["dia","quick","cumple","mes","find","last","liga","sedes","reto","mapa"];
/* El orden también es el del documento: así lo leen el móvil, el teclado y los lectores de pantalla */
{const g=$("#wg");INI_ORD.slice().reverse().forEach(k=>{const w=g.querySelector(`:scope>.w[data-w="${k}"]`);if(w)g.prepend(w)});
 Object.entries({quick:1,mes:2}).forEach(([k,f])=>{const w=g.querySelector(`:scope>.w[data-w="${k}"]`);if(w)w.dataset.fijo=f})}
/* Ancho en columnas (24): lo que se rellena o se compara necesita sitio; el cierre es estrecho, como un tique */
tbDef("ini").w=e=>({quick:2,mes:2,mapa:MAP&&MAP.pl.length?2:1,bins:2,app:2}[e.dataset.w]||1);
/* Una vez: el Inicio nuevo para todos. Quien lo tenía a su gusto puede recuperarlo en Personalizar */
function iniPon(){const s=wState(),ini=Object.keys(TBP).filter(k=>k.indexOf("ini")===0),nadie=wIds().filter(k=>!INI_ORD.includes(k));if(s.q51)return;
 /* a su gusto: con otro orden, otros tamaños, una vista preparada o tarjetas puestas o quitadas (de serie, la 50 escondía estas once) */
 const serie=["app","tip","mes","ahorro","valor","tend","cumple","cal","meta","part","dir"],suyas=!!s.q44&&(serie.some(k=>!s.h.includes(k))||s.h.some(k=>!serie.includes(k)));
 if(s.pre||s.o.length||ini.length||suyas)s.antes={o:s.o,h:s.eq||s.h,pre:s.pre||"",tb:Object.fromEntries(ini.map(k=>[k,TBP[k]]))};
 s.o=[];s.h=nadie;delete s.pre;delete s.eq;s.q51=1;ini.forEach(k=>delete TBP[k]);tbSave();wSave()}
function iniAntes(){const s=wState(),a=s.antes;if(!a)return;Object.keys(TBP).filter(k=>k.indexOf("ini")===0).forEach(k=>delete TBP[k]);Object.assign(TBP,a.tb||{});tbSave();
 s.o=a.o||[];s.h=a.h||[];if(a.pre)s.pre=a.pre;else delete s.pre;delete s.antes;wSave();wLayout();toast("Inicio, como lo teníais antes")}
WPRE.unshift(["rec","Recomendada","Anotar, la carpeta y el mes",INI_ORD]);
{const t0=wTray;wTray=function(){const r=t0.apply(this,arguments),p=$("#wpre"),s=wState();if(!p)return r;
 /* sin tocar nada, la que hay puesta es la recomendada */
 if(!s.pre&&!s.o.length)p.querySelectorAll("[data-wp]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.wp==="rec")));
 let b=$("#wantes");if(!s.antes){if(b)b.remove();return r}
 if(!b){b=document.createElement("button");b.type="button";b.id="wantes";b.className="lnk";b.textContent="Volver al Inicio que teníais antes";b.onclick=iniAntes;p.querySelector(".wprel").after(b)}return r}}
/* Las asas para mover solo salen al personalizar */
{const e0=wEditMode;wEditMode=function(on){document.body.classList.toggle("wedita",!!on);return e0.apply(this,arguments)}}
$("#wedit").setAttribute("title","Personalizar Inicio");

/* Lo guardado no se calcula; se pinta al sacarlo */
const INI_P={wApp:"app",wMes:"mes",wInf:"inf",wInv:"inv",wLast:"last",wTip:"tip",wLiga:"liga",wPart:"part",wAten:"aten",wTeam:"team",wReco:"reco",wAhorro:"ahorro",wDir:"dir",wValor:"valor",wTend:"tend",wCumple:"cumple",wCal:"cal"},INI_S=new Set();

/* ---------- 2. El titular: cómo va hoy ---------- */
const iniSuyo=()=>!!CFG.lu&&!PRO_LU.includes(CFG.lu);
function iniTit(){const h=$("#h0");if(!h)return;let s=$("#h0s");
 if(!s){s=document.createElement("p");s.id="h0s";s.className="h0s";h.after(s)}
 /* el nombre de la organización ya está en la cabecera (y de fondo) */
 const g=$("#hg"),i=g?g.textContent.lastIndexOf(" · "):-1;if(i>0)g.textContent=g.textContent.slice(i+3);
 const t=qToday(),cer=cierra(Date.now(),diasAb()),tit=!recs.length?"Todo listo para empezar":t.n?`Hoy: ${fmt(t.kg)} kg`:planVer()?"Vuestro historial":cer?"Hoy cerráis":"Hoy, aún sin anotar";
 if(!iniSuyo()){const x=`<span class="vh">Inicio. </span><span>${tit}</span>`;if(h.dataset.t!==x){h.dataset.t=x;h.innerHTML=x}}
 else delete h.dataset.t;
 const D=iniHoy(t),y=D.map(x=>`<span>${x}</span>`).join(" ");s.hidden=!y;if(s.dataset.t!==y){s.dataset.t=y;s.innerHTML=y}}
/* La línea de debajo: quién ha anotado o cuándo fue la última recogida */
function iniHoy(t){if(!recs.length)return[];
 const d0=new Date();d0.setHours(0,0,0,0);const G=CLASES.length>1?CLASES:[];
 if(t.n){if(!G.length)return[t.n===1?"1 recogida anotada.":`${t.n} recogidas anotadas.`];
  const on=new Set(recs.filter(r=>r.ts>=d0.getTime()).map(r=>r.clase)),no=G.filter(c=>!on.has(c));
  return no.length?[`Han anotado ${G.length-no.length} de ${G.length} ${esc(GP.toLowerCase())}.`]:[`Han anotado todos: ${G.length} ${esc(GP.toLowerCase())}.`]}
 const u=recs.reduce((m,r)=>Math.max(m,r.ts),0),n=Math.round((d0-new Date(u).setHours(0,0,0,0))/DAY),f=new Date(u);
 return[n===1?"Última recogida: ayer.":n<7?`Última recogida: el ${f.toLocaleDateString("es-ES",{weekday:"long"})}.`:`Última recogida: el ${f.toLocaleDateString("es-ES",{day:"numeric",month:"long"})}.`]}
{const a0=applyLabels;applyLabels=function(){const r=a0.apply(this,arguments);iniTit();return r}}
{const h0=home;home=function(){const r=h0.apply(this,arguments);conSede(sdFija(),iniTit);return r}}

/* ---------- 3. Anotar: lo que más usáis, delante ---------- */
/* Orden de los residuos: por uso en los últimos 60 días. Se rehace como mucho una vez por semana, para que cada uno siga
   en el sitio que la mano ya conoce */
/* Sin uso que mirar: los cinco contenedores de siempre, luego lo propio del negocio (la carne de una carnicería, el metal de
   un taller) y al final lo que sale de vez en cuando */
function iniBase(){const c=k=>["papel","envases","vidrio","organico","resto"].includes(k)?0:EXTRA.includes(k)?1:2;return TON.map((k,i)=>[k,i]).sort((a,b)=>c(a[0])-c(b[0])||a[1]-b[1]).map(x=>x[0])}
function iniTipos(){const w=wkStart(Date.now()),g=S.get("ep_qo",null);
 if(g&&g.w===w&&Array.isArray(g.o)&&TON.every(k=>g.o.includes(k)))return g.o.filter(k=>TON.includes(k));
 const d=Date.now()-60*DAY,N={};let n=0;for(const r of recs)if(r.ts>=d){N[r.tipo]=(N[r.tipo]||0)+1;n++}
 if(n<10)return iniBase();
 const o=iniBase().map((k,i)=>[k,i]).sort((a,b)=>(N[b[0]]||0)-(N[a[0]]||0)||a[1]-b[1]).map(x=>x[0]);S.set("ep_qo",{w,o});return o}
const QMAX={mv:8,pc:10};/* dos filas en el móvil (4 × 2) y en el ordenador (5 × 2) */
/* Los kilos rápidos, a la medida de lo que se suele anotar de ese residuo */
const QESC=[[.5,1,2,5,10],[1,2,5,10,20],[5,10,15,20,30],[10,20,30,40,50],[25,50,75,100,150],[50,100,200,300,500]];
function qEsc(t){const L=[];for(const r of recs){if(r.tipo===t)L.push(r.kg);if(L.length>=20)break}if(L.length<3)return QESC[0];
 const m=L.sort((a,b)=>a-b)[L.length>>1];return QESC.find(e=>m<=e[2]*1.25)||QESC[QESC.length-1]}
{const b0=qBuild;qBuild=function(b){if(b&&!b.dataset.ok&&(!WQK||!TON.includes(WQK.t)))WQK={t:recs.length>9?iniTipos()[0]:TON.includes(R.t)?R.t:TON[0]};return b0.apply(this,arguments)};
 const s0=qSync;qSync=function(b){const r=s0.apply(this,arguments),q=b.querySelector(".qt"),O=iniTipos(),k=O.join();
  if(q&&q.dataset.o!==k){q.dataset.o=k;O.forEach(t=>{const x=q.querySelector(`[data-k="${t}"]`);if(x)q.appendChild(x)})}
  if(q){[...q.children].forEach((x,i)=>{x.toggleAttribute("data-mv",O.length>QMAX.mv&&i>=QMAX.mv&&x.dataset.k!==WQK.t);x.toggleAttribute("data-pc",O.length>QMAX.pc&&i>=QMAX.pc&&x.dataset.k!==WQK.t)});
   let m=b.querySelector(".qmas");if(O.length>QMAX.mv){if(!m){m=document.createElement("button");m.type="button";m.className="lnk qmas";q.after(m);
     m.onclick=()=>{const v=q.classList.toggle("todo");m.setAttribute("aria-expanded",String(v));m.textContent=v?"Ver menos":`Ver los ${q.children.length} residuos`;try{tbSoon(0)}catch(e){}}}
    m.classList.toggle("solomv",O.length<=QMAX.pc);m.setAttribute("aria-expanded",String(q.classList.contains("todo")));m.textContent=q.classList.contains("todo")?"Ver menos":`Ver los ${O.length} residuos`}
   else if(m)m.remove()}
  const p=b.querySelector(".qps"),E=qEsc(WQK.t),e=E.join();if(p&&p.dataset.e!==e){p.dataset.e=e;p.innerHTML=E.map(v=>`<button type="button" data-qp="${v}" aria-label="${fmt(v)} kg">${fmt(v)}</button>`).join("")}
  return r}}

/* ---------- 4. La carpeta, en pequeño ---------- */
wCumple=function(){const b=$("#w-cumple");if(!b)return;const C=cpData(),f=C.falta[0];
 b.innerHTML=`<div class="mchoja"><div class="mct"><p class="mcn"><b>${C.ok}</b> <span>de ${C.tot}</span></p>${cpTramos(C)}</div>
 ${f?`<p class="mcf"><b>${f.n}</b> <span>${cpHtml(f)}</span></p>${f.a?`<button type="button" class="wmini" aria-label="${esc(f.a[0]+": "+f.n)}">${esc(f.a[0])}</button>`:""}`:`<p class="mcf"><b>Lista para enseñar</b> <span>Si mañana os la piden, no falta nada.</span></p><button type="button" class="wmini">Ver la carpeta</button>`}</div>`;
 b.querySelector("button")&&(b.querySelector("button").onclick=()=>f?f.a[1]():cpIr())};

/* ---------- 5. El mes, en una tarjeta ---------- */
/* Un medidor: lo que hay, hasta dónde llegará y la meta */
const mesMed=(p,q,m)=>`<span class="mmed" aria-hidden="true">${q?`<i class="pr" style="width:${Math.min(100,q)}%"></i>`:""}<i style="width:${Math.min(100,p)}%"></i>${m?`<s style="left:${m}%"></s>`:""}</span>`;
/* Los días del mes, en el ordenador: ocupa el alto que quede libre en la tarjeta */
function mesDias(D,n){const mx=Math.max(...D),i=D.indexOf(mx),h=n.getDate();
 return`<div class="mmx"><p>Kilos por día</p><div class="mmxb" role="img" aria-label="El día con más kilos fue el ${i+1}: ${fmt(mx)} kg">${D.map((v,j)=>`<i${j+1===h?' class="ho"':j+1>h?' class="fu"':""} style="--v:${(v/mx*100).toFixed(1)}%" title="${j+1>h?"":`${j+1}: ${fmt(v)} kg`}"></i>`).join("")}</div><div class="mmxe" aria-hidden="true">${D.map((v,j)=>`<span>${j%7===0?j+1:""}</span>`).join("")}</div></div>`}
wMes=function(){const b=$("#w-mes");if(!b)return;const n=new Date(),M=n.toLocaleDateString("es-ES",{month:"long"}),ant=new Date(n.getFullYear(),n.getMonth()-1,1).toLocaleDateString("es-ES",{month:"long"}),
  h=b.closest(".w").querySelector(".wh h2"),k=kpiCalc(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),by={};
 if(h){const t=M.charAt(0).toUpperCase()+M.slice(1);if(h.dataset.t!==t){h.dataset.t=t;h.textContent=t}}
 if(!k.kg){b.innerHTML=`<p class="wempty">Aún no hay kilos este mes. Con la primera recogida, aquí saldrán el total, el reparto y cómo vais con el objetivo.</p>`;return}
 const D=Array(new Date(n.getFullYear(),n.getMonth()+1,0).getDate()).fill(0);recs.forEach(r=>{if(r.ts>=M0){by[r.tipo]=(by[r.tipo]||0)+r.kg;D[new Date(r.ts).getDate()-1]+=r.kg}});
 const A=Object.entries(by).sort((x,y)=>y[1]-x[1]),V=A.length>5?A.slice(0,4):A,o=A.slice(V.length).reduce((s,x)=>s+x[1],0),pc=v=>v/k.kg<.005?"<1":Math.round(v/k.kg*100),
  d=k.cmp&&k.kgP>0?(k.kg-k.kgP)/k.kgP*100:null,sm=dirBiz().sepm||80,p=k.goal?k.kg/k.goal*100:0,f=k.goal&&!k.fce?k.fc/k.goal*100:0,c=x=>(T[x]||T.resto).c;
 b.innerHTML=`<div class="mm"><div class="mm1"><p class="mmk"><b>${fmt(k.kg)}</b> kg</p>
  ${d===null?"":`<p class="mmd">${Math.abs(d)<1?`Igual que en ${ant} a estas alturas`:`${d>0?"▲":"▼"} ${Math.round(Math.abs(d))} % ${d>0?"más":"menos"} que en ${ant} a estas alturas`}</p>`}
  <div class="mmb" aria-hidden="true">${V.map(([x,v])=>`<i style="--c:${c(x)};flex:${v}" title="${esc(tipoC(x))}: ${fmt(v)} kg"></i>`).join("")}${o?`<i class="ot" style="flex:${o}"></i>`:""}</div>
  <ul class="mml">${V.map(([x,v])=>`<li><i style="--c:${c(x)}" aria-hidden="true"></i><span>${esc(tipoC(x))}</span> <b>${pc(v)} %</b></li>`).join("")}${o?`<li><i class="ot" aria-hidden="true"></i><span>Otros</span> <b>${pc(o)} %</b></li>`:""}</ul></div>
 ${mesDias(D,n)}
 <dl class="mm2"><div><dt>Separado del resto</dt><dd><b>${k.sep===null?"—":Math.round(k.sep)+" %"}</b>${mesMed(k.sep||0,0,sm)}<small>${k.sep>=sm?`Objetivo del ${Math.round(sm)} %, cumplido`:`El objetivo es el ${Math.round(sm)} %`}</small></dd></div>
  ${k.goal?`<div><dt>Objetivo del mes</dt><dd><b>${Math.round(p)} %</b>${mesMed(p,f)}<small>${p>=100?`Cumplido: eran ${fmt(k.goal)} kg`:k.fce?`${fmt(k.kg)} de ${fmt(k.goal)} kg`:`A este ritmo, ${fmt(Math.round(k.fc))} de ${fmt(k.goal)} kg`}</small></dd></div>`:""}
  ${k.co2>0?`<div><dt>CO2 evitado</dt><dd><b>${fmt(k.co2)} kg</b><small>Como ${Math.round(k.co2/EQV[0][2]).toLocaleString("es-ES")} km en coche</small></dd></div>`:""}</dl></div>`};

/* ---------- 6. Últimas recogidas, sin repetir lo que no distingue nada ---------- */
/* Con un solo grupo o una sola zona, «Equipo · Local» en cada línea no dice nada */
wLast=function(){const b=$("#w-last");if(!b)return;
 b.innerHTML=recs.slice(0,5).map(r=>{const t=T[r.tipo]||T.resto,d=dondeDe(r);return`<div class="rec"><span aria-hidden="true">${t.e}</span><span>${esc(t.n)}<small>${d?`<span>${esc(d)}</span>, `:""}<span class="hace">${ago(r.ts)}</span></small></span><b>${r.est?"≈ ":""}${fmt(r.kg)} kg</b></div>`}).join("")||`<p class="wempty">Aún no hay nada anotado.</p>`};

/* ---------- 7. Los retos, cuando los hay ----------
   El piloto automático crea uno cada mes: en Inicio sale si alguien participa. Los que crea la organización, siempre */
{const r0=wReto;wReto=function(){const w=$('#wg>.w[data-w="reto"]');if(!w)return;xsLoad();
 const on=XS.retos.some(r=>retState(r)!=="fin"&&(!r.auto||retState(r)==="act"&&retScore(r).some(x=>x.v>0)));w.toggleAttribute("data-sin",!on);if(on)return r0.apply(this,arguments)}}

/* ---------- 8. Los avisos, una sola lista ----------
   Había dos: la campana y «Necesita atención», cada una con lo suyo. Ahora todo está en la campana, que se ve desde cualquier
   pantalla; la tarjeta (en Personalizar) enseña los tres primeros */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments),mas=(id,k,ic,t,d,au,lb)=>L.push({id,k,ic:xic(ic),t,d,a:{au,lb}});try{
  const q=cloud()?Q().filter(x=>x.code===ORG.code).length:0;
  if(q)mas("cola:"+q,"cola","warn",q===1?"1 recogida sin enviar":`${q} recogidas sin enviar`,"Se mandan solas al volver la conexión","cola","Enviar ahora");
  if(esEquipo())return L;
  const b=INV.filter(it=>needW(it)&&!it.bor&&!it.sal).length;if(b)mas("bor:"+b,"inv","warn",b===1?"1 equipo sin borrar":`${b} equipos sin borrar`,"Hay que borrar sus datos antes de darles salida","inv","Ver");
  if(ZONAS.length>1&&recs.length>9&&!parado()){const u={},h=Date.now()-14*DAY;recs.forEach(r=>{if(!(u[r.zona]>=r.ts))u[r.zona]=r.ts});const Z=zonasV().filter(z=>!(u[z]>h));
   if(Z.length)mas("zona:"+Z.join(),"zona","warn",Z.length===1?zonaL(Z[0]):`${Z.length} zonas sin recogidas`,Z.length===1?"Sin recogidas en 2 semanas":Z.map(zonaL).join(", "),"anota","Anotar")}
  /* Mientras toque la copia de seguridad, ese aviso ya dice que los datos solo están aquí */
  if(!cloud()&&sb&&recs.length>4&&SP.id!=="demo"&&!S.get("ep_alta",null)&&!L.some(x=>x.k==="bk"))mas("local","nube","warn","Los datos solo están en este dispositivo","Compartid la organización y no se perderán aunque cambiéis de móvil","nube","Compartir")}catch(e){}return L}}
{const u0=auAct;auAct=function(a){if(a.au==="cola"){flush().then(pull);return}if(a.au==="inv"){tab(2);eView("inv");return}if(a.au==="nube"){openOnb();obGo(2);return}return u0.apply(this,arguments)}}
wAten=function(){const b=$("#w-aten");if(!b)return;const L=avList();b.closest(".w").toggleAttribute("data-sin",!L.length);
 b.innerHTML=L.length?`<ul class="wat">${L.slice(0,3).map(x=>`<li><button type="button"><span aria-hidden="true">${x.ic}</span><span><b>${esc(x.t)}</b> <small>${esc(x.d)}</small></span></button></li>`).join("")}</ul>${L.length>3?`<button type="button" class="lnk">Ver los ${L.length} avisos</button>`:""}`:"";
 b.querySelectorAll("button").forEach(x=>x.onclick=()=>avOpen())};

/* En el móvil, «Buscar» en el teclado lo cierra: debajo está la respuesta. Y se comprueba que se ve: quien pega la palabra y
   busca al momento no da tiempo a que el campo se centre en la pantalla */
q.addEventListener("keydown",e=>{if(e.key!=="Enter")return;if(matchMedia("(pointer:coarse)").matches)q.blur();
 setTimeout(()=>{const r=$("#out .res"),m=$("#main").getBoundingClientRect(),b=r&&r.getBoundingClientRect();
  if(b&&(b.top<m.top||b.bottom>m.bottom-90))r.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"})},340)});

/* ---------- Arranque ---------- */
Object.entries(INI_P).forEach(([f,k])=>{const f0=window[f];if(typeof f0==="function")window[f]=function(){if(wState().h.includes(k)){INI_S.add(k);return}return f0.apply(this,arguments)}});
{const l0=wLayout;wLayout=function(){const r=l0.apply(this,arguments);if([...INI_S].some(k=>!wState().h.includes(k))){INI_S.clear();wRender()}return r}}
/* Al abrir, elegido el residuo que más se anota */
if(WQK&&recs.length>9){WQK.t=iniTipos()[0];WQK.re=false;$$(".qform").forEach(qSync)}
