/* =====================================================================
   v7 · Mapa del edificio
   Cada planta tiene salas (rectángulos en una cuadrícula) y contenedores colocados encima.
   Los contenedores se colorean según el tiempo que llevan sin vaciarse.
   Se dibuja a mano (arrastrando), con plantillas, o a partir de un boceto/plano (js/17-plano.js).
   Datos: ep_map en el dispositivo; con organización compartida, ep_mapc_CÓDIGO y Supabase (ep_map_get / ep_map_put).
   ===================================================================== */
SPK.add("ep_map");
const MPW=48,MPH=30,MPMAXF=12;
const FDAY={"Diaria":1,"Semanal":7,"Quincenal":14,"Mensual":30};
const MPFREQ=[[1,"Cada día"],[2,"Cada 2 días"],[3,"Cada 3 días"],[7,"Cada semana"],[14,"Cada 2 semanas"],[30,"Cada mes"],[90,"Cada 3 meses"]];
const mpId=()=>Date.now().toString(36).slice(-4)+Math.random().toString(36).slice(2,7);
const mpClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const MPI={/* iconos de línea propios */
 map:'<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 bin:'<path d="M5 7h14l-1.3 13H6.3z"/><path d="M3 7h18M9 4h6"/><path d="M10 11v6M14 11v6"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
 more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 wand:'<path d="M5 19 17 7M15 5l4 4"/><path d="M5 5v3M3.5 6.5h3M19 15v3M17.5 16.5h3M11 3v2M10 4h2"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 tv:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 check:'<path d="m5 12 5 5L20 7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>'};
const mico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${MPI[k]}</svg>`;
SIC.map=MPI.map;

/* ---------- Datos ---------- */
function mpFix(m){const o={v:1,pl:[]};if(!m||typeof m!=="object"||!Array.isArray(m.pl))return o;
 const num=(v,a,b,d)=>{v=+v;return isFinite(v)?mpClamp(Math.round(v*2)/2,a,b):d},str=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
 m.pl.slice(0,MPMAXF).forEach(p=>{if(!p||typeof p!=="object")return;const W=num(p.W,8,120,MPW),H=num(p.H,8,120,MPH);
  const rs=(Array.isArray(p.rs)?p.rs:[]).slice(0,200).map(r=>{const x=num(r.x,0,W-1,0),y=num(r.y,0,H-1,0);return{id:str(r.id,16)||mpId(),x,y,w:num(r.w,1,W-x,4),h:num(r.h,1,H-y,4),n:str(r.n,40),z:str(r.z,60),g:r.g?String(r.g).slice(0,16):"",za:!!r.za}});
  const it=(Array.isArray(p.it)?p.it:[]).filter(b=>b&&T[b.t]).slice(0,200).map(b=>({id:str(b.id,16)||mpId(),x:num(b.x,0,W,1),y:num(b.y,0,H,1),t:b.t,n:str(b.n,40)||T[b.t].n,z:str(b.z,60),l:mpClamp(+b.l||30,1,1000),k:mpClamp(+b.k||0,0,1000),e:FDAY_OK(b.e)}));
  const bg=typeof p.bg==="string"&&/^data:image\/(jpeg|png|webp);base64,/.test(p.bg)&&p.bg.length<900000?p.bg:"";
  o.pl.push({id:str(p.id,16)||mpId(),n:str(p.n,40)||"Planta "+(o.pl.length),W,H,rs,it,bg,bo:mpClamp(+p.bo||.35,.05,1)})});
 return o}
function FDAY_OK(e){e=Math.round(+e);return e>=1&&e<=365?e:0}
let MAP=mpFix(null),MAPK="",MAPV=null,MAPOLD=false,MAPT=0;
const mapCloud=()=>cloud()&&!MAPOLD,mapKey=()=>mapCloud()?"ep_mapc_"+ORG.code:"ep_map";
function mapLoad(){const k=mapKey();if(k===MAPK)return;MAPK=k;
 if(k==="ep_map"){MAP=mpFix(S.get("ep_map",null));MAPV=null;return}
 const code=ORG.code,c=S.get(k,null);MAPV=S.get("ep_mapv_"+code,null);
 if(c){MAP=mpFix(c);return}
 /* primera vez en esta organización: se sube el mapa que hubiera en el dispositivo */
 const loc=mpFix(S.get("ep_map",null));MAP=loc;if(loc.pl.length){S.set(k,MAP);S.set("ep_mapq_"+code,1)}}
function mapSave(){mapLoad();S.set(MAPK,MAP);if(MAPK!=="ep_map"){const code=MAPK.slice(8);S.set("ep_mapq_"+code,1);clearTimeout(MAPT);MAPT=setTimeout(mapPush,1200)}
 try{if(typeof wMapa==="function")wMapa()}catch(e){}}
async function mapPush(){if(!mapCloud())return;const code=ORG.code;if(!S.get("ep_mapq_"+code,0))return;
 const {data,error}=await sb.rpc("ep_map_put",{p_code:code,p_data:MAP,p_ver:MAPV});
 if(error){if(oldSrv(error)){MAPOLD=true;MAPK="";mapLoad();return}if(isNet(error))return;
  if(error.code==="40001"){toast("Alguien ha cambiado el mapa a la vez: se carga su versión");S.set("ep_mapq_"+code,0);await mapPull(true);return}
  toast("Mapa: "+errMsg(error));S.set("ep_mapq_"+code,0);await mapPull(true);return}
 MAPV=data||null;S.set("ep_mapv_"+code,MAPV);S.set("ep_mapq_"+code,0)}
async function mapPull(force){if(!mapCloud())return;const code=ORG.code,{data,error}=await sb.rpc("ep_map_get",{p_code:code});if(!ORG||ORG.code!==code)return;
 if(error){if(oldSrv(error)){MAPOLD=true;MAPK="";mapLoad();mpRefresh()}return}
 if(!data||!data.data){if(MAP.pl.length&&!force){S.set("ep_mapq_"+code,1);mapPush()}return}
 if(!force&&S.get("ep_mapq_"+code,0))return;
 if(data.ver!==MAPV||force){MAP=mpFix(data.data);MAPV=data.ver;S.set("ep_mapc_"+code,MAP);S.set("ep_mapv_"+code,MAPV);mpRefresh()}}
async function mapSync(){mapLoad();if(!mapCloud())return;await mapPush();await mapPull()}
{const is0=invSync;invSync=async function(){await is0();try{await mapSync()}catch(e){}}}
function mpRefresh(){try{if(MPO){MPO.f=mpClamp(MPO.f,0,Math.max(0,MAP.pl.length-1));if(!MPO.drag)mpDraw()}if(typeof wMapa==="function"&&curTab===0)wMapa();if(KIO)kioRender()}catch(e){}}

/* ---------- Estado de cada contenedor ---------- */
function binEvery(b){return b.e||FDAY[(T0[b.t]||{}).f]||30}
function binRecs(b){return recs.filter(r=>r.tipo===b.t&&(r.bn?r.bn===b.n:(!b.z||r.zona===b.z)))}
function binSt(b){const L=binRecs(b),last=L.reduce((a,r)=>!a||r.ts>a.ts?r:a,null),R0=ritmo(L,binEvery(b),!!b.e),ev=R0.ev;
 if(!last)return{s:"none",ev,L,tx:"Sin recogidas anotadas",p:0};
 const d=(Date.now()-last.ts)/DAY,p=R0.el/ev,s=p<.6?"ok":p<1?"soon":"due";
 const fl=L.filter(r=>r.m&&r.m.f>0),avg=fl.length?fl.reduce((a,r)=>a+r.m.f,0)/fl.length:0;
 return{s,ev,R:R0,L,last,d,p,avg,tx:s==="due"?"Toca vaciarlo":s==="soon"?"Pronto":"Al día"}}
const ST_N={ok:"Al día",soon:"Pronto",due:"Toca vaciar",none:"Sin datos"};
function evName(e){const x=MPFREQ.find(f=>f[0]===e);return x?x[1].toLowerCase():"cada "+e+" días"}
function agoD(ts){const d=Math.floor((Date.now()-ts)/DAY);return d<=0?"hoy":d===1?"ayer":"hace "+d+" días"}

/* ---------- Dibujo en SVG (widget y modo pantalla) ---------- */
function zoneHue(z){if(!z)return null;let h=0;for(const c of z)h=(h*31+c.charCodeAt(0))%360;return h}
function mpSVG(p,o){o=o||{};if(!p)return"";const W=p.W,H=p.H,lw=Math.max(W,H)/220;
 const rs=p.rs.map(r=>{const hu=zoneHue(r.z),fs=Math.min(r.h*.3,r.w/Math.max(4,(r.n||"").length)*1.45,2.1);
  return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" class="mvr" ${hu!==null?`style="--zh:${hu}"`:""}/>${o.labels!==false&&r.n&&fs>.55?`<text x="${r.x+r.w/2}" y="${r.y+(p.it.some(b=>b.x>=r.x&&b.x<=r.x+r.w&&b.y>=r.y&&b.y<=r.y+r.h)?Math.max(fs,r.h*.2):r.h/2)}" class="mvl" style="font-size:${fs.toFixed(2)}px">${esc(r.n.length>22?r.n.slice(0,21)+"…":r.n)}</text>`:""}`}).join("");
 const it=p.it.map(b=>{const s=binSt(b).s,c=(T[b.t]||T.resto).c;return `<g class="mvb st-${s}" transform="translate(${b.x} ${b.y})"><circle r="1.55" class="mvh"/><circle r="1.05" fill="${c}"/></g>`}).join("");
 return `<svg class="mpsvg" viewBox="${-1} ${-1} ${W+2} ${H+2}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Plano de ${esc(p.n)}" style="--lw:${lw}">${p.bg&&o.bg!==false?`<image href="${p.bg}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" opacity="${p.bo*.6}"/>`:""}<rect x="0" y="0" width="${W}" height="${H}" class="mvf"/>${rs}${it}</svg>`}
