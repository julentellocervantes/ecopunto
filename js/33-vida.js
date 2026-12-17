/* =====================================================================
   v20 · Vida: entrada suave de las tarjetas al abrir una sección
   Se hace con la API de animaciones (y no con CSS) porque la app recoloca las tarjetas
   mientras carga: una animación CSS volvería a empezar con cada recolocación y parpadearía.
   Aquí cada sección anima una sola vez cada vez que se abre.
   · Tarjetas: aparecen subiendo un poco, escalonadas.
   · Barras de progreso: se llenan desde cero.
   · Nada con «Movimiento reducido» del sistema ni con el modo calma.
   Estilos de reposo y de ratón en css/vida.css.
   ===================================================================== */
const VIDA={ease:"cubic-bezier(.22,1,.36,1)"};
function vidaOk(){return !matchMedia("(prefers-reduced-motion: reduce)").matches&&!document.documentElement.hasAttribute("data-calm")&&typeof Element.prototype.animate==="function"}
function vidaIn(root){if(!root||!vidaOk())return;
 requestAnimationFrame(()=>{
  const cards=[...root.querySelectorAll("#wg>.w, .tb>.tbw, .kpg>.kpt, .cols>.box, .dash>.box")].filter(e=>e.offsetParent&&!e.closest(".tbw .tbw"));
  const top=root.getBoundingClientRect().top,vh=innerHeight;
  let n=0;cards.forEach(e=>{const r=e.getBoundingClientRect();if(r.top-top>vh*1.6)return;/* lo que queda muy abajo no se anima */
   e.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:520,delay:Math.min(n++,8)*40,easing:VIDA.ease,fill:"backwards"})});
  root.querySelectorAll(".bar .t>.f, .sbar i").forEach(b=>{if(!b.offsetParent)return;
   b.animate([{transform:"scaleX(0)",transformOrigin:"left center"},{transform:"scaleX(1)",transformOrigin:"left center"}],{duration:900,delay:150,easing:VIDA.ease,fill:"backwards"})})})}
/* Al cambiar de sección o de vista de Balance */
{const g1=go;go=function(i){const prev=typeof curTab!=="undefined"?curTab:-1,r=g1.apply(this,arguments);if(i!==prev)try{vidaIn($(".pane.on"))}catch(e){}return r}}
{const sv1=setView;setView=function(v){const prev=$("#p4")&&$("#p4").dataset.v,r=sv1.apply(this,arguments);if(v!==prev)try{vidaIn($("#p4"))}catch(e){}return r}}
/* Al abrir la app, cuando ya se han colocado las tarjetas */
addEventListener("load",()=>setTimeout(()=>{try{vidaIn($(".pane.on"))}catch(e){}},60),{once:true});
