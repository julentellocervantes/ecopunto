/* =====================================================================
   v11 · El mapa del edificio en 3D
   Cuando el mapa está listo (al pulsar «Listo» en el editor) se levanta
   como una maqueta: plantas apiladas, paredes, contenedores con su estado
   (los que toca vaciar llevan una chincheta para verlos desde lejos).
   Se gira arrastrando, se acerca con la rueda o pellizcando, y al tocar
   un contenedor se abre su ficha. Usa three.js (MIT), que solo se descarga
   la primera vez que hace falta (vendor/three-ep.min.js).
   ===================================================================== */
/* El modelo y la vista están en js/25a-maqueta3d.js */

/* ---------- En la ventana del mapa ---------- */
function m3Btns(){if(!MPO)return;const a=MPO.el.querySelector(".mpa");if(!a)return;let s=$("#mp3s");
 if(!s){s=document.createElement("div");s.id="mp3s";s.className="mp3s";s.setAttribute("role","radiogroup");s.setAttribute("aria-label","Vista del mapa");
  s.innerHTML=`<button type="button" role="radio" data-v="2">2D</button><button type="button" role="radio" data-v="3">3D</button><i aria-hidden="true"></i>`;a.prepend(s);
  s.addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(!b)return;const on=b.dataset.v==="3";if(on===!!MPO.v3)return;MPO.v3=on;S.set("ep_map3d",on);MPO.m3new=on;vib(8);mpDraw()})}
 const show=m3Ok()&&!MPO.edit&&!!mpCur()&&m3Has();s.style.display=show?"":"none";s.dataset.v=MPO.v3?"3":"2";s.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-checked",String((b.dataset.v==="3")===!!MPO.v3)))}
function m3Sync(){if(!MPO)return;m3Btns();const w=$("#mpwrap");if(!w)return;const on=MPO.v3&&!MPO.edit&&m3Ok()&&!!mpCur()&&m3Has()&&!w.classList.contains("none");
 MPO.el.classList.toggle("m3on",!!on);
 if(!on){if(M3.view){M3.view.dispose();M3.view=null}const h=$("#mp3h");if(h)h.remove();return}
 let h=$("#mp3h");if(!h){h=document.createElement("div");h.id="mp3h";h.className="mp3h";h.innerHTML=`<div class="mp3l" aria-hidden="true"><span class="mpspin"></span><b>Levantando la maqueta…</b></div>
  <div class="mp3k"><button type="button" data-k="all" aria-pressed="false" title="Todas las plantas" aria-label="Todas las plantas">${mico("layers")}<span>Todas las plantas</span></button><button type="button" data-k="top" title="Vista desde arriba" aria-label="Vista desde arriba">${mico("grid")}</button><button type="button" data-k="ctr" title="Recentrar" aria-label="Recentrar">${mico("eye")}</button></div>
  <p class="mp3t">Arrastra para girar · rueda o pellizco para acercar · toca un contenedor</p>`;w.appendChild(h);
  h.querySelector(".mp3k").addEventListener("click",e=>{const b=e.target.closest("[data-k]"),V=M3.view;if(!b||!V)return;vib(6);V.idle=performance.now();
   if(b.dataset.k==="all"){V.all=!V.all;b.setAttribute("aria-pressed",String(V.all));V.floor(MPO.f)}
   else if(b.dataset.k==="top"){V.incl(V.goal.po<.2?.92:.06)}
   else{V.goal.po=.92;V.goal.az=.62;V.frame()}});
  setTimeout(()=>{const t=h.querySelector(".mp3t");t&&t.classList.add("off")},6000)}
 h.querySelector('[data-k="all"]').hidden=MAP.pl.filter(p=>p.rs.length||p.it.length).length<2;
 const anim=!!MPO.m3new;MPO.m3new=false;
 if(M3.view&&!M3.view.dead){const V=M3.view;if(V.r.domElement.parentElement!==h){V.mira(h);h.prepend(V.r.domElement)}if(V.sig!==m3Sig()||V.C.dark!==m3Col().dark){V.C=m3Col();V.build()}if(V.fi!==MPO.f)V.floor(MPO.f);V.pick(MPO.sel&&MPO.sel.k==="b"?MPO.sel.id:null);if(anim){V.build();V.anim()}m3Focus();return}
 h.classList.add("load");m3Con().then(L=>{if(!MPO||!$("#mp3h")||M3.view)return;const hh=$("#mp3h");
  M3.view=m3View(L,hh,{interactive:true,auto:true,rot:innerWidth<760?1.6:1.15,pierde:()=>{if(M3.view){M3.view.dispose();M3.view=null}if(MPO)mpDraw()},onPick:(b,fi)=>{if(!MPO)return;if(b){if(fi!==MPO.f)MPO.f=fi;MPO.sel={k:"b",id:b.id};vib(6)}else MPO.sel=null;mpDraw();if(b)mpFocusSide()}});
  const V=M3.view;V.r.domElement.setAttribute("role","img");V.r.domElement.setAttribute("aria-label","Maqueta en 3D del edificio");hh.prepend(V.r.domElement);
  V.floor(MPO.f,true);V.pick(MPO.sel&&MPO.sel.k==="b"?MPO.sel.id:null);if(anim||!M3.seen){V.anim();M3.seen=1}hh.classList.remove("load")}).catch(()=>{toast("No se ha podido cargar la vista 3D");MPO.v3=false;mpDraw()})}