/* Los contenedores de esas plantas con su estado, primero el que más lleva sin vaciarse */
function mpEstado(P){return P.flatMap(p=>p.it.map(b=>({b,s:binSt(b),f:MAP.pl.indexOf(p)}))).sort((a,b)=>(b.s.s==="none"?-1:b.s.p)-(a.s.s==="none"?-1:a.s.p))}
function mpCount(){const c={ok:0,soon:0,due:0,none:0};MAP.pl.forEach(p=>p.it.forEach(b=>c[binSt(b).s]++));return c}

/* ---------- Widget de Inicio ---------- */
var WMF=0;
function wMapa(){const b=$("#w-mapa");if(!b)return;mapLoad();
 const w=b.closest(".w"),ic=w&&w.querySelector(".wh .wi");if(ic&&!ic.dataset.m){ic.dataset.m=1;ic.innerHTML=`<span class="mpwi">${mico("map")}</span>`}
 if(!MAP.pl.length){const Z=mpZonas(),n=Z.reduce((t,p)=>t+p.it.length,0),puede=Z.length&&mpCan();
  b.innerHTML=`<div class="mpw0 edw0"><div class="mpw0a" aria-hidden="true">${mpSVG(Z[0]||mpTpl("pasillo",MPW,MPH),{labels:!!Z.length,bg:false})}</div><div class="edt"><p><b>Vuestro edificio, en 3D</b> ${puede?(n?"Con vuestras zonas y contenedores ya se puede montar. Verás de un vistazo cuál toca vaciar, aquí y en el modo pantalla.":"Con vuestras zonas ya se puede montar. Luego colocas cada contenedor y verás de un vistazo cuál toca vaciar."):"Dibújalo y coloca cada contenedor en su sitio. Verás de un vistazo cuál toca vaciar, aquí y en el modo pantalla."}</p>
   ${puede?`<button type="button" class="btn mpgz">${mico("wand")}Montar el mapa</button>`:""}<button type="button" class="${puede?"lnk":"btn"} mpgo">${puede?"Dibujarlo o subir un plano":`${mico("pen")}Crear el mapa`}</button></div></div>`;
  b.querySelector(".mpgo").onclick=()=>mapOpen();const z=b.querySelector(".mpgz");if(z)z.onclick=()=>mpMonta();return}
 WMF=mpClamp(WMF,0,MAP.pl.length-1);const p=MAP.pl[WMF],E=mpEstado(MAP.pl),c={ok:0,soon:0,due:0,none:0};E.forEach(x=>c[x.s.s]++);
 /* primero lo que toca vaciar; si no hay nada, lo que va a tocar */
 const V=E.filter(x=>x.s.s==="due"||x.s.s==="soon").slice(0,4),q=c.due?["due",c.due,c.due===1?"contenedor por vaciar":"contenedores por vaciar"]:c.soon?["soon",c.soon,c.soon===1?"contenedor, pronto":"contenedores, pronto"]:null;
 b.innerHTML=`<div class="edw"><button type="button" class="mpwm" aria-label="Abrir el mapa de ${esc(p.n)}">${mpSVG(p)}</button>
  <div class="edl">${MAP.pl.length>1?`<div class="mpwt" role="tablist" aria-label="Plantas">${MAP.pl.map((x,i)=>`<button type="button" role="tab" aria-selected="${i===WMF}" data-f="${i}">${esc(x.n)}</button>`).join("")}</div>`:""}
  ${q?`<p class="edq st-${q[0]}"><b>${q[1]}</b> <span>${q[2]}</span></p>`:`<p class="edq st-${E.length&&c.ok?"ok":"none"}"><span>${!E.length?"Aún no hay contenedores en el mapa":c.ok?"Todo al día":"Sin recogidas anotadas en estos contenedores"}</span></p>`}
  ${V.length?`<ul>${V.map(({b:x,s,f})=>`<li><button type="button" data-sb="${x.id}" data-sf="${f}">${cubo(x.t)}<span><b>${esc(tipoC(x.t))}</b> <small>${esc(mpRoomName(x)||x.z||x.n)}</small></span><em class="st-${s.s}">${agoD(s.last.ts)}</em></button></li>`).join("")}</ul>`:""}
  <button type="button" class="wmini edab">${E.length||!mpCan()?"Abrir el mapa":"Colocar contenedores"}</button></div></div>`;
 b.querySelectorAll("[data-f]").forEach(x=>x.onclick=e=>{e.stopPropagation();WMF=+x.dataset.f;wMapa()});
 b.querySelectorAll("[data-sb]").forEach(x=>x.onclick=()=>{mapOpen(+x.dataset.sf);if(MPO){MPO.sel={k:"b",id:x.dataset.sb};mpDraw();mpFocusSide()}});
 b.querySelector(".mpwm").onclick=b.querySelector(".edab").onclick=()=>mapOpen(WMF)}
try{const s=wState();if(s.o.length&&!s.o.includes("mapa")){const i=s.o.indexOf("find");s.o.splice(i>=0?i+1:2,0,"mapa");wSave();if($("#wg .wh"))wLayout()}}catch(e){}
$("#wg")&&$("#wg").addEventListener("click",e=>{const l=e.target.closest('[data-wl="mapa"]');if(l){e.stopPropagation();e.preventDefault();mapOpen(WMF)}},true);
{const wr0=wRender;wRender=function(){wr0.apply(this,arguments);try{wMapa()}catch(e){}}}

/* ---------- Plantillas ---------- */
function mpTpl(k,W,H){W=W||MPW;H=H||MPH;const r=(x,y,w,h,n)=>({id:mpId(),x,y,w,h,n,z:"",g:""}),E=EMP;let rs=[];
 if(k==="pasillo"){const t=E?["Despacho 1","Despacho 2","Despacho 3","Despacho 4"]:["Aula 1","Aula 2","Aula 3","Aula 4"],b=E?["Reuniones","Office y cocina","Aseos","Almacén"]:["Aula 5","Aula 6","Aseos","Departamento"];
  rs=t.map((n,i)=>r(i*12,0,12,12,n)).concat([r(0,12,48,6,"Pasillo")]).concat(b.map((n,i)=>r(i*12,18,12,12,n)))}
 else if(k==="diafana")rs=[r(0,0,30,30,E?"Zona de trabajo":"Aula grande"),r(30,0,18,10,E?"Reuniones":"Biblioteca"),r(30,10,18,8,E?"Office y cocina":"Cafetería"),r(30,18,9,6,"Aseos"),r(39,18,9,6,"Almacén"),r(30,24,18,6,"Recepción")];
 else if(k==="nave")rs=[r(0,10,48,20,E?"Nave y almacén":"Taller"),r(0,0,16,10,"Oficina"),r(16,0,12,10,"Vestuarios"),r(28,0,12,10,E?"Office":"Sala de profesores"),r(40,0,8,10,"Aseos")];
 else if(k==="u")rs=[r(0,0,14,30,E?"Ala oeste":"Aulas oeste"),r(34,0,14,30,E?"Ala este":"Aulas este"),r(14,0,20,8,"Recepción"),r(14,22,20,8,E?"Comedor":"Cafetería"),r(14,8,20,14,"Patio")];
 rs.forEach(x=>{x.z=mpZoneFor(x.n);x.za=!!x.z});return{id:mpId(),n:"Planta",W,H,rs,it:[],bg:"",bo:.35}}
const MPTPL=[["pasillo","Pasillo central","Salas a ambos lados de un pasillo"],["diafana","Oficina diáfana","Zona abierta y salas en un lateral"],["nave","Nave con oficinas","Almacén o taller grande y oficinas"],["u","Edificio en U","Dos alas unidas por el centro"],["blanco","En blanco","Dibuja las salas arrastrando"]];
function mpZoneFor(n){const a=norm(n||""),has=(x,y)=>(" "+y+" ").includes(" "+x+" ");if(a.length<3)return"";
 const z=ZONAS.find(z=>{const b=norm(z);return b&&(b===a||has(b,a)||(a.length>=5&&has(a,b)))});return z||""}

/* ---------- Ventana del mapa ---------- */
let MPO=null;
function mapOpen(f){mapLoad();if(MPO){MPO.f=f||0;mpDraw();return}closeSpm&&closeSpm();
 const d=document.createElement("div");d.className="ov mpov";d.id="mpov";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Mapa del edificio");
 d.innerHTML=`<div class="mpin"><header class="mph"><div class="mpt"><span class="mpk">${mico("map")}Mapa del edificio</span><h2 id="mpnm"></h2></div>
  <div class="mpfl" id="mpfl" role="tablist" aria-label="Plantas"></div>
  <div class="mpa"><button type="button" class="mpbtn" id="mped"></button><button type="button" class="mpx" id="mpx" aria-label="Cerrar el mapa">×</button></div></header>
  <div class="mpbody"><div class="mpwrap" id="mpwrap"><div class="mpstage" id="mpst"></div><p class="mphint" id="mphint" aria-live="polite"></p></div><aside class="mpside" id="mpside"></aside></div></div>`;
 document.body.appendChild(d);MPO={el:d,f:f||0,edit:!MAP.pl.length,sel:null,place:null,undo:[],ret:document.activeElement,gap:1};
 $("#mpx").onclick=mapClose;$("#mped").onclick=()=>{MPO.edit=!MPO.edit;MPO.sel=null;MPO.place=null;mpDraw();vib(8)};
 document.addEventListener("keydown",mpKey);addEventListener("resize",mpFit);mpStageEvents();mpDraw();if(!calm)d.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"});
 setTimeout(()=>{const b=$("#mpx");b&&b.focus({preventScroll:true})},40)}
