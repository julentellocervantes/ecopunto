/* =====================================================================
   v11.2 · Menús del móvil y la tableta (pantallas de menos de 900 px).
   - Cada contenedor de la barra inferior lleva dibujado lo que abre
     (casa, más, portátil, barras), para reconocerlo sin leer.
   - Quinto botón «Más»: una hoja que sube desde abajo con todo lo que
     antes estaba en la cabecera (Ajustes, Modo pantalla) y lo que estaba
     escondido (buscar, mapa, cambiar de organización, tutorial, atajos).
     Se cierra tocando fuera, arrastrándola hacia abajo, con Escape o con
     el botón Atrás del móvil.
   - La cabecera del móvil se queda con el logo y la campana de avisos.
   ===================================================================== */
Object.assign(SIC,{
 mvsearch:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
 mvtv:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
 mvgear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 mvswap:'<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
 mvx:'<path d="M6 6l12 12M18 6 6 18"/>',
 mvgo:'<path d="M9 5l7 7-7 7"/>'});

const MV_MQ=matchMedia("(max-width:899px)");
/* Dibujos dentro de cada contenedor de la barra: [Inicio, Anotar, Equipos, Balance, Más] */
const MV_GL=["M10 25.2 15 20.6l5 4.6M11.6 23.8V30h6.8v-6.2","M15 20v9.4M10.3 24.7h9.4","M10.2 20.6h9.6v6.2h-9.6zM8.6 29.6h12.8","M11 30v-3.6M15 30v-8.4M19 30v-5.8","M10.6 25h.01M15 25h.01M19.4 25h.01"];
const MV_BIN=(c,g)=>`<svg class="bin" viewBox="0 0 30 36" style="--b:${c}" aria-hidden="true"><rect class="tr" x="11" y="3" width="8" height="8" rx="1"/><path class="bd" d="M5 14h20l-2 19.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 7 33.5z"/><path class="gl" d="${g}"/><rect class="lid" x="3" y="8" width="24" height="5" rx="1.5"/></svg>`;

(function mvInit(){
 /* Dibujo en cada contenedor (también en la barra lateral del escritorio) */
 $$(".nv [data-t]").forEach(b=>{const p=b.querySelector(".bin .rb"),g=MV_GL[+b.dataset.t];if(p&&g){p.setAttribute("d",g);p.setAttribute("class","gl")}});
 /* Botón «Más» */
 const tb=$(".tabbar");if(!tb||$("#tbmas"))return;
 const m=document.createElement("button");m.type="button";m.id="tbmas";m.className="tbmas";m.setAttribute("aria-haspopup","dialog");m.setAttribute("aria-expanded","false");
 m.innerHTML=MV_BIN("var(--mvmas,#6E716C)",MV_GL[4])+"<span>Más</span><i class=\"mvdot\" hidden aria-hidden=\"true\"></i>";
 m.onclick=()=>{vib(8);MV.o?mvClose():mvOpen()};tb.appendChild(m);
 /* El punto rojo de «Más» copia el de la campana cuando hay avisos nuevos */
 const hav=$("#hav");if(hav){const sync=()=>{const d=m.querySelector(".mvdot");d.hidden=!hav.classList.contains("new")||!!hav.offsetParent};sync();new MutationObserver(sync).observe(hav,{attributes:true,attributeFilter:["class"]});MV_MQ.addEventListener("change",sync)}
})();

/* El tutorial señala «Más» en el móvil, donde Ajustes ya no está en la cabecera */
(function(){if(typeof TOUR==="undefined")return;const s=TOUR.find(x=>x.s==="#st");if(!s)return;const d0=s.d,t0=s.t;
 Object.defineProperty(s,"s",{get(){return MV_MQ.matches?"#tbmas":"#st"}});
 Object.defineProperty(s,"t",{get(){return MV_MQ.matches?"Más":t0}});
 Object.defineProperty(s,"d",{get(){return MV_MQ.matches?"Ajustes, modo pantalla, mapa del edificio, buscar, cambiar de organización y el tutorial están aquí.":d0}})})();

const MV={o:null,back:null};
function mvTiles(){const T=[];
 T.push(["qr","Escanear",()=>{tab(0);setTimeout(()=>{const b=$("#qsc");b&&b.click()},220)}]);
 T.push(["mvsearch","Buscar",()=>v9Pal()]);
 if($("#hav"))T.push(["bell","Avisos",()=>avOpen(),"av"]);
 if(typeof mapOpen==="function")T.push(["map","Mapa del edificio",()=>mapOpen()]);
 if(typeof kioOpen==="function"&&(typeof advOn!=="function"||advOn()))T.push(["mvtv","Modo pantalla",kioOpen]);
 T.push(["mvgear","Ajustes",()=>openSheet()]);
 T.push(["mvswap","Cambiar de organización",()=>{const b=$("header .brand");if(b)openSpm(b)}]);
 if(typeof tourStart==="function")T.push(["help","Tutorial",tourStart]);
 return T}
/* Atajos: las acciones de la búsqueda (Ctrl+K) que no están ya en los botones ni en la barra */
function mvLinks(){if(typeof v9Acts!=="function")return[];const skip=new Set(["Inicio","Anotar una recogida","Equipos e inventario","Balance","Avisos","Ajustes","Escanear QR o código de barras","Modo pantalla","Mapa del edificio","Ver el tutorial"]);
 const ic={"Liga y retos":"trophy","Informe PDF":"doc","Indicadores ESG (GRI 306)":"leaf","Resumen semanal para compartir":"share","Diploma del mes":"medal","Recogidas al calendario":"cal","Página pública de impacto":"globe","Copia de seguridad e importar CSV":"save","Informe anual PDF":"doc"};
 return v9Acts().filter(a=>!skip.has(a[0])).map(a=>[ic[a[0]]||"cmd",a[0],a[2]])}

