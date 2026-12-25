/* =====================================================================
   v9 · Siguiente ronda de mejoras
   1. Previsión del mes            6. Diploma PDF del ganador del mes
   2. Avisos desde el QR           7. Recogidas al calendario (.ics)
   3. Página pública de impacto    8. Copia de seguridad e importar CSV
   4. Indicadores ESG (GRI 306)    9. Buscador de acciones (Ctrl+K)
   5. Resumen semanal para compartir  10. Rachas de cada grupo
   Avisos y página pública usan supabase/v9_mejoras.sql. Si el servidor
   aún no lo tiene, los avisos se guardan en el dispositivo.
   ===================================================================== */
Object.assign(SIC,{
 flame:'<path d="M12 22c4 0 7-2.7 7-6.6 0-3.4-2.2-5.3-3.6-7.4-.6 1.6-1.4 2.6-2.6 3C13 7.6 11.6 4.8 9 2c.3 3.4-1.6 5.6-3.1 7.6C4.7 11.2 5 13 5 15.4 5 19.3 8 22 12 22z"/><path d="M12 22c-1.8 0-3-1.2-3-3 0-1.7 1.4-2.6 2-4 .9 1 1.5 1.3 2.2 1.3.4.8.8 1.6.8 2.7 0 1.8-.9 3-2 3z"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3v3H8z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
 leaf:'<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19c3-4 6-7 10-9"/>',
 warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
 cmd:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10l3 2-3 2M12 15h5"/>',
 medal:'<circle cx="12" cy="15" r="6"/><path d="M8 3l4 6 4-6M12 12.5l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 14.8l2-.3z"/>'});
