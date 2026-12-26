/* =====================================================================
   v58 · Anotar y Balance, con vuestros contenedores
   Anotar: el contenedor del residuo elegido se va llenando con los kilos que se escriben. En el ordenador va encima de una báscula, al
   lado, con lo que hay que saber de ese residuo; en el móvil, junto a los kilos. Al guardar, cae dentro y se cierra.
   Balance: «Kilos por tipo» es un gráfico en el que cada contenedor sube sobre su columna; al tocar un mes, suben o bajan.
   Las escenas se montan al entrar en la pestaña y se sueltan al salir (js/acera3d.js). Sin tarjeta gráfica, todo sigue como antes.
   ===================================================================== */
const BAS={a:null,h:null,n:0,k:"",t:0};
const basKg=()=>{const v=parseFloat($("#rk").value.trim().replace(",","."));return v>0?Math.min(v,1e4):0};
const basCont=(v,ab)=>({k:R.t,c:T[R.t].c,p:!!(LERD[R.t]&&LERD[R.t].p),v,ab});
/* Lleno del todo es lo que cabe en ese contenedor: el de vuestra lista, o el que se suele usar */
const basNivel=kg=>kg?Math.min(1,Math.max(.14,kg/Math.max(1,binKg(aceBin(R.t))))):0;
function basTexto(){const b=$("#bas");if(!b||b.dataset.k===R.t)return;b.dataset.k=R.t;const t=T[R.t];b.querySelector("b").textContent=t.n;b.querySelector("span").textContent=t.cont;b.querySelector("p").textContent=t.t}
function basSync(){if(!T[R.t])return;basTexto();const a=BAS.a;if(!a||BAS.t)return;const kg=basKg();a.pon({conts:[basCont(basNivel(kg),kg?1:0)]});a.pesa(kg?fmt(kg):"");if(BAS.k!==R.t){BAS.k=R.t;a.toca(R.t)}if(!aceQuieta())a.dale(1200)}
const basSitio=()=>ACE_MV.matches?$(".basm"):$("#bas .bas3");
function basFin(){BAS.n++;clearTimeout(BAS.t);BAS.t=0;if(BAS.a){BAS.a.fin();BAS.a=null}if(BAS.h)BAS.h.classList.remove("on");BAS.h=null}
function basMonta(){const h=basSitio();if(BAS.a&&BAS.h===h)return;basFin();if(curTab!==1||!h||!T[R.t])return;const n=BAS.n;basTexto();
 aceTrae().then(L=>{if(n!==BAS.n||curTab!==1||!h.clientWidth)return;const kg=basKg();BAS.h=h;BAS.k=R.t;BAS.a=acera3d(L,h,{modo:"solo",bascula:ACE_MV.matches?false:kg?fmt(kg):true,conts:[basCont(basNivel(kg),kg?1:0)],entra:false,ocio:false,hora:11,quieto:aceQuieta(),vivo:900,pierde:basFuera});h.classList.add("on")})
 .catch(e=>{console.warn("Sin 3D en Anotar:",e.message);basFuera()})}
function basFuera(){basFin();$("#p3").classList.remove("bas3d");const b=$("#bas"),m=$(".basm");if(b)b.remove();if(m)m.remove()}
/* Al guardar cae en este contenedor, no en el dibujo del centro de la pantalla (js/78-relieve.js pregunta) */
const basCae=k=>{if(!BAS.a||curTab!==1||k!==R.t||aceQuieta())return false;const r=BAS.h.getBoundingClientRect(),m=$("#main").getBoundingClientRect();if(r.bottom<m.top+60||r.top>m.bottom-40)return false;basGuarda(k,recs[0].kg);return true};
function basGuarda(k,kg){const a=BAS.a;if(!a)return;const v=Math.max(.5,basNivel(kg));clearTimeout(BAS.t);BAS.t=setTimeout(()=>{BAS.t=0;basSync()},1900);a.cae(k,{v,ab:0,n:kg>=8?2:1})}

