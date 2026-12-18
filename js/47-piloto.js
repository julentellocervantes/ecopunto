/* =====================================================================
   v41 · Piloto de un mes, con lo principal
   El piloto gratuito dura 30 días y trae lo principal: anotar, mapa, balance,
   liga y retos y el resumen para dirección. ESG e informe anual, equipos y RAEE,
   control de cumplimiento y panel de administración se activan al contratar.
   En los planes de pago no se corta nada (solo se avisa, ver 46-contratar.js).
   ===================================================================== */
function plnPil(){try{return planGet().id==="piloto"}catch(e){return false}}
/* La nota dice además que no entra en el piloto */
{const h0=plnHtml;plnHtml=function(fila){const h=h0.apply(this,arguments);return plnPil()?`<span>No entra en el piloto.</span> `+h:h}}
/* En «Para dirección», el piloto no trae el control de cumplimiento */
{const b0=plnBalance;plnBalance=function(){const v=$("#p4")&&$("#p4").dataset.v;if(plnPil()&&v==="dir"){plnNota($("#p4 .subtabs"),"plnb",9);return}return b0.apply(this,arguments)}}
function pilBloquea(){const pil=plnPil(),p4=$("#p4"),p2=$("#p2");if(!p4)return;
 const esg=pil&&p4.dataset.v==="esg"&&plnFalta(4);p4.classList.toggle("plbloq",esg);p4.classList.toggle("plpil",pil);
 const c=$("#dircum"),bx=c&&c.closest("#p4 .dash>*");if(bx)bx.toggleAttribute("data-plbloq",pil&&plnFalta(9));
 if(p2)p2.classList.toggle("plbloq",pil&&plnFalta(5));try{tbSoon(40)}catch(e){}}
{const t0=plnTodo;plnTodo=function(){const r=t0.apply(this,arguments);try{pilBloquea()}catch(e){}return r}}
{const p0=panel;panel=function(){const r=p0.apply(this,arguments);try{pilBloquea()}catch(e){}return r}}
/* Acciones que no entran en el piloto: abren «Tu plan» */
function pilNo(fila){if(plnPil()&&plnFalta(fila)){toast("No entra en el piloto: se activa al contratar");planAbre();return true}return false}
if(typeof anPDF==="function"){const a0=anPDF;anPDF=function(){if(pilNo(4))return;return a0.apply(this,arguments)}}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("#admpanel");if(a&&pilNo(7)){e.preventDefault();e.stopPropagation()}},true);
plnTodo();
