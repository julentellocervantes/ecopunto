/* =====================================================================
   v58 · Vuestra acera
   La cabecera de Inicio es vuestro negocio en 3D, con vuestro nombre en el rótulo, y delante vuestros contenedores: uno distinto para cada
   residuo, abierto y con algo dentro si hoy se ha echado. Se toca uno y se anota ahí; al guardar, cae dentro. Al apuntar una entrega
   viene el camión y lo vacía. En el alta, el edificio sale al elegir a qué os dedicáis y el rótulo se escribe a la vez que el nombre.
   Los modelos están en js/contenedores3d.js y js/negocios3d.js y la escena, en js/acera3d.js: se piden aquí, cuando la página ya está
   lista, y solo si hay tarjeta gráfica. Sin ella, o con el ahorro de datos, la cabecera se queda con su dibujo.
   ===================================================================== */
const ACE={a:null,lib:null,kg:null,ent:null,pend:[],alta:null,cab:null,yo:(document.currentScript&&document.currentScript.src)||""};
const acePuede=()=>{const n=navigator.connection;return !(n&&n.saveData)&&m3Ok()};
const aceQuieta=()=>typeof calm!=="undefined"&&calm||document.documentElement.hasAttribute("data-calm")||matchMedia("(prefers-reduced-motion:reduce)").matches;
function aceTrae(){return ACE.lib||(ACE.lib=new Promise((ok,no)=>{if(typeof trae3==="function")return ok();const s=document.createElement("script");s.src=ACE.yo.replace("79-acera.js","piezas3d.js");s.onload=()=>ok();s.onerror=no;document.head.append(s)})
  .then(()=>trae3("objetos3d","contenedores3d","negocios3d","acera3d")).then(()=>listo3()).catch(e=>{ACE.lib=null;throw e}))}
/* el mapa en 3D también los usa (js/25a-maqueta3d.js) */
const m3Mas=()=>aceTrae();
/* El cielo de la cabecera es el de la hora que es; con el tema oscuro, siempre de noche */
const aceOsc=()=>{const m=/^#?([0-9a-f]{6})$/i.exec(getComputedStyle(document.documentElement).getPropertyValue("--paper").trim());if(!m)return false;const v=parseInt(m[1],16);return((v>>16&255)*.299+(v>>8&255)*.587+(v&255)*.114)<128};
const aceHora=()=>{const d=new Date();return aceOsc()?22:d.getHours()+d.getMinutes()/60},aceCielo=h=>h<6.6||h>=20.6?"noche":h<9?"alba":h>=18?"tarde":"dia";
const aceNeg=(n,s)=>n||s||"otro";
/* El logo se dibuja en el rótulo: tiene que estar cargado */
let aceLg={src:"",img:null};const aceLogo=src=>!src?Promise.resolve(null):aceLg.src===src?Promise.resolve(aceLg.img):new Promise(ok=>{const i=new Image();i.onload=()=>{aceLg={src,img:i};ok(i)};i.onerror=()=>ok(null);i.src=src});

/* ---------- Qué contenedores hay y cómo están hoy ---------- */
/* Lleno del todo es un día fuerte: cerca del doble de lo que se suele echar de ese residuo */
function aceDatos(n){const d0=new Date();d0.setHours(0,0,0,0);const h0=d0.getTime(),K={},D={},hoy=new Date(h0-d0.getTimezoneOffset()*6e4).toISOString().slice(0,10);
 for(const r of recs){if(r.ts>=h0){K[r.tipo]=(K[r.tipo]||0)+r.kg;continue}if(r.ts<h0-60*DAY)continue;const d=new Date(r.ts).setHours(0,0,0,0),q=D[r.tipo]||(D[r.tipo]={});q[d]=(q[d]||0)+r.kg}
 const fue=new Set(GES.filter(g=>g.f===hoy).map(g=>g.t));
 return iniTipos().filter(k=>T[k]).slice(0,n).map(k=>{const h=K[k]||0,L=Object.values(D[k]||{}).sort((a,b)=>a-b),m=L[L.length>>1]||h,ab=h>0&&!fue.has(k);
  return{k,c:T[k].c,p:!!(LERD[k]&&LERD[k].p),kg:h>0?r1(h):0,v:ab?Math.min(1,.42+.34*h/m):0,ab:ab?1:0}})}
/* Dónde se vacía y cuánto cabe: lo que diga el plano o la lista de contenedores; si no, lo que se suele anotar */
function aceBin(k){const B=[...MAP.pl.flatMap(p=>p.it),...CFG.bins].filter(b=>b.t===k);if(B.length)return{t:k,z:B[0].z||ZONAS[0]||"",l:B[0].l||30,n:B.length===1?B[0].n||"":"",k:B[0].k||0};
 const Z={},L=[];for(const r of recs)if(r.tipo===k){Z[r.zona]=(Z[r.zona]||0)+1;L.push(r.kg);if(L.length>=40)break}const z=Object.keys(Z).sort((a,b)=>Z[b]-Z[a])[0],q=L.sort((a,b)=>a-b)[Math.floor(L.length*.8)]||0;
 return{t:k,z:ZONAS.includes(z)?z:ZONAS[0]||"",l:[30,60,120,240,360,800,1100].find(l=>binKg({t:k,l})>=q&&(q||l===120))||1100,n:"",k:0}}

/* ---------- La cabecera de Inicio ---------- */
const ACE_MV=matchMedia("(max-width:899px)"),aceEst=()=>ACE_MV.matches||(ACE.cab.clientWidth||999)<640;/* estrecha: el móvil o una ventana pequeña */
function aceCab(){const h=$("#p1 .hhead");if(!h)return;ACE.cab=h;h.classList.add("ace");
 if(!h.querySelector(".acel"))h.insertAdjacentHTML("beforeend",`<div class="acel" aria-hidden="true"></div><div class="acb" role="group" aria-label="Vuestros contenedores, hoy"></div>`);
 h.querySelector(".acb").onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;vib(8);if(ACE.a){ACE.a.toca(b.dataset.k);ACE.a.dale(9000)}openQL(aceBin(b.dataset.k))};
 aceSitio()}
