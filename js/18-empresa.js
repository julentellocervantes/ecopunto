/* =====================================================================
   v8 · Empresas: varias sedes, retos entre departamentos y avisos.
   Ajustes compartidos de la organización (XS): sedes y retos. Sin
   organización compartida se guardan en el dispositivo (ep_xs); con ella,
   en el servidor (ep_xs_get / ep_xs_put de supabase/v8_empresas.sql) con
   control de versión como el mapa. Si el servidor aún no tiene esas
   funciones, se quedan en el dispositivo.
   ===================================================================== */
Object.assign(SIC,{
 sede:'<path d="M3 21h18M5 21V8l5-3v16M10 21V3l9 4v14"/><path d="M13 9h3M13 13h3M13 17h3M7 11h1M7 15h1"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M9 17h6"/>',
 doc:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01"/>',
 lang:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'});
const xic=k=>`<svg class="xic" viewBox="0 0 24 24" aria-hidden="true">${SIC[k]}</svg>`;
["ep_xs","ep_al","ep_aln"].forEach(k=>SPK.add(k));

/* ---------- Diálogo accesible reutilizable ----------
   Foco dentro mientras está abierto, Escape para cerrar y el foco vuelve al botón que lo abrió. */
let XD=null;
function xDlg(title,html,o){o=o||{};xDlgClose(true);const back=document.activeElement,d=document.createElement("div");
 d.className="mpdlg xdlg"+(o.wide?" wide":"");d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");const tid="xdt"+Date.now();d.setAttribute("aria-labelledby",tid);
 d.innerHTML=`<div class="mpdi"><button type="button" class="mpx mpdx" aria-label="Cerrar">×</button><h3 id="${tid}">${esc(title)}</h3>${html}</div>`;
 document.body.appendChild(d);XD={d,back,on:o.onClose};$("#app").inert=true;
 d.querySelector(".mpdx").onclick=()=>xDlgClose();d.addEventListener("pointerdown",e=>{if(e.target===d)xDlgClose()});
 const kd=e=>{if(!XD||XD.d!==d){document.removeEventListener("keydown",kd,true);return}if(e.key==="Escape"){e.stopPropagation();e.preventDefault();xDlgClose();return}
  if(e.key!=="Tab")return;const f=[...d.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;
  const a=f[0],z=f[f.length-1];if(!d.contains(document.activeElement)){e.preventDefault();a.focus();return}if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}};document.addEventListener("keydown",kd,true);
 if(!calm)d.querySelector(".mpdi").animate([{opacity:0,transform:"translateY(16px) scale(.98)"},{opacity:1,transform:"none"}],{duration:240,easing:"cubic-bezier(.2,.8,.2,1)"});
 setTimeout(()=>{if(d.contains(document.activeElement))return;const f=d.querySelector(o.focus||"input,select,button:not(.mpdx)");(f||d.querySelector(".mpdx")).focus({preventScroll:true})},30);return d}
function xDlgClose(silent){if(!XD)return;const x=XD;XD=null;x.d.remove();if(!$(".mpdlg")&&!$("#mpo:not([hidden])"))$("#app").inert=false;if(x.on&&!silent)try{x.on()}catch(e){}if(x.back&&x.back.isConnected&&!silent)x.back.focus({preventScroll:true})}

/* ---------- Ajustes compartidos (XS) ---------- */
const xid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function xsFix(x){const o={v:1,sedes:[],retos:[]};if(!x||typeof x!=="object")return o;
 if(Array.isArray(x.ex))o.ex=x.ex.filter(k=>EXTRA.includes(k));
 if(x.neg&&/^[a-z]{1,12}$/.test(x.neg.s||""))o.neg={s:x.neg.s,n:/^[a-z]{1,16}$/.test(x.neg.n||"")?x.neg.n:"",off:(Array.isArray(x.neg.off)?x.neg.off:[]).filter(k=>T[k]&&!EXTRA.includes(k)).slice(0,6)};
 if(/^\d{4}-\d\d-\d\d$/.test(x.pil||""))o.pil=x.pil;
 o.sedes=(Array.isArray(x.sedes)?x.sedes:[]).filter(s=>s&&s.n).slice(0,30).map(s=>({id:String(s.id||xid()).slice(0,20),n:String(s.n).trim().slice(0,50),p:Math.max(0,Math.min(1e6,Math.round(+s.p||0))),c:String(s.c||"").slice(0,60),z:(Array.isArray(s.z)?s.z:[]).map(z=>String(z).slice(0,60)).slice(0,60)}));
 o.retos=(Array.isArray(x.retos)?x.retos:[]).filter(r=>r&&r.n&&r.d0&&r.d1).slice(0,40).map(r=>({id:String(r.id||xid()).slice(0,20),n:String(r.n).trim().slice(0,60),t:T[r.t]?r.t:"all",m:["kg","regs","dias","kgp"].includes(r.m)?r.m:"kg",d0:String(r.d0).slice(0,10),d1:String(r.d1).slice(0,10),pr:String(r.pr||"").slice(0,120),g:(Array.isArray(r.g)?r.g:[]).map(g=>String(g).slice(0,60)).slice(0,60),np:(r.np&&typeof r.np==="object")?Object.fromEntries(Object.entries(r.np).filter(([k,v])=>+v>0).slice(0,60).map(([k,v])=>[String(k).slice(0,60),Math.round(+v)])):{}}));
 return o}
let XS=xsFix(null),XSK="",XSV=null,XSOLD=false;
const xsCloud=()=>cloud()&&!XSOLD;
function xsKey(){return cloud()?"ep_xsc_"+ORG.code:"ep_xs"}
function xsLoad(){const k=xsKey();if(k===XSK)return;XSK=k;
 if(k==="ep_xs"){XS=xsFix(S.get("ep_xs",null));XSV=null;return}
 const code=ORG.code,c=S.get(k,null);XSV=S.get("ep_xsv_"+code,null);
 if(c){XS=xsFix(c);return}
 const loc=xsFix(S.get("ep_xs",null));XS=loc;if(loc.sedes.length||loc.retos.length){S.set(k,XS);S.set("ep_xsq_"+code,1)}}
function xsCanEdit(){return !cloud()||!!ORG.is_admin}
async function xsSave(){xsLoad();if(cloud()){S.set(xsKey(),XS);S.set("ep_xsq_"+ORG.code,1);xsRefresh();await xsPush()}else{S.set("ep_xs",XS);xsRefresh()}}
const xsOld=e=>e&&(e.code==="PGRST202"||e.code==="42883"||/Could not find the function|does not exist/i.test(e.message||""));
async function xsPush(){if(!xsCloud()||!ORG.is_admin)return;const code=ORG.code;if(!S.get("ep_xsq_"+code,0))return;
 const {data,error}=await sb.rpc("ep_xs_put",{p_code:code,p_data:XS,p_ver:XSV});
 if(error){if(xsOld(error)){XSOLD=true;return}if(error.code==="40001"){toast("Otra persona cambió los ajustes: se cargan los suyos");S.set("ep_xsq_"+code,0);await xsPull(true);return}if(!isNet(error))toast(errMsg(error));return}
 XSV=data;S.set("ep_xsv_"+code,XSV);S.set("ep_xsq_"+code,0)}
async function xsPull(force){if(!xsCloud())return;const code=ORG.code,{data,error}=await sb.rpc("ep_xs_get",{p_code:code});
 if(!ORG||ORG.code!==code)return;
 if(error){if(xsOld(error))XSOLD=true;return}
 if(!data||!data.data){if((XS.sedes.length||XS.retos.length)&&ORG.is_admin){S.set("ep_xsq_"+code,1);xsPush()}return}
 if(!force&&S.get("ep_xsq_"+code,0))return;
 if(data.ver!==XSV||force){XS=xsFix(data.data);XSV=data.ver;S.set("ep_xsc_"+code,XS);S.set("ep_xsv_"+code,XSV);xsRefresh()}}
async function xsSync(){xsLoad();if(!xsCloud())return;await xsPush();await xsPull()}
{const is0=invSync;invSync=async function(){await is0();try{await xsSync()}catch(e){}}}
{const lo0=leaveOrg;leaveOrg=function(){lo0.apply(this,arguments);XSK="";XSOLD=false;xsLoad();xsRefresh()}}
function xsRefresh(){try{if(curTab===0)wRender();if(curTab===3)panel();avRun()}catch(e){}}
xsLoad();

/* ---------- Varias sedes ---------- */
function sedeOf(z){xsLoad();return XS.sedes.find(s=>s.z.includes(z))||null}
function sedeStats(L){xsLoad();const M=XS.sedes.map(s=>({s,kg:0,n:0,co2:0,rest:0,days:new Set(),gr:new Set()})),sin={s:{id:"",n:"Sin sede",p:0,z:[]},kg:0,n:0,co2:0,rest:0,days:new Set(),gr:new Set()};
 L.forEach(r=>{const s=sedeOf(r.zona),x=s?M.find(m=>m.s===s):sin;x.kg+=r.kg;x.n++;x.co2+=co2(r);if(r.tipo==="resto")x.rest+=r.kg;x.days.add(new Date(r.ts).toDateString());x.gr.add(r.clase)});
 const out=M.slice();if(sin.n)out.push(sin);
 out.forEach(x=>{x.sep=x.kg?(x.kg-x.rest)/x.kg*100:0;x.kgp=x.s.p>0?x.kg/x.s.p:null;x.dias=x.days.size;x.grupos=x.gr.size});return out}
const SPER=[["mes","Este mes"],["pmes","Mes anterior"],["tri","Últimos 3 meses"],["ano","Este año"],["12m","Últimos 12 meses"]];
function perRange(k){const n=new Date(),y=n.getFullYear(),m=n.getMonth();
 if(k==="pmes")return[new Date(y,m-1,1).getTime(),new Date(y,m,1).getTime()];if(k==="tri")return[new Date(y,m-2,1).getTime(),Infinity];
 if(k==="ano")return[new Date(y,0,1).getTime(),Infinity];if(k==="12m")return[new Date(y,m-11,1).getTime(),Infinity];return[new Date(y,m,1).getTime(),Infinity]}
let SEDP=S.get("ep_sedp","mes");if(!SPER.some(p=>p[0]===SEDP))SEDP="mes";

function sedesEdit(){if(!xsCanEdit()){toast("Solo un responsable puede cambiar las sedes");return}xsLoad();
 let W=JSON.parse(JSON.stringify(XS.sedes));if(!W.length)W=[{id:xid(),n:(cloud()?ORG.name:CFG.nombre)||"Sede central",p:0,c:"",z:ZONAS.slice()}];
 const d=xDlg("Sedes",`<p class="hint">Cada sede agrupa sus zonas. Así se comparan entre sí y el informe sale por sede. Una zona solo puede estar en una sede.</p><div id="sdl"></div>
  <button type="button" class="btn ghost" id="sdadd">Añadir sede</button><p class="err" id="sderr" role="alert"></p><button type="button" class="btn" id="sdok">Guardar sedes</button>`,{wide:true});
 const draw=()=>{const used={};W.forEach(s=>s.z.forEach(z=>used[z]=s.id));
  $("#sdl").innerHTML=W.map((s,i)=>`<fieldset class="sdc" data-i="${i}"><legend class="vh">Sede ${i+1}</legend>
   <div class="f2"><div class="field"><label for="sdn${i}">Nombre de la sede</label><input id="sdn${i}" data-k="n" value="${esc(s.n)}" maxlength="50" placeholder="Ejemplo: Madrid"></div>
   <div class="f2"><div class="field"><label for="sdc${i}">Ciudad</label><input id="sdc${i}" data-k="c" value="${esc(s.c)}" maxlength="60"></div><div class="field"><label for="sdp${i}">Personas</label><input id="sdp${i}" data-k="p" type="number" min="0" inputmode="numeric" value="${s.p||""}"></div></div></div>
   <p class="lb" id="sdzl${i}">Zonas de esta sede</p><div class="sdz" role="group" aria-labelledby="sdzl${i}">${ZONAS.map(z=>{const on=s.z.includes(z),oth=!on&&used[z];return`<label class="ck sdzk${oth?" oth":""}"><input type="checkbox" data-z="${esc(z)}"${on?" checked":""}> ${esc(z)}${oth?` <small>(en ${esc((W.find(x=>x.id===used[z])||{}).n||"otra")})</small>`:""}</label>`}).join("")}</div>
   ${W.length>1?`<button type="button" class="lnk sddel">Quitar esta sede</button>`:""}</fieldset>`).join("")};
 const read=()=>$$("#sdl .sdc").forEach(f=>{const s=W[+f.dataset.i];f.querySelectorAll("[data-k]").forEach(i=>{s[i.dataset.k]=i.dataset.k==="p"?Math.max(0,parseInt(i.value)||0):i.value.trim()});s.z=[...f.querySelectorAll("[data-z]:checked")].map(c=>c.dataset.z)});
 d.addEventListener("change",e=>{const c=e.target.closest("[data-z]");if(!c||!c.checked)return;const i=+c.closest(".sdc").dataset.i;read();W.forEach((s,j)=>{if(j!==i)s.z=s.z.filter(z=>z!==c.dataset.z)});draw();const n=$(`#sdl .sdc[data-i="${i}"] [data-z="${CSS.escape(c.dataset.z)}"]`);n&&n.focus()});
 d.addEventListener("click",e=>{const b=e.target.closest(".sddel");if(!b)return;read();W.splice(+b.closest(".sdc").dataset.i,1);draw()});
 $("#sdadd").onclick=()=>{read();if(W.length>=30)return;W.push({id:xid(),n:"",p:0,c:"",z:[]});draw();const ip=$$("#sdl [data-k=n]");ip[ip.length-1].focus()};
 $("#sdok").onclick=async()=>{read();const e=$("#sderr");W=W.filter(s=>s.n||s.z.length);const nm=W.map(s=>s.n.toLowerCase());
  if(W.some(s=>!s.n)){e.textContent="Pon nombre a cada sede.";return}if(new Set(nm).size!==nm.length){e.textContent="Hay dos sedes con el mismo nombre.";return}
  if(!(await askPin("Escribe el PIN para cambiar las sedes.")))return;XS.sedes=W;await xsSave();xDlgClose();toast(W.length?"✓ Sedes guardadas":"Sedes quitadas")};
 draw()}

/* Balance → Sedes */
function sedView(){const box=$("#sedb");if(!box)return;xsLoad();const ed=xsCanEdit();
 if(!XS.sedes.length){box.innerHTML=`<p class="empty">Si la organización tiene varias oficinas, naves o centros, crea una sede para cada una y elige qué zonas tiene. Después se comparan aquí por kilos, kilos por persona, separación y participación.</p>${ed?`<button type="button" class="btn" id="sedcfg">Crear sedes</button>`:`<p class="hint">Un responsable puede crearlas en Ajustes.</p>`}`;const b=$("#sedcfg");if(b)b.onclick=sedesEdit;return}
 const [a,z]=perRange(SEDP),L=recs.filter(r=>r.ts>=a&&r.ts<z),St=sedeStats(L),mx=Math.max(1,...St.map(x=>x.kg)),best=St.filter(x=>x.s.id&&x.kg>0).sort((p,q)=>q.sep-p.sep)[0];
 const n=new Date(),months=[...Array(6)].map((_,i)=>{const d=new Date(n.getFullYear(),n.getMonth()-5+i,1);return[d.getTime(),new Date(d.getFullYear(),d.getMonth()+1,1).getTime(),MES[d.getMonth()]]});
 const spark=s=>{const v=months.map(([a,b])=>recs.filter(r=>r.ts>=a&&r.ts<b&&(s.id?sedeOf(r.zona)===s:!sedeOf(r.zona))).reduce((t,r)=>t+r.kg,0)),m=Math.max(1,...v);
  return`<svg class="sdsp" viewBox="0 0 60 20" role="img" aria-label="Últimos 6 meses: ${v.map((x,i)=>months[i][2]+" "+fmt(x)+" kg").join(", ")}"><polyline points="${v.map((x,i)=>(i*12)+","+(18-x/m*16).toFixed(1)).join(" ")}"/></svg>`};
 box.innerHTML=`<div class="sdtop"><label for="sedp" class="vh">Periodo</label><select id="sedp">${SPER.map(([k,l])=>`<option value="${k}"${k===SEDP?" selected":""}>${l}</option>`).join("")}</select>${ed?`<button type="button" class="wmini" id="sedcfg">Editar sedes</button>`:""}</div>
 ${best&&St.filter(x=>x.kg).length>1?`<p class="sdbest">${xic("trophy")}<span><b>${esc(best.s.n)}</b> es la sede que mejor separa: ${Math.round(best.sep)} % de sus residuos no va al resto.</span></p>`:""}
 <div class="sdcmp" role="list">${St.map(x=>`<div class="sdrow" role="listitem"><div class="sdh"><b>${esc(x.s.n)}</b>${x.s.c?`<small>${esc(x.s.c)}</small>`:""}</div>
  <div class="sdbar" aria-hidden="true"><i style="--w:${x.kg/mx*100}%"></i></div>
  <dl class="sdk"><div><dt>Kilos</dt><dd>${fmt(x.kg)}</dd></div><div><dt>Kg por persona</dt><dd>${x.kgp===null?"—":fmt(x.kgp)}</dd></div><div><dt>Separado</dt><dd>${x.kg?Math.round(x.sep)+" %":"—"}</dd></div><div><dt>CO2 evitado</dt><dd>${fmt(x.co2)} kg</dd></div><div><dt>Recogidas</dt><dd>${x.n}</dd></div><div><dt>Días con registro</dt><dd>${x.dias}</dd></div></dl>${spark(x.s)}</div>`).join("")}</div>
 <p class="foot">«Separado» es el porcentaje de kilos que no va al contenedor de resto. Los kilos por persona usan las personas de cada sede.</p>`;
 $("#sedp").onchange=e=>{SEDP=e.target.value;S.set("ep_sedp",SEDP);sedView()};const b=$("#sedcfg");if(b)b.onclick=sedesEdit}
(function(){const st=$("#p4 .subtabs");if(!st||$('#p4 [data-v="sed"]'))return;const b=document.createElement("button");b.type="button";b.dataset.v="sed";b.className="org-only";b.setAttribute("aria-pressed","false");b.textContent="Sedes";
 const g=st.querySelector('[data-v="ges"]');st.insertBefore(b,g);b.onclick=()=>setView("sed");
 const box=document.createElement("div");box.className="box wide org-only";box.dataset.s="sed";box.innerHTML=`<h3>Comparación de sedes</h3><div id="sedb"></div>`;
 const dash=$("#p4 .dash");dash.appendChild(box)})();
{const sv0=setView;setView=function(v){sv0.apply(this,arguments);if(v==="sed")sedView()}}
{const p0=panel;panel=function(){p0.apply(this,arguments);if($("#p4").dataset.v==="sed")sedView();if($("#p4").dataset.v==="cla")retView()}}

/* ---------- Retos entre departamentos ---------- */
const RMET={kg:"Más kilos separados",regs:"Más recogidas anotadas",dias:"Más días anotando",kgp:"Más kilos por persona"};
const dms=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).getTime()};
function retState(r){const now=Date.now(),a=dms(r.d0),b=dms(r.d1)+DAY;return now<a?"prox":now>=b?"fin":"act"}
function retScore(r){const a=dms(r.d0),b=dms(r.d1)+DAY,G=r.g.length?r.g:CLASES,m={};G.forEach(g=>m[g]={v:0,d:new Set()});
 recs.forEach(x=>{if(x.ts<a||x.ts>=b||!m[x.clase])return;if(r.t!=="all"&&x.tipo!==r.t)return;if(r.t==="all"&&x.tipo==="resto")return;const e=m[x.clase];
  if(r.m==="regs")e.v++;else if(r.m==="dias")e.d.add(new Date(x.ts).toDateString());else e.v+=x.kg});
 return Object.entries(m).map(([g,e])=>{let v=r.m==="dias"?e.d.size:e.v;if(r.m==="kgp")v=(r.np[g]>0)?e.v/r.np[g]:0;return{g,v}}).sort((p,q)=>q.v-p.v)}