["ep_inc","ep_incq"].forEach(k=>SPK.add(k));
const v9mo=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),1).getTime()};
const v9org=()=>(cloud()?ORG.name:CFG.nombre)||"EcoPunto";
const v9url=()=>defBase()||location.href.split(/[?#]/)[0];
const v9kg=L=>L.reduce((a,r)=>a+r.kg,0);

/* ---------- 1. Previsión del mes ---------- */
function v9Fcast(){const n=new Date(),M0=v9mo(),dim=new Date(n.getFullYear(),n.getMonth()+1,0).getDate(),el=Math.max(.5,(Date.now()-M0)/DAY),mes=v9kg(recs.filter(r=>r.ts>=M0));
 const proj=mes/el*dim;return{mes,proj,early:el<3||!mes,dim,el}}
/* ---------- 10. Rachas: semanas seguidas anotando ---------- */
function v9Streak(g){const ws=new Set(recs.filter(r=>r.clase===g).map(r=>wkStart(r.ts)));let w=wkStart(Date.now());if(!ws.has(w))w-=7*DAY;let n=0;
 while(ws.has(w)){n++;w=wkStart(w-3*DAY)}return n}
const v9StHTML=g=>{const n=v9Streak(g);return n>=2?`<span class="v9st" title="${n} semanas seguidas anotando">${xic("flame")}${n}<span class="vh"> semanas seguidas</span></span>`:""};
function v9StPaint(){$$("#w-liga .wlg li .nm").forEach(e=>{if(e.querySelector(".v9st"))return;e.insertAdjacentHTML("beforeend",v9StHTML(e.firstChild?e.firstChild.textContent:e.textContent))});
 $$("#lg .rec>span:nth-child(2)").forEach(e=>{if(e.querySelector(".v9st"))return;const t=e.firstChild&&e.firstChild.nodeType===3?e.firstChild.textContent:"";const h=v9StHTML(t);if(h){const s=e.querySelector("small");s?s.insertAdjacentHTML("beforebegin",h):e.insertAdjacentHTML("beforeend",h)}})}

/* ---------- 2. Avisos desde el QR del contenedor ---------- */
const INK={lleno:["Está lleno","lleno"],roto:["Está roto","roto"],mal:["Mal separado","mal separado"],otro:["Otro problema","otro problema"]};
let INC=[],INCK="",INCOLD=false,INCT=0;
const incKey=()=>cloud()&&!INCOLD?"ep_incc_"+ORG.code:"ep_inc";
function incLoad(){const k=incKey();if(k===INCK)return;INCK=k;INC=S.get(k,[]);if(!Array.isArray(INC))INC=[]}
function incSave(){S.set(incKey(),INC)}
const incBin=x=>x.bin||(T[x.tipo]?T[x.tipo].n:"Contenedor");
/* Un aviso de «lleno» se da por resuelto en cuanto alguien anota una recogida de ese contenedor. */
function incOpen(){incLoad();return INC.filter(x=>!x.closed&&!(x.kind==="lleno"&&recs.some(r=>r.ts>x.ts&&r.tipo===x.tipo&&(r.bn?r.bn===x.bin:(!x.zona||r.zona===x.zona)))))}
async function incAdd(b,kind,note){const it={cid:"i"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ts:Date.now(),kind,tipo:b.t||"",bin:b.n||"",zona:b.z||"",note:String(note||"").slice(0,200)};
 incLoad();INC.unshift(it);INC=INC.slice(0,200);incSave();
 if(cloud()&&!INCOLD){const ok=await incSend(it);toast(ok?"✓ Aviso enviado a los responsables":"Aviso guardado; se enviará al volver la conexión");if(!ok){const q=S.get("ep_incq",[]);q.push(Object.assign({code:ORG.code},it));S.set("ep_incq",q)}}
 else toast("✓ Aviso guardado. Aparece en la campana de avisos.");
 try{avRun()}catch(e){}}
async function incSend(it){try{const {error}=await sb.rpc("ep_inc_add",{p_code:it.code||ORG.code,p_client_id:it.cid,p_kind:it.kind,p_tipo:it.tipo,p_bin:it.bin,p_zona:it.zona,p_note:it.note});
 if(error&&oldSrv(error)){INCOLD=true;INCK="";return true}return !error}catch(e){return false}}
async function incSync(force){if(!cloud()||INCOLD)return;if(!force&&Date.now()-INCT<60e3)return;INCT=Date.now();const code=ORG.code;
 const q=S.get("ep_incq",[]);if(q.length){const left=[];for(const it of q){if(it.code!==code){left.push(it);continue}if(!(await incSend(it)))left.push(it)}S.set("ep_incq",left)}
 try{const {data,error}=await sb.rpc("ep_inc_list",{p_code:code});if(error){if(oldSrv(error)){INCOLD=true;INCK=""}return}if(!ORG||ORG.code!==code)return;
  INC=(data||[]).map(x=>({id:x.id,cid:x.cid,ts:new Date(x.ts).getTime(),kind:x.kind,tipo:x.tipo,bin:x.bin,zona:x.zona,note:x.note,closed:x.closed?new Date(x.closed).getTime():0}));INCK=incKey();incSave();avBadge(avList())}catch(e){}}
async function incClose(x){if(cloud()&&!INCOLD&&x.id){const {error}=await sb.rpc("ep_inc_close",{p_code:ORG.code,p_id:x.id});if(error){toast(errMsg(error));return false}}
 incLoad();const y=INC.find(i=>i.cid===x.cid);if(y)y.closed=Date.now();incSave();toast("✓ Aviso marcado como resuelto");return true}
function incDlg(b,kind){const t=T[b.t]||{n:"Contenedor"};
 const d=xDlg("Avisar: "+INK[kind][1],`<p class="wsub">${esc([b.n||t.n,b.z].filter(Boolean).join(" · "))}</p>
 <div class="field"><label for="v9inn">Detalle (opcional)</label><textarea id="v9inn" rows="3" maxlength="200" placeholder="${kind==="mal"?"Ejemplo: hay plásticos en el contenedor de papel":kind==="roto"?"Ejemplo: la tapa no cierra":"Ejemplo: desborda, hay bolsas al lado"}"></textarea></div>
 <button type="button" class="btn" id="v9ins">Enviar aviso</button><p class="foot">${cloud()?"Lo verán los responsables en la campana de avisos.":"Se guarda en este dispositivo y aparece en la campana de avisos."}</p>`,{focus:"#v9inn"});
 $("#v9ins").onclick=async()=>{const n=$("#v9inn").value.trim();xDlgClose(true);fx(null);await incAdd(b,kind,n)}}
(function(){const q=$("#ql .in>.box:last-child");if(!q||$("#v9qi"))return;const x=document.createElement("div");x.className="box v9qi";x.id="v9qi";
 x.innerHTML=`<span class="lb" id="v9qil">¿Algún problema con este contenedor?</span><div class="v9qb" role="group" aria-labelledby="v9qil">${["lleno","roto","mal"].map(k=>`<button type="button" class="chip" data-ik="${k}">${xic(k==="lleno"?"warn":k==="roto"?"warn":"leaf")}${INK[k][0]}</button>`).join("")}</div>`;
 q.after(x);x.addEventListener("click",e=>{const c=e.target.closest("[data-ik]");if(!c||!QB)return;const b=Object.assign({},QB);closeQL();setTimeout(()=>incDlg(b,c.dataset.ik),60)})})();
/* En la campana */
{const al0=avList;avList=function(){const L=al0.apply(this,arguments);try{incOpen().forEach(x=>L.unshift({id:"i:"+x.cid,k:"inc",ic:"⚠",t:`${incBin(x)} · ${INK[x.kind][1]}`,d:[x.zona,agoD(x.ts),x.note].filter(Boolean).join(" · "),a:{inc:x}}))}catch(e){}return L}}
{const ao0=avOpen;avOpen=function(){ao0.apply(this,arguments);const L=avList(),d=$(".xdlg");if(!d)return;
 L.forEach((x,i)=>{if(!x.a.inc)return;const b=d.querySelector(`[data-av="${i}"]`);if(b){b.textContent="Resuelto";b.dataset.inc=x.a.inc.cid}});
 d.addEventListener("click",async e=>{const b=e.target.closest("[data-inc]");if(!b)return;e.stopImmediatePropagation();const x=incOpen().find(i=>i.cid===b.dataset.inc);if(!x)return;b.disabled=true;
  if(await incClose(x)){const li=b.closest("li");li&&li.remove();avBadge(avList())}else b.disabled=false},true)}}
/* En el mapa: un aviso de «lleno» pone el contenedor en rojo */
{const bs0=binSt;binSt=function(b){const s=bs0.apply(this,arguments);try{const x=incOpen().find(i=>i.kind==="lleno"&&i.tipo===b.t&&(i.bin?i.bin===b.n:(!b.z||i.zona===b.z)));if(x)return Object.assign({},s,{s:"due",tx:"Avisado: está lleno",inc:x})}catch(e){}return s}}
{const rv9=refreshViews;refreshViews=function(){rv9.apply(this,arguments);incSync()}}

/* ---------- 3. Página pública de impacto ---------- */
const v9PubUrl=s=>v9url().replace(/index\.html$/,"")+"impacto.html?p="+encodeURIComponent(s);
async function v9Pub(){if(!cloud()){xDlg("Página pública de impacto",`<p class="wsub">Es una página con los totales de la organización (kilos, CO2 evitado y evolución) para enlazarla desde la web de la empresa o la intranet. Necesita una organización compartida: crea o únete a una con su código en Ajustes.</p>`);return}
 if(!ORG.is_admin){xDlg("Página pública de impacto",`<p class="wsub">Solo un responsable de ${esc(ORG.name)} puede activarla.</p>`);return}
 const d=xDlg("Página pública de impacto",`<p class="wsub">Una página con los totales de ${esc(ORG.name)} para la web de la empresa. Solo muestra cifras globales: nada de personas, ${esc(GP.toLowerCase())} ni registros sueltos.</p><div id="v9pb" class="v9pb"><p class="hint">Comprobando…</p></div>`,{wide:true});
 const paint=s=>{const b=$("#v9pb");if(!b)return;if(!s){b.innerHTML=`<p class="hint">Está desactivada.</p><button type="button" class="btn" id="v9pon">Activar la página</button>`;$("#v9pon").onclick=()=>set(true);return}
  const u=v9PubUrl(s),em=`<iframe src="${u}&badge=1" width="340" height="200" style="border:0" title="Impacto de ${esc(ORG.name)} con EcoPunto" loading="lazy"></iframe>`;
  b.innerHTML=`<p class="wok">✓ Activa</p><div class="field"><label for="v9pu">Enlace</label><input id="v9pu" readonly value="${esc(u)}"></div><div class="v9row"><a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Abrir</a><button type="button" class="btn ghost" id="v9pcu">Copiar enlace</button></div>
  <div class="field"><label for="v9pe">Insignia para incrustar en vuestra web</label><textarea id="v9pe" readonly rows="3">${esc(em)}</textarea></div><div class="v9row"><button type="button" class="btn ghost" id="v9pce">Copiar código</button><button type="button" class="btn ghost" id="v9pup">Actualizar factores de CO2</button><button type="button" class="lnk" id="v9poff">Desactivar</button></div>`;
  const cp=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch(e){toast("Selecciona el texto y cópialo")}};
  $("#v9pcu").onclick=()=>cp(u,"✓ Enlace copiado");$("#v9pce").onclick=()=>cp(em,"✓ Código copiado");$("#v9pup").onclick=()=>set(true);$("#v9poff").onclick=()=>set(false)};
 const err=e=>{const b=$("#v9pb");if(b)b.innerHTML=`<p class="err">${oldSrv(e)?"El servidor aún no tiene esta función.":esc(errMsg(e))}</p>`};
 const set=async on=>{const {data,error}=await sb.rpc("ep_pub_set",{p_code:ORG.code,p_on:on,p_fac:FAC});if(error)return err(error);paint(data);toast(on?"✓ Página pública activa":"Página pública desactivada")};
 const {data,error}=await sb.rpc("ep_pub_status",{p_code:ORG.code});if(error)return err(error);paint(data)}

/* ---------- 4. Indicadores ESG (GRI 306) ---------- */
/* Código LER orientativo, si es peligroso y operación de destino por tipo. Revisadlo con vuestro gestor. */
const ESG={escombros:["17 09 04",0,"rec"],animal:["02 02 02",0,"val"],neumaticos:["16 01 03",0,"rec"],sanitario:["18 01 03*",1,"eli"],papel:["20 01 01",0,"rec"],envases:["15 01 06",0,"rec"],vidrio:["15 01 07",0,"rec"],organico:["20 01 08",0,"val"],pilas:["20 01 42*",1,"rec"],electronica:["20 01 35*",1,"rec"],toner:["08 03 18",0,"rec"],bombillas:["20 01 21*",1,"rec"],quimicos:["20 01 13*",1,"eli"],resto:["20 03 01",0,"eli"],aceite:["20 01 25",0,"val"],metal:["20 01 40",0,"rec"],madera:["20 01 38",0,"rec"],textil:["20 01 10",0,"rec"],voluminosos:["20 03 07",0,"eli"]};
lerEach((k,d)=>{ESG[k]=[d.c,d.p,d.o]});
/* Las pilas mezcladas eran el 20 01 33* hasta la Decisión Delegada (UE) 2025/934, que se aplica desde el 9 de diciembre de 2026 */
/* Códigos retirados ese día y el que los sustituye en una oficina o un comercio */
const LER_FUERA={"200133":"20 01 42*","200134":"20 01 42*","160605":"16 06 07*","190211":"19 02 13*"};
const PILAS26=new Date(2026,11,9).getTime(),esgLer=(k,hasta)=>k==="pilas"&&hasta<=PILAS26?"20 01 33*":(ESG[k]||[""])[0];
const ESGD={reu:"Preparación para la reutilización",rec:"Reciclaje",val:"Otras operaciones de valorización (compostaje, biocombustible)",eli:"Eliminación (vertedero, incineración o tratamiento)"};
function v9Esg(y){const a=y==="12m"?Date.now()-365*DAY:new Date(+y,0,1).getTime(),b=y==="12m"?Infinity:new Date(+y+1,0,1).getTime(),L=recs.filter(r=>r.ts>=a&&r.ts<b);
 const rows={},by={reu:0,rec:0,val:0,eli:0};let tot=0,haz=0,c2=0;
 L.forEach(r=>{const e=ESG[r.tipo]||["",0,"eli"],dst=r.tipo==="electronica"&&r.reuse?"reu":e[2],k=r.tipo+(dst==="reu"?":reu":"");
  rows[k]=rows[k]||{tipo:r.tipo,ler:esgLer(r.tipo,b),haz:e[1],dst,kg:0};rows[k].kg+=r.kg;by[dst]+=r.kg;tot+=r.kg;if(e[1])haz+=r.kg;c2+=co2(r)});
 const div=by.reu+by.rec+by.val;return{L,rows:Object.values(rows).sort((p,q)=>q.kg-p.kg),by,tot,haz,div,c2,pc:tot?div/tot*100:0,pp:BIZ.pers>0?tot/BIZ.pers:null}}
function v9EsgView(){const b=$("#v9esg");if(!b)return;const ys=[...new Set(recs.map(r=>new Date(r.ts).getFullYear()))].sort((a,b)=>b-a);if(!ys.length)ys.push(new Date().getFullYear());
 const sel=$("#v9ey")?$("#v9ey").value:String(ys[0]),E=v9Esg(sel),t=x=>fmt(x)+" kg",tn=x=>(Math.round(x/10)/100).toLocaleString("es-ES")+" t";
 b.innerHTML=`<div class="v9eg"><div class="v9ea"><div class="v9eh"><label for="v9ey">Periodo</label><select id="v9ey">${ys.map(y=>`<option value="${y}"${String(y)===sel?" selected":""}>Año ${y}</option>`).join("")}<option value="12m"${sel==="12m"?" selected":""}>Últimos 12 meses</option></select></div>
 <div class="v9kp"><div class="hi"><b>${Math.round(E.pc)} %</b><small>tasa de valorización</small></div><div><b>${t(E.tot)}</b><small><i>GRI 306-3</i> residuos generados</small></div><div><b>${t(E.div)}</b><small><i>GRI 306-4</i> no destinados a eliminación</small></div><div><b>${t(E.by.eli)}</b><small><i>GRI 306-5</i> destinados a eliminación</small></div><div><b>${t(E.haz)}</b><small>residuos peligrosos</small></div><div><b>${E.pp===null?"–":fmt(E.pp)+" kg"}</b><small>${E.pp===null?"por persona: indica cuántas personas sois en Para dirección":"por persona"}</small></div><div><b>${fmt(E.c2)} kg</b><small>CO2e evitado</small></div></div>
 <div class="v9dst">${Object.keys(ESGD).map(k=>`<div style="--p:${E.tot?E.by[k]/E.tot*100:0}%" class="d-${k}"><span>${ESGD[k]}</span><b>${fmt(E.by[k])} kg</b></div>`).join("")}</div></div><div class="v9eb">
 ${E.rows.length?`<table class="v9tb"><caption class="vh">Residuos por tipo, código LER y destino</caption><thead><tr><th scope="col">Residuo</th><th scope="col">LER</th><th scope="col">Peligroso</th><th scope="col">Destino</th><th scope="col">kg</th></tr></thead><tbody>${E.rows.map(r=>`<tr><td>${esc(T[r.tipo]?T[r.tipo].n:r.tipo)}</td><td>${esc(r.ler)}</td><td>${r.haz?"Sí":"No"}</td><td>${esc(ESGD[r.dst].split(" (")[0])}</td><td>${fmt(r.kg)}</td></tr>`).join("")}</tbody></table>`:`<p class="empty">No hay registros en este periodo.</p>`}
 <div class="v9row"><button type="button" class="btn" id="v9ecsv">Descargar CSV</button><button type="button" class="btn ghost" id="v9ecp">Copiar para la memoria</button></div>
 <p class="foot">Códigos LER y destinos orientativos según la Lista Europea de Residuos; confirmadlos con el gestor autorizado y con sus documentos de entrega (Carpeta › Gestores). Un asterisco (*) indica residuo peligroso.</p></div></div>`;
 $("#v9ey").onchange=v9EsgView;
 $("#v9ecsv").onclick=()=>{const q=csvQ,lines=["indicador,valor,unidad",["GRI 306-3 residuos generados",E.tot.toFixed(1),"kg"],["GRI 306-4 no destinados a eliminacion",E.div.toFixed(1),"kg"],["GRI 306-4 preparacion para reutilizacion",E.by.reu.toFixed(1),"kg"],["GRI 306-4 reciclaje",E.by.rec.toFixed(1),"kg"],["GRI 306-4 otras valorizaciones",E.by.val.toFixed(1),"kg"],["GRI 306-5 destinados a eliminacion",E.by.eli.toFixed(1),"kg"],["residuos peligrosos",E.haz.toFixed(1),"kg"],["tasa de valorizacion",E.pc.toFixed(1),"%"],["kg por persona",E.pp===null?"":E.pp.toFixed(2),"kg"],["CO2e evitado",E.c2.toFixed(1),"kg"]].map((r,i)=>i===0?r:r.map(q).join(","))
  .concat(["","tipo,codigo_ler,peligroso,destino,kg"]).concat(E.rows.map(r=>[q(T[r.tipo]?T[r.tipo].n:r.tipo),q(r.ler),r.haz?"si":"no",q(ESGD[r.dst]),r.kg.toFixed(1)].join(",")));
  saveFile(`ESG_GRI306_${fslug()}_${sel}.csv`,"﻿"+lines.join("\n"))};
 $("#v9ecp").onclick=async()=>{const txt=`Gestión de residuos de ${v9org()} (${sel==="12m"?"últimos 12 meses":"año "+sel}). Se generaron ${fmt(E.tot)} kg de residuos (GRI 306-3), de los que ${fmt(E.div)} kg (${Math.round(E.pc)} %) no se destinaron a eliminación (GRI 306-4): ${fmt(E.by.reu)} kg se prepararon para su reutilización, ${fmt(E.by.rec)} kg se reciclaron y ${fmt(E.by.val)} kg se valorizaron por otras vías. ${fmt(E.by.eli)} kg se destinaron a eliminación (GRI 306-5). Los residuos peligrosos sumaron ${fmt(E.haz)} kg.${E.pp!==null?` Por persona, ${fmt(E.pp)} kg.`:""} Se evitaron unos ${fmt(E.c2)} kg de CO2e. Datos registrados con EcoPunto.`;
  try{await navigator.clipboard.writeText(txt);toast("✓ Texto copiado")}catch(e){toast("No se pudo copiar")}}}
(function(){const st=$("#p4 .subtabs");if(!st||$('#p4 [data-v="esg"]'))return;const b=document.createElement("button");b.type="button";b.dataset.v="esg";b.className="org-only";b.setAttribute("aria-pressed","false");b.textContent="ESG";
 st.appendChild(b);b.onclick=()=>setView("esg");const box=document.createElement("div");box.className="box wide org-only";box.dataset.s="esg";box.innerHTML=`<h3>Indicadores ESG · GRI 306 Residuos</h3><div id="v9esg"></div>`;
 $("#p4 .dash").appendChild(box)})();
{const sv9=setView;setView=function(v){sv9.apply(this,arguments);if(v==="esg")v9EsgView()}}

/* ---------- 5. Resumen semanal para compartir ---------- */
function v9WeekText(){const now=Date.now(),a=now-7*DAY,p=now-14*DAY,W=recs.filter(r=>r.ts>=a),P=recs.filter(r=>r.ts>=p&&r.ts<a),kg=v9kg(W),pk=v9kg(P),c2=W.reduce((x,r)=>x+co2(r),0);
 const top=ligaDe(W)[0];const ty={};W.forEach(r=>ty[r.tipo]=(ty[r.tipo]||0)+r.kg);const tt=Object.entries(ty).sort((x,y)=>y[1]-x[1]).slice(0,3);
 const st=CLASES.map(c=>[c,v9Streak(c)]).sort((x,y)=>y[1]-x[1])[0],io=incOpen().length;
 const tr=x=>typeof i18nStr==="function"?i18nStr(x):x,L=[`${v9org()} · resumen de la semana`,"",kg?`Hemos recogido ${fmt(kg)} kg en ${W.length} recogidas`+(pk>0?` (${kg>=pk?"+":"−"}${Math.abs(Math.round((kg/pk-1)*100))} % que la semana anterior).`:"."):"Esta semana aún no hay recogidas anotadas."];
 if(kg){const re=v9kg(W.filter(r=>r.tipo==="resto"));L.push(`Separado del resto: ${Math.round((kg-re)/kg*100)} %.`)}
 if(kg)L.push(`CO2 evitado: unos ${fmt(c2)} kg, como ${fq(c2/0.15)} km en coche.`);
 if(tt.length){const li=tt.map(([k,v])=>`${T[k].n} ${fmt(v)} kg`).join(", ");L.push(tr("Lo que más:")+" "+(typeof i18nList==="function"?i18nList(li):li)+".")}
 if(top&&CLASES.length>1)L.push(`Lidera la semana: ${top[0]} con ${fmt(top[1])} kg separados.`);
 if(st&&st[1]>=2)L.push(`Mejor racha: ${st[0]}, ${st[1]} semanas seguidas anotando.`);
 {const m=mesSep();if(m.kg)L.push(`Este mes separamos el ${Math.round(m.sep)} %. El objetivo es el ${fmt(m.sm)} %.`)}
 if(io)L.push(`Avisos de contenedores abiertos: ${io}.`);
 L.push("",tr("Anota tus recogidas en EcoPunto:")+" "+(cloud()?invUrl():v9url()));return L.map(x=>typeof i18nStr==="function"?i18nStr(x):x).join("\n")}
function v9Week(){const txt=v9WeekText(),d=xDlg("Resumen semanal",`<p class="wsub">Listo para pegar en Teams, Slack, WhatsApp o un correo. Puedes cambiar el texto antes de enviarlo.</p><textarea id="v9wt" rows="11" class="v9wt">${esc(txt)}</textarea>
 <div class="v9row">${navigator.share?`<button type="button" class="btn" id="v9wsh">${xic("share")}Compartir</button>`:""}<button type="button" class="btn${navigator.share?" ghost":""}" id="v9wcp">Copiar</button><button type="button" class="btn ghost" id="v9wml">Por correo</button></div>`,{wide:true,focus:"#v9wcp"});
 const v=()=>$("#v9wt").value;if($("#v9wsh"))$("#v9wsh").onclick=async()=>{try{await navigator.share({text:v()})}catch(e){}};
 $("#v9wcp").onclick=async()=>{try{await navigator.clipboard.writeText(v());toast("✓ Resumen copiado")}catch(e){$("#v9wt").select();toast("Selecciona el texto y cópialo")}};
 $("#v9wml").onclick=()=>{location.href="mailto:?subject="+encodeURIComponent(v9org()+" · resumen semanal de reciclaje")+"&body="+encodeURIComponent(v())}}

/* ---------- 6. Diploma del mes ---------- */
function v9Winner(off){const n=new Date(),a=new Date(n.getFullYear(),n.getMonth()-off,1),b=new Date(n.getFullYear(),n.getMonth()-off+1,1),L=recs.filter(r=>r.ts>=a&&r.ts<b),g={};
 L.forEach(r=>{g[r.clase]=g[r.clase]||{kg:0,c2:0,n:0};g[r.clase].kg+=r.kg;g[r.clase].c2+=co2(r);g[r.clase].n++});const e=Object.entries(g).sort((x,y)=>y[1].kg-x[1].kg)[0];
 return{a,mes:a.toLocaleDateString("es-ES",{month:"long",year:"numeric"}),g:e?e[0]:null,v:e?e[1]:null,tot:v9kg(L),cur:off===0}}
function v9Diploma(off){const J=window.jspdf&&window.jspdf.jsPDF;if(!J){pdfLoad(()=>v9Diploma(off));return}const w=v9Winner(off);if(!w.g){toast("No hay registros ese mes");return}
 const d=new J({orientation:"landscape",unit:"mm",format:"a4"}),W=297,H=210,G=[43,129,80],K=[22,24,22];
 d.setFillColor(247,243,232);d.rect(0,0,W,H,"F");d.setDrawColor(...K);d.setLineWidth(2.2);d.rect(10,10,W-20,H-20);d.setLineWidth(.6);d.rect(14,14,W-28,H-28);
 const bins=["#1F5FAF","#F2C21F","#2B8150","#7B4A26","#C23A2C","#5E6366"].map(h2);bins.forEach((c,i)=>{d.setFillColor(...c);d.rect(14+i*(W-28)/6,H-22,(W-28)/6,8,"F")});
 d.setTextColor(...K);d.setFont("helvetica","bold");d.setFontSize(13);d.text(v9org().toUpperCase(),W/2,34,{align:"center"});
 d.setFontSize(46);d.setTextColor(...G);d.text("DIPLOMA",W/2,58,{align:"center"});d.setTextColor(...K);d.setFont("helvetica","normal");d.setFontSize(14);d.text(w.cur?"reconoce a":"concede este diploma a",W/2,72,{align:"center"});
 d.setFont("helvetica","bold");d.setFontSize(34);d.text(d.splitTextToSize(w.g,W-70)[0],W/2,92,{align:"center"});
 d.setFont("helvetica","normal");d.setFontSize(14);const st=v9Streak(w.g);
 const line=`por ${w.cur?"liderar":"ganar"} la liga de reciclaje de ${w.mes} con ${fmt(w.v.kg)} kg separados en ${w.v.n} recogidas`;d.text(d.splitTextToSize(line,W-80),W/2,106,{align:"center"});
 d.text(`y evitar unos ${fmt(w.v.c2)} kg de CO2e, como ${fq(w.v.c2/0.15)} km en coche.`+(st>=2?` Racha: ${st} semanas seguidas.`:""),W/2,122,{align:"center"});
 d.setDrawColor(...K);d.setLineWidth(.4);d.line(40,158,120,158);d.line(W-120,158,W-40,158);d.setFontSize(10);d.text("Firma",80,164,{align:"center"});
 d.text(new Date().toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}),W-80,164,{align:"center"});d.text("Fecha",W-80,169,{align:"center"});
 d.setFontSize(8);d.setTextColor(90,90,90);d.text("Datos registrados con EcoPunto",W/2,H-27,{align:"center"});
 saveFile(`Diploma_${fslug()}_${w.g.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w]+/g,"_")}_${w.a.getFullYear()}-${String(w.a.getMonth()+1).padStart(2,"0")}.pdf`,d.output("blob"))}