function mapClose(){if(!MPO)return;const r=MPO.ret;document.removeEventListener("keydown",mpKey);removeEventListener("resize",mpFit);MPO.el.remove();MPO=null;if(curTab===0)wMapa();try{r&&r.isConnected&&r.focus({preventScroll:true})}catch(e){}}
function mpKey(e){if(!MPO)return;const tg=e.target,typing=/^(INPUT|SELECT|TEXTAREA)$/.test(tg.nodeName);
 if(e.key==="Escape"){if(!$("#ql").hidden)return;if($(".mpdlg")){mpDlgClose();return}if(MPO.place){MPO.place=null;mpDraw();return}if(MPO.sel){MPO.sel=null;mpDraw();return}mapClose();return}
 if(typing||!MPO.edit)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();mpUndo();return}
 if(!MPO.sel)return;const o=mpSelObj();if(!o)return;
 if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();mpDelSel();return}
 const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){e.preventDefault();mpPush();const p=mpCur(),s=MPO.sel.k==="b"?.5:1;o.x=mpClamp(o.x+k[0]*s,0,p.W-(o.w||0));o.y=mpClamp(o.y+k[1]*s,0,p.H-(o.h||0));mapSave();mpDraw()}}
const mpCur=()=>MAP.pl[MPO.f];
function mpSelObj(){const p=mpCur();if(!p||!MPO.sel)return null;return(MPO.sel.k==="r"?p.rs:p.it).find(x=>x.id===MPO.sel.id)||null}
function mpPush(){const p=mpCur();if(!p)return;MPO.undo.push({f:MPO.f,p:JSON.stringify(p)});if(MPO.undo.length>40)MPO.undo.shift()}
function mpUndo(){const u=MPO.undo.pop();if(!u){toast("No hay nada que deshacer");return}MAP.pl[u.f]=JSON.parse(u.p);MPO.f=u.f;MPO.sel=null;mapSave();mpDraw();vib(6)}

/* v54.2 · el código está en un cartel a la vista: para cambiar el mapa hace falta además una cuenta (lo exige el servidor) */
const mpCta=()=>mapCloud()&&!ORG.is_admin&&!!ORG.acc&&(!ORG.acc.account||!!ORG.acc.pendiente);
const mpCan=()=>!mpCta()&&!(mapCloud()&&ORG.perms&&ORG.perms.mapa==="responsables"&&!ORG.is_admin);
function mpDraw(){if(!MPO)return;if(!mpCan()){MPO.edit=false;MPO.place=null}const p=mpCur(),nm=(cloud()?ORG.name:CFG.nombre)||"Tu organización";
 MPO.el.classList.toggle("edit",MPO.edit);$("#mpnm").textContent=nm;
 const eb=$("#mped");eb.innerHTML=MPO.edit?`${mico("check")}Listo`:`${mico("pen")}Editar`;eb.setAttribute("aria-pressed",String(MPO.edit));eb.style.display=MAP.pl.length&&mpCan()?"":"none";
 $("#mpfl").innerHTML=MAP.pl.map((x,i)=>`<button type="button" role="tab" aria-selected="${i===MPO.f}" data-f="${i}">${esc(x.n)}</button>`).join("")+(MPO.edit&&MAP.pl.length&&MAP.pl.length<MPMAXF?`<button type="button" class="mpfa" data-fa>${mico("plus")}Planta</button>`:"");
 $$("#mpfl [data-f]").forEach(b=>b.onclick=()=>{MPO.f=+b.dataset.f;MPO.sel=null;MPO.place=null;mpDraw();vib(6)});
 const fa=$("#mpfl [data-fa]");if(fa)fa.onclick=()=>mpNewFloor();
 if(!p){mpEmpty();return}
 mpStage();mpSide();mpFit()}
function mpEmpty(){if(!mpCan()){const w=$("#mpwrap");w.classList.add("none");$("#mpside").innerHTML="";w.innerHTML=`<div class="mpe"><h3>Aún no hay mapa</h3><p>${mpCta()&&!(ORG.perms&&ORG.perms.mapa==="responsables")?"Para crear y cambiar el mapa, entra con tu cuenta en Ajustes.":`En ${esc(ORG.name)} solo los responsables pueden crear y cambiar el mapa del edificio.`}</p></div>`;return}
 {const st=$("#mpst");if(st){st.innerHTML="";st.style.cssText=""}}$("#mpwrap").classList.add("none");{const h=$("#mphint");if(h)h.textContent=""}
 $("#mpside").innerHTML="";const w=$("#mpwrap");w.innerHTML=`<div class="mpe"><h3>Crea el mapa de tu edificio</h3><p>Elige cómo empezar. Luego podrás mover y cambiar todo.</p>
 <div class="mpeo">${mpZonas().length?`<button type="button" class="mpec" data-e="zo"><span class="mpei">${mico("wand")}</span><b>Con vuestras zonas</b><small>Una sala por zona, con sus contenedores dentro. Es lo más rápido.</small></button>`:""}<button type="button" class="mpec" data-e="sk"><span class="mpei">${mico("cam")}</span><b>Desde un boceto o plano</b><small>Haz una foto a un dibujo en papel o sube el plano (imagen o PDF). Detectamos las salas solas.</small></button>
 <button type="button" class="mpec" data-e="tp"><span class="mpei">${mico("grid")}</span><b>Con una plantilla</b><small>Pasillo central, oficina diáfana, nave con oficinas…</small></button>
 <button type="button" class="mpec" data-e="bl"><span class="mpei">${mico("pen")}</span><b>Dibujar a mano</b><small>Arrastra sobre la cuadrícula para crear cada sala.</small></button></div></div>`;
 {const z=w.querySelector('[data-e="zo"]');if(z)z.onclick=()=>mpMonta()}
 w.querySelector('[data-e="sk"]').onclick=()=>mpSketch(true);w.querySelector('[data-e="tp"]').onclick=()=>mpTemplates(true);
 w.querySelector('[data-e="bl"]').onclick=()=>{mpAddFloor({id:mpId(),n:mpNextName(),W:MPW,H:MPH,rs:[],it:[],bg:"",bo:.35});MPO.edit=true;mpRestoreWrap();mpDraw();mpHint("Arrastra sobre la cuadrícula para dibujar la primera sala")}}
function mpRestoreWrap(){const w=$("#mpwrap");if(!w.classList.contains("none"))return;w.classList.remove("none");w.innerHTML=`<div class="mpstage" id="mpst"></div><p class="mphint" id="mphint" aria-live="polite"></p>`;mpStageEvents()}
function mpNextName(){const n=MAP.pl.length;return n===0?"Planta baja":"Planta "+n}
function mpAddFloor(p){MAP.pl.push(p);MPO.f=MAP.pl.length-1;MPO.sel=null;mapSave()}
function mpHint(t){const h=$("#mphint");if(!h)return;h.textContent=t||"";h.classList.toggle("on",!!t)}

/* El escenario: salas y contenedores en HTML sobre la cuadrícula */
function mpStage(){mpRestoreWrap();const p=mpCur(),st=$("#mpst"),E=MPO.edit,sel=MPO.sel;
 const grp={};p.rs.forEach(r=>{if(r.g)(grp[r.g]=grp[r.g]||[]).push(r)});
 const side=(r,q)=>{/* lados compartidos con otra pieza de la misma sala */const s=[];
  if(q.x+q.w===r.x&&q.y<r.y+r.h&&q.y+q.h>r.y)s.push("l");if(r.x+r.w===q.x&&q.y<r.y+r.h&&q.y+q.h>r.y)s.push("r");if(q.y+q.h===r.y&&q.x<r.x+r.w&&q.x+q.w>r.x)s.push("t");if(r.y+r.h===q.y&&q.x<r.x+r.w&&q.x+q.w>r.x)s.push("b");return s};
 const lead=g=>grp[g].reduce((a,b)=>b.w*b.h>a.w*a.h?b:a);
 const inR=(b,r)=>b.x>=r.x&&b.x<=r.x+r.w&&b.y>=r.y&&b.y<=r.y+r.h;
 const rooms=p.rs.map(r=>{const hu=zoneHue(r.z),hb=p.it.some(b=>inR(b,r)),sh=r.g?[...new Set(grp[r.g].filter(q=>q!==r).flatMap(q=>side(r,q)))]:[],isSel=sel&&sel.k==="r"&&sel.id===r.id,showL=!r.g||lead(r.g)===r;
  return `<div class="mpr${isSel?" sel":""}${hu!==null?" z":""}${hb?" hasb":""}" data-r="${r.id}" style="left:${r.x/p.W*100}%;top:${r.y/p.H*100}%;width:${r.w/p.W*100}%;height:${r.h/p.H*100}%;${hu!==null?`--zh:${hu};`:""}" ${sh.map(s=>`data-s${s}`).join(" ")}>${showL?`<span class="mpl"><b>${esc(r.n||"Sin nombre")}</b>${r.z&&norm(r.z)!==norm(r.n)?`<small>${esc(r.z)}</small>`:""}</span>`:""}
   ${isSel&&E?["nw","n","ne","e","se","s","sw","w"].map(h=>`<i class="mph8" data-h="${h}"></i>`).join(""):""}</div>`}).join("");
 const bins=p.it.map(b=>{const s=binSt(b),t=T[b.t]||T.resto,isSel=sel&&sel.k==="b"&&sel.id===b.id;
  return `<button type="button" class="mpb st-${s.s}${isSel?" sel":""}" data-b="${b.id}" style="left:${b.x/p.W*100}%;top:${b.y/p.H*100}%;--c:${t.c};--tc:${tc(t.c)}" aria-label="${esc(b.n)}: ${ST_N[s.s]}" title="${esc(b.n)} · ${ST_N[s.s]}"><span class="mpbi">${t.e}</span></button>`}).join("");
 st.innerHTML=`${p.bg?`<img class="mpbg" src="${p.bg}" alt="" style="opacity:${p.bo}">`:""}<div class="mprs">${rooms}</div><div class="mpbs">${bins}</div><div class="mpdraft" hidden></div>`;
 st.style.setProperty("--ar",p.W/p.H);st.classList.toggle("placing",!!MPO.place);st.classList.toggle("hasbg",!!p.bg);
 if(E&&!p.rs.length&&!MPO.place)mpHint("Arrastra sobre la cuadrícula para dibujar una sala");
 else if(MPO.place)mpHint("Toca en el mapa dónde está «"+MPO.place.n+"»");
 else if(E&&!MPO.sel)mpHint(innerWidth<760?"Arrastra en un hueco para crear una sala":"Arrastra en un hueco para crear una sala · toca una para moverla");
 else mpHint("")}
