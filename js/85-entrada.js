/* =====================================================================
   v58.4 · La entrada, en 3D
   Quien aún no ha entrado ve la misma calle que tendrá en Inicio: un hotel, un bar, una tienda, una oficina y un taller, uno detrás de
   otro, cada uno con sus contenedores. Algo cae dentro y el gestor se lo lleva. El cielo es el de la hora que es.
   La escena es js/acera3d.js, traída como en js/79-acera.js. Sin tarjeta gráfica, con el ahorro de datos o si el móvil le quita el lienzo,
   quedan los contenedores dibujados. Con el alta abierta se para: allí está la calle de la empresa.
   ===================================================================== */
const ENT={a:null,n:0,i:0,L:[
 {neg:"hotel",t:"Vuestro hotel",c:"organico vidrio papel textil envases",cae:["organico","vidrio","textil"],va:["papel","vidrio"]},
 {neg:"cafeteria",t:"Vuestro bar",c:"organico vidrio aceite envases resto",cae:["vidrio","aceite","organico"],va:["aceite","organico"]},
 {neg:"fruteria",t:"Vuestra tienda",c:"organico papel madera envases resto",cae:["papel","organico","madera"],va:["madera","papel"]},
 {neg:"oficina",t:"Vuestra oficina",c:"papel envases toner electronica resto",cae:["papel","toner","envases"],va:["papel","electronica"]},
 {neg:"coches",t:"Vuestro taller",c:"metal neumaticos ler130208 papel resto",cae:["metal","neumaticos","papel"],va:["neumaticos","metal"]}]};
const ENT_PC=matchMedia("(min-width:900px)");
const entVista=()=>ENT_PC.matches?{ex:.72,libre:"izq",pie:46,izq:Math.round($("#enter2").getBoundingClientRect().right)+20}:{ex:.5,libre:"",pie:8,izq:0};
const entConts=s=>s.c.split(" ").map((k,i)=>({k,c:T[k].c,p:!!(LERD[k]&&LERD[k].p),v:.3+(i*37%5)*.1,ab:0}));
const entDatos=s=>({neg:s.neg,nombre:cpTr(s.t),conts:entConts(s)});
/* La calle ya está puesta antes de que llegue el 3D; los dibujos, solo si no va a llegar */
function entFuera(){entFin();const h=$("#bvc");if(h)h.innerHTML=`<div class="bvd">${ENT.L[0].c.split(" ").map(k=>`<i class="o3 o3-c-${k}"></i>`).join("")}</div>`}
function entFin(){ENT.n++;if(ENT.a){ENT.a.fin();ENT.a=null}const h=$("#bvc");h&&h.classList.remove("on")}
const entVe=()=>wl.isConnected&&!wl.classList.contains("out")&&$("#onb").hidden&&$("#bvc").clientWidth>0;
function entCielo(){const h=aceHora();wl.dataset.cielo=aceCielo(h);if(ENT.a)ENT.a.hora(h)}
async function entRonda(a,n){const sigue=()=>n===ENT.n&&ENT.a===a;
 for(;;){const s=ENT.L[ENT.i%ENT.L.length];
  await a.espera(2.6);for(const k of s.cae){if(!sigue())return;await a.cae(k);await a.espera(.35)}
  if(!sigue())return;await a.espera(.8);await a.camion(s.va);await a.espera(1.4);if(!sigue())return;
  ENT.i++;entCielo();a.pon(entDatos(ENT.L[ENT.i%ENT.L.length]))}}
async function entMonta(){if(!entVe())return;entCielo();if(!acePuede())return entFuera();if(ENT.a)return;const n=++ENT.n;
 try{const L=await aceTrae();
  /* el rótulo va en el idioma elegido y con su letra: se esperan un momento */
  for(let i=0;i<30&&LANG!=="es"&&!I18N.ready;i++)await new Promise(ok=>setTimeout(ok,100));
  if(n!==ENT.n||!entVe())return;const h=$("#bvc");h.innerHTML='<div class="bvl"></div>';
  const a=ENT.a=acera3d(L,h.firstChild,{...entDatos(ENT.L[ENT.i%ENT.L.length]),...entVista(),modo:"frente",hora:aceHora(),quieto:aceQuieta(),vivo:9000,pierde:entFuera});
  h.classList.add("on");if(!aceQuieta())entRonda(a,n)}
 catch(e){console.warn("Sin 3D en la entrada:",e.message);entFuera()}}
if(wl.isConnected&&$("#bvc")){
 addEventListener("resize",()=>{if(ENT.a)ENT.a.pon({...entVista(),conts:entConts(ENT.L[ENT.i%ENT.L.length])})});
 new MutationObserver(()=>{if($("#onb").hidden)entMonta();else entFin()}).observe($("#onb"),{attributes:true,attributeFilter:["hidden"]});
 {const e0=enter;enter=function(){const r=e0.apply(this,arguments);if(!wl.isConnected)entFin();else if(wl.classList.contains("out"))setTimeout(entFin,380);return r}}
 entCielo();
 /* con la presentación encima no se vería crecer el edificio */
 {const t=setInterval(()=>{if($("#intro"))return;clearInterval(t);entMonta()},120)}
}
