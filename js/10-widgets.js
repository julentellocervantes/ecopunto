/* =====================================================================
   v5 · Inicio con widgets · selector de espacio en el logo · modo pantalla
   ===================================================================== */
var WDEF={/* id: [título en organización, título personal, icono, enlace] */
 find:["¿Dónde va?","¿Dónde va?","🔎",""],meta:["Meta del mes","Tu meta del mes","🎯","Balance"],quick:["Anotar recogida","Anotar recogida","⚖️","Formulario completo"],
 liga:["Liga del mes","","🥇","Liga"],part:["Participación","","✓",""],
 last:["Últimas recogidas","Lo último que has anotado","♻️","Todo"],
 aten:["Necesita atención","","⚠️",""],reco:["Próximas recogidas","","🗑️",""],ahorro:["Ahorro estimado","","🎯","Cifras"],team:["Tu equipo","","🔗",""],bins:["Contenedores","Contenedores","🗑️",""],tip:["Consejo del día","Consejo del día","💡",""],app:["Lo que puedes hacer","Lo que puedes hacer","🛠",""],mes:["Este mes","","♻️","Balance"],inf:["Informe del mes","Tu resumen del mes","📄",""],inv:["Equipos","","💻","Abrir"],mapa:["Mapa del edificio","","🔳","Abrir"]};
var WST=null,WQK=null,TIPI=0,WEDIT=false,KIO=null;
const DAY=864e5,wkStart=ts=>{const d=new Date(ts);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()};
function wState(){if(!WST){const d=S.get("ep_home",null)||{};WST=Object.assign({q8:1,q9:1},d,{o:Array.isArray(d.o)?d.o:[],h:Array.isArray(d.h)?d.h:[]})}return WST}
function wIds(){return $$("#wg>.w").map(e=>e.dataset.w).filter(k=>{const e=$(`#wg>.w[data-w="${k}"]`);return !e.classList.contains("per-only")})}
function wOrder(){const s=wState(),ids=wIds();return s.o.filter(k=>ids.includes(k)).concat(ids.filter(k=>!s.o.includes(k)))}
function wSave(){S.set("ep_home",WST)}
function wInit(){$$("#wg>.w").forEach(w=>{const k=w.dataset.w,d=WDEF[k];if(!d||w.querySelector(".wh"))return;
  const h=document.createElement("header");h.className="wh";
  h.innerHTML=`<span class="wi" aria-hidden="true">${d[2]}</span><h2>${esc((d[0]))}</h2>${d[3]?`<button type="button" class="wlk" data-wl="${k}">${esc(d[3])} <span aria-hidden="true">→</span></button>`:""}<span class="wctl"><button type="button" data-wm="-1" aria-label="Mover antes">‹</button><button type="button" data-wm="1" aria-label="Mover después">›</button>${k==="find"?"":`<button type="button" data-wx aria-label="Ocultar">×</button>`}</span>`;
  w.insertBefore(h,w.firstChild)});
 $("#wg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const w=b.closest(".w"),k=w&&w.dataset.w;
  if(b.dataset.wl!==undefined){if(k==="quick")tab(1);else if(k==="inv")tab(2);else if(k==="liga"){tab(3);setView("cla")}else if(k==="last"){tab(3);setView("inf")}else if(k==="ahorro"){tab(3);setView("ges")}else tab(3);return}
  if(b.dataset.wm){const o=wOrder().filter(x=>!wState().h.includes(x)),i=o.indexOf(k),j=i+ +b.dataset.wm;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];WST.o=o.concat(wState().h);wSave();wLayout();vib(6);return}
  if(b.dataset.wx!==undefined){wState().h.push(k);wSave();wLayout();return}});
 $("#wedit").onclick=()=>wEditMode(!WEDIT);$("#wdone").onclick=()=>wEditMode(false);
 $("#htipn").onclick=()=>{TIPI++;wTip(true)};
 ;}
function wEditMode(on){WEDIT=on;$("#wg").classList.toggle("edit",on);$("#wtray").hidden=!on;$("#wedit").setAttribute("aria-pressed",String(on));$("#wedit span").textContent=on?"Listo":"Personalizar";wLayout();if(on)$("#wtray").scrollIntoView({block:"nearest",behavior:calm?"auto":"smooth"})}
function wLayout(){const s=wState(),o=wOrder();o.forEach((k,i)=>{const e=$(`#wg>.w[data-w="${k}"]`);if(!e)return;e.style.order=i;e.style.setProperty("--i",i);e.hidden=s.h.includes(k)});
 const hid=o.filter(k=>s.h.includes(k));$("#wtrc").innerHTML=hid.length?hid.map(k=>`<button type="button" class="chip" data-wa="${k}">➕ ${esc((WDEF[k][0]))}</button>`).join(""):'<span class="hint" style="margin:0">Todos los widgets están a la vista.</span>';
 $$("#wtrc [data-wa]").forEach(b=>b.onclick=()=>{WST.h=WST.h.filter(x=>x!==b.dataset.wa);wSave();wLayout()});wPack()}
