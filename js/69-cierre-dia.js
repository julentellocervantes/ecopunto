/* =====================================================================
   v51 · Cierre del día
   Un comercio tira casi lo mismo todos los días y lo apunta al cerrar, con prisa y casi siempre sin báscula. Repetir cada
   residuo a mano es lo que hace que se deje de anotar. Aquí sale lo de siempre ya puesto, como un tique: se quita o se
   corrige lo que ha cambiado y el día se cierra con un toque.
   - «Lo de siempre» sale de las últimas 4 semanas: lo que se anota al menos uno de cada dos días (o casi siempre ese día
     de la semana) viene marcado; lo que sale a veces, sin marcar. Los kilos, los de un día normal (la mediana).
   - Un valor que nadie ha pesado se guarda como estimado (≈), igual que «por bolsas». Si se pesa y se escribe, no.
   - Debajo, las dos últimas semanas: se ve qué día falta y se cierra desde ahí. La ley pide un archivo cronológico
     (Ley 7/2022, art. 64), y un día olvidado es un hueco en la carpeta.
   - Con varios departamentos, cada uno tiene su cierre, y quien lleva la organización ve de un vistazo quién falta.
   Hacen falta 5 días anotados para saber qué es lo de siempre; antes, se dice cuántos faltan.
   ===================================================================== */
["ep_cdia","ep_cdav"].forEach(k=>SPK.add(k));
const CD_MIN=5,CD={d:0,g:null,k:"",on:{},kg:{},w:{},ult:null,h:0};
const cd0=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const cdMas=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return d.getTime()};/* días de calendario: el cambio de hora no lo descuadra */
const cdRed=v=>v<10?Math.max(.5,Math.round(v*2)/2):v<50?Math.round(v):Math.round(v/5)*5;
const cdPaso=v=>v<5?.5:v<20?1:v<100?5:10;
const cdClave=(d,g)=>isoD(d)+"|"+(g||"");
const cdMarca=(d,g)=>(S.get("ep_cdia",null)||{})[cdClave(d,g)]||0;/* 1 = cerrado · "x" = ese día no se abrió */
function cdPonMarca(d,g,v){const M=S.get("ep_cdia",null)||{},k=cdClave(d,g);if(v)M[k]=v;else delete M[k];const K=Object.keys(M).sort().slice(-400);S.set("ep_cdia",Object.fromEntries(K.map(x=>[x,M[x]])))}

/* ---------- 1. Lo de siempre ---------- */
/* Por grupo: qué se anotó cada día de las últimas 4 semanas, dónde y si se pesó. En una organización con sedes, solo la de
   este dispositivo */
function cdDatos(){const h=cd0(Date.now()),a=cdMas(h,-28),s=sdAnota(),v=CLASES.length>1,G={};
 for(const r of recs){if(r.ts<a||(s&&!s.z.includes(r.zona)))continue;const g=v?r.clase:"",o=G[g]||(G[g]={D:new Map(),Z:{},P:{}}),d=cd0(r.ts);
  if(!o.D.has(d))o.D.set(d,{});const x=o.D.get(d);x[r.tipo]=(x[r.tipo]||0)+r.kg;
  if(d===h)continue;const z=o.Z[r.tipo]||(o.Z[r.tipo]={});z[r.zona]=(z[r.zona]||0)+1;const p=o.P[r.tipo]||(o.P[r.tipo]=[0,0]);p[r.est?1:0]++}
 return G}
const cdDias=(o,h)=>o?[...o.D.keys()].filter(d=>d<h).length:0;
/* Las líneas del tique de un día: {k tipo, kg, on marcada, z zona, pesa si se suele pesar} */
function cdLineas(o,dia){if(!o)return[];const h=cd0(Date.now()),w=new Date(dia).getDay(),A=[...o.D].filter(([d])=>d!==dia&&d<h),B=A.filter(([d])=>new Date(d).getDay()===w),ya=o.D.get(dia)||{},L=[];if(!A.length)return L;
 iniTipos().forEach(k=>{if(ya[k])return;const a=A.filter(x=>x[1][k]),b=B.filter(x=>x[1][k]),p=a.length/A.length,q=B.length>=3?b.length/B.length:null;
  if(a.length<2||p<.25&&!(q>=.66)||q===0&&p<.75)return;
  const V=(b.length>=3?b:a).map(x=>x[1][k]).sort((x,y)=>x-y),Z=Object.entries(o.Z[k]||{}).sort((x,y)=>y[1]-x[1]),P=o.P[k]||[0,1];
  L.push({k,kg:cdRed(V[V.length>>1]),on:q>=.66||p>=.5&&q!==0,p:Math.max(p,q||0),z:Z.length?Z[0][0]:"",pesa:P[0]>P[1]})});
 return L.sort((x,y)=>y.on-x.on||0).slice(0,6)}

