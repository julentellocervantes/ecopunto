/* =====================================================================
   v58 · Modo pantalla: vuestra calle, en directo
   En la tele del vestíbulo o de la cocina se ve vuestro negocio en 3D, con vuestro nombre en el rótulo y el cielo de la hora que es.
   Delante, vuestros contenedores con los kilos de hoy: cuando alguien anota desde su móvil, cae dentro; cuando se apunta una entrega,
   viene el camión. Los datos salen en el cielo de uno en uno y en grande, para leerlos desde lejos. Antes eran ocho tarjetas a la vez.
   Sin tarjeta gráfica se queda la pantalla de siempre (js/11-mejoras.js), que también pone aquí el contenido de cada dato.
   ===================================================================== */
const TLE={a:null,h:null,kg:null,ent:null,si:false,n:0,dat:[],t0:0,calle:-1,edi:false,wl:null,rt:0};
const tleAlto=()=>innerHeight>innerWidth,tleHora=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60};
const tleVista=()=>tleAlto()?{modo:"frente",ex:.5,caben:5,min:5,crece:1.02,libre:"",pie:innerWidth*.075}:{modo:"frente",ex:.71,caben:innerWidth/innerHeight>1.5?11:8,min:innerWidth/innerHeight>1.5?11:8,libre:"izq",pie:Math.min(innerWidth,innerHeight*1.78)*.036};
/* Debajo de cada contenedor, qué es y cuánto lleva hoy */
function tleTags(R){const b=TLE.h&&TLE.h.querySelector(".tlt");if(!b)return;const D=new Map(TLE.dat.map(d=>[d.k,d])),cl=R.map(r=>r.k+(D.get(r.k)||{}).kg).join();
 if(b.dataset.k!==cl){b.dataset.k=cl;b.innerHTML=R.map(r=>{const d=D.get(r.k)||{};return`<div><span>${esc(tipoC(r.k))}</span>${d.kg?`<b>${fmt(d.kg)} kg</b>`:""}</div>`}).join("")}
 R.forEach((r,i)=>{const x=b.children[i].style;x.left=(r.x-r.w*.62).toFixed(1)+"px";x.width=(r.w*1.24).toFixed(1)+"px"})}
/* Los datos, de uno en uno: cada 15 segundos toca el siguiente. Los que no dicen nada todavía no salen */
function tlePinta(){const g=KIO.querySelector(".kgrid"),q=s=>g.querySelector(s);KIO.classList.add("k3");KIO.prepend(TLE.h);
 const P=[q(".kdv"),recs.length&&q(".kring"),recs.length&&q(".kk:not(.kco)"),q(".klg:has(.kr)"),recs.length&&q(".kco"),q(".klast:has(li)"),q(".ktip"),g.querySelectorAll(".kbars>span").length>2&&q(".kch")].filter(Boolean),mapa=q(".kmp"),i=TIPI-TLE.t0;
 /* Con mapa, el edificio ocupa la pantalla entera: es lo primero que sale y vuelve cada dos datos, cada vez con otra planta. Si mientras
    tanto alguien anota o se apunta una entrega, se pasa a la calle, que es donde se ve caer */
 if(mapa&&i%3===0&&TLE.calle!==TIPI&&TLE.a){const D=conSede(sdFija(),()=>aceDatos(tleVista().caben)),n=aceDif(D,TLE);if(n.sube.length||n.nue.length)TLE.calle=TIPI}
 const edi=!!mapa&&i%3===0&&TLE.calle!==TIPI,v=edi?mapa:mapa&&i%3===0?q(".kk:not(.kco)"):P[(mapa?i-Math.floor(i/3)-1:i)%P.length],llega=edi&&!TLE.edi;TLE.edi=edi;KIO.classList.toggle("kedi",edi);
 if(mapa)P.push(mapa);P.forEach(x=>x.classList.toggle("ve",x===v));KIO.dataset.ve=v?[...v.classList].find(c=>c!=="kc"&&c!=="ve"&&c!=="kk")||"kk":"";const M=typeof M3!=="undefined"&&M3.tv;if(M){M.pausa=!edi;if(llega&&!aceQuieta())M.anim()}
 const H=KIO.querySelector(".kh"),qr=q(".kqr");if(qr)H.append(qr);
 tleSync();if(v&&v.classList.contains("ktip")&&TLE.a){const t=v.querySelector("b").textContent,d=TLE.dat.find(d=>T[d.k].n===t);if(d)TLE.a.toca(d.k)}}