const rUnit=(r,v)=>r.m==="regs"?v+(v===1?" recogida":" recogidas"):r.m==="dias"?v+(v===1?" día":" días"):fmt(v)+(r.m==="kgp"?" kg/pers.":" kg");
function retWhen(r){const s=retState(r),n=Date.now();if(s==="prox"){const d=Math.ceil((dms(r.d0)-n)/DAY);return d<=1?"Empieza mañana":"Empieza en "+d+" días"}
 if(s==="fin")return"Terminó el "+new Date(dms(r.d1)).toLocaleDateString("es-ES",{day:"numeric",month:"long"});const d=Math.ceil((dms(r.d1)+DAY-n)/DAY);return d<=1?"Último día":"Quedan "+d+" días"}
function retCard(r,big){const L=retScore(r),s=retState(r),top=L[0],mx=Math.max(1e-9,...L.map(x=>x.v));
 return`<article class="rtc rt-${s}"><header><b>${esc(r.n)}</b><span class="rtw">${esc(retWhen(r))}</span></header>
 <p class="rtm">${esc(RMET[r.m])}${r.t!=="all"?" · "+esc(T[r.t].n):""}</p>${r.pr?`<p class="rtp">${xic("trophy")}<span><small>Premio</small>${esc(r.pr)}</span></p>`:""}
 ${s==="fin"&&top&&top.v>0?`<p class="rtwin">Ganador: <b>${esc(top.g)}</b> con ${esc(rUnit(r,top.v))}</p>`:""}
 <ol class="rtl">${L.slice(0,big?(boardOn()?5:10):3).map((x,i)=>`<li style="--w:${x.v/mx*100}%"><span class="rk">${i+1}</span><span class="nm">${esc(x.g)}</span><b>${esc(rUnit(r,x.v))}</b></li>`).join("")}</ol>
 ${big&&xsCanEdit()?`<div class="rtb"><button type="button" class="wmini" data-re="${esc(r.id)}">Editar</button><button type="button" class="wmini" data-rd="${esc(r.id)}">Borrar</button></div>`:""}</article>`}
