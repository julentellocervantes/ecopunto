/* EcoPunto · web: los objetos en 3D, cada uno con su movimiento.
   <i class="gi" data-g="movil">: web/giro/*.webp, 24 dibujos (scripts/imagen3d/vida.js, GIROV): el móvil escanea, la báscula pesa,
   el calendario pasa de hoja… Lo hace al aparecer, cada seis segundos mientras se ve, y al pasar el ratón o tocarlo.
   .o3: los pequeños de tablas y listas hacen lo suyo (js/vida3d.js) al aparecer, de uno en uno, y al señalarlos.
   .via: el camión que recorre el pie de página; cada contenedor se mueve cuando llega a él. Con «reducir movimiento», quietos. */
(function(){
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches,N=24,base=(document.currentScript.src||"").replace(/giro\.js.*$/,""),DURA={tres:3200,trofeo:3200,ciudad:3000,movil:2600,portatil:2800};
 const el=[...document.querySelectorAll(".gi")],via=document.querySelector(".via"),viaC=via?[...via.querySelectorAll(".o3")]:[],o3=[...document.querySelectorAll(".o3")].filter(e=>!viaC.includes(e)),ve=new Set();let raf=0;
 const pon=(e,f)=>{if(e._f===f)return;e._f=f;e.style.backgroundPosition=(f%6)*20+"% "+(f/6|0)*100/3+"%"};
 const carga=e=>{if(e._ok)return;e._ok=1;const u=base+"giro/"+e.dataset.g+".webp",im=new Image();im.onload=()=>{e.style.backgroundImage=`url("${u}")`;e.classList.add("ya");e._ya=1;if(ve.has(e))da(e,350)};im.src=u};
 const da=(e,d=0)=>{if(RM||!e._ya||e._t)return;e._t=performance.now()+d;pide()};
 const pinta=t=>{raf=0;let sigue=false;
  el.forEach(e=>{if(!e._t)return;const q=(t-e._t)/(DURA[e.dataset.g]||2200);if(q>=1){e._t=0;e._u=t;pon(e,0)}else{sigue=true;pon(e,Math.max(0,Math.floor(q*N)))}});
  if(via){const H=innerHeight,r=via.getBoundingClientRect(),q=Math.min(1,Math.max(0,(H-r.top)/Math.max(1,Math.min(H,r.height+via.parentElement.offsetHeight))));via.style.setProperty("--q",q.toFixed(4));
   if(r.top<H&&r.bottom>0){const m=via.querySelector("b").getBoundingClientRect(),x=m.left+m.width*.5;viaC.forEach(e=>{const c=e.getBoundingClientRect(),d=c.left+c.width/2<x;if(e._d!==undefined&&e._d!==d)VIDA3.da(e);e._d=d})}}
  if(sigue)pide()};
 const pide=()=>{if(!raf)raf=requestAnimationFrame(pinta)};
 if(!("IntersectionObserver" in window)){el.forEach(carga);return}
 const io=new IntersectionObserver(es=>es.forEach(({target:e,isIntersecting:s})=>{if(s){carga(e);io.unobserve(e)}}),{rootMargin:"500px 300px"});el.forEach(e=>io.observe(e));
 if(RM)return;
 const vi=new IntersectionObserver(es=>es.forEach(({target:e,isIntersecting:s})=>{if(s){ve.add(e);da(e,200)}else ve.delete(e)}),{threshold:.6});el.forEach(e=>vi.observe(e));
 setInterval(()=>{if(document.hidden)return;const t=performance.now();ve.forEach(e=>{if(e._u&&t-e._u>4000)da(e)})},1500);
 el.forEach(e=>{e.addEventListener("pointerenter",v=>{if(v.pointerType==="mouse")da(e)});e.addEventListener("click",()=>da(e))});
 /* los pequeños, en fila: el siguiente empieza un poco después */
 const cola=[];let va=0;const sig=()=>{const e=cola.shift();if(!e){va=0;return}va=1;if(e._ve)VIDA3.da(e);setTimeout(sig,e._ve?260:0)};
 const po=new IntersectionObserver(es=>es.forEach(({target:e,isIntersecting:s})=>{e._ve=s;if(s&&!cola.includes(e)){cola.push(e);if(!va)sig()}}),{rootMargin:"-8% 0px -14%",threshold:.9});
 o3.forEach(e=>{po.observe(e);const b=e.closest("li,tr")||e;b.addEventListener("pointerenter",v=>{if(v.pointerType==="mouse")VIDA3.da(e)});b.addEventListener("click",()=>VIDA3.da(e))});
 addEventListener("scroll",pide,{passive:true});addEventListener("resize",pide);pide();
})();