function m3Focus(){const V=M3.view;if(!V||!V.m)return;const id=MPO&&MPO.sel&&MPO.sel.k==="b"?MPO.sel.id:null;if(!id){V.goal.tx+=(0-V.goal.tx);V.goal.tz=0;return}
 const g=V.m.bins.find(b=>b.userData.b.id===id);if(!g)return;const f=g.parent,p=new V.L.Vector3();g.getWorldPosition(p);V.goal.tx=p.x*.5;V.goal.tz=p.z*.5;V.goal.ty=f.userData.base+f.userData.tl+.8}
{const d0=mpDraw;mpDraw=function(){d0.apply(this,arguments);try{m3Sync()}catch(e){console.warn(e)}}}
{const o0=mapOpen;mapOpen=function(){const was=!!MPO;o0.apply(this,arguments);if(!was&&MPO){MPO.v3=m3Ok()&&m3Has()&&S.get("ep_map3d",true)!==false;MPO.m3new=false;mpDraw()}}}
{const c0=mapClose;mapClose=function(){if(M3.view){M3.view.dispose();M3.view=null}c0.apply(this,arguments)}}
/* Al pulsar «Listo» en el editor, el plano se convierte en maqueta */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mped");if(!b||!MPO||!MPO.edit)return;if(m3Ok()&&m3Has()){MPO.v3=true;MPO.m3new=true;S.set("ep_map3d",true)}},true);

/* ---------- Captura 3D para el widget de Inicio ---------- */
async function m3Snap(fi){const key=m3Sig()+"|"+fi;if(M3.snap[key])return M3.snap[key];const L=await m3Con();
 const host=document.createElement("div");host.style.cssText="position:fixed;left:-9999px;top:0;width:960px;height:600px;pointer-events:none";document.body.appendChild(host);
 let V;try{V=m3View(L,host,{snap:true,rot:1.35});V.floor(fi,true);V.goal.az=.62;V.goal.po=.9;V.o.auto=true;V.frame(true);V.o.auto=false;V.cur.d*=.94;
  /* un solo fotograma */const c=V.cur,cam=V.cam,sp=Math.sin(c.po);cam.position.set(c.tx+c.d*sp*Math.sin(c.az),c.ty+c.d*Math.cos(c.po),c.tz+c.d*sp*Math.cos(c.az));cam.lookAt(c.tx,c.ty,c.tz);
  const S=Math.max(V.m.W,V.m.H);V.sun.position.set(S*.55,c.ty+S*1.3,S*.35);V.sun.target.position.set(0,c.ty-2,0);V.r.render(V.sc,cam);
  const u=V.r.domElement.toDataURL("image/png");M3.snap={};M3.snap[key]=u;return u}finally{try{V&&V.dispose()}catch(e){}host.remove()}}
/* v58.4 · En la tarjeta de Inicio, la maqueta gira sola. Se monta al acercarse a ella y se suelta al abrir el mapa o el modo pantalla, que
   traen la suya: un móvil no puede con muchas a la vez. Con «reducir movimiento», ahorro de datos o si el móvil le quita el lienzo, la foto fija */
