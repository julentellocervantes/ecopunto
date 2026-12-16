/* v11.1 · Pulido: el botón flotante Anotar se aparta mientras se baja leyendo y vuelve al subir o al parar. */
(function(){const f=document.getElementById("fab");if(!f)return;let y0=0,t=0;
 const sc=()=>{const sEl=document.scrollingElement||document.documentElement,y=Math.max(sEl.scrollTop,(document.querySelector("main")||{}).scrollTop||0),d=y-y0;
  if(d>12&&y>160)f.classList.add("away");else if(d<-8)f.classList.remove("away");y0=y;clearTimeout(t);t=setTimeout(()=>f.classList.remove("away"),1400)};
 addEventListener("scroll",sc,{passive:true,capture:true})})();
/* Sin parpadeos: cada widget o caja hace su animación de entrada una vez y no la repite al recolocarse */
{const seen=e=>{const t=e.target;if(t&&t.classList&&/^(wIn|stick|spUp)$/.test(e.animationName)&&!t.matches(".tbh,.kio *"))t.classList.add("aseen")};
 document.addEventListener("animationend",seen,true);document.addEventListener("animationcancel",seen,true)}