function wRender(){if(!$("#wg"))return;if(!$("#wg .wh"))wInit();const s=stats(),n=new Date(),y=n.getFullYear(),m=n.getMonth(),M0=new Date(y,m,1).getTime(),mr=recs.filter(r=>r.ts>=M0);
 const dim=new Date(y,m+1,0).getDate(),left=dim-n.getDate()+1,need=Math.max(0,goal-s.mes);
 $("#hmx").innerHTML=s.mes>=goal?`<b class="wok">✓ Meta cumplida</b> · ${fmt(s.mes-goal)} kg por encima`:`Quedan <b>${left} días</b> y faltan <b>${fmt(need)} kg</b>, unos ${fmt(need/left)} kg al día.`;
 qBuild($("#w-quick"));wApp();wMes();wInf();wInv();wLast();wTip();
 {wLiga(mr);wPart(mr);wAten(s);wTeam();wReco();wAhorro()}
 wLayout();wDragInit();{const e=$("#sst");if(e){const pr=Math.min(1,s.mes/goal);e.innerHTML=`<small>${("Este mes")}</small><b>${fmt(s.mes)} kg</b><span class="sbar"><i style="--p:${pr}"></i></span><small>${Math.round(pr*100)} % de la meta · ${fmt(s.co2)} kg CO2 evitados</small>`}}if(KIO)kioRender()}
/* Anotar rápido */
function wQuick(){const b=$("#w-quick");if(!b)return;if(!WQK||!TON.includes(WQK.t))WQK={t:TON.includes(R.t)?R.t:TON[0]};
 if(!b.dataset.ok){b.dataset.ok=1;
  b.innerHTML=`<div class="qt" role="radiogroup" aria-label="Tipo de residuo">${TON.map(k=>`<button type="button" role="radio" data-k="${k}" style="--c:${T[k].c}" title="${esc(T[k].n)}" aria-label="${esc(T[k].n)}"><span aria-hidden="true">${T[k].e}</span></button>`).join("")}</div><p class="qtn" id="qtn"></p>
  <div class="qkr"><button type="button" class="kb" data-qd="-0.5" aria-label="Medio kilo menos">−</button><input id="qkg" type="text" inputmode="decimal" placeholder="kg" autocomplete="off" aria-label="Kilos"><button type="button" class="kb" data-qd="0.5" aria-label="Medio kilo más">+</button><button type="button" class="btn" id="qsv">Guardar</button></div>
  <div class="qps">${[0.5,1,2,5].map(v=>`<button type="button" data-qp="${v}">${fmt(v)} kg</button>`).join("")}</div><p class="qfor" id="qfor"></p>`;
  b.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;const i=$("#qkg");
   if(x.dataset.k){WQK.t=x.dataset.k;wQuick();return}
   if(x.dataset.qp){i.value=String(x.dataset.qp).replace(".",",");i.classList.remove("bad");return}
   if(x.dataset.qd){const v=parseFloat(i.value.replace(",","."));i.value=String(Math.max(.5,Math.round(((isNaN(v)?0:v)+ +x.dataset.qd)*10)/10)).replace(".",",");return}
   if(x.id==="qsv")qSave()});
  $("#qkg").addEventListener("keydown",e=>{if(e.key==="Enter")qSave()})}
 $$("#w-quick .qt button").forEach(x=>{const on=x.dataset.k===WQK.t;x.classList.toggle("on",on);x.setAttribute("aria-checked",String(on))});
 $("#qtn").textContent=T[WQK.t].n;$("#qfor").innerHTML=(`Para <b>${esc(R.c)}</b> · ${esc(R.z)} <button type="button" class="lnk" data-g2="1">cambiar</button>`);
 const cg=$("#qfor [data-g2]");if(cg)cg.onclick=()=>tab(1)}
function qSave(){const i=$("#qkg"),raw=i.value.trim().replace(",","."),kg=parseFloat(raw);
 if(!/^\d+(\.\d+)?$/.test(raw)||!(kg>0)||kg>10000){i.classList.add("bad");toast("Escribe los kilos, por ejemplo 2,5");i.focus();return}
 i.classList.remove("bad");i.value="";const t=WQK.t,it={id:rid(),ts:Date.now(),clase:R.c,zona:R.z,tipo:t,kg,reuse:false,est:false};fx($("#qsv"));
 if(cloud()){cloudAdd(it);return}recs.unshift(it);saveLocal();rsum();home();const c=co2(it);toast("✓ Guardado: "+fmt(kg)+" kg de "+T[t].n.toLowerCase()+(c>0?" · "+fmt(c)+" kg CO2 evitados":""))}
