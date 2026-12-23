/* =====================================================================
   v40 · Contratar con confianza
   1. Cada vista dice si su función no entra en el plan de la organización y en
      qué plan está. Desde la v53, además, no se abre (47-piloto.js).
   2. Avisos: el piloto gratuito avisa una semana antes de terminar.
   ===================================================================== */
/* Vista → fila de la tabla de planes (PLAN_INC). «sed» no es una fila: comparar sedes depende de cuántas trae el plan */
const PLN_VISTA={esg:4,dir:8,cla:6,sed:"sed"};
/* En el piloto se pueden dejar listas las sedes; el Esencial es de una */
function plnFalta(fila){const p=planGet(),c=PLAN_COL[p.id];return fila==="sed"?p.id==="esencial":!!PLAN_INC[fila]&&!PLAN_INC[fila][c]}
/* La fila que falta para abrir una vista de Balance, o null si se puede abrir */
const plnCierra=v=>{const f=PLN_VISTA[v];return f!==undefined&&plnFalta(f)?f:null};
/* El plan más barato que la incluye */
function plnQuien(fila){if(fila==="sed")return planUso().sedes>5?"corporativo":"empresa";const o=["esencial","empresa","corporativo"];return o.find(k=>PLAN_INC[fila][PLAN_COL[k]])||"empresa"}
/* La tarjeta que ocupa el sitio de lo que no entra (la escribe pilTarjeta, en 47-piloto.js) */
function plnNota(host,id,fila){let n=$("#"+id);if(n&&(fila===null||n.dataset.f!==String(fila))){n.remove();n=null}if(!host||fila===null)return;
 if(!n){n=document.createElement("p");n.id=id;n.dataset.f=fila;n.className="plnota";host.after(n)}pilTarjeta(n,fila)}
function plnBalance(){plnNota($("#p4 .subtabs"),"plnb",plnCierra($("#p4").dataset.v))}
function plnEquipos(){plnNota($("#h2e"),"plne",plnFalta(5)?5:null)}
function plnTodo(){try{plnBalance();plnEquipos()}catch(e){}}
{const sv=setView;setView=function(){const r=sv.apply(this,arguments);plnTodo();return r}}
{const g0=go;go=function(){const r=g0.apply(this,arguments);plnTodo();return r}}

/* ---------- 2. El piloto avisa antes de terminar ---------- */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{const p=planGet();if(p.id==="piloto"){const t=planPiloto(p);
 if(t.quedan<=7)L.push({id:"pl:"+p.ini+":"+(t.acabado?"fin":t.quedan<=2?"2":"7"),k:"plan",ic:typeof xic==="function"?xic("award"):"🏅",t:p.src==="cancelado"?"Vuestro plan ha terminado":"Piloto gratuito",
  d:p.src==="cancelado"?"Elegid un plan para seguir anotando.":t.acabado?"Ha terminado: elegid un plan para seguir anotando.":t.quedan===1?"Termina mañana: elegid el plan que encaje.":`Termina en ${t.quedan} días: elegid el plan que encaje.`,a:{plan:1}})}}catch(e){}return L}}
{const a0=avOpen;avOpen=function(){const r=a0.apply(this,arguments);try{const L=avList(),i=L.findIndex(x=>x.a&&x.a.plan);if(i>=0){const d=document.querySelector(".xdlg:last-of-type"),b=d&&d.querySelector(`[data-av="${i}"]`);
 if(b){b.removeAttribute("data-av");b.textContent="Ver plan";b.onclick=()=>{xDlgClose(true);planAbre()}}}}catch(e){}return r}}