/* ---------- 2. El tique ---------- */
{const g=$("#wg"),a=document.createElement("article");WDEF.dia=["Cierre del día","","",""];WDESC.dia="Lo de siempre, ya puesto: se corrige y se cierra el día con un toque.";
 a.className="w";a.dataset.w="dia";a.dataset.fijo="1";a.dataset.sin="";
 a.innerHTML=`<header class="wh"><h2>Cierre del día</h2><span class="wctl"><button type="button" data-wm="-1" aria-label="Mover antes">‹</button><button type="button" data-wm="1" aria-label="Mover después">›</button><button type="button" data-wx aria-label="Ocultar">×</button></span></header><div class="wb" id="w-dia"></div>`;
 g.prepend(a);QA_W.push("dia");
 a.addEventListener("click",cdClic);a.addEventListener("change",cdCambia);a.addEventListener("input",cdCambia);
 a.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches(".tkq input")){e.preventDefault();e.target.blur()}})}
const cdDia=d=>new Date(d).toLocaleDateString("es-ES",{weekday:"long",day:"numeric"});
const cdMay=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* Quién cierra: con varios grupos, el que se elija; si no, el de este dispositivo o el primero que falte */
function cdGrupo(G,h){if(CLASES.length<2)return"";const C=CLASES.filter(c=>cdDias(G[c],h)>=CD_MIN);
 if(esEquipo())return CLASES.includes(R.c)?R.c:CLASES[0];
 if(CD.g&&CLASES.includes(CD.g))return CD.g;
 const falta=c=>!cdMarca(h,c)&&cdLineas(G[c],h).some(x=>x.on);
 const u=CD.ult&&CD.ult.c.slice(0,10)===isoD(h)?CD.ult.c.slice(11):"";return C.includes(R.c)&&falta(R.c)?R.c:C.find(falta)||(C.includes(u)?u:C.includes(R.c)?R.c:C[0]||R.c)}
/* El titular de Inicio nombra a quien falta de los que anotan a diario. «Han anotado 2 de 4» daba siempre por pendiente al que
   solo anota de vez en cuando */
{const i0=iniHoy;iniHoy=function(t){const r=i0.apply(this,arguments);if(!t.n||CLASES.length<2)return r;const h=cd0(Date.now()),G=cdDatos(),C=CLASES.filter(c=>cdDias(G[c],h)>=CD_MIN);if(!C.length)return r;
 const F=C.filter(c=>!G[c].D.has(h)&&!cdMarca(h,c)&&cdLineas(G[c],h).some(x=>x.on));
 return[!F.length?"No falta nadie por anotar.":F.length>2?`Faltan ${F.length} ${esc(GP.toLowerCase())} por anotar.`:`${F.length>1?"Faltan":"Falta"} por anotar: ${F.map(esc).join(", ")}.`]}}