/* Últimas recogidas */
function wLast(){const b=$("#w-last");if(!b)return;b.innerHTML=recs.slice(0,5).map(r=>`<div class="rec"><span aria-hidden="true">${T[r.tipo].e}</span><span>${esc(T[r.tipo].n)}<small>${(esc(r.clase)+" · "+esc(zonaL(r.zona))+" · ")}${ago(r.ts)}</small></span><b>${r.est?"≈ ":""}${fmt(r.kg)} kg</b></div>`).join("")||`<p class="wempty">Aún no hay nada anotado. Usa <b>Anotar rápido</b> cuando vacíes una papelera.</p>`}
/* Semana a semana (8 semanas) */
/* Consejo */
function wTip(next){const ids=TON.length?TON:Object.keys(T),t=T[ids[(Math.floor(Date.now()/DAY)+TIPI)%ids.length]],p=$("#htip");p.innerHTML=`<span class="wtc" style="--c:${t.c}" aria-hidden="true">${t.e}</span><span><b>${esc(t.n)}</b>${esc(t.t)}</span>`;if(next&&!calm){p.classList.remove("flip");void p.offsetWidth;p.classList.add("flip")}}
/* Organización: liga, participación, atención y equipo */
function wLiga(mr){const b=$("#w-liga");if(!b)return;const g={};mr.forEach(r=>g[r.clase]=(g[r.clase]||0)+r.kg);const e=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=e.length?e[0][1]:1;
 b.innerHTML=e.length?`<ol class="wlg">${e.map(([c,v],i)=>`<li style="--w:${v/mx*100}%"><span class="rk" aria-hidden="true">${["🥇","🥈","🥉"][i]||i+1}</span><span class="nm">${esc(c)}</span><b>${fmt(v)} kg</b></li>`).join("")}</ol>`:`<p class="wempty">Nadie ha anotado este mes todavía. Quien anote primero, lidera la liga.</p>`}