function retView(){const box=$("#retb");if(!box)return;xsLoad();const L=XS.retos.slice().sort((a,b)=>({act:0,prox:1,fin:2}[retState(a)]-{act:0,prox:1,fin:2}[retState(b)])||(a.d1<b.d1?1:-1));
 box.innerHTML=(L.length?L.map(r=>retCard(r,true)).join(""):`<p class="empty">Proponed un reto entre ${esc(GP.toLowerCase())}: quién separa más papel este mes, quién anota más días… y un premio que pone la empresa.</p>`)+(xsCanEdit()?`<button type="button" class="btn ghost" id="retnew">Nuevo reto</button>`:"");
 const nb=$("#retnew");if(nb)nb.onclick=()=>retEdit();
 $$("#retb [data-re]").forEach(b=>b.onclick=()=>retEdit(XS.retos.find(r=>r.id===b.dataset.re)));
 $$("#retb [data-rd]").forEach(b=>b.onclick=async()=>{if(!(await askPin("Escribe el PIN para borrar el reto.")))return;XS.retos=XS.retos.filter(r=>r.id!==b.dataset.rd);await xsSave();toast("Reto borrado")})}
function retEdit(r){if(!xsCanEdit()){toast("Solo un responsable puede crear retos");return}const n=new Date(),iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
 const R=r?JSON.parse(JSON.stringify(r)):{id:xid(),n:"",t:"all",m:"kg",d0:iso(n),d1:iso(new Date(n.getFullYear(),n.getMonth()+1,0)),pr:"",g:[],np:{}};
 xDlg(r?"Editar reto":"Nuevo reto",`<div class="field"><label for="rtn">Nombre del reto</label><input id="rtn" maxlength="60" value="${esc(R.n)}" placeholder="Ejemplo: Diciembre sin resto"></div>
 <div class="f2"><div class="field"><label for="rtm">Gana quien tenga</label><select id="rtm">${Object.entries(RMET).map(([k,l])=>`<option value="${k}"${k===R.m?" selected":""}>${l}</option>`).join("")}</select></div>
 <div class="field"><label for="rtt">Residuo</label><select id="rtt"><option value="all">Todo lo separado (sin resto)</option>${TON.filter(k=>k!=="resto").map(k=>`<option value="${k}"${k===R.t?" selected":""}>${esc(T[k].n)}</option>`).join("")}</select></div></div>
 <div class="f2"><div class="field"><label for="rt0">Empieza</label><input id="rt0" type="date" value="${R.d0}"></div><div class="field"><label for="rt1">Termina</label><input id="rt1" type="date" value="${R.d1}"></div></div>
 <div class="field"><label for="rtp">Premio (lo pone la empresa)</label><input id="rtp" maxlength="120" value="${esc(R.pr)}" placeholder="Ejemplo: desayuno para el equipo ganador"></div>
 <p class="lb" id="rtgl">Participan</p><div class="sdz" role="group" aria-labelledby="rtgl">${CLASES.map(g=>`<label class="ck"><input type="checkbox" data-g="${esc(g)}"${!R.g.length||R.g.includes(g)?" checked":""}> ${esc(g)}</label>`).join("")}</div>
 <div id="rtnp"${R.m==="kgp"?"":" hidden"}><p class="lb">Personas de cada ${esc(GL.toLowerCase())}</p><div class="rtnp">${CLASES.map((g,i)=>`<label for="rtq${i}">${esc(g)}<input id="rtq${i}" type="number" min="0" inputmode="numeric" data-np="${esc(g)}" value="${R.np[g]||""}"></label>`).join("")}</div></div>
 <p class="err" id="rterr" role="alert"></p><button type="button" class="btn" id="rtok">${r?"Guardar":"Crear reto"}</button>`);
 $("#rtm").onchange=e=>$("#rtnp").hidden=e.target.value!=="kgp";
 $("#rtok").onclick=async()=>{const e=$("#rterr");R.n=$("#rtn").value.trim();R.m=$("#rtm").value;R.t=$("#rtt").value;R.d0=$("#rt0").value;R.d1=$("#rt1").value;R.pr=$("#rtp").value.trim();
  const g=$$("[data-g]").filter(c=>c.checked).map(c=>c.dataset.g);R.g=g.length===CLASES.length?[]:g;R.np={};$$("[data-np]").forEach(i=>{if(+i.value>0)R.np[i.dataset.np]=Math.round(+i.value)});
  if(!R.n){e.textContent="Ponle un nombre al reto.";$("#rtn").focus();return}if(!R.d0||!R.d1||R.d1<R.d0){e.textContent="La fecha de fin tiene que ser posterior a la de inicio.";return}
  if(g.length<2){e.textContent="Tienen que participar al menos dos.";return}if(R.m==="kgp"&&g.some(x=>!(R.np[x]>0))){e.textContent="Para kilos por persona, pon cuántas personas hay en cada uno.";return}
  if(!(await askPin("Escribe el PIN para guardar el reto.")))return;XS.retos=XS.retos.filter(x=>x.id!==R.id).concat([R]);await xsSave();xDlgClose();toast(r?"✓ Reto guardado":"✓ Reto creado: ¡a por ello!")}}
