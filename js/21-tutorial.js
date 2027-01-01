/* =====================================================================
   v8 · Tutorial interactivo la primera vez: ilumina cada parte de la app
   y explica para qué sirve. Se puede saltar (Escape), moverse con las
   flechas y volver a verlo desde Ajustes.
   ===================================================================== */
const TOUR=[
 {t:"Bienvenida a EcoPunto",d:"En un minuto te enseñamos lo importante. Puedes saltarlo cuando quieras."},
 {s:'#wg>[data-w="quick"]',t:"Anota cada recogida",d:"Cuando vacíes un contenedor: qué era y cuántos kilos. Un toque en Guardar y listo."},
 {s:'#wg>[data-w="find"]',t:"¿Dónde va cada cosa?",d:"Escribe un residuo, hazle una foto o escanea su código de barras y te dice a qué contenedor va."},
 {s:()=>matchMedia("(min-width:900px)").matches?".side .nv":".tabbar",t:"Las secciones",d:"Anotar tiene el formulario completo. En Carpeta está lo que os pueden pedir en una inspección, con los informes y los gestores. En Balance, cómo va cada mes."},
 {s:"#hav",t:"Avisos",d:"Aquí verás lo que toca: contenedores por vaciar, plazos y lo que le falta a la carpeta. Puedes activar las notificaciones."},
 {s:"#st",t:"Ajustes",d:"Organización, contenedores con QR, mapa del edificio, sedes, retos, idioma y tamaño del texto."},
 {s:()=>matchMedia("(min-width:900px)").matches?"aside .brand":"header .brand",t:"Tu organización",d:"Toca el logo para cambiar de organización o crear otra. ¡Ya está! Puedes repetir este tutorial desde Ajustes."}];
let TOUR_I=-1,TOUR_EL=null,TOUR_BACK=null;
/* v50 · Quien entra con el código del equipo viene a anotar: le bastan la bienvenida, «Anota», «¿Dónde va?» y las secciones.
   Los pasos de puesta en marcha (avisos, ajustes, organización) son de quien lleva la organización. */
const esEquipo=()=>typeof cloud==="function"&&!!cloud()&&!ORG.is_admin&&ORG.role!=="direccion";
let TOUR_P=TOUR;
function tourTarget(st){if(!st.s)return null;const s=typeof st.s==="function"?st.s():st.s,e=$(s);if(!e||e.hidden||(e.checkVisibility&&!e.checkVisibility()))return null;const r=e.getBoundingClientRect();return r.width&&r.height?e:null}
function tourStart(){if(TOUR_EL)return;tab(0);TOUR_P=esEquipo()?TOUR.slice(0,4):TOUR;TOUR_BACK=document.activeElement;const o=document.createElement("div");o.className="tour";o.innerHTML=`<div class="thole" aria-hidden="true"></div><div class="tcard" role="dialog" aria-modal="true" aria-labelledby="tct" aria-describedby="tcd"><h2 id="tct" tabindex="-1"></h2><p id="tcd"></p><div class="tnav"><div class="tdots" aria-hidden="true">${TOUR_P.map(()=>"<i></i>").join("")}</div><button type="button" class="tskip">Saltar</button><button type="button" class="tpv">Atrás</button><button type="button" class="tnx">Siguiente</button></div></div>`;
 document.body.appendChild(o);TOUR_EL=o;o.querySelector(".tskip").onclick=tourFin;o.querySelector(".tpv").onclick=()=>tourGo(TOUR_I-1,-1);o.querySelector(".tnx").onclick=()=>TOUR_I>=TOUR_P.length-1?tourFin():tourGo(TOUR_I+1);
 document.addEventListener("keydown",tourKey,true);document.addEventListener("click",tourFuera,true);window.addEventListener("resize",tourPlace);
 /* Se recoloca mientras la pantalla se desplaza y cuando la tarjeta crece al traducirse: antes se medía una vez, a medio camino, y en un móvil lento la tarjeta quedaba fuera de la pantalla */
 document.addEventListener("scroll",tourPlace,true);if(window.ResizeObserver)new ResizeObserver(tourPlace).observe(o.querySelector(".tcard"));tourGo(0)}
/* v50 · Al acabar, arriba: ahí están los primeros pasos. Y si durante el recorrido se toca el menú, se va a lo que se ha tocado y el tutorial se cierra */
function tourFin(){tourEnd();$("#main").scrollTo({top:0,behavior:calm?"auto":"smooth"})}
function tourFuera(e){if(TOUR_EL&&!e.target.closest(".tour,#main"))tourEnd()}
function tourKey(e){if(!TOUR_EL)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();tourFin();return}
 if(e.key==="ArrowRight"&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();TOUR_I>=TOUR_P.length-1?tourFin():tourGo(TOUR_I+1);return}if(e.key==="ArrowLeft"){e.preventDefault();tourGo(TOUR_I-1,-1);return}
 if(e.key==="Tab"){const f=[...TOUR_EL.querySelectorAll("button")].filter(b=>!b.hidden);const i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}}