/* En el móvil, «Personalizar» baja al final de Inicio: arriba está vuestra calle */
function aceSitio(){const w=$("#wedit"),h=ACE.cab;if(!w||!h)return;const v=h.classList.contains("ace")&&aceEst();w.classList.toggle("abajo",v);if(v){if(w.previousElementSibling!==$("#wg"))$("#wg").after(w)}else if(w.parentNode!==h)h.querySelector(".hh1").after(w)}
ACE_MV.addEventListener("change",()=>{aceSitio();aceSync(true)});
function aceFuera(){const h=ACE.cab;if(!h)return;if(ACE.a){ACE.a.fin();ACE.a=null}h.classList.remove("ace");["acel","acb"].forEach(c=>{const x=h.querySelector("."+c);x&&x.remove()});aceSitio()}
const aceCaben=()=>{const w=ACE.cab.clientWidth;return aceEst()?(w<340?5:6):Math.max(4,Math.min(10,Math.floor((w-290-165)/61)))};
const aceVista=()=>aceEst()?{modo:"frente",ex:.755,libre:"izq",pie:21,margen:0}:{modo:"lado",margen:Math.min(290,Math.round(ACE.cab.clientWidth*.33)),pie:23,libre:"izq"};
function aceTags(R){const h=ACE.cab,b=h&&h.querySelector(".acb");if(!b)return;const D=new Map((ACE.dat||[]).map(d=>[d.k,d]));
 if(b.dataset.k!==R.map(r=>r.k).join()){b.dataset.k=R.map(r=>r.k).join();b.innerHTML=R.map(r=>`<button type="button" data-k="${r.k}"><b></b></button>`).join("")}
 R.forEach((r,i)=>{const x=b.children[i],d=D.get(r.k)||{kg:0},t=d.kg?fmt(d.kg)+" kg":"+",n=T[r.k].n;Object.assign(x.style,{left:(r.x-r.w/2).toFixed(1)+"px",width:r.w.toFixed(1)+"px",top:Math.max(0,r.arriba-4).toFixed(1)+"px"});
  const e=x.firstChild;if(e.textContent!==t){e.textContent=t;e.classList.toggle("va",!d.kg)}const a=d.kg?`Anotar ${n}: hoy, ${fmt(d.kg)} kg`:`Anotar ${n}`;if(x.getAttribute("aria-label")!==a)x.setAttribute("aria-label",a)});aceCabe(R)}