FITL.push("#retb","#sedb .sdcmp");
(function(){const lg=$("#lg");if(!lg||$("#retb"))return;const box=document.createElement("div");box.className="box org-only";box.dataset.s="cla";box.innerHTML=`<h3>Retos</h3><div id="retb" class="retb"></div>`;
 const first=$('#p4 .dash [data-s="cla"]');first.before(box)})();

/* ---------- Widgets de Inicio: sedes y reto ---------- */
WDEF.sedes=["Sedes","",xic("sede"),"Comparar"];WDEF.reto=["Reto",'',xic("trophy"),"Retos"];
(function(){const g=$("#wg");if(!g||$('#wg>[data-w="reto"]'))return;
 [["reto","var(--amar)"],["sedes","var(--azul)"]].forEach(([k,c])=>{const a=document.createElement("article");a.className="w org-only";a.dataset.w=k;a.style.setProperty("--wc",c);a.innerHTML=`<div class="wb" id="w-${k}"></div>`;
  const after=$('#wg>[data-w="liga"]');after?after.after(a):g.appendChild(a)})})();
$("#wg").addEventListener("click",e=>{const b=e.target.closest(".wlk");if(!b)return;const k=b.dataset.wl;if(k==="sedes"){e.stopImmediatePropagation();tab(3);setView("sed")}else if(k==="reto"){e.stopImmediatePropagation();tab(3);setView("cla")}},true);
function wSedes(){const b=$("#w-sedes");if(!b)return;xsLoad();const w=b.closest(".w"),sin=!XS.sedes.length&&!(+BIZ.nsed>1);
 if(w.hasAttribute("data-sin")!==sin){w.toggleAttribute("data-sin",sin);try{tbSoon(60)}catch(e){}}/* v50 · con un solo local no hay nada que comparar */
 if(!XS.sedes.length){b.innerHTML=`<p class="wsub">¿Tenéis varias oficinas o centros? Crea una sede para cada una y compáralas.</p>${xsCanEdit()?`<button type="button" class="wmini" id="wsdn">Crear sedes</button>`:""}`;const x=$("#wsdn");if(x)x.onclick=sedesEdit;return}
 const [a]=perRange("mes"),St=sedeStats(recs.filter(r=>r.ts>=a)).filter(x=>x.s.id),mx=Math.max(1,...St.map(x=>x.kg));
 b.innerHTML=`<p class="wsub">Este mes, kilos por sede</p><ol class="wlg">${St.sort((p,q)=>q.kg-p.kg).slice(0,5).map(x=>`<li style="--w:${x.kg/mx*100}%"><span class="nm">${esc(x.s.n)}</span><b>${fmt(x.kg)} kg${x.kgp!==null?` <small>· ${fmt(x.kgp)}/pers.</small>`:""}</b></li>`).join("")}</ol>`}
