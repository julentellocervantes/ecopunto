/* =====================================================================
   v17 · Estilo profesional
   Para empresas y oficinas la app se pone «de trabajo»: misma identidad que la web
   (letra stencil y colores de los contenedores), pero sin sombras de cómic, sin fondo
   animado y con un panel de indicadores arriba del Inicio.
   · v18: es el único estilo (el «divertido» se retiró).
   · El atributo html[data-pro] se pone antes de pintar (script del <head> de index.html).
   · Estilos en css/profesional.css.
   ===================================================================== */
const PRO_LU=["Un centro más limpio, entre todos","Una oficina más limpia, entre todos","Menos residuos, entre todos"];
/* v18: el estilo divertido se ha retirado; la app siempre usa el profesional */
function proOn(){return true}
function proApply(){const on=proOn(),h=document.documentElement;h.toggleAttribute("data-pro",on);
 try{if(typeof BG!=="undefined"&&BG.run)BG.run(!on&&!calm)}catch(e){}
 if(typeof applyLabels==="function")applyLabels();
 if(typeof home==="function"&&$("#wg .wh"))try{home()}catch(e){}
 try{kpiRender()}catch(e){}proSeg();if(typeof tbAll==="function")setTimeout(tbAll,40)}
function proSeg(){}

/* ---------- Textos: titular y saludo de oficina ---------- */
{const al0=applyLabels;applyLabels=function(){al0.apply(this,arguments);const h0=$("#h0");
 if(h0&&proOn()&&(!CFG.lu||PRO_LU.includes(CFG.lu)))h0.textContent="Panel de residuos"}}
{const ho0=home;home=function(){const r=ho0.apply(this,arguments);if(proOn()){const hg=$("#hg");
 if(hg){const loc={en:"en-GB",ca:"ca-ES"}[typeof LANG==="string"?LANG:"es"]||"es-ES",d=new Date().toLocaleDateString(loc,{weekday:"long",day:"numeric",month:"long"});hg.textContent=(CFG.nombre?CFG.nombre+" · ":"")+d.charAt(0).toUpperCase()+d.slice(1)}}return r}}

/* ---------- Franja «Indicadores clave» bajo el titular (solo en estilo profesional) ---------- */
function kpiCalc(){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),M0=new Date(y,m,1).getTime(),P0=new Date(y,m-1,1).getTime(),
 el=n.getTime()-M0,P1=Math.min(M0,P0+el),
 cur=recs.filter(r=>r.ts>=M0),cmp=compOk(P0,P1),prv=cmp?recs.filter(r=>r.ts>=P0&&r.ts<P1):[],
 kg=L=>L.reduce((a,r)=>a+r.kg,0),sep=L=>{const t=kg(L);return t?(t-kg(L.filter(r=>r.tipo==="resto")))/t*100:null},
 c=stats(cur),p=stats(prv),b=bizCalc(cur),dim=new Date(y,m+1,0).getDate(),day=n.getDate(),
 fc=day?kg(cur)/day*dim:0,fcv=typeof v9Fcast==="function"?v9Fcast():null;
 return{cmp,kg:kg(cur),kgP:kg(prv),sep:sep(cur),sepP:sep(prv),co2:c.co2,co2P:p.co2,eur:b.eur,eurP:bizCalc(prv).eur,
  pers:BIZ.pers>0?BIZ.pers:0,fc:fcv?fcv.proj:fc,fce:fcv?fcv.early:day<3,goal,n:cur.length,grp:new Set(cur.map(r=>r.clase).filter(Boolean)).size}}
function kpiDelta(a,b,pts){if(b===null||b===undefined||a===null)return"";if(pts){const d=a-b;if(Math.abs(d)<.5)return`<em class="kpd eq">= igual</em>`;
  return`<em class="kpd ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${fmt(Math.abs(d))} pts</em>`}
 if(!b)return"";const d=(a-b)/b*100;if(d>300){const x=a/b;return`<em class="kpd up">▲ ×${x>=10?Math.round(x):fmt(x)}</em>`}if(Math.abs(d)<1)return`<em class="kpd eq">= igual</em>`;
 return`<em class="kpd ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${Math.round(Math.abs(d))} %</em>`}