function mvOpen(){if(MV.o)return;try{closeSpm()}catch(e){}
 const T=mvTiles(),L=mvLinks(),nm=(typeof cloud==="function"&&cloud()?ORG.name:CFG.nombre)||"";
 const hav=$("#hav"),avn=hav&&hav.classList.contains("has")?(hav.querySelector(".avn")||{}).textContent:"";
 const o=document.createElement("div");o.className="mvov";o.innerHTML=`<div class="mvsh" role="dialog" aria-modal="true" aria-labelledby="mvt">
 <div class="mvgr" aria-hidden="true"><i></i></div>
 <div class="mvhd"><div><h2 id="mvt">Más</h2>${nm?`<p class="mvorg">${esc(nm)}</p>`:""}</div><button type="button" class="mvx" aria-label="Cerrar">${xic("mvx")}</button></div>
 <div class="mvbody"><div class="mvtl">${T.map((t,i)=>`<button type="button" class="mvt" data-k="${i}" style="--d:${i}">${xic(t[0])}<span>${esc(t[1])}</span>${t[3]==="av"&&avn&&avn!=="0"?`<b class="mvbg">${esc(avn)}</b>`:""}</button>`).join("")}</div>
 ${L.length?`<h3 class="mvh3">Atajos</h3><ul class="mvls">${L.map((a,i)=>`<li><button type="button" data-l="${i}" style="--d:${i+T.length}">${xic(a[0])}<span>${esc(a[1])}</span>${xic("mvgo")}</button></li>`).join("")}</ul>`:""}
 <p class="mvcr">Creado por Rostyslav Dariichuk y Julen Tello.</p></div></div>`;
 document.body.appendChild(o);MV.o=o;MV.back=document.activeElement;$("#app").inert=true;root.classList.add("mvon");
 const mb=$("#tbmas");if(mb){mb.setAttribute("aria-expanded","true");mb.classList.add("on")}
 const run=f=>{mvClose(true);setTimeout(()=>{try{f()}catch(e){}},calm?0:200)};
 o.addEventListener("click",e=>{if(e.target===o){mvClose();return}const x=e.target.closest(".mvx");if(x){mvClose();return}
  const t=e.target.closest("[data-k]");if(t){vib(8);run(T[+t.dataset.k][2]);return}const l=e.target.closest("[data-l]");if(l){vib(8);run(L[+l.dataset.l][2])}});
 o.addEventListener("keydown",mvKey);
 mvDrag(o.querySelector(".mvsh"));
 try{history.pushState(Object.assign({},history.state,{mv:1}),"")}catch(e){}
 requestAnimationFrame(()=>{o.classList.add("on");const f=o.querySelector(".mvt");f&&f.focus({preventScroll:true})})}

function mvClose(keepFocus,fromPop){const o=MV.o;if(!o)return;MV.o=null;o.classList.remove("on");o.classList.add("out");
 $("#app").inert=!!($(".v9pal")||$(".mpdlg"));root.classList.remove("mvon");
 const mb=$("#tbmas");if(mb){mb.setAttribute("aria-expanded","false");mb.classList.remove("on")}
 setTimeout(()=>o.remove(),calm?0:320);
 if(!fromPop&&history.state&&history.state.mv){MV.skip=true;try{history.back()}catch(e){MV.skip=false}}
 if(!keepFocus&&MV.back&&MV.back.isConnected)MV.back.focus({preventScroll:true})}

function mvKey(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();mvClose();return}
 if(e.key==="Tab"){const F=[...MV.o.querySelectorAll("button")];const a=F[0],z=F[F.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}

/* Arrastrar la hoja hacia abajo para cerrarla (desde el asa, la cabecera o cuando la lista está arriba del todo) */
function mvDrag(sh){let y0=0,t0=0,dy=0,on=false;const body=sh.querySelector(".mvbody");
 sh.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const inBody=e.target.closest(".mvbody");if(inBody&&body.scrollTop>0)return;y0=e.touches[0].clientY;t0=Date.now();dy=0;on=true},{passive:true});
 sh.addEventListener("touchmove",e=>{if(!on)return;dy=e.touches[0].clientY-y0;if(dy<=0){sh.style.transform="";return}if(e.cancelable)e.preventDefault();sh.classList.add("drag");sh.style.transform=`translateY(${dy}px)`;MV.o&&MV.o.style.setProperty("--k",Math.max(0,1-dy/400))},{passive:false});
 const end=()=>{if(!on)return;on=false;sh.classList.remove("drag");const v=dy/Math.max(1,Date.now()-t0);if(dy>110||(dy>30&&v>.5)){sh.style.transform=`translateY(${Math.max(dy,0)}px)`;mvClose()}else{sh.style.transform="";MV.o&&MV.o.style.removeProperty("--k")}};
 sh.addEventListener("touchend",end,{passive:true});sh.addEventListener("touchcancel",end,{passive:true})}

/* Botón Atrás del móvil: cierra la hoja sin cambiar de pestaña */
(function(){const g0=go;go=function(i,f){if(MV.skip){MV.skip=false;return}if(MV.o){mvClose(false,true);return}return g0(i,f)}})();
/* Al pasar a escritorio con la hoja abierta, se cierra */
MV_MQ.addEventListener("change",e=>{if(!e.matches&&MV.o)mvClose(true)});