function tourGo(i,dir){if(!TOUR_EL||i<0||i>=TOUR_P.length)return;dir=dir||(i>=TOUR_I?1:-1);TOUR_I=i;let st=TOUR_P[i],el=tourTarget(st);if(st.s&&!el){const n=i+dir;if(n>0&&n<TOUR_P.length)return tourGo(n,dir)}
 if(el)el.scrollIntoView({block:"nearest",behavior:calm?"auto":"smooth"});
 const c=TOUR_EL.querySelector(".tcard");c.querySelector("#tct").textContent=st.t;c.querySelector("#tcd").textContent=st.d;
 TOUR_EL.querySelectorAll(".tdots i").forEach((d,k)=>d.classList.toggle("on",k===i));c.querySelector(".tpv").hidden=i===0;c.querySelector(".tnx").textContent=i===TOUR_P.length-1?"Empezar":"Siguiente";c.querySelector(".tskip").hidden=i===TOUR_P.length-1;
 setTimeout(tourPlace,calm?0:260);c.querySelector("#tct").focus({preventScroll:true});
}
function tourPlace(){if(!TOUR_EL)return;const st=TOUR_P[TOUR_I],el=tourTarget(st),h=TOUR_EL.querySelector(".thole"),c=TOUR_EL.querySelector(".tcard"),vw=innerWidth,vh=innerHeight,cw=c.offsetWidth,ch=c.offsetHeight,tb=$(".tabbar"),bt=tb&&tb.getBoundingClientRect(),vc=bt&&bt.height&&bt.top>ch+24?bt.top:vh/* la tarjeta no tapa el menú de abajo */;
 if(!el){Object.assign(h.style,{left:vw/2+"px",top:vh/2+"px",width:"0px",height:"0px",opacity:"1"});c.style.left=Math.max(12,(vw-cw)/2)+"px";c.style.top=Math.max(12,(vh-ch)/2)+"px";return}
 const r=el.getBoundingClientRect(),p=8,top=Math.max(4,r.top-p),left=Math.max(4,r.left-p),bot=Math.min(vh-4,r.bottom+p),right=Math.min(vw-4,r.right+p);
 Object.assign(h.style,{left:left+"px",top:top+"px",width:(right-left)+"px",height:(bot-top)+"px",opacity:"1"});
 let y=bot+14,x=Math.min(vw-cw-12,Math.max(12,left));if(y+ch>vc-12)y=top-ch-14;if(y<12){/* no cabe arriba ni abajo: al lado o centrada */if(right+14+cw<vw){x=right+14;y=Math.max(12,Math.min(vh-ch-12,top))}else if(left-14-cw>0){x=left-14-cw;y=Math.max(12,Math.min(vh-ch-12,top))}else{y=vc-ch-12;x=Math.max(12,(vw-cw)/2)}}
 c.style.left=x+"px";c.style.top=Math.max(12,Math.min(vc-ch-12,y))+"px"}
function tourEnd(){if(!TOUR_EL)return;TOUR_EL.remove();TOUR_EL=null;TOUR_I=-1;document.removeEventListener("keydown",tourKey,true);document.removeEventListener("click",tourFuera,true);document.removeEventListener("scroll",tourPlace,true);window.removeEventListener("resize",tourPlace);try{localStorage.setItem("ep_tour","1")}catch(e){}
 const b=TOUR_BACK;TOUR_BACK=null;if(b&&b.isConnected)b.focus({preventScroll:true})}
/* Primera vez: cuando la app está a la vista (sin bienvenida, asistente ni ventanas abiertas) */
(function(){let n=0;const seen=()=>{try{return !!localStorage.getItem("ep_tour")}catch(e){return true}};if(seen())return;
 const t=setInterval(()=>{n++;if(n>240||seen()){clearInterval(t);return}const ready=!$("#app").inert&&!$("#intro")&&!(typeof wl!=="undefined"&&wl.isConnected)&&(!$("#onb")||$("#onb").hidden)&&!$(".mpdlg")&&$("#sheet").hidden&&$("#ql").hidden&&curTab===0;
  if(ready){clearInterval(t);setTimeout(()=>{if(!seen()&&!$("#app").inert)tourStart()},700)}},1000)})();
/* Fila en Ajustes */
{const os3=openSheet;openSheet=function(){os3.apply(this,arguments);if($("#stour"))return;const tl=$("#stl");if(!tl)return;const b=document.createElement("button");b.type="button";b.id="stour";b.className="srow";
 b.innerHTML=`<span class="sri">${sico("help")}</span><span class="srt"><b>Ver el tutorial</b><small>Un recorrido rápido por la app</small></span><span class="srch" aria-hidden="true">›</span>`;b.onclick=()=>{closeSheet();setTimeout(tourStart,250)};tl.appendChild(b)};stb.onclick=openSheet}