function wReto(){const b=$("#w-reto");if(!b)return;xsLoad();const L=XS.retos.filter(r=>retState(r)!=="fin").sort((a,b)=>retState(a)===retState(b)?(a.d1<b.d1?-1:1):retState(a)==="act"?-1:1),
 r=L[0]||XS.retos.slice().sort((a,b)=>a.d1<b.d1?1:-1)[0];
 if(!r){b.innerHTML=`<p class="wsub">Un reto entre ${esc(GP.toLowerCase())} con premio anima a anotar. Lo pone la empresa.</p>${xsCanEdit()?`<button type="button" class="wmini" id="wrtn">Crear un reto</button>`:""}`;const x=$("#wrtn");if(x)x.onclick=()=>retEdit();return}
 b.innerHTML=retCard(r,false)}
function wXsHead(){["sedes","reto"].forEach(k=>{const w=$(`#wg>.w[data-w="${k}"]`),d=WDEF[k];if(!w||!d||w.querySelector(".wh"))return;const h=document.createElement("header");h.className="wh";
 h.innerHTML=`<span class="wi" aria-hidden="true">${d[2]}</span><h2>${esc(d[0])}</h2>${d[3]?`<button type="button" class="wlk" data-wl="${k}">${esc(d[3])} <span aria-hidden="true">→</span></button>`:""}<span class="wctl"><button type="button" data-wm="-1" aria-label="Mover antes">‹</button><button type="button" data-wm="1" aria-label="Mover después">›</button><button type="button" data-wx aria-label="Ocultar">×</button></span>`;w.insertBefore(h,w.firstChild)})}
{const wr0=wRender;wRender=function(){wr0.apply(this,arguments);try{wXsHead();wSedes();wReto()}catch(e){}}}
/* El arranque pinta Inicio antes de que este archivo cargue: se vuelve a pintar para que sedes y reto no salgan vacíos */
try{if($("#wg .wh"))wRender()}catch(e){}