const m3Gira=()=>typeof aceQuieta==="function"&&!aceQuieta()&&acePuede()&&!M3.iniMal;
function m3IniFin(){if(M3.iio){M3.iio.disconnect();M3.iio=null}if(M3.ini){M3.ini.dispose();M3.ini=null}}
function m3IniPon(fi){const V=M3.ini,b=$("#w-mapa .mpwm");if(!V||!b)return;V.mira(b);const d=m3Col();if(V.C.dark!==d.dark){d.rot=V.C.rot;V.C=d;V.build()}else if(V.sig!==m3Sig())V.build();if(V.fi!==fi)V.floor(fi);V.r.domElement.classList.add("on")}
{const w0=wMapa;wMapa=function(){w0.apply(this,arguments);try{const b=$("#w-mapa"),fi=typeof WMF==="number"?WMF:0,p=b&&MAP.pl[fi],btn=b&&b.querySelector(".mpwm");if(!btn||!m3Ok()||!p||!p.rs.length||KIO||MPO){m3IniFin();return}
 btn.classList.add("m3w");if(!btn.querySelector(".m3b"))btn.insertAdjacentHTML("beforeend",`<span class="m3b" aria-hidden="true">3D</span>`);
 if(M3.ini){m3IniPon(fi);return}
 const foto=()=>m3Snap(fi).then(u=>{const bb=$("#w-mapa .mpwm");if(!bb||WMF!==fi||M3.ini)return;let im=bb.querySelector("img.m3i");if(!im){im=new Image();im.className="m3i";im.alt="";im.onload=()=>im.classList.add("on");bb.appendChild(im)}if(im.src!==u)im.src=u}).catch(()=>{});
 const monta=()=>m3Con().then(L=>{const bb=$("#w-mapa .mpwm");if(!bb||M3.ini||KIO||MPO)return;if(!m3Gira())return foto();
  M3.ini=m3View(L,bb,{auto:true,rot:1.35,vel:.2,fps:30,pierde:()=>{M3.iniMal=true;m3IniFin();wMapa()}});M3.ini.floor(WMF,true);requestAnimationFrame(()=>m3IniPon(WMF))}).catch(()=>{});
 if(M3.iio)M3.iio.disconnect();M3.iio=null;const k=m3Sig()+"|"+fi;if(M3.snap[k])foto();
 else if(window.IntersectionObserver){M3.iio=new IntersectionObserver(es=>{if(!es[es.length-1].isIntersecting)return;M3.iio&&M3.iio.disconnect();monta()},{rootMargin:"250px"});M3.iio.observe(btn)}else monta()}catch(e){}}}
{const o0=mapOpen;mapOpen=function(){m3IniFin();return o0.apply(this,arguments)}}

/* ---------- Modo pantalla: la maqueta girando sola ---------- */
{const kr1=kioRender;kioRender=function(){kr1.apply(this,arguments);try{if(!KIO||!m3Ok()||!m3Has())return;const v=KIO.querySelector(".kmpv");if(!v)return;
 /* al terminar de cargar puede tocar ya otra planta: se mira cada vez */
 const cual=()=>{const L=MAP.pl.filter(p=>p.rs.length||p.it.length);return MAP.pl.indexOf(L[kioPl()%L.length])};v.classList.add("m3k");
 const put=()=>{const V=M3.tv,fi=cual();if(!V||!KIO)return;const vv=KIO.querySelector(".kmpv");if(!vv)return;const sv=vv.querySelector("svg");if(sv)sv.remove();V.mira(vv);
  if(V.sig!==m3Sig())V.build();if(V.fi!==fi)V.floor(fi);V.frame()};
 if(M3.tv&&!M3.tv.dead){put();return}if(M3.tvn>3)return;
 m3Con().then(L3=>{if(!KIO||M3.tv)return;const vv=KIO.querySelector(".kmpv");if(!vv)return;
  M3.tv=m3View(L3,vv,{auto:true,vel:.16,dark:!(typeof TLE!=="undefined"&&TLE.si),rot:1.5,pierde:V=>{V.dispose();if(M3.tv===V)M3.tv=null;M3.tvn=(M3.tvn||0)+1;if(KIO)kioRender()}});M3.tv.floor(cual(),true);M3.tv.anim();put()}).catch(()=>{})}catch(e){}}}
{const ko0=kioOpen;kioOpen=function(){m3IniFin();M3.tvn=0;return ko0.apply(this,arguments)}}
{const kc0=kioClose;kioClose=function(){if(M3.tv){M3.tv.dispose();M3.tv=null}const r=kc0.apply(this,arguments);if(curTab===0)wMapa();return r}}