function wPart(mr){const b=$("#w-part");if(!b)return;const on=new Set(mr.map(r=>r.clase)),all=CLASES,ok=all.filter(c=>on.has(c)),no=all.filter(c=>!on.has(c)),p=all.length?ok.length/all.length:0,C=2*Math.PI*26;
 b.innerHTML=`<div class="wpt"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="bgc"/><circle cx="32" cy="32" r="26" class="fgc" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-p)}"/></svg><div><span class="wn">${ok.length}<small> de ${all.length}</small></span><p class="wsub">${esc(GP.toLowerCase())} han anotado este mes</p></div></div>${no.length?`<p class="wsub" style="margin:10px 0 6px">Faltan:</p><div class="wmiss">${no.slice(0,8).map(c=>`<span>${esc(c)}</span>`).join("")}${no.length>8?`<span>y ${no.length-8} más</span>`:""}</div><button type="button" class="wmini" id="wrem">Enviar recordatorio</button>`:`<p class="wsub wok" style="margin-top:10px">✓ Participan todos. ¡Así sí!</p>`}`;
 const rb=$("#wrem");if(rb)rb.onclick=async()=>{const nm=(cloud()?ORG.name:CFG.nombre)||"EcoPunto",u=cloud()?invUrl():defBase()||location.href.split(/[?#]/)[0],
  txt=`♻️ ${nm}: este mes aún no han anotado reciclaje ${no.join(", ")}. Cuando vaciéis una papelera, apuntadlo en EcoPunto: ${u}`;
  try{if(navigator.share){await navigator.share({text:txt});return}await navigator.clipboard.writeText(txt);toast("✓ Recordatorio copiado: pégalo en el chat del equipo")}catch(e){}}}
const invUrl=()=>(defBase()||location.href.split(/[?#]/)[0])+"?org="+ORG.code;
function wAten(s){const b=$("#w-aten");if(!b)return;const L=[],now=Date.now(),n=new Date(),dim=new Date(n.getFullYear(),n.getMonth()+1,0).getDate();
 const pw=INV.filter(it=>needW(it)&&!it.bor&&!it.sal).length;if(pw)L.push(["⚠️",`${pw} ${pw===1?"equipo espera":"equipos esperan"} el borrado de datos`,"inv"]);
 if(cloud()){const q=Q().filter(x=>x.code===ORG.code).length;if(q)L.push(["⬆️",`${q} ${q===1?"registro":"registros"} sin enviar: se mandarán al volver la conexión`,""])}
 if(recs.length){const lz={};recs.forEach(r=>lz[r.zona]=Math.max(lz[r.zona]||0,r.ts));const idle=ZONAS.filter(z=>!lz[z]||now-lz[z]>14*DAY);idle.slice(0,3).forEach(z=>L.push(["🗑️",`${zonaL(z)}: sin recogidas en 2 semanas`,"anotar"]));if(idle.length>3)L.push(["🗑️",`Y ${idle.length-3} zonas más sin recogidas recientes`,"anotar"])}
 if(n.getDate()>7&&s.mes<goal*(n.getDate()/dim)*.6)L.push(["🎯",`Vais por detrás del ritmo: ${fmt(s.mes)} de ${fmt(goal)} kg`,"bal"]);
 if(s.demo&&!cloud())L.push(["📄","Hay datos de demostración mezclados","demo"]);
 if(!cloud()&&sb)L.push(["🔗","Los datos solo están en este dispositivo","share"]);
 b.innerHTML=L.length?`<ul class="wat">${L.map(([e,t,a])=>`<li><button type="button" data-at="${a}"><span aria-hidden="true">${e}</span><span>${esc(t)}</span>${a?'<i aria-hidden="true">→</i>':""}</button></li>`).join("")}</ul>`:`<p class="wsub wok">✓ Todo en orden. Nada pendiente.</p>`;
 $$("#w-aten [data-at]").forEach(x=>x.onclick=()=>{const a=x.dataset.at;if(a==="inv"){tab(2);eView("inv")}else if(a==="anotar")tab(1);else if(a==="bal")tab(3);else if(a==="demo")$("#demox").click();else if(a==="share"){openOnb();obGo(2)}})}
function wTeam(){const b=$("#w-team");if(!b)return;
 if(cloud())b.innerHTML=`<p class="wsub">Código para unirse</p><div class="wcode">${esc(ORG.code).split("").map(c=>`<span>${c}</span>`).join("")}</div><p class="wsub">${esc(ORG.name)}${ORG.is_admin?" · eres responsable":""}</p><div class="wbtns"><button type="button" class="wmini" id="wtinv">Copiar invitación</button><button type="button" class="wmini" id="wtkio">Modo pantalla</button></div>`;
 else b.innerHTML=`<p class="wsub">Ahora los registros se guardan solo en este dispositivo. Comparte la organización para que todos sumen en la misma liga.</p><div class="wbtns"><button type="button" class="wmini" id="wtsh">Compartir con mi equipo</button><button type="button" class="wmini" id="wtkio">Modo pantalla</button></div>`;
 const i=$("#wtinv");if(i)i.onclick=async()=>{try{await navigator.clipboard.writeText(invUrl());toast("✓ Invitación copiada")}catch(e){prompt("Copia el enlace:",invUrl())}};
 const s2=$("#wtsh");if(s2)s2.onclick=()=>{openOnb();obGo(2)};$("#wtkio").onclick=kioOpen}
/* ---------- Modo pantalla: para la tele del vestíbulo o la sala de descanso ---------- */
function kioOpen(){if(KIO)return;closeSpm();KIO=document.createElement("div");KIO.className="kio";KIO.setAttribute("role","dialog");KIO.setAttribute("aria-label","Modo pantalla");document.body.appendChild(KIO);
 KIO.t=setInterval(()=>{TIPI++;kioRender()},15000);KIO.c=setInterval(()=>kioClock(),10000);kioRender();try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}
 document.addEventListener("keydown",kioKey)}
function kioKey(e){if(e.key==="Escape")kioClose()}
function kioClose(){if(!KIO)return;clearInterval(KIO.t);clearInterval(KIO.c);KIO.remove();KIO=null;document.removeEventListener("keydown",kioKey);try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}}
function kioRender0(){if(!KIO)return;const s=stats(),n=new Date(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),mr=recs.filter(r=>r.ts>=M0),g={};mr.forEach(r=>g[r.clase]=(g[r.clase]||0)+r.kg);
 const e=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=e.length?e[0][1]:1,pr=Math.min(1,s.mes/goal),ids=TON.length?TON:Object.keys(T),t=T[ids[(Math.floor(Date.now()/DAY)+TIPI)%ids.length]],nm=(cloud()?ORG.name:CFG.nombre)||"EcoPunto";
 KIO.innerHTML=`<button type="button" class="kx" aria-label="Salir del modo pantalla">×</button><header><div><span class="kw">EcoPunto</span><b>${esc(nm)}</b></div><time>${n.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}</time></header>
 <section class="kg"><div class="kc kmeta"><p>Meta de ${MES[n.getMonth()]}</p><div class="kbar"><i style="--p:${pr*100}%"></i></div><span class="kn">${Math.round(pr*100)} %</span><small>${fmt(s.mes)} de ${fmt(goal)} kg</small></div>
 <div class="kc"><p>CO<sub>2</sub> evitado</p><span class="kn">${fmt(s.co2)}</span><small>kg · como ${fq(s.co2/0.15)} km sin coche</small></div>
 <div class="kc klg"><p>Liga de ${esc(GP.toLowerCase())} · este mes</p>${e.length?e.map(([c,v],i)=>`<div class="kr" style="--w:${v/mx*100}%;--d:${i*90}ms"><span>${["🥇","🥈","🥉"][i]||i+1}</span><b>${esc(c)}</b><em>${fmt(v)} kg</em></div>`).join(""):"<small>Aún sin registros este mes</small>"}</div>
 <div class="kc ktip" style="--c:${t.c}"><p>¿Sabías que…?</p><b>${esc(t.n)}</b><span>${esc(t.t)}</span></div>
 ${cloud()?`<div class="kc kqr"><p>Únete y anota</p><div class="kq">${(()=>{try{return qrSVG(invUrl(),"M")}catch(x){return""}})()}</div><span class="kcode">${esc(ORG.code)}</span></div>`:""}</section>`;
 KIO.querySelector(".kx").onclick=kioClose}
/* ---------- Selector de espacio en el logo ---------- */
const SPIC={per:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',org:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5l8-3v19M12 8l8 3v10M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/></svg>'};
const spCol=x=>x.id==="demo"?"#C79A00":"var(--azul)";
function spInfo(x){
 const c=SP.peek(x.id,"ep_cfg")||{},code=SP.peek(x.id,"ep_org")||"",oc=code&&S.get("ep_orgc_"+code,null),n=(oc&&oc.name)||c.nombre||x.n||"Organización";
 return{n,sub:x.id==="demo"?"Datos de ejemplo":code?"Compartida · código "+code:c.nombre?"En este dispositivo":"Sin configurar todavía",logo:typeof c.logo==="string"&&/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(c.logo)?c.logo:""}}
function spUI(){try{orgMarquee()}catch(e){}const me=SP.cur,inf={n:(cloud()?ORG.name:CFG.nombre)||spInfo(me).n};if(me.k==="org"&&!/^Organización$/.test(inf.n))SP.name(me.id,inf.n);
 $$(".brand").forEach(b=>{if(!b.querySelector(".spc")){const s=document.createElement("span");s.className="spc";s.innerHTML=`<i class="spi"></i><b class="spn"></b><svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>`;b.appendChild(s)}
  b.querySelector(".spi").innerHTML=SPIC[me.k];b.querySelector(".spn").textContent=inf.n;b.removeAttribute("aria-label");if(!b.querySelector(".spx")){const x=document.createElement("span");x.className="vh spx";x.textContent=": cambiar de espacio";b.appendChild(x)}})}
function closeSpm(){const m=$("#spm");if(m){m.remove();$$(".brand").forEach(b=>b.setAttribute("aria-expanded","false"));document.removeEventListener("pointerdown",spOut,true);document.removeEventListener("keydown",spKey)}}
function spOut(e){if(!e.target.closest("#spm,.brand"))closeSpm()}
function spKey(e){if(e.key==="Escape"){closeSpm();const b=$$(".brand").find(x=>x.offsetParent);if(b)b.focus()}}
function openSpm(btn){if($("#spm")){closeSpm();return}const m=document.createElement("div");m.id="spm";m.className="spm";m.setAttribute("role","dialog");m.setAttribute("aria-label","Cambiar de espacio");
 const L=SP.list;
 m.innerHTML=`<h3>Tus organizaciones</h3>${L.map(x=>{const i=spInfo(x),on=x.id===SP.id;return `<button type="button" class="spr${on?" on":""}" data-sp="${esc(x.id)}" style="--c:${spCol(x)}"${on?' aria-current="true"':""}><span class="av">${i.logo?`<img src="${i.logo}" alt="">`:x.k==="per"?SPIC.per:esc((i.n.match(/\p{L}|\d/gu)||["?"]).slice(0,2).join("").toUpperCase())}</span><span class="tx"><b>${esc(i.n)}</b><small>${esc(i.sub)}</small></span>${on?'<span class="ck" aria-hidden="true">✓</span>':""}</button>`}).join("")}
 <div class="sep"></div><button type="button" class="spa" id="spnew"><span class="pl" aria-hidden="true">+</span>Crear una organización</button>
 <button type="button" class="spa" id="spjo"><span class="pl" aria-hidden="true">#</span>Unirme con un código</button>
 <div class="spj" id="spjf" hidden><input id="spjc" type="text" maxlength="12" autocapitalize="characters" autocomplete="off" placeholder="Ejemplo: K7P3QX" aria-label="Código de la organización"><button type="button" class="btn" id="spjb">Unirme</button></div>
 ${(`<button type="button" class="spa" id="spkio"><span class="pl" aria-hidden="true">▣</span>Modo pantalla para la tele</button>`)}`;
 document.body.appendChild(m);const r=btn.getBoundingClientRect();if(innerWidth>=900){m.style.left=Math.max(12,r.left)+"px";m.style.top=(r.bottom+8)+"px"}
 btn.setAttribute("aria-expanded","true");setTimeout(()=>{document.addEventListener("pointerdown",spOut,true);document.addEventListener("keydown",spKey)},0);
 m.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{const id=b.dataset.sp;if(id===SP.id){closeSpm();return}spGo(id,b)});
 $("#spnew").onclick=e=>spNew(e.currentTarget);$("#spjo").onclick=()=>{const f=$("#spjf");f.hidden=!f.hidden;if(!f.hidden)$("#spjc").focus()};
 $("#spjb").onclick=spJoin;$("#spjc").onkeydown=e=>{if(e.key==="Enter")spJoin()};const k=$("#spkio");if(k)k.onclick=kioOpen;
 const f=m.querySelector(".spr.on")||m.querySelector("button");if(f)f.focus()}
function spWipe(c,label,el,after){const w=document.createElement("div");w.className="spw";const r=el&&el.getBoundingClientRect?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
 w.style.setProperty("--x",(r.left+r.width/2)+"px");w.style.setProperty("--y",(r.top+r.height/2)+"px");w.style.setProperty("--c",c);w.innerHTML=`<b>${esc(label)}</b>`;document.body.appendChild(w);
 if(calm){after();return}requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.add("go")));setTimeout(after,560)}
