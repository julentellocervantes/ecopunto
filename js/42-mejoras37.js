/* =====================================================================
   v37 · 50 mejoras (lista completa en el README)
   Este archivo reúne las que se pueden añadir sin tocar el resto del código:
   kilos que se entienden escritos de cualquier forma, aviso de peso inusual,
   doble toque, aviso al cerrar con kilos sin guardar, título de la pestaña,
   indicadores accesibles, pestañas sincronizadas, cambio de día, espacio
   del dispositivo, atajos nuevos y CSV que Excel abre bien.
   ===================================================================== */

/* ---------- 1-3. Kilos escritos de cualquier forma ----------
   «2,5», «2.5», «2,5 kg», «2 kilos» o «500 g» (gramos → 0,5 kg). Al salir del campo se deja como «2,5».
   Mientras se escribe, no entran letras que no tengan sentido (solo cifras, coma, punto, espacio, «kg», «g»). */
const KGSEL="#rk,#qk,#qkg,.qkg,#gk,#ikg";
function kgLee(v){let s=String(v==null?"":v).trim().toLowerCase().replace(/\s+/g," ");if(!s)return null;
 /* v60 · los miles con punto: «1.200,5» y «1.200 g» no tienen duda; «1.200» a secas sí, y no se toca (kgDuda, 01-base.js) */
 s=s.replace(/^([1-9]\d{0,2})\.(\d{3})(?=,\d| ?g(r|rs|ramos?)?\.?$)/,"$1$2");if(kgDuda(s.replace(/[ a-z.]*$/,"")))return null;
 const m=s.match(/^(\d+(?:[.,]\d+)?)\s*(kg|kgs|kilo|kilos|k|g|gr|grs|gramo|gramos)?\.?$/);if(!m)return null;
 let n=parseFloat(m[1].replace(",","."));if(!(n>=0))return null;if(m[2]&&m[2][0]==="g")n=Math.round(n)/1000;return Math.round(n*1000)/1000}
function kgTexto(v){const n=kgLee(v);return n===null?String(v).replace(/^(\s*[1-9]\d{0,2}[.,]\d{3}) *(kgs?|kilos?|k)\.?\s*$/i,"$1"):String(n).replace(".",",")}
function kgNormaliza(el){if(!el||el.value==null)return;const t=el.value.trim();if(!t)return;const n=kgTexto(t);if(n!==t)el.value=n}
document.addEventListener("input",e=>{const el=e.target;if(!el||!el.matches||!el.matches(KGSEL))return;
 const v=el.value,f=v.replace(/[^0-9.,\skKgGrRaAmMoOsSiIlL]/g,"");if(f!==v){const p=el.selectionStart;el.value=f;try{el.setSelectionRange(p-1,p-1)}catch(er){}}},true);
document.addEventListener("change",e=>{if(e.target&&e.target.matches&&e.target.matches(KGSEL))kgNormaliza(e.target)},true);
/* Con Intro se guarda antes del «change»: se normaliza en la fase de captura, antes que el guardado */
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.matches&&e.target.matches(KGSEL))kgNormaliza(e.target)},true);
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("button");if(!b)return;
 const f=b.closest(".w,.box,.sheet,.panel,form,section");if(f)f.querySelectorAll(KGSEL).forEach(kgNormaliza)},true);

/* ---------- 4. Doble toque ----------
   Tras guardar, un segundo toque en «Guardar» en menos de 1,2 s (con el campo ya vacío) no muestra
   el error de «escribe los kilos». */
{const add1=add;let ult=0;
 add=function(){const k=$("#rk");if(!k)return add1.apply(this,arguments);kgNormaliza(k);
  if(!k.value.trim()&&Date.now()-ult<1200)return;
  const r=add1.apply(this,arguments);if(!k.value.trim())ult=Date.now();return r};
 $("#radd").onclick=add}

/* ---------- 5. Se recuerda el último tipo de residuo elegido (como ya pasaba con el grupo y la zona) ---------- */
SPK.add("ep_rt");
{const t=S.get("ep_rt","");if(t&&t!==R.t&&TON.includes(t)){const b=$(`#rt [data-sg="${t}"]`);if(b)b.click()}
 const rt=$("#rt");if(rt)rt.addEventListener("click",()=>setTimeout(()=>S.set("ep_rt",R.t),0))}