const CD_OK='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.6 6.6 12 13 4.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function wDia(){const b=$("#w-dia"),w=b&&b.closest(".w");if(!b||wState().h.includes("dia"))return;
 w.toggleAttribute("data-sin",!recs.length);if(!recs.length)return;
 const h=cd0(Date.now()),G=cdDatos();CD.h=h;if(CD.d>=h||CD.d<cdMas(h,-28))CD.d=0;
 const g=cdGrupo(G,h),o=G[g],d=CD.d||h,hoy=d===h,k=cdClave(d,g),n=cdDias(o,h),listo=n>=CD_MIN;if(CD.k!==k){CD.k=k;CD.on={};CD.kg={}}
 /* sin costumbre todavía, primero va el formulario */
 const q=$('#wg>.w[data-w="quick"]'),antes=!!(q.compareDocumentPosition(w)&Node.DOCUMENT_POSITION_PRECEDING);if(listo!==antes&&!CD.d)listo?q.before(w):q.after(w);
 const m=cdMarca(d,g),ya=o&&o.D.get(d)||{},Y=Object.entries(ya).sort((x,y)=>y[1]-x[1]),L=listo&&m!=="x"?cdLineas(o,d):[],cer=!Y.length&&!m&&cierra(d+12*36e5,Math.min(8,diasAb())),
  hecho=Y.length&&(m===1||!L.some(x=>x.on))||m===1||m==="x",fila=!hecho&&!cer&&L.length;
 const t=w.querySelector(".wh h2"),tt=hoy?"Cierre del día":`Cierre del ${cdDia(d)}`;if(t.dataset.t!==tt){t.dataset.t=tt;t.textContent=tt}
 const tq=(k,v)=>`<li><span class="tkn">${o3T(k)}${esc(tipoC(k))}</span><span class="tkp" aria-hidden="true"></span><b>${fmt(v)} kg</b></li>`;
 let x="";
 if(CLASES.length>1&&!esEquipo()){const C=CLASES.filter(c=>c===g||cdDias(G[c],h)>=CD_MIN);
  if(C.length>1)x+=`<div class="tkg" role="group" aria-label="${esc(GP)}">${C.map(c=>{const r=G[c]&&G[c].D.get(d)||cdMarca(d,c);return`<button type="button" data-cg="${esc(c)}" aria-pressed="${c===g}"${r?' class="ok"':""}>${r?CD_OK:""}<span>${esc(c)}</span>${r?'<span class="vh">, anotado</span>':""}</button>`}).join("")}</div>`}
 if(!listo&&hoy)x+=`<div class="tk tkap"><p>Con ${CD_MIN} días anotados, aquí saldrá lo de siempre y cerraréis el día con un toque.</p><p class="tkn5"><span class="cpseg" aria-hidden="true">${Array.from({length:CD_MIN},(_,i)=>`<i${i<n+(Y.length?1:0)?' class="cp-ok"':""} style="--c:var(--verde)"></i>`).join("")}</span><span>Lleváis ${Math.min(CD_MIN,n+(Y.length?1:0))}.</span></p></div>`;
 else if(fila){CD.L=L;const on=x=>CD.on[x.k]===undefined?x.on:CD.on[x.k],kg=x=>CD.kg[x.k]===undefined?x.kg:CD.kg[x.k];
  x+=`<div class="tk">${Y.length?`<ul class="tkl tkya">${Y.map(([k,v])=>tq(k,v)).join("")}</ul>`:""}<p class="tki">${Y.length?"¿Y esto? Es lo que soléis anotar.":hoy?"Lo de siempre, ya puesto. Corregid lo que haya cambiado.":"Lo que soléis anotar ese día. Corregidlo si fue distinto."}</p>
  <ul class="tkl">${L.map(y=>{const v=kg(y),nm=esc(tipoC(y.k));return`<li class="${on(y)?"on":""}" data-k="${y.k}"><label class="tkn"><input type="checkbox"${on(y)?" checked":""}>${o3T(y.k)}<span>${nm}</span></label><span class="tkp" aria-hidden="true"></span><span class="tks"><button type="button" data-cs="-1" aria-label="Menos: ${nm}">−</button><label class="tkq"><input type="text" inputmode="decimal" autocomplete="off" value="${cdNum(v)}" aria-label="Kilos: ${nm}"><span aria-hidden="true">kg</span></label><button type="button" data-cs="1" aria-label="Más: ${nm}">+</button></span></li>`}).join("")}</ul>
  <p class="tkt"><span>Total</span><b id="tktot">${fmt(L.filter(on).reduce((s,x)=>s+kg(x),0))} kg</b></p>
  <button type="button" class="btn" id="tkok">${L.some(on)?"Cerrar el día":"Cerrar sin recogidas"}</button>${Y.length?"":`<button type="button" class="lnk" data-cx>${hoy?"Hoy no abrimos":"Ese día no abrimos"}</button>`}</div>`}
 else{const u=CD.ult&&CD.ult.c===k?CD.ult:null,pu=u&&cdPuede(u);
  x+=`<div class="tk tkf"><p class="tkh">${m==="x"||cer?`<b>${cer&&hoy?"Hoy cerráis":cer?"Ese día cerráis":hoy?"Hoy no abrís":"Ese día no abristeis"}</b>`:Y.length||m===1?`<span class="tkc1">${CD_OK}</span><b>${!Y.length?"Cerrado, sin recogidas":hoy?"Hoy está anotado":"Anotado"}</b>`:`<b>${hoy?"Hoy, sin anotar":"Sin anotar"}</b>`}</p>
  ${Y.length?`<ul class="tkl">${Y.map(([k,v])=>tq(k,v)).join("")}</ul><p class="tkt"><span>Total</span><b>${fmt(Y.reduce((s,y)=>s+y[1],0))} kg</b></p>`:""}
  <p class="tkb">${pu?'<button type="button" class="lnk" data-cu>Deshacer</button>':m==="x"?'<button type="button" class="lnk" data-cx>Sí abrimos</button>':""}<button type="button" class="lnk" data-ca>${Y.length?"Añadir otra recogida":"Anotar una recogida"}</button></p></div>`}
 x+=cdCal(G,g,h,d)+(CD.d?'<p class="tkb"><button type="button" class="lnk" data-ch>Volver a hoy</button></p>':listo&&!S.get("ep_cdav",0)?'<p class="tkb"><button type="button" class="lnk" data-cr>Avisarme a la hora de cerrar</button></p>':"");
 const f=document.activeElement,fk=b.contains(f)?cdFoco(f):"";b.innerHTML=x;if(fk){const z=b.querySelector(fk);if(z)z.focus({preventScroll:true})}}