function v9DipBox(){const b=$("#v9dip");if(!b)return;const c=v9Winner(0),p=v9Winner(1),row=(w,o)=>w.g?`<li><span>${xic("medal")}<b>${esc(w.g)}</b><small>${w.cur?"Lidera":"Ganó"} ${esc(w.mes)} · ${fmt(w.v.kg)} kg</small></span><button type="button" class="wmini" data-dip="${o}">Diploma PDF</button></li>`:"";
 b.innerHTML=(c.g||p.g)?`<ul class="v9dl">${row(p,1)}${row(c,0)}</ul><p class="foot">Para imprimirlo y entregarlo, o colgarlo en la intranet.</p>`:`<p class="empty">Cuando haya registros, aquí podrás descargar el diploma del ganador de cada mes.</p>`;
 b.querySelectorAll("[data-dip]").forEach(x=>x.onclick=()=>v9Diploma(+x.dataset.dip))}
(function(){return;if($("#v9dip"))return;const lg=$("#lg");if(!lg)return;const box=document.createElement("div");box.className="box org-only";box.dataset.s="cla";box.innerHTML=`<h3>Diploma del mes</h3><div id="v9dip"></div>`;lg.closest(".box").after(box)})();
{const p9=panel;panel=function(){p9.apply(this,arguments);try{v9DipBox();v9StPaint();if($("#p4").dataset.v==="esg")v9EsgView()}catch(e){}}}
(function(){const t=$("#tor");if(!t||$("#v9wkb"))return;const b=document.createElement("button");b.type="button";b.id="v9wkb";b.className="btn ghost v9wkb";b.innerHTML=xic("share")+"Compartir resumen semanal";b.onclick=v9Week;t.after(b)})();