function spGo(id,el,skip){const x=SP.list.find(y=>y.id===id);if(!x)return;SP.go(id);try{sessionStorage.setItem("ep_skip",skip||"sp:"+spInfo(x).n)}catch(e){}
 spWipe(spCol(x),spInfo(x).n,el,()=>{location.hash="";location.reload()})}
function spNew(el){const ex=SP.list.find(x=>x.k==="org"&&!SP.peek(x.id,"ep_cfg")&&!SP.peek(x.id,"ep_org")&&x.id!=="demo"),id=ex?ex.id:SP.newId();if(!ex)SP.add({id,k:"org",n:"Nueva organización"});spGo(id,el,"onb")}
async function spJoin(){const code=$("#spjc").value.trim().toUpperCase();if(!code)return;if(!sb){toast("Esta copia de la app no tiene servidor para compartir datos");return}
 const {data,error}=await sb.rpc("ep_org",{p_code:code});if(error){toast(errMsg(error));return}spEntra(data,$("#spjb"))}
/* Pone una organización compartida en su propio espacio y entra en ella */
function spEntra(data,el,modo,mas){
 let x=SP.list.find(y=>y.k==="org"&&String(SP.peek(y.id,"ep_org")||"").toUpperCase()===data.code);
 if(!x){const ex=SP.list.find(y=>y.k==="org"&&!SP.peek(y.id,"ep_cfg")&&!SP.peek(y.id,"ep_org")&&y.id!=="demo");x=ex||SP.add({id:SP.newId(),k:"org",n:data.name});
  const c=defCfg({centro:"edu",empresa:"emp",oficina:"emp"}[data.kind]||"otr");c.nombre=data.name;if(mas){Object.assign(c,mas.cfg);SP.put(x.id,"ep_biz",mas.biz)}SP.put(x.id,"ep_cfg",c);SP.put(x.id,"ep_org",data.code);SP.put(x.id,"ep_meta",{centro:data.name,autores:""})}
 S.set("ep_orgc_"+data.code,Object.assign({},data,{admin_code:null}));SP.name(x.id,data.name);spGo(x.id,el,(modo||"join")+":"+data.code)}