const cdNum=v=>String(v).replace(".",",");
/* Lo que se cobra en el tique ahora mismo */
const cdAhora=()=>(CD.L||[]).map(x=>Object.assign({},x,{on:CD.on[x.k]===undefined?x.on:CD.on[x.k],kg:CD.kg[x.k]===undefined?x.kg:CD.kg[x.k],esc:!!CD.w[x.k]}));
/* Al corregir una línea solo cambian esa línea y el total. Rehacer la tarjeta entera se comía el toque en «Cerrar el día» de
   quien acababa de escribir los kilos */
function cdPinta(){const b=$("#w-dia"),A=cdAhora();A.forEach(x=>{const l=b.querySelector(`li[data-k="${x.k}"]`);if(!l)return;l.classList.toggle("on",x.on);l.querySelector("[type=checkbox]").checked=x.on;
  const i=l.querySelector(".tkq input");if(i!==document.activeElement)i.value=cdNum(x.kg)});
 const t=$("#tktot"),k=$("#tkok"),V=A.filter(x=>x.on);if(t)t.textContent=fmt(V.reduce((s,x)=>s+x.kg,0))+" kg";if(k)k.textContent=V.length?"Cerrar el día":"Cerrar sin recogidas"}
/* Al repintar, el foco se queda en el mismo control */
function cdFoco(f){const l=f.closest("li[data-k]");if(l)return`li[data-k="${l.dataset.k}"] `+(f.dataset.cs?`[data-cs="${f.dataset.cs}"]`:f.type==="checkbox"?"[type=checkbox]":".tkq input");
 return f.dataset.cg?`[data-cg="${CSS.escape(f.dataset.cg)}"]`:f.dataset.cd?`[data-cd="${f.dataset.cd}"]`:f.id?"#"+f.id:""}
/* La primera pintada llega antes que js/22 (carga el último): sin LANG, se mira la elección guardada */
function cdLet(){let l="es";try{l=typeof LANG==="string"?LANG:(localStorage.getItem("ep_lang")||navigator.language||"es").slice(0,2)}catch(e){}
 return({en:"M T W T F S S",ca:"dl dt dc dj dv ds dg",eu:"al ar az og or lr ig"}[l]||"L M X J V S D").split(" ")}
/* Las dos últimas semanas, de lunes a domingo */
function cdCal(G,g,h,sel){const l=cdMas(wkStart(h),-7),n=Math.min(8,diasAb()),o=G[g];
 return`<div class="tkcal"><div class="tkd" aria-hidden="true" data-noi18n>${cdLet().map(x=>`<span>${x}</span>`).join("")}</div><div class="tkw" role="group" aria-label="Las dos últimas semanas">${Array.from({length:14},(_,i)=>{const d=cdMas(l,i),nd=new Date(d).getDate();
  if(d>h)return`<span class="fu" aria-hidden="true">${nd}</span>`;const r=o&&o.D.has(d),m=cdMarca(d,g),c=!r&&!m&&cierra(d+12*36e5,n),e=r||m===1?"ok":m==="x"||c?"ce":"no";
  return`<button type="button" class="${e}${d===h?" ho":""}" data-cd="${d}" aria-pressed="${d===sel}" aria-label="${cdMay(cdDia(d))}: ${e==="ok"?"anotado":e==="ce"?"cerrado":"sin anotar"}">${nd}</button>`}).join("")}</div></div>`}

