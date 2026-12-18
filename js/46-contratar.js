/* =====================================================================
   v40 · Contratar con confianza
   1. Cada vista avisa, sin bloquear nada, si su función no entra en el plan
      de la organización y en qué plan está («Incluido en el plan Empresa»).
   2. Avisos: el piloto gratuito avisa una semana antes de terminar.
   ===================================================================== */
/* Vista → fila de la tabla de planes (PLAN_INC) */
const PLN_VISTA={esg:4,dir:8,cla:6};
function plnFalta(fila){const p=planGet(),c=PLAN_COL[p.id];return PLAN_INC[fila]&&!PLAN_INC[fila][c]}
/* El plan más barato que la incluye */
function plnQuien(fila){const o=["esencial","empresa","corporativo"];return o.find(k=>PLAN_INC[fila][PLAN_COL[k]])||"empresa"}
function plnHtml(fila){return`<span>Incluido en el plan</span> <b>${esc(PLANES[plnQuien(fila)].n)}</b> · <span>${esc(PLAN_INC[fila][0])}</span> <button type="button" class="lnk">Ver tu plan</button>`}
function plnNota(host,id,fila,antes){if(!host)return;let n=$("#"+id);
 if(!plnFalta(fila)){if(n)n.remove();return}
 if(!n){n=document.createElement("p");n.id=id;n.className="plnota";if(antes)host.before(n);else host.after(n)}
 n.innerHTML=plnHtml(fila);n.querySelector("button").onclick=()=>planAbre()}
function plnBalance(){const st=$("#p4 .subtabs"),v=$("#p4")&&$("#p4").dataset.v,f=PLN_VISTA[v];
 if(f===undefined){const n=$("#plnb");if(n)n.remove();return}plnNota(st,"plnb",f)}
function plnEquipos(){const h=$("#h2e");plnNota(h,"plne",5)}
function plnTodo(){try{plnBalance();plnEquipos()}catch(e){}}
{const sv=setView;setView=function(){const r=sv.apply(this,arguments);plnTodo();return r}}
{const ps=planSet;planSet=function(){const r=ps.apply(this,arguments);plnTodo();return r}}
{const g0=go;go=function(){const r=g0.apply(this,arguments);plnTodo();return r}}

/* ---------- 2. El piloto avisa antes de terminar ---------- */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{const p=planGet();if(p.id==="piloto"){const t=planPiloto(p);
 if(t.quedan<=7)L.push({id:"pl:"+p.ini+":"+(t.acabado?"fin":t.quedan<=2?"2":"7"),k:"plan",ic:typeof xic==="function"?xic("award"):"🏅",t:"Piloto gratuito",
  d:t.acabado?"Ha terminado: elegid el plan que encaje para seguir con todo.":t.quedan===1?"Termina mañana: elegid el plan que encaje.":`Termina en ${t.quedan} días: elegid el plan que encaje.`,a:{plan:1}})}}catch(e){}return L}}
{const a0=avOpen;avOpen=function(){const r=a0.apply(this,arguments);try{const L=avList(),i=L.findIndex(x=>x.a&&x.a.plan);if(i>=0){const d=document.querySelector(".xdlg:last-of-type"),b=d&&d.querySelector(`[data-av="${i}"]`);
 if(b){b.removeAttribute("data-av");b.textContent="Ver plan";b.onclick=()=>{xDlgClose(true);planAbre()}}}}catch(e){}return r}}
plnTodo();
