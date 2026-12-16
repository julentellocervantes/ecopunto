/* =====================================================================
   v13 · Modo avanzado
   Por defecto la app enseña lo esencial: anotar, contenedores, balance e informe.
   Las funciones avanzadas (equipos/RAEE, liga, retos, sedes, gestores, ESG,
   piloto automático, modo pantalla…) siguen ahí: se esconden hasta que alguien
   activa «Modo avanzado» en Ajustes → Apariencia o en «Personalizar» del Inicio.
   Lo que se esconde está en css/avanzado.css (html.epbasic …).
   Se guarda por dispositivo en localStorage "ep_adv".
   ===================================================================== */
function advOn(){try{return JSON.parse(localStorage.getItem("ep_adv")||"false")===true}catch(e){return false}}
function advApply(){const on=advOn();document.documentElement.classList.toggle("epbasic",!on);
 if(!on){/* si estaba en algo que ahora se esconde, vuelve a lo esencial */
  const p4=$("#p4");if(p4&&/^(cla|ges|esg|sed)$/.test(p4.dataset.v||"")&&typeof setView==="function")setView("res");
  if(typeof curTab!=="undefined"&&curTab===2&&typeof go==="function")go(0)}
 if(typeof wLayout==="function"&&$("#wg .wh"))wLayout();
 if(typeof tbAll==="function")setTimeout(tbAll,30);
 advSeg()}
function advSet(on){try{localStorage.setItem("ep_adv",JSON.stringify(!!on))}catch(e){}advApply();
 if(typeof toast==="function")toast(on?"Modo avanzado activado: ya ves todas las funciones":"Modo sencillo: solo lo esencial")}
function advSeg(){if($("#sadv")&&typeof seg==="function")seg("#sadv",[[false,"Esencial"],[true,"Avanzado"]],advOn(),v=>advSet(v))}
(function advInit(){
 advApply();
 /* Ajustes → Apariencia: selector Esencial / Avanzado */
 const host=$("#sap")||($("#sta")&&$("#sta").closest(".field")&&$("#sta").closest(".field").parentNode);
 if(host&&!$("#sadv")){const f=document.createElement("div");f.className="field sfld";f.id="sadvf";
  f.innerHTML=`<span class="lb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>Modo avanzado</span><div class="seg" id="sadv"></div><p class="foot" style="margin:8px 0 0">En «Esencial» la app enseña solo anotar, contenedores, balance e informe. «Avanzado» muestra además equipos y RAEE, liga y retos, sedes, gestores, ESG, piloto automático y modo pantalla.</p>`;
  host.appendChild(f);advSeg()}
 /* Ajustes se reordena en tarjetas la primera vez que se abre: el selector va dentro de «Apariencia» */
 const place=()=>{const sap=$("#sap"),f=$("#sadvf");if(sap&&f&&f.parentNode!==sap)sap.appendChild(f)};place();
 if(typeof setUp==="function"){const o=setUp;setUp=function(){const r=o.apply(this,arguments);place();return r}}
 /* Inicio → Personalizar: acceso directo */
 const tray=$("#wtray");if(tray&&!$("#wadv")){const b=document.createElement("button");b.type="button";b.id="wadv";b.className="btn ghost wadv";
  const lab=()=>{b.textContent=advOn()?"Volver al modo sencillo":"Ver todas las funciones (modo avanzado)"};lab();
  b.onclick=()=>{advSet(!advOn());lab()};const d=$("#wdone");if(d)tray.insertBefore(b,d);else tray.appendChild(b)}
 /* Otra pestaña cambia el modo: se aplica aquí también */
 addEventListener("storage",e=>{if(e.key==="ep_adv"){advApply();const b=$("#wadv");if(b)b.textContent=advOn()?"Volver al modo sencillo":"Ver todas las funciones (modo avanzado)"}});
})();