/* ---------- 3. Lo que se toca ---------- */
function cdClic(e){const b=e.target.closest("button");if(!b)return;const li=b.closest("li[data-k]"),h=cd0(Date.now()),d=CD.d||h,g=CD.k.slice(11);
 if(b.dataset.cs&&li){const i=li.querySelector(".tkq input"),v=parseFloat(i.value.replace(",","."))||0,p=cdPaso(b.dataset.cs>0?v:v-.01),y=Math.max(.5,r1((b.dataset.cs>0?Math.floor(v/p+1e-6)+1:Math.ceil(v/p-1e-6)-1)*p));
  CD.kg[li.dataset.k]=y;CD.on[li.dataset.k]=true;CD.w[li.dataset.k]=0;vib(6);cdPinta();return}
 if(b.dataset.cg!==undefined){CD.g=b.dataset.cg;wDia();return}
 if(b.dataset.cd){const x=+b.dataset.cd;CD.d=x===h?0:x;wDia();return}
 if("ch" in b.dataset){CD.d=0;wDia();const z=$("#w-dia .ho");if(z)z.focus({preventScroll:true});return}
 if("cx" in b.dataset){cdPonMarca(d,g,cdMarca(d,g)==="x"?0:"x");if(CD.d&&cdMarca(d,g))CD.d=0;home();return}
 if("ca" in b.dataset){cdAnade(d===h?0:d);return}
 if("cu" in b.dataset){cdDeshaz();return}
 if("cr" in b.dataset){cdAviso();return}
 if(b.id==="tkok")cdCierra()}
function cdCambia(e){const li=e.target.closest("li[data-k]");if(!li)return;const k=li.dataset.k;
 if(e.target.type==="checkbox"){if(e.type==="change"){CD.on[k]=e.target.checked;vib(6);cdPinta()}return}
 const x=kgRaw(e.target.value),v=/^\d*\.?\d+\.?$/.test(x)?parseFloat(x):0;
 if(v>0&&v<=1e4){CD.kg[k]=Math.round(v*100)/100;CD.on[k]=true;CD.w[k]=1/* escrito a mano */}else CD.on[k]=false;
 cdPinta();if(e.type==="change"){const m=kgMal(e.target.value,"");if(m)toast(m);const a=cdAhora().find(y=>y.k===k);e.target.value=cdNum(a.kg)}}
