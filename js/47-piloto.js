/* =====================================================================
   v41 · Piloto de un mes, con lo principal
   El piloto gratuito dura 30 días y trae lo principal: anotar, mapa, balance,
   liga y retos y el resumen para dirección. ESG e informe anual, equipos y RAEE,
   control de cumplimiento y panel de administración se activan al contratar.
   En los planes de pago no se corta nada (solo se avisa, ver 46-contratar.js).
   Al panel de administración se llega desde Ajustes y desde el menú de la organización: las dos puertas lo respetan.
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
{const o0=orTiles;orTiles=function(){return o0.apply(this,arguments).map(t=>t[0]==="orpanel"?[t[0],t[1],()=>{if(!pilNo(7))t[2]()}]:t)}}
plnTodo();
/* v42 · Cuando toda la vista está fuera del piloto, una tarjeta clara en vez de una línea suelta */
const PIL_DESC={4:"Indicadores GRI 306 y el informe anual en PDF y Excel, listos para la memoria de sostenibilidad.",5:"Inventario de ordenadores y móviles, el destino de cada uno y el certificado de borrado de datos antes de que salgan.",9:"Todo lo que os puede pedir un inspector o un auditor, en una descarga."};
function pilTarjeta(n,fila){if(!n||n.dataset.bq==="1")return;n.dataset.bq="1";n.classList.add("plbq");
 n.innerHTML=`<span class="plbqi" aria-hidden="true">${typeof xic==="function"?xic("lock"):""}</span><span class="plbqt"><b>Se activa al contratar el plan ${esc(PLANES[plnQuien(fila)].n)}</b><span>${esc(PIL_DESC[fila]||PLAN_INC[fila][0])}</span><span class="plbqb"><button type="button" class="btn">Ver tu plan</button><a class="btn ghost" href="${PLAN_WEB}#contacto" target="_blank" rel="noopener">Contratar</a></span></span>`;
 n.querySelector("button").onclick=()=>planAbre()}
{const b0=pilBloquea;pilBloquea=function(){const r=b0.apply(this,arguments);const p4=$("#p4"),p2=$("#p2");
 if(p4&&p4.classList.contains("plbloq"))pilTarjeta($("#plnb"),4);if(p2&&p2.classList.contains("plbloq"))pilTarjeta($("#plne"),5);return r}}
/* La nota se rehace al cambiar de vista: que vuelva a ser una línea si ya no está bloqueada */
{const n0=plnNota;plnNota=function(host,id){const n=$("#"+id);if(n&&n.dataset.bq==="1"){n.remove()}return n0.apply(this,arguments)}}
plnTodo();