/* El titular va en el cielo. Si a su tamaño el texto llegaría a la calle o a los contenedores, baja un punto, y si no basta, otro: depende
   del idioma, del ancho y de lo que diga */
function aceCabe(R){const h=ACE.cab,q=document.createRange(),c=h.querySelector(".acel").getBoundingClientRect();q.selectNodeContents(h.querySelector(".hh1"));
 for(const m of["","medio","largo"]){h.classList.toggle("medio",m==="medio");h.classList.toggle("largo",m==="largo");const t=q.getBoundingClientRect();
  if(t.bottom-c.top<=Math.min(ACE.a?ACE.a.suelo():c.height*.6,...R.filter(r=>r.x-r.w/2<t.right-c.left&&r.x+r.w/2>t.left-c.left).map(r=>r.arriba-2)))return}}
const aceVe=()=>{const h=ACE.cab;if(!h||document.hidden||curTab!==0)return false;const r=h.getBoundingClientRect(),m=$("#main").getBoundingClientRect();return r.height>0&&r.bottom>m.top+60&&r.top<m.bottom-40};
/* Lo que ha cambiado desde la última vez (v.kg y v.ent guardan cómo estaba) se cuenta con movimiento: cae dentro o viene el camión.
   La usan Inicio y el modo pantalla (js/81-tele.js) */
const aceDif=(D,v)=>({sube:v.kg?D.filter(d=>d.kg>(v.kg[d.k]||0)+.01).map(d=>d.k):[],nue:v.ent?GES.filter(g=>!v.ent.has(g.id)&&Date.now()-Date.parse(g.f)<3*DAY).map(g=>g.t).filter(k=>D.some(d=>d.k===k)):[]});
function aceHaz(a,D,v,{sube,nue},mueve,mas){v.kg=Object.fromEntries(D.map(d=>[d.k,d.kg]));v.ent=new Set(GES.map(g=>g.id));
 return aceLogo(CFG.logo).then(logo=>{if(v.a!==a)return;const an=new Map(a.conts.map(c=>[c.k,c]));
  a.pon({neg:aceNeg(CFG.neg,CFG.sec),nombre:CFG.nombre,logo,...mas,conts:D.map(d=>{const q=an.get(d.k);return mueve&&q&&(sube.includes(d.k)||nue.includes(d.k))?{...d,v:q.v,ab:q.ab}:d})});
  if(!mueve)return;const cae=sube.slice(0,4).reduce((p,k)=>p.then(()=>{const d=D.find(x=>x.k===k);return nue.includes(k)?a.cae(k):a.cae(k,{v:d.v,ab:d.ab})}),Promise.resolve());if(nue.length)cae.then(()=>a.camion([...new Set(nue)]))})}
/* Al día, si se está mirando */
function aceSync(todo){const h=ACE.cab;if(!h||!h.classList.contains("ace"))return;const ho=aceHora(),ci=aceCielo(ho);if(h.dataset.cielo!==ci)h.dataset.cielo=ci;const es=aceEst();if(h.classList.contains("estrecha")!==es){h.classList.toggle("estrecha",es);aceSitio()}
 const D=conSede(sdFija(),()=>aceDatos(aceCaben()));ACE.dat=D;const a=ACE.a;if(!a)return;
 const q=aceDif(D,ACE);if((q.sube.length||q.nue.length)&&!todo&&!aceVe())return;/* se queda para cuando se vuelva a ver */
 a.hora(ho);aceHaz(a,D,ACE,q,!todo&&!aceQuieta(),aceVista())}
