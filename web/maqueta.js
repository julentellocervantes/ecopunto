/* EcoPunto · web: la maqueta 3D de la app, de verdad, para girarla y ampliarla.
   Usa el mismo modelo que la app (js/25a-maqueta3d.js) con un edificio de oficinas de ejemplo.
   Solo se descarga three.js cuando la sección se acerca a la pantalla. */
var calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
var T={papel:{n:"Papel y cartón",c:"#1F5FAF"},envases:{n:"Envases y plásticos",c:"#F2C21F"},vidrio:{n:"Vidrio",c:"#2B8150"},organico:{n:"Orgánico",c:"#7B4A26"},
 pilas:{n:"Pilas y baterías",c:"#C23A2C"},electronica:{n:"Electrónica (RAEE)",c:"#D9711C"},resto:{n:"Resto",c:"#5E6366"}};
function zoneHue(z){if(!z)return null;return{"Oficinas":210,"Zonas comunes":95,"Servicios":40,"Almacén":285}[z]??null}
function binSt(b){return{s:b.st}}
var MAP=(function(){let n=0;const id=()=>"w"+(n++),r=(x,y,w,h,nm,z)=>({id:id(),x,y,w,h,n:nm,z,g:""}),b=(x,y,t,nm,st,sala)=>({id:id(),x,y,t,n:nm,st,sala});
 const p0={id:id(),n:"Planta baja",W:48,H:30,rs:[r(0,0,12,12,"Despacho 1","Oficinas"),r(12,0,12,12,"Despacho 2","Oficinas"),r(24,0,12,12,"Despacho 3","Oficinas"),r(36,0,12,12,"Despacho 4","Oficinas"),
  r(0,12,48,6,"Pasillo",""),r(0,18,12,12,"Reuniones","Oficinas"),r(12,18,12,12,"Office y cocina","Zonas comunes"),r(24,18,12,12,"Aseos","Servicios"),r(36,18,12,12,"Almacén","Almacén")],
  it:[b(5,6,"papel","C1","ok","Despacho 1"),b(17,5,"envases","C2","ok","Despacho 2"),b(29,6,"vidrio","C3","soon","Despacho 3"),b(20,15,"resto","C4","due","Pasillo"),
   b(15.5,24,"organico","C5","due","Office y cocina"),b(19,22,"envases","C6","ok","Office y cocina"),b(41,24,"pilas","C7","due","Almacén"),b(5,24,"papel","C8","ok","Reuniones"),b(44,24,"electronica","C9","soon","Almacén")]};
 const p1={id:id(),n:"Planta 1",W:48,H:30,rs:[r(0,0,30,30,"Zona de trabajo","Oficinas"),r(30,0,18,10,"Reuniones","Oficinas"),r(30,10,18,8,"Office","Zonas comunes"),r(30,18,9,6,"Aseos","Servicios"),r(39,18,9,6,"Almacén","Almacén"),r(30,24,18,6,"Recepción","Zonas comunes")],
  it:[b(8,8,"papel","P1","ok","Zona de trabajo"),b(22,9,"envases","P2","soon","Zona de trabajo"),b(15,22,"papel","P3","ok","Zona de trabajo"),b(36,14,"organico","P4","due","Office"),b(42,14,"envases","P5","ok","Office"),b(43,21,"pilas","P6","ok","Almacén")]};
 return{v:1,pl:[p0,p1]}})();

/* los contenedores de la maqueta, uno por residuo (js/contenedores3d.js) */
var m3Mas=()=>trae3("objetos3d","contenedores3d");
(function(){const host=document.getElementById("m3live");if(!host)return;
 const ST={ok:"Al día",soon:"Pronto",due:"Toca vaciar"},tr=s=>typeof i18nStr==="function"?i18nStr(s):s;
 const ok=(()=>{try{const c=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){return false}})();
 if(!ok)return;/* sin WebGL se queda la captura */
 let V=null,started=false;
 const start=()=>{if(started)return;started=true;host.classList.add("loading");
  m3Con().then(L=>{const stage=host.querySelector(".m3-stage");
   V=m3View(L,stage,{interactive:true,auto:true,onPick:(bn,fi)=>pick(bn,fi)});V.floor(0,true);if(!calm)V.anim();
   host.classList.remove("loading");host.classList.add("on");
   /* Rueda: amplía solo cuando la persona ya está usando la maqueta, para no secuestrar el scroll de la página */
   stage.addEventListener("wheel",e=>{if(!host.classList.contains("act"))e.stopPropagation()},{capture:true});
   stage.addEventListener("pointerdown",()=>host.classList.add("act"));
   document.addEventListener("pointerdown",e=>{if(!host.contains(e.target))host.classList.remove("act")});
   const cv=stage.querySelector("canvas");if(cv&&matchMedia("(pointer:coarse)").matches)cv.style.touchAction="pan-y"})
  .catch(()=>{host.classList.remove("loading");started=false})};
 if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();start()}},{rootMargin:"300px"});io.observe(host)}else start();
 /* Plantas, ampliar y la ficha del contenedor */
 const fl=host.querySelector(".m3-floors"),card=host.querySelector(".m3-card");
 const setF=(k)=>{if(!V)return;fl.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.f===String(k))));V.idle=performance.now();
  if(k==="all"){V.all=true;V.floor(V.fi)}else{V.all=false;V.floor(+k)}card.hidden=true;V.pick(null)};
 fl.addEventListener("click",e=>{const b=e.target.closest("button");if(b)setF(b.dataset.f)});
 host.querySelector(".m3-zoom").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!V)return;V.idle=performance.now();
  if(b.dataset.z==="r"){V.goal.az=.62;V.goal.po=.92;V.frame();return}V.goal.d=Math.max(8,Math.min(260,V.goal.d*(b.dataset.z==="+"?.78:1.28)))});
 function pick(bn){if(!V)return;V.pick(bn?bn.id:null);if(!bn){card.hidden=true;return}
  card.hidden=false;card.style.setProperty("--c",T[bn.t].c);card.querySelector("b").textContent=bn.n+" · "+tr(T[bn.t].n);
  card.querySelector("span").textContent=tr(bn.sala);const s=card.querySelector("em");s.textContent=tr(ST[bn.st]);s.dataset.s=bn.st}
})();