$$(".brand").forEach(b=>b.onclick=()=>openSpm(b));
$("#spdel").onclick=async e=>{const b=e.currentTarget;if(!b.dataset.sure){if(!(await askPin("Escribe el PIN para quitar este espacio.")))return;b.dataset.sure=1;b.textContent="Pulsa otra vez: se borran sus datos de este dispositivo";return}
 const nx=SP.del(SP.id);closeSheet();spGo(nx,b)};
/* =====================================================================
   v6 · Tablero que cabe en la pantalla del ordenador (con páginas) y
   widgets que se mueven manteniendo pulsado
   ===================================================================== */
var BP=0,BPN=1,WDRAG=null,BWH=0;
const WSZ={find:[2,2],quick:[1,2],bins:[2,1]};
/* Tablero por páginas sin desplazamiento: solo en el estilo divertido. En el profesional las secciones se desplazan con normalidad (nada se encoge ni se recorta). */
const boardOn=()=>!document.documentElement.hasAttribute("data-pro")&&matchMedia("(min-width:900px) and (min-height:600px)").matches;
function wPack(){const g=$("#wg");if(!g)return;let pg=$("#wpg");
 if(!pg){pg=document.createElement("div");pg.className="wpg";pg.id="wpg";pg.hidden=true;pg.innerHTML=`<button type="button" data-pd="-1" aria-label="Página anterior">‹</button><span class="dots"></span><button type="button" data-pd="1" aria-label="Página siguiente">›</button>`;$("#wedit").before(pg);
  pg.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.pd)wPage(BP+ +b.dataset.pd);else if(b.dataset.pi)wPage(+b.dataset.pi)})}
 if(!boardOn()){g.classList.remove("board");$$("#wg>.w").forEach(e=>{e.style.gridColumn=e.style.gridRow="";e.classList.remove("off")});pg.hidden=true;return}
 g.classList.add("board");const r=g.getBoundingClientRect(),C=Math.max(2,Math.min(5,Math.floor((r.width+14)/250))),RW=Math.max(4,Math.min(9,Math.floor((r.height+14)/112)));
 g.style.setProperty("--bc",C);g.style.setProperty("--br",RW);
 if(!r.width||!r.height)return;const vis=wOrder().filter(k=>!wState().h.includes(k)&&$(`#wg>.w[data-w="${k}"]`));let p=-1,occ;const nw=()=>{p++;occ=Array.from({length:RW},()=>Array(C).fill(0))};
 const SZ={},WS2={quick:[2,5],mapa:[2,3],find:[1,4],bins:[2,2],app:[2,3],mes:[2,3],inf:[1,2],inv:[1,2]};vis.forEach(k=>SZ[k]=(WS2[k]||[1,2]).slice());if($("#out").children.length)SZ.find=[Math.min(2,C),RW];
 const place=()=>{p=-1;nw();vis.forEach(k=>{let [w,h]=SZ[k];w=Math.min(w,C);h=Math.min(h,RW);let pos=null;
  for(let t=0;t<2&&!pos;t++){for(let y=0;y<=RW-h&&!pos;y++)for(let x=0;x<=C-w&&!pos;x++){let ok=true;for(let a=0;a<h&&ok;a++)for(let b=0;b<w;b++)if(occ[y+a][x+b]){ok=false;break}if(ok)pos=[x,y]}if(!pos)nw()}
  for(let a=0;a<h;a++)for(let b=0;b<w;b++)occ[pos[1]+a][pos[0]+b]=1;
  const e=$(`#wg>.w[data-w="${k}"]`);e.dataset.pg=p;e.style.gridColumn=(pos[0]+1)+" / span "+w;e.style.gridRow=(pos[1]+1)+" / span "+h})};
 $$("#wg>.w").forEach(e=>{e.classList.remove("off","over");[...e.children].forEach(c=>c.style.zoom="")});
 for(let it=0;it<10;it++){place();let grew=false;vis.forEach(k=>{const e=$(`#wg>.w[data-w="${k}"]`);if(e.scrollHeight<=e.clientHeight+2)return;const z=SZ[k];if(z[1]<RW){z[1]++;grew=true}else if(z[0]<C){z[0]++;grew=true}else e.classList.add("over")});if(!grew)break}
 $$("#wg>.w.over").forEach(e=>{fitScale(e,.74);if(e.scrollHeight<=e.clientHeight+2)e.classList.remove("over")});
 BPN=p+1;if(BP>=BPN)BP=BPN-1;pg.hidden=BPN<2;pg.querySelector(".dots").innerHTML=Array.from({length:BPN},(_,i)=>`<button type="button" data-pi="${i}" aria-label="Página ${i+1}"${i===BP?' aria-current="true"':""}></button>`).join("");wShow(0)}