async function aceMonta(){const h=ACE.cab;if(!h||ACE.a||KIO||!h.classList.contains("ace"))return;try{const L=await aceTrae();if(ACE.a||KIO||!h.isConnected)return;const l=h.querySelector(".acel");if(!l.clientWidth)return;/* Inicio no se ve: se monta al volver */
  aceSync(true);const logo=await aceLogo(CFG.logo);ACE.a=acera3d(L,l,{neg:aceNeg(CFG.neg,CFG.sec),nombre:CFG.nombre,logo,...aceVista(),conts:ACE.dat,hora:aceHora(),quieto:aceQuieta(),cambia:aceTags,pierde:aceFuera});
  ACE.an=h.clientWidth;l.classList.add("on");aceSync(true)}catch(e){console.warn("Sin 3D en Inicio:",e.message);aceFuera()}}
/* Una recogida que se guarda con la acera a la vista cae ahí, no en el centro de la pantalla (js/78-relieve.js pregunta) */
const aceCae=k=>!!ACE.a&&aceVe()&&!aceQuieta()&&(ACE.dat||[]).some(d=>d.k===k);
{const h0=home;home=function(){const r=h0.apply(this,arguments);try{aceSync();if(ACE.cab&&ACE.listo&&!ACE.a)aceMonta()}catch(e){}return r}}
{const m=$("#main");let h=0;m&&m.addEventListener("scroll",()=>{clearTimeout(h);h=setTimeout(()=>{if(ACE.a&&curTab===0)aceSync()},180)},{passive:true});
 new ResizeObserver(()=>{if(ACE.a&&ACE.cab.clientWidth&&ACE.an!==ACE.cab.clientWidth){ACE.an=ACE.cab.clientWidth;aceSync(true)}}).observe($("#p1"))}
if(acePuede()){aceCab();try{aceSync()}catch(e){}const ya=()=>{ACE.listo=true;if(curTab===0)aceMonta()};if(document.readyState==="complete")setTimeout(ya,250);else addEventListener("load",()=>setTimeout(ya,250))}

/* ---------- En el alta ---------- */
/* El edificio sale al elegir a qué os dedicáis y el rótulo se escribe a la vez que el nombre. En el móvil, los contenedores siguen en su
   lista, debajo; en pantallas anchas están en la calle, y la lista (#alcub) pone el nombre de cada uno a sus pies */
const ALE={a:null,h:0,carga:false},ALE_PC=matchMedia("(min-width:900px)");
const aleConts=()=>{const c=obCfg();return OB.sec?Object.keys(T).filter(k=>tipoOn(c,k)).map(k=>({k,c:T[k].c,p:!!(LERD[k]&&LERD[k].p),v:.7,ab:1})):[]};
const aleDatos=()=>({neg:aceNeg(OB.neg,OB.sec),nombre:$("#obn").value.trim()||cpTr("Vuestro nombre"),...(ALE_PC.matches?{ex:.85,libre:"izq",pie:38,min:12,caben:40,conts:aleConts()}:{ex:.5,libre:"",pie:0,min:0,caben:0,conts:[]})});
function aleNoms(R){const u=$("#alcub"),pc=ALE_PC.matches,p=R.length>1?R[1].x-R[0].x-4:90,dos=p<68,w=dos?p*2:p;u.classList.toggle("dos",pc&&dos);[...u.children].forEach((li,i)=>{const r=pc&&R[i];li.style.left=r?(r.x-w/2).toFixed(1)+"px":"";li.style.width=r?w.toFixed(1)+"px":""})}
ALE_PC.addEventListener("change",()=>{if(OB&&!$("#onb").hidden)try{aceAlta(true)}catch(e){}});
function aceAlta(ya){const A=$('#onb [data-ob="0"]');if(!A||!OB)return;let h=A.querySelector(".alesc");
 if(!h){A.insertAdjacentHTML("afterbegin",'<div class="alesc" aria-hidden="true"></div>');h=A.firstElementChild}A.classList.add("v3d");
 const ho=aceOsc()?22:11;h.dataset.cielo=aceCielo(ho);
 if(ALE.a){clearTimeout(ALE.h);ALE.h=setTimeout(async()=>{const a=ALE.a;if(!a||!OB)return;const logo=await aceLogo(OB.logo);if(ALE.a!==a||!OB)return;a.hora(ho);a.pon({...aleDatos(),logo});a.dale(7000)},ya?0:90);return}
 if(ALE.carga)return;ALE.carga=true;
 aceTrae().then(async L=>{const logo=await aceLogo(OB&&OB.logo);ALE.carga=false;if(!OB||ALE.a||!h.clientWidth)return;
  ALE.a=acera3d(L,h,{...aleDatos(),logo,modo:"frente",farola:false,es:.97,hora:ho,quieto:aceQuieta(),vivo:9000,cambia:aleNoms,pierde:aleFuera});h.classList.add("on")})
 .catch(e=>{ALE.carga=false;console.warn("Sin 3D en el alta:",e.message);aleFuera()})}
