/* =====================================================================
   v41 · Piloto de un mes, con lo principal
   El piloto gratuito dura 30 días y trae lo principal: anotar, mapa, balance,
   liga y retos y el resumen para dirección. ESG e informe anual, equipos y RAEE,
   descargar la carpeta y el panel de administración se activan al contratar.
   v53 · Y en los planes de pago, igual: lo que la tabla (PLAN_INC, js/45-plan.js) no da a un plan, no se abre en ese plan. Al Esencial
   le faltan además «Para dirección», la liga, los retos, el piloto automático y comparar sedes.
   - Una vista entera se cambia por una tarjeta que dice qué es y cómo activarla; lo demás abre «Tu plan» (pilNo).
   - En Inicio no hay tarjetas de lo que está cerrado, ni se ofrecen al personalizar (css/plan.css).
   - Lo que ya se guardó no se esconde: los equipos dados de alta y sus certificados se ven y se descargan, y en las sedes que había se
     sigue anotando.
   ===================================================================== */
const PLN_SIN={sinequ:5,sinlig:6,sindir:8,sinsed:"sed"};
function pilBloquea(){const p4=$("#p4"),p2=$("#p2"),c=document.body.classList;if(!p4||!p2)return;
 p4.classList.toggle("plbloq",plnCierra(p4.dataset.v)!==null);
 const eq=plnFalta(5),inv=eq&&INV.length>0;p2.classList.toggle("plbloq",eq);p2.classList.toggle("plinv",inv);
 if(inv&&$('#p2 [data-ev="inv"]').hidden)eView("inv");
 let cambia=false;Object.entries(PLN_SIN).forEach(([k,f])=>{const no=plnFalta(f);if(no!==c.contains(k)){cambia=true;c.toggle(k,no)}});
 if(cambia)try{if(typeof cpNav==="function")cpNav();wLayout()}catch(e){}
 try{tbSoon(40)}catch(e){}}
{const t0=plnTodo;plnTodo=function(){const r=t0.apply(this,arguments);try{pilBloquea()}catch(e){}return r}}
{const p0=panel;panel=function(){const r=p0.apply(this,arguments);try{pilBloquea()}catch(e){}return r}}
/* El inventario compartido llega después que la página */
{const i0=invRefresh;invRefresh=function(){const r=i0.apply(this,arguments);try{pilBloquea()}catch(e){}return r}}
/* Acciones que no entran en el plan: abren «Tu plan» */
function pilNo(fila){if(!plnFalta(fila))return false;toast(planGet().id==="piloto"?"No entra en el piloto: se activa al contratar":"No entra en vuestro plan: se activa con uno mayor");planAbre();return true}
{const con=(f,fila)=>function(){return pilNo(fila)?undefined:f.apply(this,arguments)};
 anPDF=con(anPDF,4);anXLSX=con(anXLSX,4);auOpen=con(auOpen,6);dirPdf=con(dirPdf,8)}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("#admpanel");if(a&&pilNo(7)){e.preventDefault();e.stopPropagation()}},true);
{const o0=orTiles;orTiles=function(){return o0.apply(this,arguments).map(t=>t[0]==="orpanel"?[t[0],t[1],()=>{if(!pilNo(7))t[2]()}]:t)}}
{const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);return plnFalta(8)?A.filter(x=>x[0]!=="Vista de Inicio para dirección"):A}}
/* v42 · Cuando toda la vista está fuera del plan, una tarjeta clara en vez de una línea suelta */
const PIL_DESC={4:"Indicadores GRI 306 y el informe anual en PDF y Excel, listos para la memoria de sostenibilidad.",5:"Inventario de ordenadores y móviles, el destino de cada uno y el certificado de borrado de datos antes de que salgan.",
 6:"Retos y liga entre departamentos, y los avisos e informes que la app prepara sola.",8:"El coste, el retorno y la tendencia en una pantalla y en un PDF para dirección.",
 9:"Todo lo que os puede pedir un inspector o un auditor, en una descarga.",sed:"Hasta 5 sedes, cada una con su enlace y su QR, y cuál separa mejor."};
function pilTarjeta(n,fila){if(!n||n.dataset.bq==="1")return;n.dataset.bq="1";n.classList.add("plbq");
 n.innerHTML=`<span class="plbqi" aria-hidden="true">${xic("lock")}</span><span class="plbqt"><b>Se activa al contratar el plan ${esc(PLANES[plnQuien(fila)].n)}</b><span>${esc(PIL_DESC[fila])}</span><span class="plbqb"><button type="button" class="btn">Ver tu plan</button><a class="btn ghost" href="${PLAN_WEB}#contacto" target="_blank" rel="noopener">Contratar</a></span></span>`;
 n.querySelector("button").onclick=()=>planAbre()}
plnTodo();