function wShow(dir){const g=$("#wg");$$("#wg>.w").forEach(e=>{const on=+e.dataset.pg===BP;e.classList.toggle("off",g.classList.contains("board")&&!on)});
 $$("#wpg .dots button").forEach((b,i)=>{if(i===BP)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
 if(dir&&!calm){g.classList.remove("sl","sr");void g.offsetWidth;g.classList.add(dir>0?"sl":"sr")}}
function wPage(i){i=Math.max(0,Math.min(BPN-1,i));if(i===BP)return;const d=i>BP?1:-1;BP=i;wShow(d);vib(6)}
/* rueda del ratón y teclado para pasar de página */
let wWheelT=0;
document.addEventListener("wheel",e=>{const g=$("#wg");if(!g||!g.classList.contains("board")||curTab!==0||BPN<2||!e.target.closest||!e.target.closest("#p1"))return;
 const sc=e.target.closest(".w");if(sc){let el=e.target;while(el&&el!==sc.parentNode){if(el.scrollHeight>el.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowY)){const up=e.deltaY<0;if(up?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1)return}el=el.parentNode}}
 const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(Math.abs(d)<12)return;const n=Date.now();if(n-wWheelT<650)return;wWheelT=n;wPage(BP+(d>0?1:-1))},{passive:true});
document.addEventListener("keydown",e=>{if(curTab!==0||!$("#wg.board")||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||""))return;if(e.key==="PageDown")wPage(BP+1);if(e.key==="PageUp")wPage(BP-1)});
let wRsT=0;window.addEventListener("resize",()=>{clearTimeout(wRsT);wRsT=setTimeout(wPack,120)});
/* ---------- Arrastrar widgets: mantener pulsado y mover ---------- */
function wDragInit(){const g=$("#wg");if(!g||g.dataset.dg)return;g.dataset.dg=1;
 g.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;const w=e.target.closest("#wg>.w");if(!w||e.target.closest("input,textarea,select"))return;
  const st={w,x:e.clientX,y:e.clientY,id:e.pointerId,on:false};
  const mv=ev=>{if(ev.pointerId!==st.id)return;if(!st.on){if(Math.hypot(ev.clientX-st.x,ev.clientY-st.y)>8)end();return}ev.preventDefault();wDragMove(st,ev)};
  const up=ev=>{if(ev.pointerId!==st.id)return;if(st.on)wDrop(st,ev);end()};
  const cc=ev=>{if(ev.pointerId!==st.id)return;if(st.on)wDrop(st,null);end()};
  const end=()=>{clearTimeout(st.t);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",cc)};
  st.t=setTimeout(()=>wDragStart(st),WEDIT?140:340);addEventListener("pointermove",mv,{passive:false});addEventListener("pointerup",up);addEventListener("pointercancel",cc)});
 document.addEventListener("touchmove",e=>{if(WDRAG)e.preventDefault()},{passive:false});
 g.addEventListener("contextmenu",e=>{if(WDRAG||e.target.closest("#wg>.w")&&e.pointerType!=="mouse"&&!e.target.closest("input,textarea"))e.preventDefault()});
 g.addEventListener("click",e=>{if(g.dataset.jd){e.stopPropagation();e.preventDefault()}},true)}