/* ---------- Avisos ---------- */
const AV0={full:true,idle:true,days:7,reto:true,push:false};
function avCfg(){return Object.assign({},AV0,S.get("ep_al",{})||{})}
function avList(){const c=avCfg(),L=[],now=Date.now();
 if(c.full){try{mapLoad();MAP.pl.forEach(p=>p.it.forEach(b=>{const s=binSt(b);if(s.s==="due")L.push({id:"b:"+p.id+":"+b.id+":"+Math.floor((s.last.ts)/DAY),k:"full",ic:"🗑",t:`${b.n||T[b.t].n} · ${p.n}`,d:`Toca vaciarlo: última recogida ${agoD(s.last.ts)}`,a:{bin:b}})}))}catch(e){}
  if(!L.length)TON.forEach(k=>{const f=FRQ[T[k].f];if(!f)return;const R0=ritTipo(k),last=R0.last;if(tarde(R0))L.push({id:"t:"+k+":"+Math.floor(last/DAY),k:"full",ic:"🗑",t:T[k].n,d:`Recogida atrasada: la última fue ${agoD(last)}`,a:{tipo:k}})})}
 if(c.idle&&CLASES.length>1&&recs.length){const lg={};recs.forEach(r=>lg[r.clase]=Math.max(lg[r.clase]||0,r.ts));const first=Math.min(...recs.map(r=>r.ts));
  CLASES.forEach(g=>{const l=lg[g]||0;if(now-(l||first)>c.days*DAY)L.push({id:"g:"+g+":"+Math.floor((l||first)/DAY),k:"idle",ic:"⚠",t:g,d:l?`Lleva ${Math.floor((now-l)/DAY)} días sin anotar`:"Aún no ha anotado nada",a:{grupo:g}})})}
 if(c.reto){xsLoad();XS.retos.forEach(r=>{const s=retState(r),left=dms(r.d1)+DAY-now;if(s==="act"&&left<2*DAY)L.push({id:"r:"+r.id+":end",k:"reto",ic:"🏅",t:r.n,d:left<DAY?"Último día del reto":"El reto termina mañana",a:{reto:1}});
  if(s==="fin"&&now-(dms(r.d1)+DAY)<3*DAY){const w=retScore(r)[0];if(w&&w.v>0)L.push({id:"r:"+r.id+":win",k:"reto",ic:"🏅",t:r.n,d:`Ha ganado ${w.g}`+(r.pr?`: ${r.pr}`:""),a:{reto:1}})}})}
 return L}