function mpFit(){if(!MPO)return;const p=mpCur(),st=$("#mpst"),w=$("#mpwrap");if(!p||!st||!w)return;
 const cs=getComputedStyle(w),aw=w.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),mob=innerWidth<760,
  ah=mob?Math.min(innerHeight*.62,aw*1.4):w.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-28;
 const s=Math.max(4,Math.min(aw/p.W,Math.max(120,ah)/p.H));st.style.width=Math.floor(s*p.W)+"px";st.style.height=Math.floor(s*p.H)+"px";st.style.setProperty("--u",s+"px")}

/* Ratón y dedo: mover, redimensionar, dibujar salas, colocar contenedores */
function mpStageEvents(){const w=$("#mpwrap");if(!w||w.dataset.ev)return;w.dataset.ev=1;
 w.addEventListener("pointerdown",mpDown);w.addEventListener("pointermove",mpMove);w.addEventListener("pointerup",mpUp);w.addEventListener("pointercancel",mpCancel)}
function mpPt(ev){const st=$("#mpst"),r=st.getBoundingClientRect(),p=mpCur();return{x:(ev.clientX-r.left)/r.width*p.W,y:(ev.clientY-r.top)/r.height*p.H}}
function mpDown(ev){if(!MPO||ev.button>0)return;const st=$("#mpst");if(!st||!st.contains(ev.target)&&ev.target!==st)return;const p=mpCur();if(!p)return;
 const pt=mpPt(ev),h=ev.target.closest("[data-h]"),b=ev.target.closest("[data-b]"),r=ev.target.closest("[data-r]");
 if(MPO.place){ev.preventDefault();mpPlaceAt(pt);return}
 const d={id:ev.pointerId,x0:ev.clientX,y0:ev.clientY,p0:pt,moved:false};
 if(MPO.edit&&h){const o=mpSelObj();d.k="h";d.h=h.dataset.h;d.o=Object.assign({},o)}
 else if(b){d.k="b";d.t=b.dataset.b;const o=p.it.find(x=>x.id===d.t);d.o=Object.assign({},o)}
 else if(r){d.k="r";d.t=r.dataset.r;const o=p.rs.find(x=>x.id===d.t);d.o=Object.assign({},o);if(o.g)d.gr=p.rs.filter(x=>x.g===o.g&&x!==o).map(x=>({x,ox:x.x,oy:x.y}))}
 else d.k="e";
 MPO.drag=d;if(MPO.edit){try{$("#mpwrap").setPointerCapture(ev.pointerId)}catch(e){}ev.preventDefault()}}
function mpMove(ev){const d=MPO&&MPO.drag;if(!d||d.id!==ev.pointerId)return;if(!d.moved&&Math.hypot(ev.clientX-d.x0,ev.clientY-d.y0)<6)return;
 if(!MPO.edit){return}
 if(!d.moved){d.moved=true;mpPush();if(d.k==="r"||d.k==="b"){MPO.sel={k:d.k,id:d.t}}}
 const p=mpCur(),pt=mpPt(ev),dx=pt.x-d.p0.x,dy=pt.y-d.p0.y,R=Math.round,H=v=>Math.round(v*2)/2;
 if(d.k==="b"){const o=p.it.find(x=>x.id===d.t);o.x=mpClamp(H(d.o.x+dx),.5,p.W-.5);o.y=mpClamp(H(d.o.y+dy),.5,p.H-.5);const e=$(`#mpst [data-b="${d.t}"]`);if(e){e.style.left=o.x/p.W*100+"%";e.style.top=o.y/p.H*100+"%";e.classList.add("drag")}}
 else if(d.k==="r"){const o=p.rs.find(x=>x.id===d.t);let nx=mpClamp(R(d.o.x+dx),0,p.W-o.w),ny=mpClamp(R(d.o.y+dy),0,p.H-o.h);
  if(d.gr){d.gr.forEach(g=>{nx=Math.max(nx,d.o.x-g.ox);ny=Math.max(ny,d.o.y-g.oy);nx=Math.min(nx,p.W-g.x.w-(g.ox-d.o.x));ny=Math.min(ny,p.H-g.x.h-(g.oy-d.o.y))})}
  const mx=nx-o.x,my=ny-o.y;
  /* los contenedores que están dentro de la sala se mueven con ella */
  if(!d.bins){const pcs=[o].concat(d.gr?d.gr.map(g=>g.x):[]);d.bins=p.it.filter(b=>pcs.some(q=>b.x>=q.x&&b.x<=q.x+q.w&&b.y>=q.y&&b.y<=q.y+q.h)).map(b=>({b,ox:b.x,oy:b.y}))}
  o.x=nx;o.y=ny;if(d.gr)d.gr.forEach(g=>{g.x.x=g.ox+(nx-d.o.x);g.x.y=g.oy+(ny-d.o.y)});d.bins.forEach(q=>{q.b.x=q.ox+(nx-d.o.x);q.b.y=q.oy+(ny-d.o.y)});
  if(mx||my)mpStage()}
 else if(d.k==="h"){const o=mpSelObj();if(!o)return;const a=d.o,hh=d.h;let x1=a.x,y1=a.y,x2=a.x+a.w,y2=a.y+a.h;
  if(hh.includes("w"))x1=mpClamp(R(a.x+dx),0,x2-1);if(hh.includes("e"))x2=mpClamp(R(a.x+a.w+dx),x1+1,p.W);if(hh.includes("n"))y1=mpClamp(R(a.y+dy),0,y2-1);if(hh.includes("s"))y2=mpClamp(R(a.y+a.h+dy),y1+1,p.H);
  if(o.x!==x1||o.y!==y1||o.w!==x2-x1||o.h!==y2-y1){o.x=x1;o.y=y1;o.w=x2-x1;o.h=y2-y1;mpStage()}}
 else if(d.k==="e"){const x1=mpClamp(Math.floor(Math.min(d.p0.x,pt.x)),0,p.W),y1=mpClamp(Math.floor(Math.min(d.p0.y,pt.y)),0,p.H),x2=mpClamp(Math.ceil(Math.max(d.p0.x,pt.x)),0,p.W),y2=mpClamp(Math.ceil(Math.max(d.p0.y,pt.y)),0,p.H);
  d.rc={x:x1,y:y1,w:x2-x1,h:y2-y1};const dr=$("#mpst .mpdraft");dr.hidden=false;Object.assign(dr.style,{left:x1/p.W*100+"%",top:y1/p.H*100+"%",width:(x2-x1)/p.W*100+"%",height:(y2-y1)/p.H*100+"%"});dr.textContent=(x2-x1)+" × "+(y2-y1)}}
function mpUp(ev){const d=MPO&&MPO.drag;if(!d||d.id!==ev.pointerId)return;MPO.drag=null;const p=mpCur();
 if(!d.moved){/* toque */
  if(d.k==="b"){MPO.sel={k:"b",id:d.t};vib(6)}else if(d.k==="r"){MPO.sel={k:"r",id:d.t};vib(4)}else if(d.k==="h"){}else MPO.sel=null;
  if(MPO.undo.length&&MPO.undo[MPO.undo.length-1].noop)MPO.undo.pop();mpDraw();if(MPO.sel&&MPO.sel.k==="b"&&!MPO.edit)mpFocusSide();return}
 if(d.k==="e"){const rc=d.rc;if(rc&&rc.w>=2&&rc.h>=2){const n="Sala "+(p.rs.length+1),r={id:mpId(),x:rc.x,y:rc.y,w:rc.w,h:rc.h,n,z:"",g:""};p.rs.push(r);MPO.sel={k:"r",id:r.id};mapSave();mpDraw();vib(10);
   setTimeout(()=>{const i=$("#mprn");if(i&&innerWidth>=760){i.focus();i.select()}},30)}else{MPO.undo.pop();mpStage()}return}
 mapSave();mpDraw()}
function mpCancel(ev){if(MPO&&MPO.drag){MPO.drag=null;mpDraw()}}
function mpFocusSide(){if(innerWidth<760){const s=$("#mpside");s&&s.scrollIntoView({block:"start",behavior:calm?"auto":"smooth"})}}
function mpRoomAt(pt){const p=mpCur();return p.rs.filter(r=>pt.x>=r.x&&pt.x<=r.x+r.w&&pt.y>=r.y&&pt.y<=r.y+r.h).sort((a,b)=>a.w*a.h-b.w*b.h)[0]||null}
function mpPlaceAt(pt){const p=mpCur(),b=MPO.place;mpPush();const rm=mpRoomAt(pt),z=b.z||(rm&&rm.z)||"";
 const it={id:mpId(),x:mpClamp(Math.round(pt.x*2)/2,.5,p.W-.5),y:mpClamp(Math.round(pt.y*2)/2,.5,p.H-.5),t:b.t,n:b.n,z,l:b.l||30,k:b.k||0,e:0};p.it.push(it);
 if(b.nuevo){if(!CFG.bins.some(x=>x.t===it.t&&x.n===it.n&&x.z===it.z)&&CFG.bins.length<60){CFG.bins.push({n:it.n,z:it.z,t:it.t,l:it.l,k:it.k});S.set("ep_cfg",CFG);if(cloud()&&ORG.is_admin)cfSube(CFG,null,["bins"])}}
 MPO.place=null;MPO.sel={k:"b",id:it.id};mapSave();mpDraw();vib([10,30,10]);toast("✓ "+it.n+" colocado"+(rm&&rm.n?" en "+rm.n:""))}