function kpiRender(){const b=$("#kpis");if(!b)return;if(!proOn()){b.innerHTML="";return}const k=kpiCalc(),pct=k.goal?Math.round(k.kg/k.goal*100):0,fpct=k.goal?Math.round(k.fc/k.goal*100):0,
 eur=v=>Math.round(v).toLocaleString("es-ES")+" €",n=new Date();
 const T=[
  ["Recogido este mes",fmt(k.kg)+" kg",kpiDelta(k.kg,k.kgP),`${k.n} registros`],
  ["Tasa de separación",k.sep===null?"—":Math.round(k.sep)+" %",kpiDelta(k.sep,k.sepP,true),"kilos que no van a resto"],
  ["CO2 evitado",fmt(k.co2)+" kg",kpiDelta(k.co2,k.co2P),"según los factores de Ajustes"],
  k.pers?["Kilos por persona",fmt(k.kg/k.pers)+" kg",kpiDelta(k.kg/k.pers,k.kgP/k.pers),`${k.pers} personas`]:["Ahorro estimado",eur(k.eur),kpiDelta(k.eur,k.eurP),"frente a tirarlo todo a resto"],
  ["Objetivo del mes",pct+" %",k.kg>0&&!k.fce?`<em class="kpd ${fpct>=100?"up":"dn"}">previsión ${fpct} %</em>`:`<em class="kpd eq">${k.kg>0?"previsión en unos días":"aún sin registros"}</em>`,`${fmt(k.kg)} de ${fmt(k.goal)} kg`],
  ["Participación",typeof CLASES!=="undefined"&&CLASES.length?`${Math.min(k.grp,CLASES.length)} <span class="kpof">/ ${CLASES.length}</span>`:String(k.grp),"",`${(typeof GP==="string"?GP:"grupos").toLowerCase()} han anotado este mes`]].filter(t=>t[0]!=="Participación"||typeof CLASES==="undefined"||CLASES.length!==1);/* v49 · con un solo grupo no dice nada */
 b.innerHTML=`<h2 class="vh">Indicadores clave</h2><p class="kpcap">${n.getDate()===1?"Hoy empieza el mes.":`Del 1 al ${n.getDate()} de ${n.toLocaleDateString("es-ES",{month:"long"})}${k.cmp?", comparado con los mismos días del mes anterior.":"."}`}</p><div class="kpg">${T.map(t=>`<button type="button" class="kpt" title="${esc(t[3])}"><small>${esc(t[0])}</small><b>${t[1]}</b>${t[2]}</button>`).join("")}</div>`;
 b.querySelectorAll(".kpt").forEach(x=>x.onclick=()=>tab(3));kpiCount(b)}
/* v20 · Al abrir la app las cifras de los indicadores suben desde cero (menos de un segundo).
   Solo en los primeros segundos (luego se repintan sin animar), y nunca con movimiento reducido o modo calma.
   Al terminar se deja el texto exacto que calculó la app. */
function kpiCount(b){const now=performance.now();if(!kpiCount.t)kpiCount.t=now;if(now-kpiCount.t>2500)return;
 if(matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.hasAttribute("data-calm"))return;
 b.querySelectorAll(".kpt b").forEach(el=>{const tn=el.firstChild;if(!tn||tn.nodeType!==3)return;
  const m=tn.nodeValue.match(/^(\d{1,3}(?:\.\d{3})*(?:,\d+)?)(.*)$/s);if(!m)return;
  const raw=m[1],dec=(raw.split(",")[1]||"").length,v=parseFloat(raw.replace(/\./g,"").replace(",","."));if(!(v>0))return;
  const t0=performance.now(),D=900,f=t=>{if(!tn.isConnected)return;const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);
   tn.nodeValue=(k<1?(v*e).toLocaleString("es-ES",{minimumFractionDigits:dec,maximumFractionDigits:dec}):raw)+m[2];if(k<1)requestAnimationFrame(f)};
  requestAnimationFrame(f)})}
(function(){const h=$("#p1 .hhead");if(!h||$("#kpis"))return;const s=document.createElement("section");s.className="kpis";s.id="kpis";s.setAttribute("aria-label","Indicadores clave");h.after(s)})();
{const wr0=wRender;wRender=function(){wr0.apply(this,arguments);try{kpiRender()}catch(e){}}}

/* ---------- Arranque (v18: sin selector de estilo) ---------- */
(function proInit(){try{localStorage.removeItem("ep_estilo");localStorage.removeItem("ep_adv")}catch(e){}/* v19: todas las funciones siempre visibles (ya no hay modo sencillo) */
 proApply();try{if($("#wg .wh"))wRender()}catch(e){}
})();

/* v17.1 · Los diálogos aparecen ya legibles en el estilo profesional (sin fundido a medias) */
if(typeof auOpen==="function"){const ao0=auOpen;auOpen=function(){const r=ao0.apply(this,arguments);if(proOn())document.querySelectorAll(".mpdi").forEach(d=>d.getAnimations({subtree:true}).forEach(a=>{try{a.finish()}catch(e){}}));return r}}

/* ---------- v18 · Fondo en movimiento con el nombre de la organización ----------
   Filas de texto enorme y muy tenue que se desplazan despacio (solo transform: no repinta ni parpadea).
   El texto va en ::before (content:attr) para que los lectores de pantalla y axe no lo lean.
   Se para con «Movimiento reducido» del sistema o con el modo calma de la app. */
function proOrgName(){return String((typeof CFG!=="undefined"&&CFG.nombre)||(typeof meta!=="undefined"&&meta.centro)||"EcoPunto").replace(/\s*\(demo\)\s*$/i,"").trim()||"EcoPunto"}
function orgBg(){let b=document.getElementById("orgbg");
 if(!b){b=document.createElement("div");b.id="orgbg";b.setAttribute("aria-hidden","true");const r=document.getElementById("rain");if(r)r.after(b);else document.body.prepend(b)}
 const n=proOrgName().toUpperCase();if(b.dataset.n===n)return;b.dataset.n=n;
 const t=Array(Math.max(6,Math.ceil(60/Math.max(4,n.length)))).fill(n).join("   ·   ")+"   ·   ";
 b.innerHTML=Array.from({length:7},(_,i)=>`<div class="obr${i%2?" rv":""}" style="--d:${70+i*9}s" data-t="${t.replace(/"/g,"&quot;")}"></div>`).join("")}
{const al1=applyLabels;applyLabels=function(){const r=al1.apply(this,arguments);try{orgBg()}catch(e){}return r}}
try{orgBg()}catch(e){}
