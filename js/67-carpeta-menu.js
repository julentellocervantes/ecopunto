/* =====================================================================
   v51 · La carpeta, en el menú
   Es a lo que viene una empresa (y lo que paga) y estaba escondida: Balance › Para dirección, la tercera de siete
   pestañas. Ahora tiene su sección. Inicio · Anotar · Carpeta · Balance.
   - Comparte panel con Balance (#p4), que se reparte en dos familias de vistas, y todo lo que ya abría una vista
     (avisos, búsqueda, enlaces #resultados/ges) sigue funcionando: setView enciende la sección que toca.
       Carpeta: cómo está, las entregas al gestor, el informe y ESG.
       Balance: el resumen, dirección, los departamentos y las sedes.
   - En el móvil, «Equipos» pasa a «Más»: una oficina lo usa de vez en cuando, y ocupaba un sitio de cinco.
   - Lo que a un negocio pequeño no le dice nada (comparar departamentos cuando solo hay uno, sedes con un solo local,
     los indicadores GRI) no sale en sus pestañas. Se abre desde la búsqueda y vuelve en cuanto hace falta.
   ===================================================================== */
const CPV=["carp","ges","inf","esg"];
const cpFam=v=>CPV.includes(v)?"carp":"bal";
const vistaP4=()=>$("#p4").dataset.v||"res";
const vistaHash=v=>"#resultados"+(v&&v!=="res"?"/"+v:"");
const conSedes=()=>(typeof XS!=="undefined"&&XS&&XS.sedes||[]).length>1||+BIZ.nsed>1;
/* La última vista de Balance: a ella vuelve su botón cuando se viene de la carpeta */
let BALV="res";
{const v=S.get("ep_bv","");if(v&&cpFam(v)==="bal"&&$('#p4 .subtabs [data-v="'+v+'"]'))BALV=v}

/* Pestañas de la sección abierta, y el orden de cada una */
{const st=$("#p4 .subtabs"),b=v=>st.querySelector('[data-v="'+v+'"]');
 ["res","dir","cla","sed"].concat(CPV).forEach(v=>{const x=b(v);if(x)st.appendChild(x)});
 b("carp").onclick=()=>setView("carp")}
function cpTabs(){const p=$("#p4"),v=vistaP4(),f=cpFam(v),g=sinGrupos(),eq=esEquipo(),no={cla:g&&!conSedes(),sed:g&&!conSedes(),esg:g};
 p.dataset.fam=f;
 $$("#p4 .subtabs button").forEach(b=>{const k=b.dataset.v;b.hidden=cpFam(k)!==f||(!!no[k]&&k!==v)||eq&&!qaVe(k)});
 const h=$("#h4p");if(h&&h.dataset.f!==f){h.dataset.f=f;h.textContent=f==="carp"?"Carpeta de auditoría":"Balance"}}
/* El menú: qué sección está encendida y dónde va la burbuja de la barra del móvil */
function cpNav(){cpTabs();const c=curTab===3&&cpFam(vistaP4())==="carp",eq=esEquipo();
 $$(".nv button:not(#tbmas)").forEach(b=>{const o=b.hasAttribute("data-cp")?c:+b.dataset.t===curTab&&!c;
  b.classList.toggle("on",o);if(o)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 const tb=$(".tabbar"),m=$("#tbmas");if(!tb)return;
 const L=eq?["0","1","3"]:["0","1","c","3"],k=c?"c":String(curTab),i=L.indexOf(k);
 tb.dataset.i=k;tb.style.setProperty("--i",i<0?L.length:i);if(m&&!MV.o)m.classList.toggle("on",i<0)}
/* La dirección dice qué vista se ve: así se puede guardar en marcadores y al recargar se vuelve a ella */
function cpHash(){if(curTab!==3||location.hash.indexOf("#resultados")!==0)return;const h=vistaHash(vistaP4());try{if(location.hash!==h)history.replaceState(history.state,"",h)}catch(e){}}
{const g0=go0;go0=function(i){const r=g0.apply(this,arguments);if(i===3&&cpFam(vistaP4())==="bal")BALV=vistaP4();cpHash();cpNav();return r}}
{const s0=setView;setView=function(){const r=s0.apply(this,arguments),v=vistaP4();if(cpFam(v)==="bal")BALV=v;else S.set("ep_bv",BALV);cpNav();return r}}
/* La carpeta se repinta al entrar en ella, y también si los datos cambian mientras se mira (al anotar, o al llegar los de la organización) */
function cpFresca(){if(vistaP4()==="carp"&&!esEquipo())try{dirCumView()}catch(e){}}
{const s0=setView;setView=function(){const r=s0.apply(this,arguments);cpFresca();return r}}
{const p0=panel;panel=function(){const r=p0.apply(this,arguments);cpFresca();return r}}
/* Pasar de una sección a la otra deja la anterior en el historial: el botón Atrás del móvil vuelve a ella */
const tabCp=tab;
function cpAbre(v){
 if(curTab!==3){if(vistaP4()!==v)setView(v);else cpFresca();tabCp(3);cpHash();return}
 if(vistaP4()===v){$("#main").scrollTop=0;return}
 vib(8);try{history.pushState({i:3},"",vistaHash(v))}catch(e){}
 setView(v);const h=$("#h4p");if(h)h.focus({preventScroll:true})}
tab=function(i){if(i===3&&cpFam(vistaP4())==="carp")return cpAbre(BALV);const r=tabCp.apply(this,arguments);cpHash();return r};
$$(".nv [data-cp]").forEach(b=>b.onclick=()=>cpAbre("carp"));
addEventListener("popstate",()=>{if(location.hash==="#resultados"&&vistaP4()!=="res")setView("res")},true);
/* Al arrancar en otra sección, Balance se queda en su última vista */
if(curTab!==3&&cpFam(vistaP4())==="carp")setView(BALV);

/* «Equipos», en la hoja «Más» del móvil */
SIC.mvlap='<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>';
{const t0=mvTiles;mvTiles=function(){const L=t0.apply(this,arguments);if(!qaSinRaee())L.splice(4,0,["mvlap","Equipos",()=>tab(2)]);return L}}
/* En el ordenador, un negocio pequeño sin equipos dados de alta no lo lleva en la barra lateral */
function cpEquipos(){const b=$('.sidenav [data-t="2"]');if(b)b.hidden=sinGrupos()&&!(INV||[]).length&&curTab!==2}
{const p0=equipoUI;equipoUI=function(){const r=p0.apply(this,arguments);cpNav();cpEquipos();return r}}
{const b0=buildRegSegs;buildRegSegs=function(){const r=b0.apply(this,arguments);cpNav();cpEquipos();return r}}
{const g0=go;go=function(){const r=g0.apply(this,arguments);cpEquipos();return r}}
cpNav();cpEquipos();
