/* =====================================================================
   v17 · Estilo profesional
   Para empresas y oficinas la app se pone «de trabajo»: misma identidad que la web
   (letra stencil y colores de los contenedores), pero sin sombras de cómic, sin fondo
   animado y con un panel de indicadores arriba del Inicio.
   · Por defecto: profesional en empresa/oficina y «otro», divertido en centros educativos.
   · Ajustes → Apariencia → Estilo lo cambia (se guarda por dispositivo en "ep_estilo").
   · El atributo html[data-pro] se pone antes de pintar (script del <head> de index.html).
   · Estilos en css/profesional.css.
   ===================================================================== */
const PRO_LU=["Un centro más limpio, entre todos","Una oficina más limpia, entre todos","Menos residuos, entre todos"];
function proPref(){try{const v=JSON.parse(localStorage.getItem("ep_estilo")||"null");return v==="pro"||v==="fun"?v:null}catch(e){return null}}
function proOn(){const p=proPref();return p?p==="pro":CFG.tp!=="edu"}
function proApply(){const on=proOn(),h=document.documentElement;h.toggleAttribute("data-pro",on);
 try{if(typeof BG!=="undefined"&&BG.run)BG.run(!on&&!calm)}catch(e){}
 if(typeof applyLabels==="function")applyLabels();
 if(typeof home==="function"&&$("#wg .wh"))try{home()}catch(e){}
 try{kpiRender()}catch(e){}proSeg();if(typeof tbAll==="function")setTimeout(tbAll,40)}
function proSet(v){try{localStorage.setItem("ep_estilo",JSON.stringify(v))}catch(e){}proApply();
 if(typeof toast==="function")toast(v==="pro"?"Estilo profesional":"Estilo divertido")}
function proSeg(){if($("#spro")&&typeof seg==="function")seg("#spro",[["pro","Profesional"],["fun","Divertido"]],proOn()?"pro":"fun",v=>proSet(v))}

/* ---------- Textos: titular y saludo de oficina ---------- */
{const al0=applyLabels;applyLabels=function(){al0.apply(this,arguments);const h0=$("#h0");
 if(h0&&proOn()&&(!CFG.lu||PRO_LU.includes(CFG.lu)))h0.textContent="Panel de residuos"}}
{const ho0=home;home=function(){const r=ho0.apply(this,arguments);if(proOn()){const hg=$("#hg");
 if(hg){const loc={en:"en-GB",ca:"ca-ES",eu:"eu-ES"}[typeof LANG==="string"?LANG:"es"]||"es-ES",d=new Date().toLocaleDateString(loc,{weekday:"long",day:"numeric",month:"long"});hg.textContent=(CFG.nombre?CFG.nombre+" · ":"")+d.charAt(0).toUpperCase()+d.slice(1)}}return r}}

/* ---------- Franja «Indicadores clave» bajo el titular (solo en estilo profesional) ---------- */
function kpiCalc(){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),M0=new Date(y,m,1).getTime(),P0=new Date(y,m-1,1).getTime(),
 el=n.getTime()-M0,P1=Math.min(M0,P0+el),
 cur=recs.filter(r=>r.ts>=M0),prv=recs.filter(r=>r.ts>=P0&&r.ts<P1),
 kg=L=>L.reduce((a,r)=>a+r.kg,0),sep=L=>{const t=kg(L);return t?(t-kg(L.filter(r=>r.tipo==="resto")))/t*100:null},
 c=stats(cur),p=stats(prv),b=bizCalc(cur),dim=new Date(y,m+1,0).getDate(),day=n.getDate(),
 fc=day?kg(cur)/day*dim:0;
 return{kg:kg(cur),kgP:kg(prv),sep:sep(cur),sepP:sep(prv),co2:c.co2,co2P:p.co2,eur:b.eur,eurP:bizCalc(prv).eur,
  pers:BIZ.pers>0?BIZ.pers:0,fc,goal,n:cur.length,grp:new Set(cur.map(r=>r.clase).filter(Boolean)).size}}
function kpiDelta(a,b,pts){if(b===null||b===undefined||a===null)return"";if(pts){const d=a-b;if(Math.abs(d)<.5)return`<em class="kpd eq">= igual</em>`;
  return`<em class="kpd ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${fmt(Math.abs(d))} pts</em>`}
 if(!b)return"";const d=(a-b)/b*100;if(d>300)return`<em class="kpd up">▲ ×${fmt(a/b)}</em>`;if(Math.abs(d)<1)return`<em class="kpd eq">= igual</em>`;
 return`<em class="kpd ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${Math.round(Math.abs(d))} %</em>`}