/* ---------- 7. Recogidas al calendario (.ics) ---------- */
function v9Ics(){const now=Date.now(),z=n=>String(n).padStart(2,"0"),dt=t=>{const d=new Date(t);return d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())},st=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
 const ex=s=>String(s).replace(/[\\;,]/g,m=>"\\"+m).replace(/\n/g,"\\n");const L=TON.filter(k=>FRQ[T[k].f]);if(!L.length){toast("Ningún residuo tiene frecuencia de recogida");return}
 const ev=L.map(k=>{const f=FRQ[T[k].f],last=recs.filter(r=>r.tipo===k).reduce((a,r)=>Math.max(a,r.ts),0);let due=last?last+f*DAY:now;if(due<now)due=now;
  return["BEGIN:VEVENT","UID:ecopunto-"+k+"-"+hsh(v9org())+"@ecopunto","DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+dt(due),"DTEND;VALUE=DATE:"+dt(due+DAY),"RRULE:FREQ=DAILY;INTERVAL="+f,"SUMMARY:"+ex("Recogida: "+T[k].n+" · "+v9org()),"DESCRIPTION:"+ex(T[k].cont+". Se encarga: "+T[k].r+". Al vaciarlo, anótalo en EcoPunto: "+v9url()),"TRANSP:TRANSPARENT","END:VEVENT"].join("\r\n")});
 const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//EcoPunto//Recogidas//ES","CALSCALE:GREGORIAN","X-WR-CALNAME:"+ex("Recogidas · "+v9org())].concat(ev,["END:VCALENDAR"]).join("\r\n");
 saveFile("Recogidas_"+fslug()+".ics",new Blob([ics],{type:"text/calendar"}));toast("✓ Ábrelo para añadir las recogidas a tu calendario")}
{const wr9=wReco;wReco=function(){wr9.apply(this,arguments);const b=$("#w-reco");if(b&&!b.querySelector(".v9ics")){b.insertAdjacentHTML("beforeend",`<button type="button" class="wmini v9ics">${xic("cal")}Añadir al calendario</button>`);b.querySelector(".v9ics").onclick=v9Ics}}}
{const wr10=wRender;wRender=function(){wr10.apply(this,arguments);try{v9StPaint()}catch(e){}}}

/* ---------- 8. Copia de seguridad e importar histórico ---------- */
const BKX=/^(ep_auth|ep_prod|ep_admin_org)|sb-.*-auth-token/;
function v9BkKeys(){const o=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/(^|:)ep_/.test(k)&&!BKX.test(k.replace(/^[^:]*:/,"")))o.push(k)}return o.sort()}
function v9Backup(){const D={};v9BkKeys().forEach(k=>D[k]=localStorage.getItem(k));const f={app:"EcoPunto",v:9,fecha:new Date().toISOString(),datos:D};
 saveFile("EcoPunto_copia_"+isoD()+".json",new Blob([JSON.stringify(f)],{type:"application/json"}))}
