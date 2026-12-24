/* =====================================================================
   v12 · Piloto automático para empresas.
   EcoPunto hace solo las tareas de cada mes y cada semana:
   - el día 1 deja listo el informe del mes anterior (PDF y resumen);
   - cada lunes prepara el resumen semanal para compartir;
   - si no hay ningún reto en marcha, crea el reto del mes entre
     departamentos (cambia de tipo cada mes);
   - calcula el objetivo de cada departamento con su media de los tres
     últimos meses y avisa de quién va por detrás;
   - cuando hay contenedores por vaciar, prepara el correo al gestor;
   - detecta anomalías: caída de kilos, subida del resto y fallos de
     separación repetidos en una zona.
   Todo aparece en la campana de Avisos y en el registro «Lo que ha hecho
   solo». Cada regla se puede apagar. Sin servidores ni servicios de pago.
   ===================================================================== */
SPK.add("ep_auto");SPK.add("ep_autolog");
Object.assign(SIC,{
 aubin:'<path d="M5 7h14l-1.3 13H6.3z"/><path d="M3 7h18M9 4h6"/><path d="M10 11v6M14 11v6"/>',
 auto:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 autruck:'<path d="M2.5 6.5h11v10h-11zM13.5 10h4.2l3.3 3.4v3.1h-7.5"/><circle cx="6.5" cy="17.5" r="1.9"/><circle cx="17" cy="17.5" r="1.9"/>',
 aupulse:'<path d="M2.5 12h4.2l2.2-5.5 4.2 11 2.3-5.5h6.1"/>',
 autarget:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9"/>'});

const AU0={rep:true,sem:true,reto:true,obj:true,ped:true,anom:true,up:10,ge:"",gn:""};
function auCfg(){return Object.assign({},AU0,S.get("ep_auto",{})||{})}
function auSave(c){S.set("ep_auto",c)}
function auLog(){const L=S.get("ep_autolog",[]);return Array.isArray(L)?L:[]}
function auAdd(e){const L=auLog();if(L.some(x=>x.id===e.id))return false;L.unshift(Object.assign({ts:Date.now()},e));S.set("ep_autolog",L.slice(0,30));return true}
const auMo=off=>{const n=new Date();return[new Date(n.getFullYear(),n.getMonth()-off,1).getTime(),new Date(n.getFullYear(),n.getMonth()-off+1,1).getTime()]};
const auMn=ts=>new Date(ts).toLocaleDateString("es-ES",{month:"long"});
const auYm=ts=>{const d=new Date(ts);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const auDay=ts=>new Date(ts).toLocaleDateString("es-ES",{day:"numeric",month:"short"}).replace(".","");
function auSum(L){const kg=v9kg(L),rs=v9kg(L.filter(r=>r.tipo==="resto"));return{kg,n:L.length,sep:kg?Math.round((kg-rs)/kg*100):0}}
/* Textos que no pasan por la pantalla (correo, resumen): se traducen con la plantilla del diccionario */
function auF(t){const a=[...arguments].slice(1);let r=t;try{if(typeof LANG!=="undefined"&&LANG!=="es"&&I18N.D.has(t))r=I18N.D.get(t)}catch(e){}return r.replace(/\{(\d)\}/g,(_,i)=>a[+i]!==undefined?a[+i]:"")}
function auTx(t){try{if(typeof LANG!=="undefined"&&LANG!=="es"){const r=i18nLook(t);if(r)return r}}catch(e){}return t}
const auMnL=ts=>typeof LANG!=="undefined"&&LANG==="eu"?I18N_EU.ml[new Date(ts).getMonth()]:new Date(ts).toLocaleDateString(({en:"en-GB",ca:"ca-ES"})[typeof LANG!=="undefined"?LANG:"es"]||"es-ES",{month:"long"});
function auOrg(){return (cloud()?ORG.name:CFG.nombre)||"EcoPunto"}
function auRules(){const g=GP.toLowerCase();return[
 ["rep","doc","Informe del mes","El día 1 deja listo el informe del mes anterior, en PDF y con un resumen para compartir"],
 ["sem","share","Resumen semanal","Cada lunes prepara el resumen de la semana para pegar en Teams, Slack o el correo"],
 ["reto","trophy","Reto del mes","Si no hay ningún reto en marcha, crea uno entre "+g+" y cambia de tipo cada mes"],
 ["obj","autarget","Objetivos automáticos","Calcula cuánto debería separar cada uno, según sus tres últimos meses, y avisa de quién va por detrás"],
 ["ped","autruck","Pedir recogida al gestor","Cuando hay contenedores por vaciar, prepara el correo al gestor con la lista"],
 ["anom","aupulse","Detectar anomalías","Avisa si los kilos caen de golpe, si sube el resto o si se repiten fallos de separación en una zona"]]}

/* ---------- Objetivos por departamento ----------
   v54.6 · Lo que separa cada uno, no sus kilos: su media de tres meses y unos puntos más, sin pasar del objetivo de todos */
function auObj(){const c=auCfg(),O=[];if(!c.obj||!CLASES.length)return O;const [a]=auMo(3),[,b]=auMo(1),[m0]=auMo(0),H=recs.filter(r=>r.ts>=a&&r.ts<b);if(!H.length)return O;
 const sm=Math.round(sepMeta()),C=recs.filter(r=>r.ts>=m0);
 CLASES.forEach(g=>{const h=auSum(H.filter(r=>r.clase===g)),x=auSum(C.filter(r=>r.clase===g));if(!(h.kg>0))return;const t=Math.max(1,Math.min(sm,h.sep+c.up));O.push({g,t,m:h.sep,v:x.sep,kg:x.kg,p:Math.min(1,x.sep/t)})});
 return O.sort((x,y)=>y.p-x.p)}
function auPace(){const n=new Date(),dim=new Date(n.getFullYear(),n.getMonth()+1,0).getDate();return(n.getDate()-1+n.getHours()/24)/dim}
function auBehind(O){const el=auPace();return el<.33?[]:O.filter(o=>o.kg>=5&&o.v<o.t&&o.v<o.m-3)/* por detrás: peor que su propia media */}

/* ---------- Contenedores por vaciar y pedido al gestor ---------- */
/* ¿Hay un gestor al que pedirle que venga? Si los residuos van al contenedor de la calle, no */
function auGestor(){const q=cpQuien();return q==="gestor"||q==="mixto"||!!auCfg().gn||!q&&!sinGrupos()}
function auDue(){const L=[];try{mapLoad();MAP.pl.forEach(p=>p.it.forEach(b=>{const s=binSt(b);if(s.s==="due")L.push((b.n||T[b.t].n)+(b.n&&b.n!==T[b.t].n?" ("+T[b.t].n.toLowerCase()+")":"")+" · "+p.n)}))}catch(e){}
 if(!L.length){TON.forEach(k=>{const f=FRQ[T[k].f];if(!f)return;if(tardeT(ritTipo(k)))L.push(T[k].n)})}
 return L}
function auPedText(L){const c=auCfg();return`${auF("Hola")}${c.gn?" "+c.gn:""}:\n\n${auF("Os escribimos de {0}. Necesitamos una recogida de:",auOrg())}\n${L.map(x=>"- "+auTx(x)).join("\n")}\n\n${auF("La dirección y el horario son los de siempre. Si necesitáis algo más, decídnoslo.")}\n\n${auF("Gracias.")}`}
function auPed(){const c=auCfg(),L=auDue();
 const d=xDlg("Pedir recogida al gestor",`${L.length?`<p class="wsub">${L.length===1?"Hay 1 contenedor por vaciar.":"Hay "+L.length+" contenedores por vaciar."} El correo ya está escrito: revísalo y envíalo.</p>`:`<p class="wsub wok">No hay nada por vaciar ahora mismo. Puedes dejar listos los datos del gestor.</p>`}
 <div class="f2"><div class="field"><label for="augn">Gestor</label><input id="augn" maxlength="60" value="${esc(c.gn)}" placeholder="Nombre de la empresa gestora"></div>
 <div class="field"><label for="auge">Correo del gestor</label><input id="auge" type="email" maxlength="120" value="${esc(c.ge)}" placeholder="recogidas@gestor.es" autocomplete="off"></div></div>
 ${L.length?`<div class="field"><label for="aupt">Correo</label><textarea id="aupt" rows="${auPedText(L).split("\n").length+2}">${esc(auPedText(L))}</textarea></div>
 <div class="aubt"><a class="btn" id="aumail" href="#">Abrir el correo</a><button type="button" class="btn ghost" id="aucp">Copiar texto</button></div>
 <button type="button" class="wmini" id="audn">Ya está pedido</button>`:""}<p class="foot">El correo se abre en tu programa de correo. EcoPunto no lo envía por su cuenta.</p>`);
 const sv=()=>{const o=auCfg();o.gn=$("#augn").value.trim();o.ge=$("#auge").value.trim();auSave(o)};
 ["#augn","#auge"].forEach(s=>$(s).addEventListener("change",()=>{sv();const t=$("#aupt");if(t&&!t.dataset.ed)t.value=auPedText(L)}));
 const t=$("#aupt");if(!t)return;t.addEventListener("input",()=>t.dataset.ed=1);
 $("#aumail").onclick=e=>{e.preventDefault();sv();const o=auCfg();location.href=`mailto:${encodeURIComponent(o.ge)}?subject=${encodeURIComponent(auF("Recogida de residuos · {0}",auOrg()))}&body=${encodeURIComponent(t.value)}`;auMark()};
 $("#aucp").onclick=async()=>{try{await navigator.clipboard.writeText(t.value);toast("✓ Correo copiado")}catch(e){t.select()}};
 $("#audn").onclick=()=>{auMark();xDlgClose();toast("✓ Apuntado: no volverá a avisar en tres días")}}
function auMark(){const o=auCfg();o.pd=Date.now();auSave(o);auAdd({id:"ped:"+Math.floor(Date.now()/DAY),ic:"autruck",t:"Recogida pedida al gestor",d:auDue().length+" por vaciar",a:"ped"});avBadge(avList())}

/* ---------- Anomalías ---------- */
function auAnom(){const c=auCfg(),L=[];if(!c.anom||recs.length<5)return L;const now=Date.now(),cw=v9kg(recs.filter(r=>r.ts>=now-7*DAY)),
 pv=[1,2,3,4].map(i=>v9kg(recs.filter(r=>r.ts>=now-(i+1)*7*DAY&&r.ts<now-i*7*DAY))),avg=pv.reduce((a,b)=>a+b,0)/4;
 if(pv.every(x=>x>0)&&avg>=5&&cw<avg*.5)L.push({id:"an:drop:"+wkStart(now),ic:xic("aupulse"),t:"Bajan los kilos anotados",d:`Esta semana, ${fmt(cw)} kg. Lo normal son ${fmt(avg)} kg`,a:{au:"res",lb:"Ver"}});
 const [m0]=auMo(0),[p0,p1]=auMo(1),A=recs.filter(r=>r.ts>=m0),B=recs.filter(r=>r.ts>=p0&&r.ts<p1);
 if(v9kg(A)>=10&&v9kg(B)>=10){const ra=100-auSum(A).sep,rb=100-auSum(B).sep;if(ra-rb>=10)L.push({id:"an:resto:"+auYm(m0),ic:xic("aupulse"),t:"Sube el resto",d:`Es el ${ra} % de lo anotado este mes. El mes pasado, el ${rb} %`,a:{au:"res",lb:"Ver"}})}
 try{if(typeof incLoad==="function"){incLoad();const m={};INC.filter(x=>x.kind==="mal"&&now-x.ts<14*DAY).forEach(x=>{const z=x.zona||x.bin;if(z)m[z]=(m[z]||0)+1});
  Object.entries(m).filter(e=>e[1]>=2).forEach(([z,n])=>L.push({id:"an:mal:"+z+":"+wkStart(now),ic:xic("aupulse"),t:"Fallos de separación en "+z,d:`${n} avisos de «mal separado» en dos semanas`,a:{au:"mal",z,lb:"Recordar"}}))}}catch(e){}
 return L}

/* ---------- Tareas que se hacen solas ---------- */
function auRep(){if(!auCfg().rep)return;const [a,b]=auMo(1),L=recs.filter(r=>r.ts>=a&&r.ts<b);if(!L.length)return;const s=auSum(L);
 auAdd({id:"rep:"+auYm(a),ic:"doc",t:"Informe de "+auMn(a)+" listo",d:`${fmt(s.kg)} kg · ${s.n} ${s.n===1?"recogida":"recogidas"} · ${s.sep} % separado`,a:"rep"})}
function auSem(){if(!auCfg().sem||typeof v9Week!=="function")return;const w=wkStart(Date.now()),L=recs.filter(r=>r.ts>=w-7*DAY&&r.ts<w);if(!L.length)return;
 auAdd({id:"sem:"+w,ic:"share",t:"Resumen semanal listo",d:`${fmt(v9kg(L))} kg la semana pasada`,a:"sem"})}
function auReto(){const c=auCfg();if(!c.reto||CLASES.length<2||!xsCanEdit()||!xsListo()||!recs.length)return;xsLoad();const [m0,m1]=auMo(0),ym=auYm(m0);if(c.rm===ym)return;
 if(XS.retos.some(r=>retState(r)!=="fin"))return;const n=new Date();if((m1-n.getTime())/DAY<6)return;
 const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),R={id:xid(),n:"Reto de "+auMn(m0),t:"all",m:TON.includes("resto")?"sep":XS.sedes.length>1&&XS.sedes.every(s=>s.p>0)?"kgp":"kg",d0:iso(n),d1:iso(new Date(m1-DAY)),pr:"",g:[],np:{},auto:1},i=n.getMonth()%4;
 if(XS.sedes.length>1)R.se=1;/* v50 · con varias sedes, el reto del mes es entre ellas */
 if(i===1)R.m="dias";else if(i===2)R.m="regs";else if(i===3){const [p0,p1]=auMo(1),k={};/* v50 · nunca un reto de «más kilos» de aerosoles, aceite o neumáticos: solo de lo que se separa a diario */
  TON.filter(t=>t!=="resto"&&!EXTRA.includes(t)&&!(ESG[t]||[])[1]).forEach(t=>k[t]=0);recs.filter(r=>r.ts>=p0&&r.ts<p1&&k[r.tipo]!==undefined).forEach(r=>k[r.tipo]+=r.kg);
  const lo=Object.entries(k).filter(e=>e[1]>0).sort((a,b)=>a[1]-b[1])[0];if(lo){R.t=lo[0];if(R.m==="sep")R.m=XS.sedes.length>1&&XS.sedes.every(s=>s.p>0)?"kgp":"kg"}}
 XS.retos.push(R);c.rm=ym;auSave(c);xsSave();auAdd({id:"reto:"+ym,ic:"trophy",t:"Reto de "+auMn(m0)+" creado",d:RMET[R.m]+(R.t!=="all"?" · "+T[R.t].n:""),a:"reto"})}
let AUT=0;
function auRun(){if(!$("#hav")||!recs)return;/* v53 · no todos los planes lo traen, y sin plan no se crean retos */const P=typeof planVer==="function";(!P||plnFalta(6)?[]:planVer()?[auRep,auSem]:[auRep,auSem,auReto]).forEach(f=>{try{f()}catch(e){}});try{avBadge(avList());wAuto()}catch(e){}}

/* ---------- En la campana de Avisos ---------- */
{const al0=avList;avList=function(){const L=al0.apply(this,arguments),ic={"🗑":"aubin","⚠":"warn","🏅":"trophy"};L.forEach(x=>{if(ic[x.ic])x.ic=xic(ic[x.ic])});
 try{const c=auCfg(),now=Date.now();
  auLog().filter(e=>now-e.ts<3*DAY&&e.a!=="ped").forEach(e=>L.push({id:"au:"+e.id,k:"auto",ic:xic(e.ic||"auto"),t:e.t,d:e.d,a:{au:e.a,id:e.id,lb:"Abrir"}}));
  if(c.ped&&auGestor()&&!(c.pd&&now-c.pd<3*DAY)){const D=auDue();if(D.length)L.push({id:"ped:"+Math.floor(now/DAY),k:"auto",ic:xic("autruck"),t:"Pedir recogida al gestor",d:D.length===1?"1 contenedor por vaciar":D.length+" contenedores por vaciar",a:{au:"ped",lb:"Preparar"}})}
  const B=sinGrupos()?[]:auBehind(auObj());if(B.length)L.push({id:"obj:"+auYm(now)+":"+B.map(o=>o.g).join(","),k:"auto",ic:xic("autarget"),t:"Objetivos del mes",d:B.length===1?B[0].g+" va por detrás de su objetivo":B.length+" "+GP.toLowerCase()+" van por detrás de su objetivo",a:{au:"obj",lb:"Ver"}});
  auAnom().forEach(x=>{x.k="auto";L.push(x)})}catch(e){}
 return L}}
{const ao=avOpen;avOpen=function(){ao.apply(this,arguments);const d=XD&&XD.d;if(!d)return;const L=avList();
 d.querySelectorAll("[data-av]").forEach(b=>{const x=L[+b.dataset.av];if(x&&x.a.au)b.textContent=x.a.lb||"Abrir"});
 d.addEventListener("click",e=>{const b=e.target.closest("[data-av]");if(!b)return;const x=L[+b.dataset.av];if(!x||!x.a.au)return;e.stopImmediatePropagation();xDlgClose(true);setTimeout(()=>auAct(x.a),40)},true);
 const cf=d.querySelector(".avcfg");if(cf){const b=document.createElement("button");b.type="button";b.className="btn ghost aulink";b.innerHTML=`${xic("auto")}<span>Piloto automático</span>`;b.onclick=()=>{xDlgClose(true);setTimeout(auOpen,40)};cf.before(b)}}}
function auAct(a){const k=a.au;
 if(k==="rep")auRepDlg();else if(k==="sem")v9Week();else if(k==="reto"){tab(3);setView("cla")}else if(k==="ped")auPed();else if(k==="obj")auOpen("obj");else if(k==="res"){tab(3);setView("res")}
 else if(k==="mal"){const txt=auF("{0}: en {1} se están mezclando residuos. Antes de tirar algo, mira el cartel del contenedor o búscalo en EcoPunto: {2}",auOrg(),a.z,location.href.split(/[?#]/)[0]);
  (async()=>{try{if(navigator.share){await navigator.share({text:txt});return}await navigator.clipboard.writeText(txt);toast("✓ Recordatorio copiado: pégalo en el chat del equipo")}catch(e){}})()}}

/* ---------- Informe del mes ---------- */
function auRepDlg(){const [a,b]=auMo(1),[c0,c1]=auMo(2),L=recs.filter(r=>r.ts>=a&&r.ts<b),P=recs.filter(r=>r.ts>=c0&&r.ts<c1),s=auSum(L),p=auSum(P),mn=auMn(a),
 dk=p.kg&&compOk(c0,c1)?Math.round((s.kg-p.kg)/p.kg*100):null,w=typeof v9Winner==="function"?v9Winner(1):{},ty={};L.forEach(r=>ty[r.tipo]=(ty[r.tipo]||0)+r.kg);const top=Object.entries(ty).sort((x,y)=>y[1]-x[1])[0];
 const txt=[auOrg()+" · "+auF("Informe de {0}",auMnL(a)),auF(s.n===1?"{0} kg anotados en {1} recogida.":"{0} kg anotados en {1} recogidas.",fmt(s.kg),s.n),dk!==null?auF("Frente al mes anterior: {0}.",(dk>=0?"+":"")+dk+" %"):"",
  auF("Separado: {0} %.",s.sep),top?auF("Lo que más: {0}, {1} kg.",auTx(T[top[0]].n).toLowerCase(),fmt(top[1])):"",w&&w.g?auF("Gana el mes: {0}.",w.g):""].filter(Boolean).join("\n");
 xDlg("Informe de "+mn,`<p class="wsub">Preparado automáticamente el día 1.</p>
 <div class="aukp"><div><b>${fmt(s.kg)} kg</b><small>anotados</small></div><div><b>${s.sep} %</b><small>separado</small></div>${dk===null?"":`<div><b>${(dk>=0?"+":"")+dk} %</b><small>frente al mes anterior</small></div>`}</div>
 ${w&&w.g?`<p class="auwin">${xic("medal")}<span>Gana el mes: <b>${esc(w.g)}</b></span></p>`:""}
 <div class="field"><label for="aurt">Resumen para compartir</label><textarea id="aurt" rows="${txt.split("\n").length+1}">${esc(txt)}</textarea></div>
 <div class="aubt"><button type="button" class="btn" id="aupdf">Descargar PDF</button><button type="button" class="btn ghost" id="aucp2">Compartir resumen</button></div>`);
 $("#aupdf").onclick=()=>{const m=$("#mper");if(!m)return;const v=m.value;m.value="pmes";try{$("#dpdf").click()}finally{setTimeout(()=>{m.value=v;try{pvr()}catch(e){}},50)}};
 $("#aucp2").onclick=async()=>{const t=$("#aurt").value;try{if(navigator.share){await navigator.share({text:t});return}await navigator.clipboard.writeText(t);toast("✓ Resumen copiado")}catch(e){}};
 const dp=$("#audip");if(dp)dp.onclick=()=>v9Diploma(1)}

/* ---------- Piloto automático: reglas, objetivos y registro ---------- */
function auOpen(focus){const c=auCfg(),O=auObj(),L=auLog(),R=auRules(),ro=cloud()&&!ORG.is_admin;
 const d=xDlg("Piloto automático",`<p class="wsub">EcoPunto hace solo estas tareas y te avisa en la campana. Apaga las que no quieras.</p>
 <ul class="aurl">${R.map(r=>`<li><span class="auic" aria-hidden="true">${xic(r[1])}</span><label class="ck" for="au-${r[0]}"><span><b>${esc(r[2])}</b><small>${esc(r[3])}</small></span><input type="checkbox" id="au-${r[0]}" data-au="${r[0]}"${c[r[0]]?" checked":""}${r[0]==="reto"&&ro?" disabled":""}></label></li>`).join("")}</ul>
 ${ro?`<p class="hint">El reto del mes lo crea el dispositivo de un responsable de la organización.</p>`:""}
 <section class="ausec" id="auobj"><h4 class="v9h">Objetivos de este mes</h4>
 <div class="field auup"><label for="auupi">Puntos que pedir por encima de su media de los tres últimos meses</label><input id="auupi" type="number" min="0" max="100" inputmode="numeric" value="${c.up}"></div>
 ${O.length?`<ol class="wlg auobl">${O.map(o=>`<li style="--w:${o.p*100}%"><span class="nm">${esc(o.g)}</span><b>${o.kg?o.v+" %":"—"} / ${o.t} %</b></li>`).join("")}</ol>`:`<p class="empty">Cuando haya datos de un mes completo, aquí saldrá el objetivo de cada uno.</p>`}</section>
 <section class="ausec"><h4 class="v9h">Gestor de residuos</h4><p class="wsub">${c.ge?"Los pedidos de recogida ya salen escritos para tu gestor.":"Pon el correo del gestor y los pedidos de recogida saldrán ya escritos."}</p><button type="button" class="wmini" id="auges">${c.ge?"Cambiar gestor":"Poner el gestor"}</button></section>
 <section class="ausec"><h4 class="v9h">Lo que ha hecho solo</h4>${L.length?`<ul class="aulog">${L.slice(0,8).map((e,i)=>`<li><span class="auic" aria-hidden="true">${xic(e.ic||"auto")}</span><span><b>${esc(e.t)}</b><small>${esc(auDay(e.ts))} · ${esc(e.d)}</small></span><button type="button" class="wmini" data-al="${i}">Abrir</button></li>`).join("")}</ul>`:`<p class="empty">Todavía nada. El primer informe saldrá a principios de mes y el primer resumen, el próximo lunes.</p>`}</section>`,{wide:true});
 d.addEventListener("change",e=>{const i=e.target;const o=auCfg();if(i.dataset.au){o[i.dataset.au]=i.checked;auSave(o);auRun();toast(i.checked?"✓ Activado":"Desactivado")}else if(i.id==="auupi"){o.up=Math.max(0,Math.min(100,parseInt(i.value)||0));auSave(o)}});
 $("#auges").onclick=()=>{xDlgClose(true);setTimeout(auPed,40)};
 d.querySelectorAll("[data-al]").forEach(b=>b.onclick=()=>{const e=L[+b.dataset.al];xDlgClose(true);setTimeout(()=>auAct({au:e.a}),40)});
 if(focus==="obj")setTimeout(()=>{const s=$("#auobj");if(s)s.scrollIntoView({block:"start"})},60)}

/* ---------- Widget de Inicio ---------- */
WDEF.auto=["Piloto automático","",xic("auto"),"Ajustar"];
(function(){const g=$("#wg");if(!g||$('#wg>[data-w="auto"]'))return;const a=document.createElement("article");a.className="w org-only";a.dataset.w="auto";a.style.setProperty("--wc","var(--verde)");a.innerHTML=`<div class="wb" id="w-auto"></div>`;
 const af=$('#wg>[data-w="reto"]')||$('#wg>[data-w="liga"]');af?af.after(a):g.appendChild(a)})();
function wAutoHead(){const w=$('#wg>.w[data-w="auto"]'),d=WDEF.auto;if(!w||w.querySelector(".wh"))return;const h=document.createElement("header");h.className="wh";
 h.innerHTML=`<span class="wi" aria-hidden="true">${d[2]}</span><h2>${esc(d[0])}</h2><button type="button" class="wlk" data-wl="auto">${esc(d[3])} <span aria-hidden="true">→</span></button><span class="wctl"><button type="button" data-wm="-1" aria-label="Mover antes">‹</button><button type="button" data-wm="1" aria-label="Mover después">›</button><button type="button" data-wx aria-label="Ocultar">×</button></span>`;w.insertBefore(h,w.firstChild)}
function wAuto(){const b=$("#w-auto");if(!b)return;wAutoHead();const c=auCfg(),n=new Date(),O=auObj(),B=auBehind(O),D=auDue(),R=[];xsLoad();
 const rt=XS.retos.find(r=>retState(r)==="act");
 if(c.rep)R.push(["doc","Próximo informe",auDay(new Date(n.getFullYear(),n.getMonth()+1,1))]);
 if(c.sem)R.push(["share","Resumen semanal","lunes"]);
 if(c.reto)R.push(["trophy","Reto del mes",rt?rt.n:"Se crea solo"]);
 if(c.obj&&O.length)R.push(["autarget","Objetivos",(O.length-B.length)+" de "+O.length+" en ritmo"]);
 if(c.ped)R.push(["autruck","Gestor",D.length?(D.length===1?"1 por vaciar":D.length+" por vaciar"):"Nada por vaciar"]);
 b.innerHTML=R.length?`<ul class="wau">${R.map(r=>`<li><span class="auic" aria-hidden="true">${xic(r[0])}</span><span>${esc(r[1])}</span><b>${esc(r[2])}</b></li>`).join("")}</ul>`:`<p class="wsub">Todas las tareas automáticas están apagadas.</p><button type="button" class="wmini" id="wauon">Activar</button>`;
 const x=$("#wauon");if(x)x.onclick=()=>auOpen()}
$("#wg")&&$("#wg").addEventListener("click",e=>{const b=e.target.closest('.wlk[data-wl="auto"]');if(!b)return;e.stopImmediatePropagation();auOpen()},true);
{const wr1=wRender;wRender=function(){wr1.apply(this,arguments);try{wAuto()}catch(e){}}}
try{if($("#wg .wh"))wRender()}catch(e){}

/* ---------- Accesos: Ajustes, Más, tu organización y Ctrl+K ---------- */
{const os=openSheet;openSheet=function(){os.apply(this,arguments);if($("#sauto"))return;const an=$("#savs");if(!an)return;const b=document.createElement("button");b.type="button";b.id="sauto";b.className="srow org-only";
 b.innerHTML=`<span class="sri">${sico("auto")}</span><span class="srt"><b>Piloto automático</b><small>Informes, retos, objetivos y pedidos al gestor que se hacen solos</small></span><span class="srch" aria-hidden="true">›</span>`;b.onclick=()=>{closeSheet();setTimeout(auOpen,60)};an.after(b)};stb.onclick=openSheet}
if(typeof v9Acts==="function"){const va=v9Acts;v9Acts=function(){const A=va.apply(this,arguments);A.push(["Piloto automático","automatico automatizar reglas informe mensual objetivos gestor pedido recogida anomalias",()=>auOpen()],["Pedir recogida al gestor","gestor pedir recogida correo",auPed]);return A}}
if(typeof mvTiles==="function"){const mt=mvTiles;mvTiles=function(){const T=mt.apply(this,arguments),i=T.findIndex(t=>t[0]==="bell");if(typeof esEquipo==="function"&&esEquipo())return T;/* las tareas solas las decide quien lleva la organización */T.splice(i<0?T.length:i+1,0,["auto","Piloto automático",()=>auOpen()]);return T}}
if(typeof mvLinks==="function"){const ml=mvLinks;mvLinks=function(){return ml.apply(this,arguments).filter(a=>a[1]!=="Piloto automático").map(a=>a[1]==="Pedir recogida al gestor"?["autruck",a[1],a[2]]:a)}}
if(typeof orTiles==="function"){const ot=orTiles;orTiles=function(){const T=ot.apply(this,arguments),i=T.findIndex(t=>t[0]==="orcfg");T.splice(i+1,0,["auto","Piloto automático",()=>auOpen()]);return T}}

{const rv=refreshViews;refreshViews=function(){rv.apply(this,arguments);clearTimeout(AUT);AUT=setTimeout(auRun,600)}}
try{auRun()}catch(e){}setInterval(auRun,30*60e3);document.addEventListener("visibilitychange",()=>{if(!document.hidden)auRun()});