function mpDelSel(){const p=mpCur(),o=mpSelObj();if(!o)return;mpPush();if(MPO.sel.k==="r"){const g=o.g;p.rs=p.rs.filter(x=>x!==o);if(g&&p.rs.filter(x=>x.g===g).length===1)p.rs.find(x=>x.g===g).g=""}else p.it=p.it.filter(x=>x!==o);
 MPO.sel=null;mapSave();mpDraw();toast(MPO.undo.length?"Borrado · Ctrl+Z o «Deshacer» para recuperarlo":"Borrado")}

/* ---------- Panel lateral ---------- */
function mpSide(){const s=$("#mpside"),p=mpCur();if(!s||!p)return;const o=mpSelObj();
 if(MPO.edit){s.innerHTML=mpTools()+(o?(MPO.sel.k==="r"?mpRoomForm(o):mpBinForm(o)):mpEditHome());mpSideEv();return}
 if(o&&MPO.sel.k==="b"){s.innerHTML=mpBinCard(o);mpSideEv();return}
 if(o&&MPO.sel.k==="r"){s.innerHTML=mpRoomCard(o);mpSideEv();return}
 s.innerHTML=mpOverview();mpSideEv()}
function mpTools(){const p=mpCur();return `<div class="mptl" role="toolbar" aria-label="Herramientas del mapa">
 <button type="button" data-a="bins" class="${MPO.place?"on":""}">${mico("bin")}<span>Contenedores</span></button>
 <button type="button" data-a="sk">${mico("cam")}<span>Desde boceto</span></button>
 <button type="button" data-a="tp">${mico("grid")}<span>Plantillas</span></button>
 <button type="button" data-a="undo" ${MPO.undo.length?"":"disabled"}>${mico("undo")}<span>Deshacer</span></button>
 <button type="button" data-a="more" aria-expanded="false">${mico("more")}<span>Planta</span></button></div>`}
function mpEditHome(){const p=mpCur(),pend=mpPending();
 return `${pend.length?`<section class="mpsec"><h3>Contenedores por colocar <em>${pend.length}</em></h3><p class="mpsub">Toca uno y luego toca en el mapa dónde está.</p><div class="mppl">${pend.slice(0,8).map((b,i)=>`<button type="button" class="mppb" data-pb="${i}" style="--c:${T[b.t].c}"><span class="mpbi" aria-hidden="true">${T[b.t].e}</span><span><b>${esc(b.n)}</b><small>${esc(b.z||"Sin zona")}</small></span></button>`).join("")}</div>${pend.some(b=>p.rs.some(r=>r.z&&r.z===b.z))?`<button type="button" class="mpln" data-a="auto">${mico("wand")}Colocar en su zona automáticamente</button>`:""}</section>`:""}
 <section class="mpsec"><h3>Salas de ${esc(p.n)} <em>${p.rs.length}</em></h3>${p.rs.length?`<p class="mpsub">Ponles nombre y zona. Toca una sala en el mapa para moverla o cambiar su tamaño.</p><div class="mprl">${p.rs.map((r,i)=>`<div class="mpri" data-ri="${r.id}"><input value="${esc(r.n)}" maxlength="40" aria-label="Nombre de la sala ${i+1}" data-rn="${r.id}"><select data-rz="${r.id}" aria-label="Zona de ${esc(r.n||"la sala")}">${mpZoneOpts(r.z)}</select></div>`).join("")}</div>`:`<p class="mpsub">Aún no hay salas. Arrastra sobre la cuadrícula, usa una plantilla o sube un boceto.</p>`}</section>`}
function mpZoneOpts(z){const L=ZONAS.slice();if(z&&!L.includes(z))L.unshift(z);return `<option value="">Sin zona</option>`+L.map(x=>`<option${x===z?" selected":""}>${esc(x)}</option>`).join("")}
function mpPending(){const on=new Set();MAP.pl.forEach(p=>p.it.forEach(b=>on.add(b.t+"|"+b.n+"|"+b.z)));return CFG.bins.filter(b=>!on.has(b.t+"|"+b.n+"|"+b.z))}
function mpRoomForm(r){const p=mpCur(),bins=p.it.filter(b=>b.x>=r.x&&b.x<=r.x+r.w&&b.y>=r.y&&b.y<=r.y+r.h);
 return `<section class="mpsec mpform"><h3>Sala</h3><label for="mprn">Nombre</label><input id="mprn" value="${esc(r.n)}" maxlength="40" placeholder="Por ejemplo: Recepción">
 <label for="mprz">Zona</label><select id="mprz">${mpZoneOpts(r.z)}</select><p class="mpsub">${r.w} × ${r.h} casillas · ${bins.length} contenedor${bins.length===1?"":"es"} dentro</p>
 <div class="mprow"><button type="button" class="mpln" data-a="addbin">${mico("bin")}Añadir contenedor aquí</button></div>
 <div class="mprow"><button type="button" class="mpln" data-a="dup">${mico("copy")}Duplicar</button><button type="button" class="mpln bad" data-a="del">${mico("trash")}Borrar</button></div>
 <button type="button" class="mpln ghost" data-a="desel">Volver</button></section>`}
function mpBinForm(b){const s=binSt(b);return `<section class="mpsec mpform"><h3><span class="mpbi sm" style="--c:${T[b.t].c}">${T[b.t].e}</span>${esc(b.n)}</h3><p class="mpsub">${esc(T[b.t].n)}${b.z?" · "+esc(b.z):""} · ${esc(ST_N[s.s])}</p>
 <label for="mpbe">Se vacía</label><select id="mpbe">${MPFREQ.map(([d,n])=>`<option value="${d}"${d===binEvery(b)?" selected":""}>${n}</option>`).join("")}</select>
 <label for="mpbz">Zona de sus registros</label><select id="mpbz">${mpZoneOpts(b.z)}</select>
 <div class="mprow"><button type="button" class="mpln bad" data-a="del">${mico("trash")}Quitar del mapa</button><button type="button" class="mpln ghost" data-a="desel">Volver</button></div></section>`}
function mpOverview(){const p=mpCur(),L=p.it.map(b=>({b,s:binSt(b)})).sort((a,b)=>(b.s.s==="none"?-1:b.s.p)-(a.s.s==="none"?-1:a.s.p)),c={ok:0,soon:0,due:0,none:0};L.forEach(x=>c[x.s.s]++);
 if(!p.it.length)return `<section class="mpsec"><h3>${esc(p.n)}</h3><p class="mpsub">Esta planta aún no tiene contenedores.</p><button type="button" class="btn" data-a="editbins">${mico("bin")}Colocar contenedores</button></section>${mpLegend()}`;
 return `<section class="mpsec"><div class="mpsum">${["due","soon","ok","none"].map(k=>`<div class="st-${k}"><b>${c[k]}</b><small>${{due:"Por vaciar",soon:"Pronto",ok:"Al día",none:"Sin datos"}[k]}</small></div>`).join("")}</div></section>
 <section class="mpsec"><h3>Contenedores de ${esc(p.n)}</h3><div class="mpbl">${L.map(({b,s})=>`<button type="button" class="mpbr st-${s.s}" data-sb="${b.id}" style="--c:${T[b.t].c}"><span class="mpbi" aria-hidden="true">${T[b.t].e}</span><span><b>${esc(b.n)}</b><small>${esc(mpRoomName(b)||b.z||"")}${s.last?" · "+agoD(s.last.ts):""}</small></span><em>${ST_N[s.s]}</em></button>`).join("")}</div></section>${mpLegend()}`}
function mpLegend(){return `<p class="mplg"><span class="st-ok">Al día</span><span class="st-soon">Pronto</span><span class="st-due">Toca vaciar</span><span class="st-none">Sin datos</span><small>Según cada cuánto se vacía cada tipo de contenedor. Cámbialo en Editar.</small></p>`}
function mpRoomName(b){const p=MAP.pl.find(q=>q.it.includes(b))||mpCur(),r=p.rs.filter(r=>b.x>=r.x&&b.x<=r.x+r.w&&b.y>=r.y&&b.y<=r.y+r.h).sort((a,c)=>a.w*a.h-c.w*c.h)[0];return r?r.n:""}
function mpBinCard(b){const s=binSt(b),t=T[b.t],L=s.L.slice().sort((a,c)=>c.ts-a.ts).slice(0,4),rn=mpRoomName(b),pr=Math.min(1,s.p||0);
 return `<section class="mpsec mpcard st-${s.s}" style="--c:${t.c}"><div class="mpch"><span class="mpbi lg">${t.e}</span><div><h3>${esc(b.n)}</h3><p class="mpsub">${esc(t.n)}${rn?" · "+esc(rn):""}${b.z&&b.z!==rn?" · "+esc(b.z):""}</p></div></div>
 <div class="mpstat"><span class="mpsp">${ST_N[s.s]}</span><p>${s.last?`Vaciado ${agoD(s.last.ts)} · se vacía ${evName(s.ev)}`:`Aún no hay recogidas anotadas de este contenedor. Se vacía ${evName(s.ev)}.`}</p>${s.last?`<span class="mpbar" style="--p:${pr}"><i></i></span>`:""}${s.avg?`<small>De media se vacía ${s.avg>=.9?"lleno":"al "+Math.round(s.avg*100)+" %"}</small>`:""}</div>
 <button type="button" class="btn" data-a="anotar">${mico("check")}Anotar recogida</button>
 ${L.length?`<h4>Últimas recogidas</h4><ul class="mphl">${L.map(r=>`<li><b>${r.est?"≈ ":""}${fmt(r.kg)} kg</b><span>${esc(r.clase)}</span><em>${ago(r.ts)}</em></li>`).join("")}</ul>`:""}
 <div class="mprow"><button type="button" class="mpln" data-a="qr">${mico("grid")}Ver su QR</button><button type="button" class="mpln ghost" data-a="desel">Volver</button></div></section>`}