function wDragStart(st){st.on=true;WDRAG=st;const w=st.w,g=$("#wg");st.mx=0;w.classList.add("lift");g.classList.add("dragging");document.body.classList.add("nosel");try{getSelection().removeAllRanges()}catch(e){}vib(14);
 if(!$("#wdh")){const h=document.createElement("div");h.id="wdh";h.className="wdh";h.textContent="Suelta sobre otro widget para cambiarlos de sitio";document.body.appendChild(h)}}
function wDragMove(st,ev){const dx=ev.clientX-st.x,dy=ev.clientY-st.y;st.mx=Math.max(st.mx,Math.hypot(dx,dy));st.w.style.translate=dx+"px "+dy+"px";
 const el=document.elementFromPoint(ev.clientX,ev.clientY),t=el&&el.closest&&el.closest("#wg>.w:not(.lift):not(.off)");
 $$("#wg>.w.drop").forEach(x=>{if(x!==t)x.classList.remove("drop")});if(t)t.classList.add("drop");st.tg=t||null;
 const g=$("#wg");if(g.classList.contains("board")&&BPN>1){const r=g.getBoundingClientRect(),edge=ev.clientX<r.left+36?-1:ev.clientX>r.right-36?1:0;
  if(edge&&!st.et){st.et=setTimeout(()=>{st.et=0;const ob=BP;wPage(BP+edge);if(BP!==ob){st.w.dataset.pg=BP;st.w.classList.remove("off")}},520)}else if(!edge&&st.et){clearTimeout(st.et);st.et=0}}
 else{const m=$("#main"),r=m.getBoundingClientRect();if(ev.clientY<r.top+70)m.scrollTop-=14;else if(ev.clientY>r.bottom-90)m.scrollTop+=14}}
function wDrop(st,ev){const g=$("#wg"),w=st.w,t=st.tg;clearTimeout(st.et);WDRAG=null;document.body.classList.remove("nosel");const h=$("#wdh");if(h)h.remove();
 $$("#wg>.w.drop").forEach(x=>x.classList.remove("drop"));g.classList.remove("dragging");
 if(st.mx>8){g.dataset.jd=1;setTimeout(()=>delete g.dataset.jd,60)}
 const before=new Map($$("#wg>.w:not([hidden])").map(e=>[e,e.getBoundingClientRect()]));
 if(ev&&t&&st.mx>8){const o=wOrder(),a=o.indexOf(w.dataset.w),b=o.indexOf(t.dataset.w);o.splice(a,1);o.splice(b,0,w.dataset.w);WST.o=o;wSave();
  w.style.translate="";w.classList.remove("lift");wLayout();toast("Widget movido");
  if(!calm)$$("#wg>.w:not([hidden]):not(.off)").forEach(e=>{const r0=before.get(e),r1=e.getBoundingClientRect();if(!r0)return;let dx=r0.left-r1.left,dy=r0.top-r1.top;
   if(e===w){const tr=(st.w._t||[0,0]);dx=r0.left-r1.left;dy=r0.top-r1.top}if(!dx&&!dy)return;
   e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],{duration:520,easing:"cubic-bezier(.3,1.4,.45,1)"})})}
 else{const tr=w.style.translate;w.classList.remove("lift");w.style.translate="";if(tr&&!calm)w.animate([{translate:tr},{translate:"0 0"}],{duration:420,easing:"cubic-bezier(.3,1.4,.45,1)"});wShow(0)}}
go=(function(o){return function(i,f){const r=o(i,f);if(i===0){requestAnimationFrame(wPack);setTimeout(wPack,80)}return r}})(go);