function avBadge(L){const b=$("#hav");if(!b)return;const n=L.length,seen=new Set(S.get("ep_aln",[])),nw=L.filter(x=>!seen.has(x.id)).length;
 b.querySelector(".avn").textContent=n>9?"9+":n||"";b.classList.toggle("has",n>0);b.classList.toggle("new",nw>0);b.querySelector(".avs").textContent=n?`: ${n}${nw?`, ${nw} nuevos`:""}`:": ninguno"}
let AVT=0;
async function avRun(){if(!$("#hav"))return;const L=avList();avBadge(L);const c=avCfg();
 if(c.push&&"Notification" in window&&Notification.permission==="granted"){const sh=new Set(S.get("ep_avsh",[]));const nw=L.filter(x=>!sh.has(x.id));
  if(nw.length){try{const reg=await navigator.serviceWorker.getRegistration();const nm=(cloud()?ORG.name:CFG.nombre)||"EcoPunto";
   for(const x of nw.slice(0,3)){const o={body:x.d,tag:x.id,icon:"icons/icon-192.png",badge:"icons/icon-192.png",data:{url:location.pathname+"?avisos=1"}};if(reg&&reg.showNotification)await reg.showNotification(x.t+" · "+nm,o);else new Notification(x.t+" · "+nm,o)}}catch(e){}
   S.set("ep_avsh",[...sh,...nw.map(x=>x.id)].slice(-300))}}
 avPlan()}
/* Para el aviso en segundo plano (Chrome con la app instalada): se deja en la caché cuándo vencerá cada contenedor
   y el service worker lo comprueba con la sincronización periódica, sin abrir la app. */
async function avPlan(){try{if(!("caches" in window))return;const c=avCfg(),nm=(cloud()?ORG.name:CFG.nombre)||"EcoPunto",P=[];
 if(c.push&&c.full){mapLoad();MAP.pl.forEach(p=>p.it.forEach(b=>{const s=binSt(b);if(s.last&&s.s!=="due")P.push({id:"b:"+p.id+":"+b.id+":"+Math.floor(s.last.ts/DAY),at:vence(s.R,binEvery(b)),t:`${b.n||T[b.t].n} · ${p.n} · ${nm}`,b:"Toca vaciarlo según su frecuencia de recogida"})}))}
 const ca=await caches.open("ecopunto-avisos");await ca.put("plan.json",new Response(JSON.stringify({sp:SP.id,P}),{headers:{"Content-Type":"application/json"}}))}catch(e){}}