function kpiRender(){const b=$("#kpis");if(!b)return;if(!proOn()){b.innerHTML="";return}const k=kpiCalc(),pct=k.goal?Math.round(k.kg/k.goal*100):0,fpct=k.goal?Math.round(k.fc/k.goal*100):0,
 eur=v=>Math.round(v).toLocaleString("es-ES")+" €",n=new Date();
 const T=[
  ["Recogido este mes",fmt(k.kg)+" kg",kpiDelta(k.kg,k.kgP),`${k.n} registros`],
  ["Tasa de separación",k.sep===null?"—":Math.round(k.sep)+" %",kpiDelta(k.sep,k.sepP,true),"kilos que no van a resto"],
  ["CO2 evitado",fmt(k.co2)+" kg",kpiDelta(k.co2,k.co2P),"según los factores de Ajustes"],
  k.pers?["Kilos por persona",fmt(k.kg/k.pers)+" kg",kpiDelta(k.kg/k.pers,k.kgP/k.pers),`${k.pers} personas`]:["Ahorro estimado",eur(k.eur),kpiDelta(k.eur,k.eurP),"frente a tirarlo todo a resto"],
  ["Objetivo del mes",pct+" %",`<em class="kpd ${fpct>=100?"up":"dn"}">previsión ${fpct} %</em>`,`${fmt(k.kg)} de ${fmt(k.goal)} kg`],
  ["Participación",String(k.grp),"",`${(typeof GP==="string"?GP:"grupos").toLowerCase()} han anotado este mes`]];
 b.innerHTML=`<h2 class="vh">Indicadores clave</h2><p class="kpcap">Del 1 al ${n.getDate()} de ${n.toLocaleDateString("es-ES",{month:"long"})}, comparado con los mismos días del mes anterior.</p><div class="kpg">${T.map(t=>`<button type="button" class="kpt" title="${esc(t[3])}"><small>${esc(t[0])}</small><b>${t[1]}</b>${t[2]}</button>`).join("")}</div>`;
 b.querySelectorAll(".kpt").forEach(x=>x.onclick=()=>tab(3))}
(function(){const h=$("#p1 .hhead");if(!h||$("#kpis"))return;const s=document.createElement("section");s.className="kpis";s.id="kpis";s.setAttribute("aria-label","Indicadores clave");h.after(s)})();
{const wr0=wRender;wRender=function(){wr0.apply(this,arguments);try{kpiRender()}catch(e){}}}

/* ---------- Ajustes → Apariencia: Estilo ---------- */
(function proInit(){
 const mkF=()=>{if($("#sprof"))return;const f=document.createElement("div");f.className="field sfld";f.id="sprof";
  f.innerHTML=`<span class="lb"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/></svg>Estilo</span><div class="seg" id="spro"></div><p class="foot" style="margin:8px 0 0">«Profesional»: tarjetas limpias, sin fondo animado y con indicadores clave en el Inicio. «Divertido»: el aspecto de cómic, pensado para centros educativos.</p>`;
  const host=$("#sap");if(host)host.insertBefore(f,host.querySelector(".field")||null);else{const a=$("#sadvf");if(a)a.before(f)}proSeg()};
 mkF();if(typeof setUp==="function"){const o=setUp;setUp=function(){const r=o.apply(this,arguments);if(!$("#sprof"))mkF();else{const sap=$("#sap"),f=$("#sprof");if(sap&&f.parentNode!==sap)sap.insertBefore(f,sap.querySelector(".field"))}return r}}
 addEventListener("storage",e=>{if(e.key==="ep_estilo")proApply()});
 proApply();try{if($("#wg .wh"))wRender()}catch(e){}
})();

/* v17.1 · Los diálogos aparecen ya legibles en el estilo profesional (sin fundido a medias) */
if(typeof auOpen==="function"){const ao0=auOpen;auOpen=function(){const r=ao0.apply(this,arguments);if(proOn())document.querySelectorAll(".mpdi").forEach(d=>d.getAnimations({subtree:true}).forEach(a=>{try{a.finish()}catch(e){}}));return r}}