async function v9Restore(file){let f;try{f=JSON.parse(await file.text())}catch(e){toast("El archivo no es una copia de EcoPunto");return}
 if(!f||f.app!=="EcoPunto"||!f.datos||typeof f.datos!=="object"){toast("El archivo no es una copia de EcoPunto");return}
 const ks=Object.keys(f.datos).filter(k=>/(^|:)ep_/.test(k)&&!BKX.test(k.replace(/^[^:]*:/,"")));if(!ks.length){toast("La copia está vacía");return}
 if(!(await askPin("Escribe el PIN para restaurar la copia.")))return;
 xDlg("Restaurar la copia",`<p class="wsub">Se restaurarán ${ks.length} datos de la copia del ${esc(new Date(f.fecha).toLocaleString("es-ES"))} y sustituirán a los de este dispositivo.</p><div class="v9row"><button type="button" class="btn" id="v9rsok">Restaurar</button><button type="button" class="btn ghost" id="v9rsno">Cancelar</button></div>`,{focus:"#v9rsno"});
 $("#v9rsno").onclick=()=>xDlgClose();$("#v9rsok").onclick=()=>{ks.forEach(k=>{try{localStorage.setItem(k,String(f.datos[k]))}catch(e){}});xDlgClose(true);toast("✓ Copia restaurada");setTimeout(()=>location.reload(),600)}}
