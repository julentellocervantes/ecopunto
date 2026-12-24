/* =====================================================================
   v17 · Estilo profesional
   Para empresas y oficinas la app se pone «de trabajo»: misma identidad que la web
   (letra stencil y colores de los contenedores), pero sin sombras de cómic y sin fondo
   animado.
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
 if(typeof tbAll==="function")setTimeout(tbAll,40)}

/* ---------- Textos: titular y saludo de oficina ---------- */
{const al0=applyLabels;applyLabels=function(){al0.apply(this,arguments);const h0=$("#h0");
 if(h0&&proOn()&&(!CFG.lu||PRO_LU.includes(CFG.lu)))h0.textContent="Panel de residuos"}}
{const ho0=home;home=function(){const r=ho0.apply(this,arguments);if(proOn()){const hg=$("#hg");
 if(hg){const loc={en:"en-GB",ca:"ca-ES"}[typeof LANG==="string"?LANG:"es"]||"es-ES",d=new Date().toLocaleDateString(loc,{weekday:"long",day:"numeric",month:"long"});hg.textContent=(cloud()?ORG.name+" · ":CFG.nombre?CFG.nombre+" · ":"")+d.charAt(0).toUpperCase()+d.slice(1)}}return r}}

/* ---------- Las cifras del mes ----------
   v51 · Las enseña la tarjeta del mes de Inicio (js/68-inicio.js); #kpis queda como el sitio donde van los avisos de arriba */
function kpiCalc(){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),M0=new Date(y,m,1).getTime(),P0=new Date(y,m-1,1).getTime(),
 el=n.getTime()-M0,P1=Math.min(M0,P0+el),
 cur=recs.filter(r=>r.ts>=M0),cmp=compOk(P0,P1),prv=cmp?recs.filter(r=>r.ts>=P0&&r.ts<P1):[],
 kg=L=>L.reduce((a,r)=>a+r.kg,0),sep=L=>{const t=kg(L);return t?(t-kg(L.filter(r=>r.tipo==="resto")))/t*100:null},
 c=stats(cur),p=stats(prv),b=bizCalc(cur),dim=new Date(y,m+1,0).getDate(),day=n.getDate(),
 fc=day?kg(cur)/day*dim:0,fcv=typeof v9Fcast==="function"?v9Fcast():null;
 return{cmp,kg:kg(cur),kgP:kg(prv),restoP:kg(prv.filter(r=>r.tipo==="resto")),sep:sep(cur),sepP:sep(prv),co2:c.co2,co2P:p.co2,eur:b.eur,eurP:bizCalc(prv).eur,
  pers:BIZ.pers>0?BIZ.pers:0,fc:fcv?fcv.proj:fc,fce:fcv?fcv.early:day<3,n:cur.length,grp:new Set(cur.map(r=>r.clase).filter(Boolean)).size}}
function kpiDelta(a,b,pts){if(b===null||b===undefined||a===null)return"";if(pts){const d=a-b;if(Math.abs(d)<.5)return`<em class="kpd eq">= igual</em>`;
  return`<em class="kpd ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${fmt(Math.abs(d))} pts</em>`}
 if(!b)return"";const d=(a-b)/b*100;if(d>300){const x=a/b;return`<em class="kpd up">▲ ×${x>=10?Math.round(x):fmt(x)}</em>`}if(Math.abs(d)<1)return`<em class="kpd eq">= igual</em>`;
 return`<em class="kpd ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${Math.round(Math.abs(d))} %</em>`}
(function(){const h=$("#p1 .hhead");if(!h||$("#kpis"))return;const s=document.createElement("div");s.id="kpis";s.hidden=true;h.after(s)})();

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