function mpRoomCard(r){const p=mpCur(),bins=p.it.filter(b=>b.x>=r.x&&b.x<=r.x+r.w&&b.y>=r.y&&b.y<=r.y+r.h);
 return `<section class="mpsec"><h3>${esc(r.n||"Sala")}</h3>${r.z?`<p class="mpsub">Zona: ${esc(r.z)}</p>`:""}${bins.length?`<div class="mpbl">${bins.map(b=>{const s=binSt(b);return `<button type="button" class="mpbr st-${s.s}" data-sb="${b.id}" style="--c:${T[b.t].c}"><span class="mpbi" aria-hidden="true">${T[b.t].e}</span><span><b>${esc(b.n)}</b><small>${s.last?agoD(s.last.ts):"sin datos"}</small></span><em>${ST_N[s.s]}</em></button>`}).join("")}</div>`:`<p class="mpsub">No hay contenedores en esta sala.</p>`}<button type="button" class="mpln ghost" data-a="desel">Volver</button></section>`}
function mpSideEv(){const s=$("#mpside"),p=mpCur();
 s.querySelectorAll("[data-a]").forEach(b=>b.onclick=e=>mpAct(b.dataset.a,b,e));
 s.querySelectorAll("[data-sb]").forEach(b=>{b.onclick=()=>{MPO.sel={k:"b",id:b.dataset.sb};mpDraw();vib(6)};b.onmouseenter=()=>{const e=$(`#mpst [data-b="${b.dataset.sb}"]`);e&&e.classList.add("hl")};b.onmouseleave=()=>{$$("#mpst .mpb.hl").forEach(e=>e.classList.remove("hl"))}});
 s.querySelectorAll("[data-pb]").forEach(b=>b.onclick=()=>{const x=mpPending()[+b.dataset.pb];if(!x)return;MPO.place=Object.assign({},x);mpDraw();vib(6);if(innerWidth<760)$("#mpwrap").scrollIntoView({block:"center",behavior:calm?"auto":"smooth"})});
 /* lista rápida de salas */
 s.querySelectorAll("[data-rn]").forEach(i=>{const r=p.rs.find(x=>x.id===i.dataset.rn);i.onfocus=()=>{const e=$(`#mpst [data-r="${r.id}"]`);e&&e.classList.add("hl");i.dataset.u="";};i.onblur=()=>{$$("#mpst .mpr.hl").forEach(e=>e.classList.remove("hl"))};
  i.oninput=()=>{if(!i.dataset.u){mpPush();i.dataset.u=1}r.n=i.value.trim().slice(0,40);const l=$(`#mpst [data-r="${r.id}"] .mpl b`);if(l)l.textContent=r.n||"Sin nombre";clearTimeout(i.t);
  i.t=setTimeout(()=>{if(!r.z||r.za){const z=mpZoneFor(r.n);if(z!==r.z&&(z||r.za)){r.z=z;r.za=!!z;const sl=s.querySelector(`[data-rz="${r.id}"]`);if(sl)sl.value=z;mpStage();mpFit();if(document.activeElement===i){const e=$(`#mpst [data-r="${r.id}"]`);e&&e.classList.add("hl")}}}mapSave()},450)};
  i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();const all=[...s.querySelectorAll("[data-rn]")],j=all.indexOf(i);(all[j+1]||i).focus();if(all[j+1])all[j+1].select()}}});
 s.querySelectorAll("[data-rz]").forEach(sl=>sl.onchange=()=>{const r=p.rs.find(x=>x.id===sl.dataset.rz);mpPush();r.z=sl.value;r.za=false;mapSave();mpStage();mpFit()});
 const rn=$("#mprn"),rz=$("#mprz"),o=mpSelObj();
 if(rn&&o){rn.oninput=()=>{if(!rn.dataset.u){mpPush();rn.dataset.u=1}o.n=rn.value.trim().slice(0,40);if(o.g)p.rs.filter(x=>x.g===o.g).forEach(x=>x.n=o.n);const l=$(`#mpst .mpr.sel .mpl b`);if(l)l.textContent=o.n||"Sin nombre";clearTimeout(rn.t);
  rn.t=setTimeout(()=>{if(!o.z||o.za){const z=mpZoneFor(o.n);if(z!==o.z&&(z||o.za)){o.z=z;o.za=!!z;if(o.g)p.rs.filter(x=>x.g===o.g).forEach(x=>x.z=o.z);rz.value=z;mpStage();mpFit()}}mapSave()},450)};
  rn.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();rn.blur();MPO.sel=null;mpDraw()}}}
 if(rz&&o)rz.onchange=()=>{mpPush();o.z=rz.value;o.za=false;if(o.g)p.rs.filter(x=>x.g===o.g).forEach(x=>x.z=o.z);mapSave();mpStage();mpFit()};
 const be=$("#mpbe"),bz=$("#mpbz");if(be&&o)be.onchange=()=>{mpPush();const v=+be.value;o.e=v===FDAY[(T0[o.t]||{}).f]?0:v;mapSave();mpStage();mpFit()};
 if(bz&&o)bz.onchange=()=>{mpPush();o.z=bz.value;mapSave();mpDraw()}}
function mpAct(a,btn){const p=mpCur(),o=mpSelObj();vib(6);
 if(a==="desel"){MPO.sel=null;mpDraw();return}
 if(a==="del"){mpDelSel();return}
 if(a==="undo"){mpUndo();return}
 if(a==="sk"){mpSketch(false);return}
 if(a==="tp"){mpTemplates(false);return}
 if(a==="more"){mpMore(btn);return}
 if(a==="bins"||a==="addbin"){mpBinPicker(a==="addbin"?o:null);return}
 if(a==="editbins"){MPO.edit=true;MPO.sel=null;mpDraw();mpBinPicker(null);return}
 if(a==="auto"){mpPush();let n=0;const by=new Map();mpPending().forEach(b=>{const r=p.rs.filter(r=>r.z&&r.z===b.z).sort((a,c)=>c.w*c.h-a.w*a.h)[0];if(!r)return;if(!by.has(r))by.set(r,[]);by.get(r).push(b)});
  /* en fila, centrados en la parte baja de la sala y sin tocar las paredes */
  by.forEach((L,r)=>{const old=p.it.filter(x=>x.x>=r.x&&x.x<=r.x+r.w&&x.y>=r.y&&x.y<=r.y+r.h).length,all=old+L.length,gap=Math.min(3,Math.max(1.6,(r.w-2)/Math.max(1,all))),cols=Math.max(1,Math.floor((r.w-2)/gap)+1);
   L.forEach((b,i)=>{const k=old+i,row=Math.floor(k/cols),inRow=Math.min(cols,all-row*cols),c=k%cols,cx=r.x+r.w/2+(c-(inRow-1)/2)*gap,cy=r.y+r.h-Math.min(2.2,r.h/2)-row*gap;
    p.it.push({id:mpId(),x:mpClamp(Math.round(cx*2)/2,r.x+1,r.x+r.w-1),y:mpClamp(Math.round(cy*2)/2,r.y+1,r.y+r.h-1),t:b.t,n:b.n,z:b.z,l:b.l,k:b.k,e:0});n++})});
  mapSave();mpDraw();toast(n?"✓ "+n+" contenedor"+(n===1?"":"es")+" colocado"+(n===1?"":"s")+" en su zona":"No hay salas con la zona de esos contenedores");return}
 if(a==="dup"&&o){mpPush();const r=Object.assign({},o,{id:mpId(),g:"",x:mpClamp(o.x+2,0,p.W-o.w),y:mpClamp(o.y+2,0,p.H-o.h),n:o.n+" (copia)"});p.rs.push(r);MPO.sel={k:"r",id:r.id};mapSave();mpDraw();return}
 if(a==="anotar"&&o){openQL({t:o.t,z:o.z||(mpRoomAt(o)||{}).z||ZONAS[0]||"",l:o.l||30,n:o.n,k:o.k||0});return}
 if(a==="qr"&&o){mpQR(o);return}}