/* Otra recogida: el formulario de Inicio o, si es de otro día, el completo, con la fecha puesta */
function cdAnade(d){if(d){tab(1);RF.v="otra";RF.d=isoD(d);RF.t=Date.now();rfPinta();return}
 const w=$('#wg>.w[data-w="quick"]');if(!w||!w.offsetParent){tab(1);return}w.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"});const i=w.querySelector(".qt button.on");if(i)i.focus({preventScroll:true})}
/* A qué hora se suele anotar: la mediana de las últimas recogidas */
function cdHora(){const M=recs.slice(0,40).map(r=>{const d=new Date(r.ts);return d.getHours()*60+d.getMinutes()}).sort((a,b)=>a-b);return M.length?M[M.length>>1]:20*60}
async function cdCierra(){const h=cd0(Date.now()),d=CD.d||h,g=CD.k.slice(11),k=CD.k,L=cdAhora().filter(x=>x.on),t=d===h?Date.now():Math.min(d+cdHora()*6e4,Date.now()-1),Z=zonasV(),kg=L.reduce((s,x)=>s+x.kg,0);
 const N=L.map((x,i)=>({id:rid(),ts:t+i,clase:g||CLASES[0],zona:Z.includes(x.z)?x.z:Z[0],tipo:x.k,kg:x.kg,reuse:false,est:!(x.pesa&&x.esc)}));
 cdPonMarca(d,g,1);CD.on={};CD.kg={};CD.w={};CD.ult=N.length?{c:k,s:N.map(enfSig),t:Date.now()}:null;CD.d=0;
 if(d===h)CD.g=null;const nube=cloud();
 if(nube){const q=N.map((it,i)=>Object.assign({},it,{cid:"c"+Date.now().toString(36)+i+Math.random().toString(36).slice(2,8),code:ORG.code}));setQ(Q().concat(q));recs.unshift(...q.map(toRec));recs.sort((a,b)=>b.ts-a.ts)}
 else{recs.unshift(...N);recs.sort((a,b)=>b.ts-a.ts);saveLocal()}
 enfMark();rsum();home();vib(14);
 const c=$("#w-dia .tkf");if(c&&!calm&&d===h)c.animate([{transform:"translateY(-10px)"},{transform:"none"}],{duration:260,easing:"cubic-bezier(.2,.8,.2,1)"});
 toast(d===h?`✓ Día cerrado: ${fmt(kg)} kg`:`✓ ${cdMay(cdDia(d))}, cerrado: ${fmt(kg)} kg`);
 if(nube&&N.length){await flush();pull()}}
const cdBusca=s=>recs.find(r=>enfSig(r)===s);
function cdPuede(u){if(Date.now()-u.t>36e5)return false;const R0=u.s.map(cdBusca);return R0.every(Boolean)&&(!cloud()||ORG.is_admin||R0.every(r=>String(r.id)[0]==="q"))}
async function cdDeshaz(){const u=CD.ult;if(!u||!cdPuede(u))return;CD.ult=null;const nube=cloud(),R0=u.s.map(cdBusca).filter(Boolean),[f,g]=[u.c.slice(0,10),u.c.slice(11)];
 for(const r of R0){let id=String(r.id);if(nube&&id[0]==="q"){const s=await deCola(id.slice(1));id=s?s.id:""}if(nube&&id){const{error}=await sb.rpc("ep_delete",{p_id:id});if(error){toast(errMsg(error));continue}}recs=recs.filter(x=>x!==r)}
 cdPonMarca(new Date(f+"T00:00:00").getTime(),g,0);saveLocal();rsum();home();toast("Cierre deshecho");if(nube)pull()}

/* ---------- 4. Un aviso a la hora de cerrar ----------
   Lo da el calendario de cada uno (un archivo .ics, como las fechas de la carpeta): funciona en iPhone sin instalar nada. */
function cdAviso(){const m=Math.min(23*60+45,Math.ceil(cdHora()/15)*15),p=n=>String(n).padStart(2,"0"),n=Math.min(8,diasAb()),l=wkStart(Date.now()),D=["MO","TU","WE","TH","FR","SA","SU"],ab=D.map((x,i)=>!cierra(cdMas(l,i)+12*36e5,n));
 xDlg("Un aviso para cerrar el día",`<p class="wsub">Lo da el calendario de vuestro móvil los días que abrís, aunque no tengáis EcoPunto abierto.</p>
 <div class="field"><label for="cdh">¿A qué hora?</label><input id="cdh" type="time" value="${p(Math.floor(m/60))}:${p(m%60)}"></div>
 <button type="button" class="btn" id="cdhok">Añadir a mi calendario</button>`);
 $("#cdhok").onclick=()=>{const v=/^\d\d:\d\d$/.test($("#cdh").value)?$("#cdh").value:"20:30";let d=cd0(Date.now());for(let i=0;i<7&&!ab[(new Date(d).getDay()+6)%7];i++)d=cdMas(d,1);
  const t=cpTr("Cerrar el día en EcoPunto"),url=location.origin+location.pathname,st=new Date().toISOString().replace(/[-:]|\.\d+/g,"");
  const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//EcoPunto//Cierre del dia//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT","UID:cierre-"+fslug().toLowerCase()+"@ecopunto","DTSTAMP:"+st,"DTSTART:"+isoD(d).replace(/-/g,"")+"T"+v.replace(":","")+"00","DURATION:PT5M",
   "RRULE:FREQ=WEEKLY;BYDAY="+D.filter((_,i)=>ab[i]).join(","),"SUMMARY:"+t,"DESCRIPTION:"+url,"URL:"+url,"TRANSP:TRANSPARENT","BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+t,"TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n")+"\r\n";
  saveFile("Cerrar_el_dia_"+fslug()+".ics",new Blob([ics],{type:"text/calendar;charset=utf-8"}));S.set("ep_cdav",1);xDlgClose();wDia()}}

/* ---------- Arranque ---------- */
{const w0=wRender;wRender=function(){const r=w0.apply(this,arguments);wDia();return r}}
/* Con la app abierta de un día para otro, al volver a ella empieza el día nuevo */
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&CD.h&&CD.h!==cd0(Date.now()))home()});
iniPon();
{const s0=wState;wState=function(){const n=!WST,s=s0.apply(this,arguments);if(n&&!s.q51)iniPon();return s}}
equipoUI();applyLabels();wLayout();home();
