/* EcoPunto · web: los objetos en 3D que giran (web/giro/*.webp, hechos con scripts/objetos3d.js).
   <i class="gi" data-g="movil">: 24 dibujos del mismo objeto, uno cada 15 grados. Gira según se baja por la página
   y, al pasar el ratón o tocarlo, da una vuelta entera. Cada lámina se pide cuando falta poco para verla.
   .via: el camión que recorre el pie de página. Con «reducir movimiento» se quedan quietos. */
(function(){
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches,N=24,base=(document.currentScript.src||"").replace(/giro\.js.*$/,"");
 const el=[...document.querySelectorAll(".gi")],via=document.querySelector(".via"),cerca=new Set();let raf=0;
 const pon=(e,f)=>{f=((Math.round(f)%N)+N)%N;if(e._f===f)return;e._f=f;e.style.backgroundPosition=(f%6)*20+"% "+(f/6|0)*100/3+"%"};
 const carga=e=>{if(e._ok)return;e._ok=1;const u=base+"giro/"+e.dataset.g+".webp",im=new Image();im.onload=()=>{e.style.backgroundImage=`url("${u}")`;e.classList.add("ya")};im.src=u};
 const pinta=()=>{raf=0;const H=innerHeight;let sigue=false;
  cerca.forEach(e=>{const r=e.getBoundingClientRect();let v=0;if(e._t){const q=Math.min(1,(performance.now()-e._t)/900);v=N*(1-Math.pow(1-q,3));if(q<1)sigue=true;else e._t=0}
   pon(e,((r.top+r.height/2)/H-.5)*-22+v)});
  if(via){const r=via.getBoundingClientRect(),q=Math.min(1,Math.max(0,(H-r.top)/Math.max(1,Math.min(H,r.height+via.parentElement.offsetHeight))));via.style.setProperty("--q",q.toFixed(4))}
  if(sigue)pide()};
 const pide=()=>{if(!raf)raf=requestAnimationFrame(pinta)};
 if(!("IntersectionObserver" in window)){el.forEach(carga);return}
 const io=new IntersectionObserver(es=>{es.forEach(({target:e,isIntersecting:s})=>{if(s){carga(e);cerca.add(e)}else cerca.delete(e)});if(!RM)pide()},{rootMargin:"500px 300px"});
 el.forEach(e=>io.observe(e));
 if(RM)return;
 el.forEach(e=>{const da=()=>{if(!e._t){e._t=performance.now();pide()}};e.addEventListener("pointerenter",ev=>{if(ev.pointerType==="mouse")da()});e.addEventListener("click",da)});
 addEventListener("scroll",pide,{passive:true});addEventListener("resize",pide);pide();
})();