function aleFin(){clearTimeout(ALE.h);if(ALE.a){ALE.a.fin();ALE.a=null}const h=$("#onb .alesc");h&&h.classList.remove("on")}
function aleFuera(){aleFin();aleNoms([]);const h=$("#onb .alesc");h&&h.remove();$('#onb [data-ob="0"]').classList.remove("v3d")}
if(acePuede()){$("#obn").addEventListener("input",()=>aceAlta());
 const c0=alCalle;alCalle=function(){const r=c0.apply(this,arguments);try{aceAlta(true)}catch(e){}return r};
 const l0=obLogo;obLogo=function(){const r=l0.apply(this,arguments);try{aceAlta(true)}catch(e){}return r};
 const g0=obGo;obGo=function(i){const r=g0.apply(this,arguments);try{if(i)aleFin();else aceAlta(true)}catch(e){}return r};
 new MutationObserver(()=>{if($("#onb").hidden)aleFin()}).observe($("#onb"),{attributes:true,attributeFilter:["hidden"]})}

/* ---------- El registro rápido: el contenedor que se ha tocado o escaneado, y se llena según lo que se marca ---------- */
const QL3={a:null,k:"",n:0};
const qlConts=()=>[{k:QB.t,c:T[QB.t].c,p:!!(LERD[QB.t]&&LERD[QB.t].p),v:QK?.6:QF,ab:QK||QF?1:0}];
function qlPon(){const c=$("#qhd");let h=c.querySelector(".ql3");if(!QB||!O3.has("c-"+QB.t)){h&&h.remove();return c.classList.remove("con3")}
 if(!h){c.insertAdjacentHTML("beforeend",'<div class="ql3" aria-hidden="true"></div>');h=c.lastElementChild}c.classList.add("con3");qlFin();h.innerHTML=`<i class="o3 o3-c-${QB.t}"></i>`;
 if(!acePuede())return;const n=++QL3.n;aceTrae().then(L=>{if(n!==QL3.n||!QB||$("#ql").hidden||!h.clientWidth)return;QL3.a=acera3d(L,h,{modo:"solo",pie:9,conts:qlConts(),entra:false,ocio:false,hora:11,quieto:aceQuieta(),vivo:900,pierde:()=>qlFin()});h.classList.add("on");QL3.a.toca(QB.t)}).catch(()=>{})}
function qlFin(){QL3.n++;if(QL3.a){QL3.a.fin();QL3.a=null}const h=$("#qhd .ql3");h&&h.classList.remove("on")}
{const o0=openQL;openQL=function(){const r=o0.apply(this,arguments);if(QB&&!$("#ql").hidden)qlPon();return r};
 const c0=qcalc;qcalc=function(){const r=c0.apply(this,arguments);if(QL3.a&&QB)QL3.a.pon({conts:qlConts()});return r};
 new MutationObserver(()=>{if($("#ql").hidden)qlFin()}).observe($("#ql"),{attributes:true,attributeFilter:["hidden"]})}