/* Contenedores: elegir uno de la configuración o crear uno nuevo */
function mpBinPicker(room){const pend=mpPending(),types=Object.keys(T).filter(k=>tipoOn(CFG,k));
 mpDlg(`<h3>${room?"Añadir contenedor en "+esc(room.n||"la sala"):"Colocar contenedores"}</h3>
 ${pend.length?`<p class="mpsub">Contenedores de tu organización que aún no están en el mapa:</p><div class="mppl">${pend.map((b,i)=>`<button type="button" class="mppb" data-pi="${i}" style="--c:${T[b.t].c}"><span class="mpbi" aria-hidden="true">${T[b.t].e}</span><span><b>${esc(b.n)}</b><small>${esc(b.z||"Sin zona")}</small></span></button>`).join("")}</div><p class="mpor">o crea uno nuevo</p>`:`<p class="mpsub">Todos los contenedores de tu organización están ya en el mapa. Crea uno nuevo:</p>`}
 <div class="mpnb"><div class="mptg" role="radiogroup" aria-label="Tipo de contenedor">${types.map((k,i)=>`<button type="button" role="radio" aria-checked="${i===0}" data-nt="${k}" style="--c:${T[k].c}" title="${esc(T[k].n)}"><span class="mpbi" aria-hidden="true">${T[k].e}</span><small>${esc(T[k].n.split(/ y | \(| de cocina| usad/)[0])}</small></button>`).join("")}</div>
 <label for="mpnn">Nombre</label><input id="mpnn" maxlength="40" placeholder="${esc(T[types[0]].cont)}${room&&room.n?" · "+esc(room.n):""}">
 <div class="mprow"><button type="button" class="btn" id="mpnok">${mico("plus")}Colocar en el mapa</button></div><p class="mpsub">También se añade a la lista de contenedores de Ajustes, para imprimir su QR.</p></div>`);
 let nt=types[0];const d=$(".mpdlg");
 d.querySelectorAll("[data-nt]").forEach(b=>b.onclick=()=>{nt=b.dataset.nt;d.querySelectorAll("[data-nt]").forEach(x=>x.setAttribute("aria-checked",String(x===b)));$("#mpnn").placeholder=T[nt].cont+(room&&room.n?" · "+room.n:"");vib(4)});
 const go=b=>{mpDlgClose();if(room){mpPlaceAt({x:mpClamp(room.x+room.w/2+(Math.random()-.5)*Math.min(4,room.w-1),room.x+.5,room.x+room.w-.5),y:mpClamp(room.y+room.h/2+(Math.random()-.5)*Math.min(4,room.h-1),room.y+.5,room.y+room.h-.5)},MPO.place=b)}else{MPO.place=b;mpDraw()}};
 d.querySelectorAll("[data-pi]").forEach(b=>b.onclick=()=>go(Object.assign({},pend[+b.dataset.pi])));
 $("#mpnok").onclick=()=>{const n=$("#mpnn").value.trim().slice(0,40)||(T[nt].cont+(room&&room.n?" · "+room.n:"")).slice(0,40);go({t:nt,n,z:room&&room.z||"",l:nt==="pilas"?5:30,k:0,nuevo:1})}}
function mpQR(b){const base=(typeof defBase==="function"&&defBase())||location.href.split(/[?#]/)[0];let svg="";try{svg=qrSVG(binURL({t:b.t,z:b.z,l:b.l||30,n:b.n,k:b.k||0},base),"M")}catch(e){}
 mpDlg(`<h3>QR de ${esc(b.n)}</h3><div class="mpqr" style="--c:${T[b.t].c}">${svg}</div><p class="mpsub">Pégalo en el contenedor: al escanearlo se anota la recogida en dos toques. Para imprimir varios a la vez, usa Ajustes → Organización, contenedores y QR.</p>${cloud()||!sb?"":`<p class="mpsub mpqrno">La organización no está compartida: con este QR, lo que anote otro móvil no te llegará. Compártela antes de imprimirlo (Ajustes → Organización).</p>`}`)}
/* Diálogo interno del mapa */
function mpDlg(html,cls){mpDlgClose();const d=document.createElement("div");d.className="mpdlg"+(cls?" "+cls:"");d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
 d.innerHTML=`<div class="mpdi"><button type="button" class="mpx mpdx" aria-label="Cerrar">×</button>${html}</div>`;MPO.el.appendChild(d);d.querySelector(".mpdx").onclick=mpDlgClose;d.addEventListener("pointerdown",e=>{if(e.target===d)mpDlgClose()});
 if(!calm)d.querySelector(".mpdi").animate([{opacity:0,transform:"translateY(16px) scale(.98)"},{opacity:1,transform:"none"}],{duration:240,easing:"cubic-bezier(.2,.8,.2,1)"});
 setTimeout(()=>{if(d.contains(document.activeElement))return;const f=d.querySelector("button:not(.mpdx),input");f&&f.focus({preventScroll:true})},30);return d}
function mpDlgClose(){const d=$(".mpdlg");if(d)d.remove()}
/* Más opciones de la planta */
function mpMore(){const p=mpCur();
 mpDlg(`<h3>${esc(p.n)}</h3><label for="mpfn">Nombre de la planta</label><input id="mpfn" value="${esc(p.n)}" maxlength="40">
 ${p.bg?`<label for="mpbo">Dibujo de fondo</label><input type="range" id="mpbo" min="0.05" max="1" step="0.05" value="${p.bo}"><div class="mprow"><button type="button" class="mpln" data-m="nobg">${mico("eye")}Quitar el dibujo de fondo</button></div>`:""}
 <div class="mpmo"><button type="button" class="mpln" data-m="dupf">${mico("copy")}Duplicar planta<small>Copia salas y contenedores; útil si las plantas son iguales</small></button>
 <button type="button" class="mpln" data-m="newf">${mico("layers")}Añadir planta en blanco</button>
 ${MAP.pl.length>1?`<button type="button" class="mpln" data-m="up">${mico("undo")}Mover antes en la lista</button>`:""}
 <button type="button" class="mpln" data-m="clear">${mico("wand")}Vaciar la planta<small>Quita todas las salas y contenedores</small></button>
 <button type="button" class="mpln bad" data-m="delf">${mico("trash")}Borrar la planta</button></div>`);
 const fn=$("#mpfn");fn.oninput=()=>{p.n=fn.value.trim().slice(0,40)||p.n;clearTimeout(fn.t);fn.t=setTimeout(()=>{mapSave();mpDraw()},400)};fn.onkeydown=e=>{if(e.key==="Enter"){mapSave();mpDlgClose();mpDraw()}};
 const bo=$("#mpbo");if(bo)bo.oninput=()=>{p.bo=+bo.value;const i=$("#mpst .mpbg");if(i)i.style.opacity=p.bo;clearTimeout(bo.t);bo.t=setTimeout(mapSave,400)};
 $$(".mpdlg [data-m]").forEach(b=>b.onclick=()=>{const m=b.dataset.m;
  if(m==="nobg"){mpPush();p.bg="";mapSave();mpDlgClose();mpDraw();return}
  if(m==="dupf"){if(MAP.pl.length>=MPMAXF){toast("Máximo "+MPMAXF+" plantas");return}const c=JSON.parse(JSON.stringify(p));c.id=mpId();c.n=mpNextName();c.rs.forEach(r=>r.id=mpId());c.it.forEach(x=>x.id=mpId());MAP.pl.splice(MPO.f+1,0,c);MPO.f++;mapSave();mpDlgClose();mpDraw();toast("✓ Planta duplicada: cambia los nombres que no coincidan");return}
  if(m==="newf"){mpDlgClose();mpNewFloor();return}
  if(m==="up"){if(MPO.f>0){const x=MAP.pl.splice(MPO.f,1)[0];MAP.pl.splice(MPO.f-1,0,x);MPO.f--;mapSave();mpDlgClose();mpDraw()}return}
  if(m==="clear"){mpPush();p.rs=[];p.it=[];mapSave();mpDlgClose();mpDraw();toast("Planta vaciada · puedes deshacerlo");return}
  if(m==="delf"){if(!confirmDel(b))return;MAP.pl.splice(MPO.f,1);MPO.f=Math.max(0,MPO.f-1);MPO.undo=[];mapSave();mpDlgClose();mpDraw();toast("Planta borrada");return}})}
function confirmDel(b){if(b.dataset.ok)return true;b.dataset.ok=1;b.innerHTML=`${mico("trash")}Toca otra vez para borrarla del todo`;b.classList.add("arm");setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.classList.remove("arm");b.innerHTML=`${mico("trash")}Borrar la planta`}},4000);return false}
function mpNewFloor(){if(MAP.pl.length>=MPMAXF){toast("Máximo "+MPMAXF+" plantas");return}
 mpDlg(`<h3>Nueva planta</h3><p class="mpsub">¿Cómo quieres empezar?</p><div class="mpmo">
 <button type="button" class="mpln" data-n="sk">${mico("cam")}Desde un boceto o plano<small>Foto, imagen o PDF</small></button>
 <button type="button" class="mpln" data-n="tp">${mico("grid")}Con una plantilla</button>
 ${MAP.pl.length?`<button type="button" class="mpln" data-n="cp">${mico("copy")}Copiar «${esc(mpCur().n)}»<small>Las mismas salas, para plantas iguales</small></button>`:""}
 <button type="button" class="mpln" data-n="bl">${mico("pen")}En blanco</button></div>`);
 $$(".mpdlg [data-n]").forEach(b=>b.onclick=()=>{const n=b.dataset.n;mpDlgClose();
  if(n==="sk")mpSketch(true);else if(n==="tp")mpTemplates(true);
  else if(n==="cp"){const c=JSON.parse(JSON.stringify(mpCur()));c.id=mpId();c.n=mpNextName();c.rs.forEach(r=>r.id=mpId());c.it=[];mpAddFloor(c);mpDraw();toast("✓ Copiada la estructura · coloca sus contenedores")}
  else{mpAddFloor({id:mpId(),n:mpNextName(),W:MPW,H:MPH,rs:[],it:[],bg:"",bo:.35});MPO.edit=true;mpDraw()}})}
/* Plantillas */
function mpTemplates(asNew){mpDlg(`<h3>Plantillas</h3><p class="mpsub">${asNew||!mpCur()?"Se crea una planta nueva con esta forma.":"Sustituye las salas de "+esc(mpCur().n)+" (puedes deshacerlo)."} Luego ajusta tamaños y nombres.</p>
 <div class="mptp">${MPTPL.map(([k,n,d])=>`<button type="button" data-t="${k}"><span class="mptpv" aria-hidden="true">${k==="blanco"?`<svg class="mpsvg" viewBox="-1 -1 50 32"><rect x="0" y="0" width="48" height="30" class="mvf"/></svg>`:mpSVG(mpTpl(k),{labels:false,bg:false})}</span><b>${esc(n)}</b><small>${esc(d)}</small></button>`).join("")}</div>`,"wide");
 $$(".mpdlg [data-t]").forEach(b=>b.onclick=()=>{const k=b.dataset.t,t=k==="blanco"?{id:mpId(),n:"",W:MPW,H:MPH,rs:[],it:[],bg:"",bo:.35}:mpTpl(k);mpDlgClose();
  if(asNew||!mpCur()){t.n=mpNextName();mpAddFloor(t)}else{mpPush();const p=mpCur();p.rs=t.rs;p.W=Math.max(p.W,t.W);p.H=Math.max(p.H,t.H);mapSave()}
  MPO.edit=true;MPO.sel=null;mpDraw();toast(k==="blanco"?"Arrastra para dibujar las salas":"✓ Plantilla aplicada · ponle nombre a cada sala")})}