/* ---------- Balance: los kilos de cada tipo, en columnas ---------- */
const GR3={a:null,h:null,n:0,cl:""};
const gr3Dat=()=>{const x=balMeses().find(m=>m.a===BMES&&m.kg),K={};(x?x.L:recs).forEach(r=>K[r.tipo]=(K[r.tipo]||0)+r.kg);return Object.entries(K).filter(e=>T[e[0]]&&e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,ACE_MV.matches?8:10)};
/* La altura es la de siempre: el doble de kilos, el doble de columna */
const gr3Alto=D=>Object.fromEntries(D.map(([k,v])=>[k,v/D[0][1]]));
function gr3Fin(){GR3.n++;if(GR3.a){GR3.a.fin();GR3.a=null}GR3.h&&GR3.h.classList.remove("on");GR3.cl=""}
function gr3Sync(){const b=$("#bt"),c=b&&b.closest(".box");if(!c||!acePuede())return;const D=conSede(sdFija(),gr3Dat),ver=curTab===3&&$("#p4").dataset.v==="res"&&D.length>1;let h=c.querySelector(".gr3");
 if(D.length<2){gr3Fin();if(h)h.remove();c.classList.remove("con3");return}
 if(!h){h=document.createElement("div");h.className="gr3";h.setAttribute("aria-hidden","true");b.before(h);c.classList.add("con3")}GR3.h=h;if(!ver){gr3Fin();return}
 /* tan alto como pidan las columnas a lo ancho que queden, sin dejar hueco encima */
 h.style.height=Math.round(Math.max(130,Math.min(250,4.06*b.clientWidth/(Math.max(D.length,5)*1.1+.3))))+"px";
 const cl=D.map(e=>e.join(":")).join();if(GR3.a){if(cl===GR3.cl)return;const mism=GR3.a.conts.map(q=>q.k).join()===D.map(e=>e[0]).join();GR3.cl=cl;if(mism)return void GR3.a.barras(gr3Alto(D));gr3Fin();GR3.cl=cl}
 const n=++GR3.n;aceTrae().then(L=>{if(n!==GR3.n||curTab!==3||!h.clientWidth)return;GR3.cl=cl;GR3.a=acera3d(L,h,{modo:"frente",calle:false,min:5,conts:D.map(([k])=>({k,c:T[k].c,p:!!(LERD[k]&&LERD[k].p),v:.8,ab:1})),entra:false,ocio:false,hora:11,quieto:aceQuieta(),vivo:900,pierde:gr3Fuera});h.classList.add("on");GR3.a.barras(gr3Alto(D))})
 .catch(e=>{console.warn("Sin 3D en Balance:",e.message);gr3Fuera()})}
function gr3Fuera(){gr3Fin();const h=$(".gr3");if(h){h.closest(".box").classList.remove("con3");h.remove()}}

if(acePuede()){
 const P=$("#p3"),f=$("#rk").closest(".field");P.classList.add("bas3d");f.classList.add("basf");f.insertAdjacentHTML("beforeend",'<div class="basm" aria-hidden="true"></div>');
 $("#p3 .rcol").insertAdjacentHTML("afterbegin",'<div class="box" id="bas"><div class="bas3" aria-hidden="true"></div><div><b></b><span></span><p></p></div></div>');
 for(const ev of ["click","keydown"])P.addEventListener(ev,()=>setTimeout(basSync,0));$("#rk").addEventListener("input",()=>basSync());
 const s0=rsum;rsum=function(){const r=s0.apply(this,arguments);setTimeout(basSync,0);return r};
 const g0=go0;go0=function(){const r=g0.apply(this,arguments);setTimeout(()=>{if(curTab===1)basMonta();else basFin();gr3Sync()},curTab===1||curTab===3?120:0);return r};
 ACE_MV.addEventListener("change",()=>{if(curTab===1)basMonta()});
 const p0=panel;panel=function(){const r=p0.apply(this,arguments);try{gr3Sync()}catch(e){}return r};
 const v0=setView;setView=function(){const r=v0.apply(this,arguments);try{gr3Sync()}catch(e){}return r};
 basTexto();if(curTab===1||curTab===3)addEventListener("load",()=>setTimeout(()=>{if(curTab===1)basMonta();gr3Sync()},300))}
