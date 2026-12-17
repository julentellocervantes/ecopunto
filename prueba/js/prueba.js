/* =====================================================================
   EcoPunto · PRUEBA DE REESTRUCTURACIÓN («Planta nocturna»)
   Se carga DESPUÉS de todo el código de la app principal (mismos datos,
   mismas funciones) y cambia la estructura:
   - Navegación nueva: un muelle con 5 sitios. En el centro, el disco
     «Anotar» (lo que más se usa); a los lados Hoy, Edificio, Cifras y Mando.
     En ordenador es un raíl vertical a la izquierda; en el móvil flota abajo.
   - «Edificio» junta lo físico: mapa, maqueta 3D, contenedores y QR,
     avisos de contenedores y los equipos (RAEE).
   - «Mando» sustituye a «Más», a la hoja de la organización y a la
     cabecera llena de botones: organización, herramientas, informes y ajustes.
   - Hoy abre con un marcador grande del mes que cuenta hacia arriba.
   - Fondo animado propio (corrientes de colores de contenedor) e iconos
     animados dibujados para la prueba.
   Nada de esto toca la app principal: vive en /prueba/.
   ===================================================================== */
(function prueba(){
"use strict";
const H=document.documentElement;
const reduce=()=>H.hasAttribute("data-calm")||matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Tema fijo de la prueba (la galería de temas no aplica aquí) ---------- */
function lockTheme(){if(H.getAttribute("data-th")!=="noche")H.setAttribute("data-th","noche");if(H.hasAttribute("data-theme"))H.removeAttribute("data-theme")}
lockTheme();new MutationObserver(lockTheme).observe(H,{attributes:true,attributeFilter:["data-th","data-theme"]});
const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content="#07110D";

/* ---------- 2. Iconos animados de la prueba ---------- */
const PI={
 hoy:`<svg class="pri pri-hoy" viewBox="0 0 32 32" aria-hidden="true"><circle class="o" cx="16" cy="16" r="11"/><path class="sw" d="M16 16 L16 5 A11 11 0 0 1 26.4 12.6 Z"/><circle class="c" cx="16" cy="16" r="2.6"/><circle class="p" cx="22" cy="11" r="1.6"/></svg>`,
 edi:`<svg class="pri pri-edi" viewBox="0 0 32 32" aria-hidden="true"><path class="o" d="M6 28V9l10-5 10 5v19"/><path class="o" d="M3 28h26"/><rect class="wd w1" x="10" y="11" width="4" height="4" rx="1"/><rect class="wd w2" x="18" y="11" width="4" height="4" rx="1"/><rect class="wd w3" x="10" y="18" width="4" height="4" rx="1"/><rect class="wd w4" x="18" y="18" width="4" height="4" rx="1"/></svg>`,
 ano:`<svg class="pri pri-ano" viewBox="0 0 40 40" aria-hidden="true"><g class="ring"><path class="a a1" d="M20 5a15 15 0 0 1 13 7.5"/><path class="a a2" d="M33 27.5A15 15 0 0 1 7 27.5"/><path class="a a3" d="M7 12.5A15 15 0 0 1 14 6.2"/></g><path class="pl" d="M20 13v14M13 20h14"/></svg>`,
 cif:`<svg class="pri pri-cif" viewBox="0 0 32 32" aria-hidden="true"><path class="o" d="M4 27h24"/><rect class="b b1" x="7" y="15" width="4.5" height="12" rx="1.5"/><rect class="b b2" x="14" y="8" width="4.5" height="19" rx="1.5"/><rect class="b b3" x="21" y="12" width="4.5" height="15" rx="1.5"/></svg>`,
 man:`<svg class="pri pri-man" viewBox="0 0 32 32" aria-hidden="true"><circle class="o" cx="16" cy="16" r="11"/><g class="kn"><circle class="c" cx="16" cy="16" r="5.5"/><path class="nd" d="M16 16V7.5"/></g><circle class="t t1" cx="16" cy="2.6" r="1.3"/><circle class="t t2" cx="29.4" cy="16" r="1.3"/><circle class="t t3" cx="16" cy="29.4" r="1.3"/><circle class="t t4" cx="2.6" cy="16" r="1.3"/></svg>`,
 map:`<svg class="pri pri-map" viewBox="0 0 32 32" aria-hidden="true"><path class="o" d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z"/><path class="o" d="M12 5v19M20 8v19"/><circle class="pin" cx="24" cy="12" r="2.4"/></svg>`,
 cubo:`<svg class="pri pri-cubo" viewBox="0 0 32 32" aria-hidden="true"><g class="spin"><path class="o" d="M16 4l11 6v12l-11 6-11-6V10z"/><path class="o" d="M5 10l11 6 11-6M16 16v12"/></g></svg>`,
 qr:`<svg class="pri pri-qr" viewBox="0 0 32 32" aria-hidden="true"><path class="o" d="M4 10V4h6M22 4h6v6M28 22v6h-6M10 28H4v-6"/><rect class="q" x="9" y="9" width="5" height="5" rx="1"/><rect class="q" x="18" y="9" width="5" height="5" rx="1"/><rect class="q" x="9" y="18" width="5" height="5" rx="1"/><path class="scan" d="M6 16h20"/></svg>`,
 bins:`<svg class="pri pri-bins" viewBox="0 0 32 32" aria-hidden="true"><g class="lid"><path class="o" d="M5 9h22"/><path class="o" d="M13 9V6h6v3"/></g><path class="o" d="M7 12h18l-1.6 15a2 2 0 0 1-2 1.8H10.6a2 2 0 0 1-2-1.8z"/><path class="o r" d="M13 16v8M19 16v8"/></svg>`,
 bell:`<svg class="pri pri-bell" viewBox="0 0 32 32" aria-hidden="true"><g class="sw"><path class="o" d="M9 22V14a7 7 0 0 1 14 0v8l2 3H7z"/><path class="o" d="M13.5 28a2.6 2.6 0 0 0 5 0"/></g></svg>`,
 search:`<svg class="pri pri-search" viewBox="0 0 32 32" aria-hidden="true"><circle class="o" cx="14" cy="14" r="8"/><path class="o" d="M20 20l7 7"/><path class="gl" d="M10.5 11.5a4 4 0 0 1 3-2"/></svg>`,
 out:`<svg class="pri" viewBox="0 0 32 32" aria-hidden="true"><path class="o" d="M13 6H7v20h6M19 10l6 6-6 6M25 16H12"/></svg>`
};

/* ---------- 3. Muelle de navegación ---------- */
const DOCK=[[0,"Hoy","hoy"],[2,"Edificio","edi"],[1,"Anotar","ano"],[3,"Cifras","cif"],[4,"Mando","man"]];
const app=document.getElementById("app");
const dock=document.createElement("nav");dock.id="prdock";dock.className="prdock nv";dock.setAttribute("aria-label","Secciones de la app");
dock.innerHTML=`<a class="prmark" href="./" aria-label="EcoPunto"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="lb" cx="24" cy="24" r="22"/><g class="lr"><path class="la la0" d="M27.4 10.4A14 14 0 0 1 37.5 27.9"/><path class="la la1" d="M34.1 33.7A14 14 0 0 1 13.9 33.7"/><path class="la la2" d="M10.5 27.9A14 14 0 0 1 20.6 10.4"/></g><circle class="ld" cx="24" cy="24" r="5"/></svg></a>
<div class="prdk">${DOCK.map(([t,n,ic])=>`<button type="button" data-t="${t}" class="prb${t===1?" prc":""}"${t===0?' aria-current="page"':""}>${t===1?`<span class="prdisc">${PI[ic]}</span>`:PI[ic]}<span class="prl">${n}</span></button>`).join("")}<i class="prind" aria-hidden="true"></i></div>
<a class="prback" href="./" title="Volver a la app de siempre">${PI.out}<span>App normal</span></a>`;
app.prepend(dock);
dock.querySelector(".prmark").addEventListener("click",e=>{e.preventDefault();tab(0)});
dock.querySelectorAll(".prb").forEach(b=>b.addEventListener("click",()=>{tab(+b.dataset.t)}));
function prInd(){const on=dock.querySelector(".prb.on")||dock.querySelector(".prb");const ind=dock.querySelector(".prind"),box=dock.querySelector(".prdk");if(!on||!ind||!box)return;
 const r=on.getBoundingClientRect(),q=box.getBoundingClientRect();ind.style.setProperty("--x",(r.left-q.left)+"px");ind.style.setProperty("--y",(r.top-q.top)+"px");ind.style.setProperty("--w",r.width+"px");ind.style.setProperty("--h",r.height+"px");ind.classList.toggle("c",on.classList.contains("prc"))}
addEventListener("resize",()=>requestAnimationFrame(prInd));

/* ---------- 4. Cabecera: buscador grande y aviso de prueba ---------- */
const hdr=document.querySelector(".col>header");
if(hdr){const s=document.createElement("button");s.type="button";s.id="prq";s.className="prq";
 s.innerHTML=`${PI.search}<span>¿Qué vas a tirar?</span><kbd>Ctrl K</kbd>`;
 s.onclick=()=>{tab(0);setTimeout(()=>{const q=$("#q");if(q){q.scrollIntoView({block:"center",behavior:reduce()?"auto":"smooth"});q.focus({preventScroll:true})}},260)};
 const br=hdr.querySelector(".brand");(br||hdr.firstChild)&&(br?br.after(s):hdr.prepend(s));
 const tag=document.createElement("a");tag.className="prtag";tag.href="./";tag.title="Esto es una prueba. Toca para volver a la app de siempre.";tag.innerHTML="<b>Prueba de diseño</b><span>volver a la normal</span>";
 const tl=hdr.querySelector(".tools");(tl||hdr).prepend(tag)}

/* ---------- 5. Pantalla nueva: Mando ---------- */
const main=$("#main");
const pm=document.createElement("section");pm.className="pane";pm.id="pm";pm.setAttribute("aria-labelledby","hpm");
pm.innerHTML=`<h1 id="hpm" tabindex="-1">Mando</h1><p class="sub">Tu organización, las herramientas y los ajustes, en un solo sitio.</p><div id="pmb"></div>`;
main.appendChild(pm);
try{HID.push("mando")}catch(e){}
const nm=()=>(typeof cloud==="function"&&cloud()?ORG.name:CFG.nombre)||"Mi organización";
const ic=k=>PI[k]||(typeof xic==="function"?xic(k):"");
function prMando(){const b=$("#pmb");if(!b)return;
 const c=typeof cloud==="function"&&cloud();
 let T=[];try{T=mvTiles()}catch(e){}
 let L=[];try{L=mvLinks()}catch(e){}
 const OT=[];try{orTiles().forEach(t=>{if(!T.some(x=>x[1]===t[1]))OT.push(t)})}catch(e){}
 const sw=T.findIndex(t=>/organizaci/i.test(t[1]));const swT=sw>=0?T.splice(sw,1)[0]:null;
 const icmap={qr:"qr",mvsearch:"search",bell:"bell",map:"map",mvgear:"man"};
 const logo=CFG.logo?`<img src="${CFG.logo}" alt="">`:`<span>${esc(nm().split(/\s+/).filter(w=>/^[A-Za-zÁÉÍÓÚÑ0-9]/.test(w)).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"E")}</span>`;
 const st=c?`<span class="pmok"><i></i>Compartida · código <b>${esc(ORG.code||"")}</b></span>`:`<span class="pmoff"><i></i>Solo en este dispositivo</span>`;
 const tot=recs.reduce((a,r)=>a+(+r.kg||0),0);
 b.innerHTML=`<div class="pmgrid">
 <article class="pmorg" style="--wc:var(--ac)"><div class="pmlogo">${logo}</div><div class="pmon"><p class="pmk">${esc(CFG.tp==="edu"?"Centro educativo":CFG.tp==="emp"?"Empresa u oficina":"Organización")}</p><h2>${esc(nm())}</h2>${st}</div>
  <dl class="pmn"><div><dt>Registros</dt><dd>${recs.length.toLocaleString("es-ES")}</dd></div><div><dt>Kilos</dt><dd>${fmt(tot)}</dd></div><div><dt>${esc(typeof GP!=="undefined"&&GP?GP:"Grupos")}</dt><dd>${(typeof CLASES!=="undefined"?CLASES.length:0)}</dd></div></dl>
  <div class="pmoa">${OT.map((t,i)=>`<button type="button" class="pmbtn" data-o="${i}">${ic(t[0])}<span>${esc(t[1])}</span></button>`).join("")}${swT?`<button type="button" class="pmbtn" data-sw="1">${ic(swT[0])}<span>${esc(swT[1])}</span></button>`:""}</div></article>
 <section class="pmtools"><h3>Herramientas</h3><div class="pmtl">${T.map((t,i)=>`<button type="button" class="pmt" data-k="${i}" style="--d:${i}">${ic(icmap[t[0]]||t[0])}<span>${esc(t[1])}</span></button>`).join("")}</div></section>
 ${L.length?`<section class="pmlinks"><h3>Informes y atajos</h3><ul>${L.map((a,i)=>`<li><button type="button" data-l="${i}" style="--d:${i}">${ic(a[0])}<span>${esc(a[1])}</span><i aria-hidden="true">→</i></button></li>`).join("")}</ul></section>`:""}
 <section class="pmabout"><h3>Sobre esta prueba</h3><p>Es la misma app con otra estructura y otro diseño. Usa tus mismos datos: lo que anotes aquí aparece también en la app de siempre.</p><a class="btn ghost" href="./">Volver a la app de siempre</a><p class="pmcr">Creado por Rostyslav Dariichuk y Julen Tello.</p></section>
 </div>`;
 const run=f=>{try{f()}catch(e){}};
 b.onclick=e=>{const k=e.target.closest("[data-k]"),l=e.target.closest("[data-l]"),o=e.target.closest("[data-o]"),s=e.target.closest("[data-sw]");
  if(k){vib(8);run(T[+k.dataset.k][2])}else if(l){vib(8);run(L[+l.dataset.l][2])}else if(o){vib(8);run(OT[+o.dataset.o][2])}else if(s&&swT){vib(8);const br=$("header .brand");try{openSpm(br||s)}catch(x){run(swT[2])}}}}

/* ---------- 6. Edificio: lo físico en un solo sitio ---------- */
function prEdificio(){const p2=$("#p2");if(!p2||$("#prhero"))return;
 const h=p2.querySelector("h1");if(h)h.textContent="Edificio";const sb=p2.querySelector(".sub");if(sb)sb.textContent="El mapa de cada planta, los contenedores con su QR, los avisos y los aparatos con su borrado de datos.";
 const A=[];
 if(typeof mapOpen==="function")A.push(["map","Mapa del edificio","Plantas, zonas y contenedores. Dibújalo o sube un boceto.",()=>mapOpen(),"var(--azul)"]);
 if(typeof mapOpen==="function"&&typeof m3Lib==="function")A.push(["cubo","Maqueta 3D","El edificio en volumen: gira, acerca y toca un contenedor.",()=>{mapOpen();setTimeout(()=>{const b=document.querySelector('#mp3s [data-v="3"]');if(b&&b.getAttribute("aria-checked")!=="true")b.click()},400)},"var(--lila,#B48CFF)"]);
 if(typeof openCfg==="function")A.push(["bins","Contenedores y QR","Añade contenedores, imprime sus etiquetas QR.",()=>openCfg(),"var(--verde)"]);
 if(typeof openScan==="function")A.push(["qr","Escanear un QR","Apunta a la etiqueta del contenedor y anota en dos toques.",()=>openScan("all"),"var(--amar)"]);
 if(typeof avOpen==="function"&&$("#hav"))A.push(["bell","Avisos","Contenedores llenos, rotos o mal separados.",()=>avOpen(),"var(--rojo)"]);
 const d=document.createElement("div");d.id="prhero";d.className="prhero";
 d.innerHTML=A.map((a,i)=>`<button type="button" class="prcard${i===0?" big":""}" data-a="${i}" style="--wc:${a[4]};--d:${i}"><span class="prci">${ic(a[0])}</span><b>${esc(a[1])}</b><small>${esc(a[2])}</small><i class="prgo" aria-hidden="true">→</i></button>`).join("");
 d.onclick=e=>{const b=e.target.closest("[data-a]");if(b){vib(8);try{A[+b.dataset.a][3]()}catch(x){}}};
 const st=p2.querySelector(".subtabs");
 const t=document.createElement("h2");t.className="prsec";t.innerHTML=`<span>Equipos y RAEE</span><small>Diagnóstico e inventario con borrado de datos</small>`;
 if(st){st.before(d);st.before(t)}else p2.append(d);
 const bas=document.createElement("p");bas.className="prbasic";bas.innerHTML=`Los equipos y el inventario RAEE son del modo avanzado. <button type="button" class="lnk">Activar el modo avanzado</button>`;
 bas.querySelector("button").onclick=()=>{try{advSet(true)}catch(e){}};t.after(bas)}

/* ---------- 7. Hoy: marcador grande del mes ---------- */
function prPulse(){const p1=$("#p1");if(!p1)return;let s=$("#prpulse");
 if(!s){s=document.createElement("div");s.id="prpulse";s.className="prpulse";const hh=p1.querySelector(".hhead");(hh||p1.firstChild)&&(hh?hh.after(s):p1.prepend(s))}
 const n=new Date(),M0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),D0=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
 const cur=recs.filter(r=>r.ts>=M0),kg=cur.reduce((a,r)=>a+(+r.kg||0),0),c2=cur.reduce((a,r)=>{try{return a+co2(r)}catch(e){return a}},0),hoy=recs.filter(r=>r.ts>=D0).length;
 const g=typeof goal!=="undefined"&&goal>0?goal:60,pc=Math.min(999,Math.round(kg/g*100));
 const by={};cur.forEach(r=>by[r.tipo]=(by[r.tipo]||0)+(+r.kg||0));const arr=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const PC={papel:"#3E9BFF",envases:"#FFD43B",vidrio:"#2BE38B",organico:"#E39A5B",pilas:"#FF4F6E",electronica:"#FF8A3D",toner:"#B48CFF",bombillas:"#FFF08A",quimicos:"#FF6BD5",resto:"#9FB0A7"};
 const mes=n.toLocaleDateString("es-ES",{month:"long"});
 s.innerHTML=`<div class="pp1"><p class="ppk">Llevamos en ${esc(mes)}</p><p class="ppbig"><b data-n="${kg}">0</b><span>kg</span></p>
 <div class="ppbar" role="img" aria-label="${pc} % del objetivo de ${g} kg">${arr.map(([t,v])=>`<i style="--c:${PC[t]||(T[t]&&T[t].c)||"#888"};--f:${Math.max(.6,v/Math.max(g,kg)*100)}"></i>`).join("")}<em style="--g:${Math.min(100,g/Math.max(g,kg)*100)}"></em></div>
 <p class="ppm"><b>${pc} %</b> del objetivo de ${fmt(g)} kg</p></div>
 <div class="pp2"><div><b data-n="${c2}">0</b><small>kg de CO2 evitados</small></div><div><b data-n="${hoy}" data-i="1">0</b><small>anotaciones hoy</small></div><div><b data-n="${cur.length}" data-i="1">0</b><small>este mes</small></div></div>`;
 s.querySelectorAll("[data-n]").forEach(e=>count(e,+e.dataset.n,!!e.dataset.i))}
function count(el,to,int){const f=v=>int?Math.round(v).toLocaleString("es-ES"):fmt(Math.round(v*10)/10);
 if(reduce()){el.textContent=f(to);return}const t0=performance.now(),d=1100;
 const st=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,4);el.textContent=f(to*e);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
function fmt(v){try{return (Math.round(v*10)/10).toLocaleString("es-ES",{maximumFractionDigits:1})}catch(e){return String(v)}}

/* ---------- 8. Navegación: enganche con go() ---------- */
const g0=go;go=function(i,f){const r=g0(i,f);
 requestAnimationFrame(prInd);setTimeout(prInd,60);setTimeout(prInd,450);
 H.dataset.prt=i;
 if(i===4)prMando();if(i===0)prPulse();
 return r};
/* En modo sencillo la app principal saca al usuario de Equipos; aquí Edificio sigue abierto (el mapa y los contenedores son esenciales) */
if(typeof advApply==="function"){const a0=advApply;advApply=function(){const c=curTab;const r=a0.apply(this,arguments);if(c===2&&curTab!==2)go(2);return r}}
/* Cuando cambian los datos, se repinta el marcador */
if(typeof home==="function"){const h0=home;home=function(){const r=h0.apply(this,arguments);try{if(curTab===0)prPulse()}catch(e){}return r}}

prEdificio();prPulse();
{const h4=$("#h4p");if(h4)h4.textContent="Cifras"}H.dataset.prt=typeof curTab=="number"?curTab:0;
{const i=HID.indexOf(location.hash.slice(1));if(i===4)go(4)}
requestAnimationFrame(()=>requestAnimationFrame(prInd));setTimeout(prInd,600);

/* ---------- 9. Fondo animado: corrientes de colores de contenedor ---------- */
(function bg(){const old=$("#rain");if(old)old.style.display="none";
 const cv=document.createElement("canvas");cv.id="prbg";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);
 const x=cv.getContext("2d");const COL=["#3E9BFF","#FFD43B","#2BE38B","#FF8F4C","#FF4F6E","#B48CFF"];
 let W=0,Hh=0,DPR=1,P=[],mx=-9e3,my=-9e3,t=0,raf=0,last=0;
 function size(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;Hh=innerHeight;cv.width=W*DPR;cv.height=Hh*DPR;cv.style.width=W+"px";cv.style.height=Hh+"px";x.setTransform(DPR,0,0,DPR,0,0);
  const n=Math.round(Math.min(260,W*Hh/6500));P=[];for(let i=0;i<n;i++)P.push(np(true));x.fillStyle="#07110D";x.fillRect(0,0,W,Hh)}
 function np(any){return{x:Math.random()*W,y:any?Math.random()*Hh:Hh+10,c:COL[(Math.random()*COL.length)|0],l:60+Math.random()*220,a:0,s:.5+Math.random()*1.1,w:.6+Math.random()*1.6}}
 /* campo de flujo suave: suma de senos que cambia despacio */
 const ang=(px,py)=>Math.sin(px*.0021+t*.00025)*1.6+Math.cos(py*.0027-t*.0002)*1.4+Math.sin((px+py)*.0011+t*.0001);
 function frame(now){raf=requestAnimationFrame(frame);if(document.hidden)return;if(now-last<28)return;last=now;t=now;
  x.globalCompositeOperation="source-over";x.fillStyle="rgba(7,17,13,0.075)";x.fillRect(0,0,W,Hh);
  x.globalCompositeOperation="lighter";x.lineCap="round";
  for(const p of P){let a=ang(p.x,p.y)-Math.PI/2;const dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;
   if(d2<26000){a+=1.6*(1-d2/26000)}
   const nx=p.x+Math.cos(a)*p.s*2.2,ny=p.y+Math.sin(a)*p.s*2.2-.35;
   p.a=Math.min(1,p.a+.03);x.strokeStyle=p.c;x.globalAlpha=.16*p.a*Math.min(1,p.l/40);x.lineWidth=p.w;
   x.beginPath();x.moveTo(p.x,p.y);x.lineTo(nx,ny);x.stroke();p.x=nx;p.y=ny;p.l--;
   if(p.l<0||p.x<-20||p.x>W+20||p.y<-20||p.y>Hh+20)Object.assign(p,np(Math.random()<.7))}
  x.globalAlpha=1}
 size();addEventListener("resize",size);
 addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY},{passive:true});
 addEventListener("pointerleave",()=>{mx=my=-9e3});
 const run=()=>{cancelAnimationFrame(raf);if(reduce()){x.fillStyle="#07110D";x.fillRect(0,0,W,Hh);/* una pasada quieta */for(let k=0;k<60;k++)frame(performance.now()+k*40);cancelAnimationFrame(raf);return}raf=requestAnimationFrame(frame)};
 run();new MutationObserver(run).observe(H,{attributes:true,attributeFilter:["data-calm"]})})();

/* ---------- 10. Atajo de teclado «/» para buscar ---------- */
addEventListener("keydown",e=>{if(e.key==="/"&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$("#prq")&&$("#prq").click()}});
})();