function tleCielo(h){if(typeof cielo3!=="function")return;const n=h<6.2||h>=20.4;KIO.classList.toggle("knoche",n);KIO.style.setProperty("--cie",cielo3(h));if(TLE.a)TLE.a.hora(h)}
function tleSync(){const v=tleVista();TLE.dat=conSede(sdFija(),()=>aceDatos(v.caben));tleCielo(tleHora());const a=TLE.a;if(!a)return;aceHaz(a,TLE.dat,TLE,aceDif(TLE.dat,TLE),!aceQuieta(),v);if(!aceQuieta())a.dale(16500)}
async function tleMonta(){try{const L=await aceTrae();if(!KIO||TLE.a||!TLE.h)return;tleSync();const logo=await aceLogo(CFG.logo),c=TLE.h.firstElementChild;if(!KIO||TLE.a||!c.clientWidth)return;
  TLE.a=acera3d(L,c,{neg:aceNeg(CFG.neg,CFG.sec),nombre:CFG.nombre,logo,...tleVista(),conts:TLE.dat,hora:tleHora(),quieto:aceQuieta(),cambia:tleTags,pierde:tleFuera});TLE.h.classList.add("on");tleSync()}
 catch(e){console.warn("Sin 3D en el modo pantalla:",e.message);tleFuera()}}
kioPl=()=>TLE.si?Math.floor((TIPI-TLE.t0)/3):TIPI;
function tleFin(){if(TLE.a){TLE.a.fin();TLE.a=null}TLE.h=TLE.kg=TLE.ent=null;TLE.si=false;if(TLE.wl){TLE.wl.release().catch(()=>{});TLE.wl=null}}
function tleFuera(){const w=TLE.wl;TLE.wl=null;tleFin();TLE.wl=w;if(KIO)kioRender()}
/* La tele no se apaga mientras el modo pantalla está abierto */
const tleVela=()=>{if(KIO&&!document.hidden&&navigator.wakeLock)navigator.wakeLock.request("screen").then(w=>{if(KIO)TLE.wl=w;else w.release()}).catch(()=>{})};
document.addEventListener("visibilitychange",()=>{if(KIO)tleVela()});
/* El botón de salir y el puntero se ven al mover el ratón */
const tleMueve=()=>{if(!KIO)return;KIO.classList.add("kmv");clearTimeout(TLE.rt);TLE.rt=setTimeout(()=>{if(KIO)KIO.classList.remove("kmv")},3500)};
{const r0=kioRender;kioRender=function(){if(KIO)KIO.classList.remove("k3","kedi");const r=r0.apply(this,arguments);if(KIO&&TLE.si)tlePinta();return r};
 const o0=kioOpen;kioOpen=function(){if(KIO)return;TLE.si=acePuede();TLE.t0=TIPI;TLE.calle=-1;TLE.edi=false;if(TLE.si){TLE.h=document.createElement("div");TLE.h.className="tle";TLE.h.setAttribute("aria-hidden","true");TLE.h.innerHTML='<div class="tlc"></div><div class="tlt"></div>'}
  const r=o0.apply(this,arguments);if(KIO){tleVela();KIO.addEventListener("pointermove",tleMueve);tleMueve();if(TLE.si)tleMonta()}return r};
 const c0=kioClose;kioClose=function(){tleFin();return c0.apply(this,arguments)}}