function avOpen(){const L=avList(),c=avCfg();S.set("ep_aln",L.map(x=>x.id));avBadge(L);const perm="Notification" in window?Notification.permission:"no";
 const d=xDlg("Avisos",`${L.length?`<ul class="avl">${L.map((x,i)=>`<li><span class="avi" aria-hidden="true">${x.ic}</span><span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span><button type="button" class="wmini" data-av="${i}">${x.a.bk?"Descargar":x.a.grupo?"Recordar":x.a.reto?"Ver":"Anotar"}</button></li>`).join("")}</ul>`:`<p class="wsub wok">✓ No hay avisos. Todo al día.</p>`}
 <details class="sdet avcfg"><summary>Qué avisar</summary>
 <label class="ck"><input type="checkbox" id="avf"${c.full?" checked":""}> Contenedores que toca vaciar (según el mapa y la frecuencia de cada residuo)</label>
 <label class="ck"><input type="checkbox" id="avi"${c.idle?" checked":""}> ${esc(GP)} que llevan días sin anotar</label>
 <div class="field avd"><label for="avdd">Días sin anotar para avisar</label><input id="avdd" type="number" min="2" max="60" inputmode="numeric" value="${c.days}"></div>
 <label class="ck"><input type="checkbox" id="avr"${c.reto?" checked":""}> Retos que terminan y su ganador</label>
 <p class="lb" style="margin-top:12px">Notificaciones en este dispositivo</p>
 ${perm==="no"?`<p class="hint">Este navegador no admite notificaciones. Los avisos se ven aquí y en la campana.</p>`:perm==="denied"?`<p class="hint">Las notificaciones están bloqueadas para esta web. Actívalas en los permisos del navegador.</p>`:`<button type="button" class="btn ghost" id="avpush" aria-pressed="${c.push&&perm==="granted"}">${c.push&&perm==="granted"?"Desactivar notificaciones":"Activar notificaciones"}</button>`}
 <p class="foot">Las notificaciones salen cuando la app está abierta o en segundo plano. Con la app instalada en Android o en un ordenador con Chrome, también avisa de los contenedores que vencen aunque no la abras.</p></details>`);
 d.addEventListener("click",async e=>{const b=e.target.closest("[data-av]");if(!b)return;const x=L[+b.dataset.av];xDlgClose(true);
  if(x.a.bin){const o=x.a.bin;openQL({t:o.t,z:o.z||ZONAS[0]||"",l:o.l||30,n:o.n,k:o.k||0})}else if(x.a.tipo){tab(1);const tb=$$("#rt button")[TON.indexOf(x.a.tipo)];tb&&tb.click()}else if(x.a.reto){tab(3);setView("cla")}else if(x.a.bk){v9Backup()}
  else if(x.a.grupo){const nm=(cloud()?ORG.name:CFG.nombre)||"EcoPunto",u=cloud()?invUrl():(defBase()||location.href.split(/[?#]/)[0]),txt=`${nm}: ${x.a.grupo}, ${x.d.toLowerCase()}. Cuando vaciéis una papelera, apuntadlo en EcoPunto: ${u}`;
   try{if(navigator.share){await navigator.share({text:txt});return}await navigator.clipboard.writeText(txt);toast("✓ Recordatorio copiado: pégalo en el chat del equipo")}catch(er){}}});
 const sv=()=>{const o=avCfg();o.full=$("#avf").checked;o.idle=$("#avi").checked;o.reto=$("#avr").checked;o.days=Math.max(2,Math.min(60,parseInt($("#avdd").value)||7));S.set("ep_al",o);avBadge(avList())};
 ["#avf","#avi","#avr","#avdd"].forEach(s=>$(s).addEventListener("change",sv));
 const pb=$("#avpush");if(pb)pb.onclick=async()=>{const o=avCfg();if(o.push&&Notification.permission==="granted"){o.push=false;S.set("ep_al",o);pb.textContent="Activar notificaciones";pb.setAttribute("aria-pressed","false");toast("Notificaciones desactivadas");return}
  const p=await Notification.requestPermission();if(p!=="granted"){toast("Sin permiso para notificar");return}o.push=true;S.set("ep_al",o);pb.textContent="Desactivar notificaciones";pb.setAttribute("aria-pressed","true");
  try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync){const st=await navigator.permissions.query({name:"periodic-background-sync"});if(st.state==="granted")await reg.periodicSync.register("ep-avisos",{minInterval:6*3600e3})}}catch(e){}
  toast("✓ Notificaciones activadas en este dispositivo");avRun()}}
(function(){const st=$("#st");if(!st||$("#hav"))return;const b=document.createElement("button");b.type="button";b.id="hav";b.className="org-only hav";b.setAttribute("aria-haspopup","dialog");
 b.innerHTML=`${xic("bell")}<span class="avt">Avisos</span><span class="vh avs"></span><span class="avn" aria-hidden="true"></span>`;b.onclick=()=>{vib(8);avOpen()};st.before(b)})();
{const rv0=refreshViews;refreshViews=function(){rv0.apply(this,arguments);clearTimeout(AVT);AVT=setTimeout(avRun,400)}}
setTimeout(avRun,1200);setInterval(avRun,10*60e3);document.addEventListener("visibilitychange",()=>{if(!document.hidden)avRun()});
if(new URLSearchParams(location.search).has("avisos"))setTimeout(()=>{try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}enter();avOpen()},600);

/* ---------- Filas en Ajustes ---------- */
{const os2=openSheet;openSheet=function(){os2.apply(this,arguments);if($("#ssed"))return;const anchor=$("#smap")||$("#scfg");if(!anchor)return;
 const mk=(id,ic,t,d,fn)=>{const b=document.createElement("button");b.type="button";b.id=id;b.className="srow org-only";b.innerHTML=`<span class="sri">${sico(ic)}</span><span class="srt"><b>${t}</b><small>${d}</small></span><span class="srch" aria-hidden="true">›</span>`;b.onclick=()=>{closeSheet();setTimeout(fn,60)};return b};
 const a=mk("ssed","sede","Sedes","Oficinas o centros de la organización y sus zonas",sedesEdit),b=mk("sret","trophy","Retos entre "+GP.toLowerCase(),"Con premio que pone la empresa",()=>{tab(3);setView("cla");setTimeout(()=>retEdit(),200)}),c=mk("savs","bell","Avisos","Contenedores por vaciar, días sin anotar y notificaciones",avOpen);
 anchor.after(a,b,c)};stb.onclick=openSheet}