/* ---------- 5b. Campos de kilos: teclado numérico, tecla «Hecho» y el número se selecciona al tocarlo ---------- */
document.addEventListener("focusin",e=>{const el=e.target;if(!el||!el.matches||!el.matches(KGSEL))return;
 if(!el.getAttribute("inputmode"))el.setAttribute("inputmode","decimal");if(!el.getAttribute("enterkeyhint"))el.setAttribute("enterkeyhint","done");el.setAttribute("autocomplete","off");
 if(el.value)setTimeout(()=>{try{if(document.activeElement===el)el.select()}catch(er){}},0)});

/* ---------- 6. Aviso al cerrar la pestaña con kilos escritos sin guardar ---------- */
addEventListener("beforeunload",e=>{const k=$("#rk"),q=$("#qk"),ql=$("#ql");
 const pend=(k&&k.value.trim()&&typeof curTab!=="undefined"&&curTab===1)||(q&&q.value.trim()&&ql&&!ql.hidden);
 if(pend){e.preventDefault();e.returnValue=""}});

/* ---------- 7. El título de la pestaña dice la sección («Anotar · EcoPunto») ---------- */
function tituloSec(i){const p=$$(".pane")[i],h=p&&p.querySelector("h1");const t=h&&h.textContent.trim();
 document.title=i>0&&t?cap(t.toLowerCase())+" · EcoPunto":"EcoPunto"}
{const g0=go0;go0=function(i){const r=g0.apply(this,arguments);try{tituloSec(i)}catch(e){}return r}}

/* ---------- 9. Pestañas sincronizadas ----------
   Con la app abierta en dos pestañas, lo que se anota en una aparece en la otra sin recargar. */
addEventListener("storage",e=>{try{if(!e.key||(typeof cloud==="function"&&cloud()))return;
 if(e.key===SP.key("ep_recs")){const L=recsOk(JSON.parse(e.newValue||"[]"));recs.length=0;L.forEach(r=>recs.push(r));refresca37();toast("Actualizado con lo anotado en otra pestaña")}}catch(er){}});
function refresca37(){try{rsum()}catch(e){}try{if(curTab===0)home();if(curTab===3){panel();rep()}}catch(e){}}

/* ---------- 10. Cambio de día ----------
   Si la app se queda abierta de un día para otro, al volver a ella se actualizan «hoy», la fecha y el mes. */
{let dia=isoD();document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")return;const d=isoD();if(d===dia)return;dia=d;refresca37()})}

/* ---------- 11. Espacio del dispositivo casi lleno ---------- */
setTimeout(async()=>{try{if(!navigator.storage||!navigator.storage.estimate)return;const e=await navigator.storage.estimate();
 if(e.quota&&e.usage/e.quota>.9&&!sessionStorage.getItem("ep_lleno")){sessionStorage.setItem("ep_lleno","1");
  toast("Queda poco espacio en este dispositivo. Descarga una copia de seguridad en Ajustes para no perder datos.")}}catch(e){}},8000);

/* ---------- 12-13. Atajos nuevos: S para escanear un QR y A para Ajustes ---------- */
if(typeof ATJ!=="undefined"&&Array.isArray(ATJ)){ATJ.splice(ATJ.length-1,0,["S","Escanear el QR de un contenedor"],["A","Abrir Ajustes"])}
document.addEventListener("keydown",e=>{if(typeof atjOcupado!=="function"||atjOcupado(e))return;const k=e.key;
 if((k==="s"||k==="S")&&typeof openScan==="function"){e.preventDefault();openScan();return}
 if(k==="a"||k==="A"){e.preventDefault();if(typeof openSheet==="function")openSheet()}});

/* ---------- 14. CSV que Excel abre con las tildes bien ----------
   Excel en Windows lee un CSV sin marca como ANSI y muestra «CartÃ³n». Se añade la marca UTF-8 (BOM). */
{const sf=saveFile;saveFile=function(name,data){if(/\.csv$/i.test(String(name))&&typeof data==="string"&&data.charCodeAt(0)!==0xFEFF)data="\uFEFF"+data;return sf.call(this,name,data)}}