/* CSV: fecha, grupo, zona, tipo, kg y opcionalmente segunda_vida y metodo (el mismo formato que exporta la app). */
/* v56.0.1 · Excel en Windows guarda los CSV con otra codificación: las tildes llegaban rotas y no se reconocía ni el residuo ni la zona */
function leeTexto(buf){const u=new Uint8Array(buf);if(u[0]===255&&u[1]===254)return new TextDecoder("utf-16le").decode(u);try{return new TextDecoder("utf-8",{fatal:true}).decode(u)}catch(e){return new TextDecoder("windows-1252").decode(u)}}
/* AAAA-MM-DD, o vacío si ese día no existe (31/02, 31/13) */
function diaIso(y,m,d){const x=new Date(Date.UTC(+y,m-1,+d));return x.getUTCMonth()===m-1&&x.getUTCDate()===+d?x.toISOString().slice(0,10):""}
/* Kilos de una hoja de cálculo: con punto y coma a la vez, el último es el decimal («1.234,5»); con uno solo, es el decimal */
function kgHoja(v){let s=String(v||"").replace(/[^\d.,\-]/g,"");const p=s.lastIndexOf("."),c=s.lastIndexOf(",");if(p>=0&&c>=0)s=p>c?s.replace(/,/g,""):s.replace(/\./g,"");else if(/([.,]).*\1/.test(s))s=s.replace(/[.,]/g,"");return parseFloat(s.replace(",","."))}
function v9CsvParse(txt){txt=txt.replace(/^﻿/,"");const l1=txt.split(/[\r\n]/)[0],nS=c=>l1.split(c).length,sep=[",",";","\t"].reduce((a,b)=>nS(b)>nS(a)?b:a);
 const rows=[];let row=[],cur="",q=false;for(let i=0;i<txt.length;i++){const c=txt[i];if(q){if(c==='"'){if(txt[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}else if(c==='"')q=true;else if(c===sep){row.push(cur);cur=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&txt[i+1]==="\n")i++;row.push(cur);rows.push(row);row=[];cur=""}else cur+=c}
 if(cur||row.length){row.push(cur);rows.push(row)}return rows.filter(r=>r.some(x=>x.trim()))}
function v9CsvRecs(txt){const R=v9CsvParse(txt);if(R.length<2)return{ok:[],bad:["El archivo no tiene filas"]};const h=R[0].map(x=>norm(x));
 const col=(...n)=>h.findIndex(x=>n.some(y=>x===y||x.startsWith(y)));const ci={f:col("fecha","date"),g:col(norm(GL),"grupo","departamento","clase","group"),z:col("zona","zone"),t:col("tipo","residuo","type"),k:col("kg","kilos"),s:col("segunda vida"),m:col("metodo")};
 if(ci.f<0||ci.t<0||ci.k<0)return{ok:[],bad:["Faltan columnas: hacen falta al menos fecha, tipo y kg"]};
 const tipo=v=>{const n=norm(v),K=Object.keys(T);return n&&(K.find(k=>k===n||norm(T[k].n)===n)||LER[n.replace(/\D/g,"")]||K.find(k=>norm(T[k].n).startsWith(n))||lerDe(n)||K.find(k=>!LERD[k]&&n.startsWith(norm(T[k].n).split(" ")[0])))};
 const fecha=v=>{v=String(v).trim();let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return diaIso(m[1],m[2],m[3])?new Date(+m[1],m[2]-1,+m[3],12).getTime():NaN;m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);if(m){const y=+m[3]<100?2000+ +m[3]:+m[3];return diaIso(y,m[2],m[1])?new Date(y,m[2]-1,+m[1],12).getTime():NaN}return NaN};
 const ok=[],bad=[];R.slice(1).forEach((r,i)=>{const n=i+2,ts=fecha(r[ci.f]),t=tipo(r[ci.t]||""),kg=kgHoja(r[ci.k]);
  const g=ci.g>=0?String(r[ci.g]||"").trim():CLASES[0],z=ci.z>=0?String(r[ci.z]||"").trim():ZONAS[0];
  if(!(ts>0)||ts>Date.now()+DAY)return bad.push(`Fila ${n}: fecha no válida`);if(!t)return bad.push(`Fila ${n}: tipo «${r[ci.t]}» desconocido`);if(!(kg>0&&kg<=10000))return bad.push(`Fila ${n}: kilos no válidos`);
  if(cloud()&&!CLASES.includes(g))return bad.push(`Fila ${n}: «${g}» no está en la lista de ${GP.toLowerCase()}`);if(cloud()&&!ZONAS.includes(z))return bad.push(`Fila ${n}: zona «${z}» no está en la lista`);
  ok.push({id:"h"+ts.toString(36)+i,ts,clase:g||CLASES[0],zona:z||ZONAS[0],tipo:t,kg:Math.round(kg*100)/100,reuse:t==="electronica"&&ci.s>=0&&/^s/i.test(r[ci.s]||""),est:ci.m>=0&&/estim/i.test(r[ci.m]||"")})});
 return{ok,bad}}
async function v9Import(R){if(!R.ok.length)return;if(cloud()){const add=R.ok.map(it=>Object.assign({},it,{cid:"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,8),code:ORG.code}));setQ(Q().concat(add));add.forEach(q=>recs.unshift(toRec(q)));await flush();pull()}
 else{if(!(await askPin("Escribe el PIN para importar registros.")))return;recs=recs.concat(R.ok).sort((a,b)=>b.ts-a.ts);saveLocal()}
 refreshViews();toast(`✓ ${R.ok.length} registros importados`)}
function v9Data(){const d=xDlg("Copia de seguridad e importar",`<h4 class="v9h">Copia de seguridad</h4><p class="wsub">Guarda en un archivo todo lo de este dispositivo: organizaciones, registros, inventario, mapa y ajustes. Sirve para cambiar de móvil o por si se borra el navegador.</p>
 <div class="v9row"><button type="button" class="btn" id="v9bk">${xic("save")}Descargar copia</button><label class="btn ghost" for="v9rs">Restaurar una copia</label><input type="file" id="v9rs" accept=".json,application/json" class="vh"></div>
 ${planVer()?"":`<h4 class="v9h">Importar histórico desde CSV</h4><p class="wsub">Para traer registros antiguos de una hoja de cálculo o del gestor. Columnas: <b>fecha, ${esc(GL.toLowerCase())}, zona, tipo, kg</b> (las mismas que el CSV que descarga la app).${cloud()?` Se suman a ${esc(ORG.name)} para todos.`:""}</p>
 <div class="v9row"><label class="btn ghost" for="v9csv">Elegir CSV</label><input type="file" id="v9csv" accept=".csv,text/csv" class="vh"><button type="button" class="lnk" id="v9csvt">Descargar plantilla</button></div><div id="v9csvo" aria-live="polite"></div>`}`,{wide:true});
 $("#v9bk").onclick=v9Backup;$("#v9rs").onchange=e=>{const f=e.target.files[0];if(f)v9Restore(f)};
 if(!$("#v9csv"))return;/* v53 · sin plan no se importa: la copia, sí */
 $("#v9csvt").onclick=()=>saveFile("Plantilla_EcoPunto.csv","﻿fecha,"+GL.toLowerCase()+",zona,tipo,kg\n"+isoD()+","+(CLASES[0]||"")+","+(ZONAS[0]||"")+",Papel y cartón,3.5\n");
 $("#v9csv").onchange=async e=>{const f=e.target.files[0];if(!f)return;const R=v9CsvRecs(leeTexto(await f.arrayBuffer())),o=$("#v9csvo");
  o.innerHTML=`<p class="${R.ok.length?"wok":"err"}">${R.ok.length} registros listos para importar (${fmt(v9kg(R.ok))} kg).</p>${R.bad.length?`<details class="sdet"><summary>${R.bad.length} filas con problemas</summary><ul class="v9bad">${R.bad.slice(0,30).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`:""}${R.ok.length?`<button type="button" class="btn" id="v9csvgo">Importar ${R.ok.length} registros</button>`:""}`;
  const g=$("#v9csvgo");if(g)g.onclick=async()=>{g.disabled=true;await v9Import(R);xDlgClose()}}}

/* ---------- Filas en Ajustes ---------- */
{const os9=openSheet;openSheet=function(){os9.apply(this,arguments);if($("#sv9wk"))return;const anchor=$("#savs")||$("#smap")||$("#scfg");if(!anchor)return;
 const mk=(id,ic,t,d,fn,org)=>{const b=document.createElement("button");b.type="button";b.id=id;b.className="srow"+(org?" org-only":"");b.innerHTML=`<span class="sri">${sico(ic)}</span><span class="srt"><b>${t}</b><small>${d}</small></span><span class="srch" aria-hidden="true">›</span>`;b.onclick=()=>{closeSheet();setTimeout(fn,60)};return b};
 anchor.after(mk("sv9wk","share","Resumen semanal","Texto listo para Teams, WhatsApp o correo",v9Week,1),mk("sv9dat","save","Copia de seguridad e importar","Guardar o restaurar todo e importar histórico en CSV",v9Data))}}

/* ---------- 9. Buscador de acciones (Ctrl+K) ---------- */
function v9Acts(){const A=[["Inicio","inicio portada widgets",()=>tab(0)],["Anotar una recogida","anotar registrar kilos pesar",()=>tab(1)],["Equipos e inventario","equipos inventario raee portatil borrado",()=>tab(2)],["Balance","balance resultados graficos",()=>{tab(3);setView("res")}],
  ["Liga y retos","liga clases departamentos retos logros",()=>{tab(3);setView("cla")}],["Informe PDF","informe pdf",()=>{tab(3);setView("inf")}],["Indicadores ESG (GRI 306)","esg gri sostenibilidad memoria csrd",()=>{tab(3);setView("esg")}],
  ["Resumen semanal para compartir","resumen semana compartir teams whatsapp correo",v9Week],["Recogidas al calendario","calendario ics outlook google recogidas",v9Ics],
  ["Avisos","avisos campana alertas notificaciones",()=>avOpen()],["Copia de seguridad e importar CSV","copia seguridad backup restaurar importar csv historico",v9Data],
  ["Ajustes","ajustes configuracion tema idioma",()=>openSheet()],["Escanear QR o código de barras","escanear qr camara codigo barras",()=>{tab(0);setTimeout(()=>{const b=$("#qsc");b&&b.click()},200)}]];
 if(typeof kioOpen==="function")A.push(["Modo pantalla","pantalla tv tele kiosko",kioOpen]);if(typeof mapOpen==="function")A.push(["Mapa del edificio","mapa plantas contenedores edificio",()=>mapOpen()]);
 if(typeof tourStart==="function")A.push(["Ver el tutorial","tutorial ayuda guia",tourStart]);if(typeof anPDF==="function")A.push(["Informe anual PDF","anual pdf año",()=>anPDF(new Date().getFullYear())]);
 return A}
let PAL=null;
function v9Pal(){if(PAL)return;const A=v9Acts(),back=document.activeElement,o=document.createElement("div");o.className="v9pal";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Buscar acciones");
 o.innerHTML=`<div class="v9pi"><div class="v9ps">${xic("cmd")}<input id="v9pq" type="text" role="combobox" aria-expanded="true" aria-controls="v9pl" aria-autocomplete="list" placeholder="¿Qué quieres hacer? Escribe o busca un residuo" autocomplete="off"><kbd>Esc</kbd></div><ul id="v9pl" role="listbox"></ul></div>`;
 document.body.appendChild(o);PAL={o,back,i:0,L:[]};$("#app").inert=true;const q=$("#v9pq"),ul=$("#v9pl");
 const draw=()=>{const v=norm(q.value);const lb=a=>typeof i18nStr==="function"?i18nStr(a[0]):a[0];PAL.L=A.filter(a=>!v||norm(a[0]+" "+a[1]+" "+lb(a)).split(" ").some(w=>w.startsWith(v))||norm(lb(a)).includes(v));if(v)PAL.L.push(["¿Dónde va «"+q.value.trim()+"»?","",()=>{tab(0);const x=$("#q");x.value=q.value.trim();x.dispatchEvent(new Event("input"));try{show()}catch(e){}}]);
  PAL.i=Math.min(PAL.i,PAL.L.length-1);ul.innerHTML=PAL.L.map((a,i)=>`<li role="option" id="v9po${i}" aria-selected="${i===PAL.i}" data-i="${i}">${esc(a[0])}</li>`).join("")||`<li class="none">Sin resultados</li>`;q.setAttribute("aria-activedescendant",PAL.L.length?"v9po"+PAL.i:"")};
 const run=i=>{const a=PAL.L[i];if(!a)return;v9PalClose(true);setTimeout(a[2],30)};
 q.oninput=()=>{PAL.i=0;draw()};q.onkeydown=e=>{if(e.key==="ArrowDown"){e.preventDefault();PAL.i=(PAL.i+1)%Math.max(1,PAL.L.length);draw()}else if(e.key==="ArrowUp"){e.preventDefault();PAL.i=(PAL.i-1+PAL.L.length)%Math.max(1,PAL.L.length);draw()}else if(e.key==="Enter"){e.preventDefault();run(PAL.i)}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();v9PalClose()}else if(e.key==="Tab")e.preventDefault()};
 ul.onclick=e=>{const li=e.target.closest("[data-i]");if(li)run(+li.dataset.i)};o.addEventListener("pointerdown",e=>{if(e.target===o)v9PalClose()});draw();if(o.isConnected)q.focus();setTimeout(()=>q.focus(),10)/* v21: foco al momento (antes se perdían las primeras teclas) */}
function v9PalClose(go){if(!PAL)return;const p=PAL;PAL=null;p.o.remove();if(!$(".mpdlg")&&!$("#mpo:not([hidden])"))$("#app").inert=false;if(!go&&p.back&&p.back.isConnected)p.back.focus({preventScroll:true})}
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==="k"||e.key==="K")){const w=$("#wl");if(w&&w.isConnected&&!w.classList.contains("out"))return;e.preventDefault();PAL?v9PalClose():v9Pal()}});

/* ---------- Arranque ---------- */
setTimeout(()=>{try{incSync(true);v9StPaint()}catch(e){}},1500);
