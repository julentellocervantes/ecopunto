/* EcoPunto · web: profundidad para las tarjetas.
   [data-3d-in]  la tarjeta llega inclinada desde el fondo y se endereza según se acerca al centro de la pantalla
                 (ligado al scroll; el número es su turno dentro del grupo, para que lleguen escalonadas).
   [data-3d="n"] con ratón, la tarjeta se inclina hasta n grados hacia el puntero, con un brillo y una
                 sombra que se mueven al revés; las capas .z1 y .z2 de dentro flotan delante.
   Con «reducir movimiento» no se mueve nada. */
(function(){
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;if(RM)return;
 const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>1-Math.pow(1-t,3);

 /* Llegada en 3D ligada al scroll */
 const ins=[...document.querySelectorAll("[data-3d-in]")],on=new Set();let raf=0;
 const upd=()=>{raf=0;const H=innerHeight;on.forEach(el=>{const r=el.getBoundingClientRect(),d=(+el.dataset["3dIn"]||0)*.07;
  const q=cl((H-r.top)/(H*.5)-d);el.style.setProperty("--in",((1-ease(q))*K).toFixed(3))})};
 /* En pantallas estrechas la llegada es más suave: menos giro y menos recorrido */
 let K=1;const fitK=()=>{K=innerWidth<760?.5:1};fitK();addEventListener("resize",fitK);
 const kick=()=>{if(!raf)raf=requestAnimationFrame(upd)};
 if(ins.length&&"IntersectionObserver" in window){
  document.documentElement.classList.add("d3on");
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)on.add(e.target);else{on.delete(e.target);
   e.target.style.setProperty("--in",e.boundingClientRect.top>0?"1":"0")}});kick()},{rootMargin:"60px 0px"});
  ins.forEach(el=>{el.style.setProperty("--in",el.getBoundingClientRect().top>innerHeight?"1":"0");io.observe(el)});
  addEventListener("scroll",kick,{passive:true});addEventListener("resize",kick)}

 /* Inclinación con el ratón */
 if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;
 document.querySelectorAll("[data-3d]").forEach(el=>{const max=+el.dataset["3d"]||8;
  const g=document.createElement("span");g.className="d3-glare";g.setAttribute("aria-hidden","true");el.appendChild(g);
  let fr=0,ev=null;
  const set=()=>{fr=0;if(!ev)return;const r=el.getBoundingClientRect(),x=cl((ev.clientX-r.left)/r.width),y=cl((ev.clientY-r.top)/r.height),st=el.style;
   st.setProperty("--ry",((x-.5)*max*1.3).toFixed(2)+"deg");st.setProperty("--rx",((.5-y)*max).toFixed(2)+"deg");
   st.setProperty("--mx",(x*100).toFixed(1)+"%");st.setProperty("--my",(y*100).toFixed(1)+"%");
   st.setProperty("--sx",(8-(x-.5)*12).toFixed(1)+"px");st.setProperty("--sy",(8-(y-.5)*12).toFixed(1)+"px")};
  el.addEventListener("pointerenter",()=>el.classList.add("tilt"));
  el.addEventListener("pointermove",e=>{ev=e;if(!fr)fr=requestAnimationFrame(set)});
  el.addEventListener("pointerleave",()=>{ev=null;el.classList.remove("tilt");["--rx","--ry","--sx","--sy"].forEach(k=>el.style.removeProperty(k))})})
})();