/* ---------- Desde un boceto o plano ---------- */
function mpSketch(asNew){const inp=document.createElement("input");inp.type="file";inp.accept="image/*,application/pdf,.pdf";inp.onchange=()=>{const f=inp.files&&inp.files[0];if(f)mpSketchRun(f,asNew||!mpCur())};inp.click()}
async function mpSketchRun(file,asNew){
 mpDlg(`<div class="mpwait"><span class="mpspin" aria-hidden="true"></span><h3>Leyendo el dibujo…</h3><p class="mpsub">Buscamos paredes, salas y puertas. La imagen no sale de tu dispositivo.</p></div>`,"wide");
 let src;try{src=await PLANO.loadFile(file)}catch(e){mpDlg(`<h3>No se ha podido abrir</h3><p class="mpsub">${esc(e&&e.message||"Formato no compatible")}. Prueba con una foto (JPG o PNG) o un PDF.</p>`);return}
 MPO.sk={src,asNew,gap:1,keep:true};await new Promise(r=>setTimeout(r,30));mpSketchShow()}
function mpSketchShow(){const k=MPO.sk;let r;try{r=PLANO.detect(k.src,{gap:k.gap})}catch(e){r={ok:false,why:"Error al analizar la imagen."}}k.r=r;
 const prev=r.ok?(()=>{const c=r.bg,W=r.W,H=r.H;return `<svg class="mpskv" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="aspect-ratio:${W}/${H}"><image href="${c.toDataURL("image/jpeg",.7)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>${r.rooms.map((q,i)=>`<g style="--d:${i*45}ms"><rect x="${q.x+.15}" y="${q.y+.15}" width="${Math.max(.3,q.w-.3)}" height="${Math.max(.3,q.h-.3)}" class="mpskr"/><text x="${q.x+q.w/2}" y="${q.y+q.h/2}" class="mpskn" style="font-size:${Math.min(2.4,q.h*.4,q.w*.3).toFixed(2)}px">${i+1}</text></g>`).join("")}</svg>`})():
  `<div class="mpskf"><img src="${k.src.toDataURL("image/jpeg",.6)}" alt="Imagen subida"></div>`;
 const grp=r.ok?new Set(r.rooms.map(q=>q.g)).size:0;
 mpDlg(`<h3>${r.ok?`Hemos encontrado ${grp} sala${grp===1?"":"s"}`:"No hemos podido leer la estructura"}</h3>
 <div class="mpskg"><div class="mpskp">${prev}</div><div class="mpsko">
  ${r.ok?`<p class="mpsub">${Math.abs(r.ang)>=.3?`Hemos enderezado la imagen ${fmt(Math.abs(r.ang))}°. `:""}Comprueba que cada sala tiene su número. Si dos salas salen juntas porque la puerta es muy ancha, prueba con huecos más grandes.</p>`:`<p class="mpsub">${esc(r.why||"")}</p>`}
  <p class="mplb">Huecos de las puertas</p><div class="mpseg" role="radiogroup">${[[.6,"Pequeños"],[1,"Normales"],[1.6,"Grandes"]].map(([v,n])=>`<button type="button" role="radio" aria-checked="${k.gap===v}" data-g="${v}">${n}</button>`).join("")}</div>
  <label class="mpchk"><input type="checkbox" id="mpskk"${k.keep?" checked":""}> Dejar el dibujo de fondo, en suave</label>
  <p class="mpsub mptip"><b>Consejos:</b> foto desde arriba y con luz, paredes con trazo oscuro y que se toquen en las esquinas. Los nombres los escribes luego en un momento.</p>
  ${r.ok?`<button type="button" class="btn" id="mpskok">${mico("check")}Usar esta estructura</button>`:""}<button type="button" class="mpln ghost" id="mpskre">${mico("cam")}Probar con otra imagen</button></div></div>`,"wide sk");
 $$(".mpdlg [data-g]").forEach(b=>b.onclick=()=>{k.gap=+b.dataset.g;vib(6);mpSketchShow()});
 $("#mpskk").onchange=e=>{k.keep=e.target.checked};$("#mpskre").onclick=()=>mpSketch(k.asNew);
 const ok=$("#mpskok");if(ok)ok.onclick=()=>{const g={},rs=r.rooms.map((q,i)=>{const id=g[q.g]||(g[q.g]="g"+mpId());return{id:mpId(),x:q.x,y:q.y,w:q.w,h:q.h,n:"",z:"",g:id}});
  const cnt={};rs.forEach(x=>cnt[x.g]=(cnt[x.g]||0)+1);let n=0;const nm={};rs.forEach(x=>{if(cnt[x.g]===1)x.g="";const key=x.g||x.id;if(!nm[key])nm[key]="Sala "+(++n);x.n=nm[key]});
  let bg="";if(k.keep){try{bg=mpJpeg(r.bg)}catch(e){}}
  const fl={id:mpId(),n:"",W:r.W,H:r.H,rs,it:[],bg,bo:.3};
  if(k.asNew){fl.n=mpNextName();mpAddFloor(fl)}else{mpPush();const p=mpCur();fl.n=p.n;fl.it=p.it.filter(b=>b.x<=fl.W&&b.y<=fl.H);fl.id=p.id;MAP.pl[MPO.f]=fl;mapSave()}
  MPO.sk=null;MPO.edit=true;MPO.sel=null;mpDlgClose();mpDraw();toast("✓ Estructura creada · escribe el nombre de cada sala");
  setTimeout(()=>{if(innerWidth>=760){const i=$("#mpside [data-rn]");if(i){i.focus();i.select()}}else{MPO.el.scrollTo({top:0,behavior:calm?"auto":"smooth"})}},60)}}
function mpJpeg(c){let q=.62,s=Math.min(1,1100/Math.max(c.width,c.height)),u="";for(let i=0;i<4;i++){const o=document.createElement("canvas");o.width=Math.round(c.width*s);o.height=Math.round(c.height*s);const x=o.getContext("2d");x.filter="grayscale(1) contrast(1.15)";x.drawImage(c,0,0,o.width,o.height);u=o.toDataURL("image/jpeg",q);if(u.length<380000)break;s*=.75;q-=.08}return u.length<900000?u:""}

/* ---------- Al anotar desde el mapa ---------- */
{const ar0=addRec;addRec=function(it){try{if(QB&&QB.n&&it&&it.via==="qr")it.bn=QB.n}catch(e){}return ar0.apply(this,arguments)}}
{const cq0=closeQL;closeQL=function(){cq0.apply(this,arguments);if(MPO)setTimeout(()=>{if(MPO)mpDraw()},60)}}

/* ---------- Fila en Ajustes ---------- */
{const os1=openSheet;openSheet=function(){os1.apply(this,arguments);if($("#smap"))return;const sc=$("#scfg");if(!sc)return;const b=document.createElement("button");b.type="button";b.id="smap";b.className="srow org-only";
 b.innerHTML=`<span class="sri">${sico("map")}</span><span class="srt"><b>Mapa del edificio</b><small>Plantas, salas y dónde está cada contenedor</small></span><span class="srch" aria-hidden="true">›</span>`;
 b.onclick=()=>{closeSheet();mapOpen(0)};sc.after(b)};stb.onclick=openSheet}

/* ---------- Modo pantalla: el mapa en directo ---------- */
/* Qué planta toca. Con la calle en 3D, la pone js/81-tele.js: una distinta cada vez que sale el edificio */
let kioPl=()=>TIPI;
{const kr0=kioRender;kioRender=function(){kr0.apply(this,arguments);if(!KIO)return;mapLoad();const has=MAP.pl.some(p=>p.it.length||p.rs.length);KIO.classList.toggle("kmap",has);if(!has)return;
 const L=MAP.pl.filter(p=>p.rs.length||p.it.length),p=L[kioPl()%L.length],c={ok:0,soon:0,due:0,none:0},E=mpEstado([p]);E.forEach(x=>c[x.s.s]++);
 const g=KIO.querySelector(".kgrid");if(!g)return;const d=document.createElement("div"),ya=E.filter(x=>x.s.s==="due").slice(0,5),nada=!p.it.length;d.className="kc kmp";d.style.setProperty("--i",4);
 /* .kmn y .kml solo salen cuando el edificio ocupa toda la pantalla (css/edificio.css) */
 d.innerHTML=`<p>Mapa · ${esc(p.n)}${L.length>1?` <small>${L.indexOf(p)+1}/${L.length}</small>`:""}</p><div class="kmn"><span>Mapa del edificio</span><b>${esc(p.n)}</b></div><div class="kmpv">${mpSVG(p,{bg:false})}</div><div class="kmps">${c.due?`<span class="st-due">${c.due} por vaciar</span>`:""}${c.soon?`<span class="st-soon">${c.soon} pronto</span>`:""}${nada?`<span class="st-none">Sin contenedores colocados</span>`:c.ok||!c.none?`<span class="st-ok">${c.ok} al día</span>`:`<span class="st-none">${c.none} sin datos</span>`}</div>
 ${ya.length?`<ul class="kml">${ya.map(({b,s})=>`<li>${cubo(b.t)}<b>${esc(tipoC(b.t))}</b><span>${esc(mpRoomName(b)||b.z||b.n)}</span><em>${agoD(s.last.ts)}</em></li>`).join("")}</ul>`:""}`;
 const tip=g.querySelector(".ktip");if(tip&&KIO.classList.contains("kwq"))tip.remove();g.appendChild(d)}}

/* ---------- Abrir el mapa con ?mapa=1 ---------- */
try{if(/[?&]mapa=1/.test(location.search))setTimeout(()=>mapOpen(0),600)}catch(e){}
