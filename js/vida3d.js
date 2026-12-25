/* =====================================================================
   v57 · Cada objeto en 3D hace lo suyo (lo cargan la app y la web)
   VIDA3.da(e) pasa los 24 dibujos de icons/3d/vida/<objeto>.webp encima de un icono .o3: la impresora imprime, la bombilla se
   enciende, el portátil se cierra… Los movimientos están escritos en scripts/imagen3d/vida.js. La tira se pide la primera vez que
   hace falta; si no llega (sin red), el objeto se queda como está. Con «reducir movimiento» o el modo tranquilo no se mueve nada.
   ===================================================================== */
const VIDA3=(()=>{const s=document.currentScript.src,base=s.replace(/js\/vida3d\.js.*$/,""),v=(s.match(/\?.*$/)||[""])[0],L=new Map(),RM=matchMedia("(prefers-reduced-motion: reduce)");
 const quieto=()=>RM.matches||document.documentElement.hasAttribute("data-calm");
 const clave=e=>([...e.classList].find(c=>c.startsWith("o3-"))||"").slice(3);
 /* se guardan las 16 últimas: ya descargadas, las demás vuelven a salir de la caché */
 const pide=k=>{if(L.has(k))return L.get(k).p;const i=new Image(),o={i};i.src=`${base}icons/3d/vida/${k}.webp${v}`;o.p=i.decode().then(()=>i.src);o.p.catch(()=>L.delete(k));L.set(k,o);if(L.size>16)L.delete(L.keys().next().value);return o.p};
 const CUADROS=Array.from({length:24},(_,i)=>({backgroundPosition:`${i%6*20}% ${(i/6|0)*100/3}%`,offset:i/23,easing:"step-end"}));
 const da=async(e,ms=1700)=>{const svg=e instanceof SVGElement,k=clave(svg?e.parentElement:e);if(!k||quieto()||e._v3)return false;e._v3=1;
  try{const u=await pide(k);if(!e.isConnected||quieto()||!e.getClientRects().length)return false;
   const t=document.createElement("i");t.className="vu3";t.style.backgroundImage=`url("${u}")`;
   /* dentro de un dibujo SVG no cabe un <i>: va al lado, en el mismo sitio */
   if(svg){const p=e.parentElement,a=p.getBoundingClientRect(),b=e.getBoundingClientRect();Object.assign(t.style,{inset:"auto",width:b.width*1.7+"px",height:b.height*1.7+"px",left:b.left-a.left-p.clientLeft-b.width*.35+"px",top:b.top-a.top-p.clientTop-b.height*.35+"px"});p.append(t)}else e.append(t);
   const an=t.animate(CUADROS,{duration:ms});
   /* el dibujo quieto se quita cuando el otro ya se ve, para que no parpadee */
   requestAnimationFrame(()=>requestAnimationFrame(()=>{if(t.isConnected)e.classList.add("gira")}));
   await an.finished.catch(()=>{});e.classList.remove("gira");t.remove();return true}catch(_){return false}finally{e._v3=0}};
 return{da,pide,clave,quieto}})();
