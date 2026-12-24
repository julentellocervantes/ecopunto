/* =====================================================================
   v36 · Rutina diaria
   1. «Últimos registros» (Balance › Informe) dice de cuándo es cada uno: hoy, ayer, 12 dic…
   2. «Como la última» en Anotar: quien vacía cada día el mismo contenedor deja tipo, grupo y zona
      como en su última recogida con un toque y solo escribe los kilos.
   ===================================================================== */
function cuando(ts){const d=new Date(ts),h=new Date();h.setHours(0,0,0,0);const dd=new Date(d);dd.setHours(0,0,0,0);const n=Math.round((h-dd)/864e5);
 if(n===0)return"hoy";if(n===1)return"ayer";if(n>1&&n<7)return d.toLocaleDateString(document.documentElement.lang||"es-ES",{weekday:"long"});
 const o={day:"numeric",month:"short"};if(d.getFullYear()!==h.getFullYear())o.year="numeric";return d.toLocaleDateString(document.documentElement.lang||"es-ES",o).replace(".","")}
function rlFechas(){const L=$("#rl");if(!L)return;[...L.querySelectorAll(".rec")].forEach(el=>{const b=el.querySelector("[data-id]"),r=b&&recs.find(x=>String(x.id)===b.dataset.id),s=el.querySelector("small");
 if(!r||!s||s.dataset.f)return;s.dataset.f=1;const t=document.createElement("time");t.dateTime=new Date(r.ts).toISOString();t.className="rlf";t.textContent=cuando(r.ts);s.prepend(t,s.textContent?" · ":"")})}
{const pv=panel;panel=function(){const r=pv.apply(this,arguments);try{rlFechas()}catch(e){}return r}}
try{rlFechas()}catch(e){}

/* «Como la última» */
function comoUltima(){const r=recs.slice().sort((a,b)=>b.ts-a.ts)[0];return r&&T[r.tipo]?r:null}
function cuPinta(){const w=$("#cuw");const r=comoUltima();if(!w)return;
 if(!r||!TON.includes(r.tipo)){w.hidden=true;return}
 const otro=r.tipo!==R.t||(CLASES.length>1&&r.clase!==R.c)||(ZONAS.length>1&&r.zona!==R.z);
 w.hidden=!otro;const b=w.querySelector("button");
 b.innerHTML=`<span aria-hidden="true">↻</span><span>Como la última: <b>${esc(T[r.tipo].n)}</b>${dondeDe(r)?" · "+esc(dondeDe(r)):""}</span>`}
function cuAplica(){const r=comoUltima();if(!r)return;const pick=(sel,i)=>{const b=$$(sel+" button")[i];if(b&&b.getAttribute("aria-checked")!=="true")b.click()};
 pick("#rt",$$("#rt button").findIndex(b=>b.dataset.sg===r.tipo));if(CLASES.includes(r.clase))pick("#rc",CLASES.indexOf(r.clase));{const Z=zonasV();if(Z.includes(r.zona))pick("#rz",Z.indexOf(r.zona))}
 if(r.tipo==="electronica")pick("#rseg",r.reuse?0:1);
 const k=$("#rk");if(k){k.placeholder="La última vez: "+fmt(r.kg)+" kg";k.focus()}cuPinta()}
{const f=$("#rt")&&$("#rt").closest(".field");if(f){const w=document.createElement("div");w.id="cuw";w.className="cuw";w.hidden=true;
 w.innerHTML='<button type="button" class="chip cub"></button>';f.before(w);w.querySelector("button").onclick=()=>cuAplica();
 $("#p3").addEventListener("click",e=>{if(e.target.closest("#rt,#rc,#rz"))setTimeout(cuPinta,0)});
 const rs=rsum;rsum=function(){const x=rs.apply(this,arguments);try{cuPinta()}catch(e){}return x};cuPinta()}}
