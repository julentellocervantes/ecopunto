/* =====================================================================
   v33 · Atajos de teclado (ordenador)
   Quien anota a diario desde el ordenador agradece no tener que ir al ratón.
     N   anotar una recogida          /   buscar «¿Dónde va?»
     1–4 Inicio, Anotar, Equipos, Balance
     H   historial de registros       ?   esta ayuda        Ctrl+K  buscador de acciones (ya existía)
   No actúan mientras se escribe, con una ventana abierta ni con Ctrl/Alt/Cmd.
   ===================================================================== */
const ATJ=[["N","Anotar una recogida"],["/","Buscar dónde va un residuo"],["1 – 4","Inicio, Anotar, Equipos y Balance"],["H","Historial de registros"],["Ctrl + K","Buscador de acciones"],["?","Ver estos atajos"]];
function atjOcupado(e){const t=e.target;if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.isComposing)return true;
 if(t&&(t.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)))return true;
 if(document.querySelector(".mpdlg,.xdlg")||(typeof XD!=="undefined"&&XD))return true;
 if([...document.querySelectorAll(".ov,#sheet,#onb,#wl")].some(o=>!o.hidden&&o.offsetParent!==null&&o.id!=="app"))return true;
 const a=$("#app");return !!(a&&a.inert)}
function atjAyuda(){xDlg("Atajos de teclado",`<dl class="atj">${ATJ.map(([k,d])=>`<div><dt>${k.split(" ").map(x=>x==="+"||x==="–"?x:`<kbd>${esc(x)}</kbd>`).join(" ")}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>
 <p class="foot">No funcionan mientras escribes en un campo.</p>`)}
/* Al cambiar de sección la app lleva el foco a su título (para lectores de pantalla), a veces tras la
   transición. Se enfoca el destino y se repite si el foco acabó en el título o en ninguna parte. */
function atjFoco(get,sel){const go=()=>{const ae=document.activeElement;if(ae&&ae!==document.body&&ae.tagName!=="H1")return;const el=get();if(el){el.focus({preventScroll:false});if(sel&&el.select)el.select()}};
 [60,300,700].forEach(t=>setTimeout(go,t))}
document.addEventListener("keydown",e=>{if(atjOcupado(e))return;const k=e.key;
 if(k==="n"||k==="N"){e.preventDefault();tab(1);atjFoco(()=>$("#rt [aria-checked=true]")||$("#rt button"));return}
 if(k==="/"){e.preventDefault();tab(0);atjFoco(()=>$("#q"),true);return}
 if(/^[1-4]$/.test(k)){e.preventDefault();tab(+k-1);return}
 if(k==="h"||k==="H"){if(!recs.length)return;e.preventDefault();tab(3);try{setView("inf")}catch(er){}hisAbre();return}
 if(k==="?"){e.preventDefault();atjAyuda()}});
/* En el buscador de acciones (Ctrl+K) */
if(typeof v9Acts==="function"){const a1=v9Acts;v9Acts=function(){const A=a1.apply(this,arguments);if(Array.isArray(A)&&matchMedia("(hover:hover) and (pointer:fine)").matches)A.push(["Atajos de teclado","atajos teclado shortcuts tecla",atjAyuda]);return A}}
