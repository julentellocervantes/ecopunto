/* EcoPunto · web de presentación: recorrido, vídeos, precios y formulario de contacto.
   El comprobador «¿Qué os pide la ley?» está en ley.js.
   La solicitud se guarda en Supabase con la función ep_demo_request (supabase/v8_empresas.sql). */
(function(){
 const SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const tr=s=>typeof i18nStr==="function"?i18nStr(s):s;

 /* ---------- Vídeos: en bucle todo el rato. Si el navegador no deja reproducir solo (p. ej. ahorro de batería en iPhone), arrancan al primer toque ---------- */
 const vids=$$("video[data-auto]");
 const go=v=>{v.muted=true;v.loop=true;const p=v.play();p&&p.catch(()=>{})};
 if("IntersectionObserver" in window){const vo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){vo.unobserve(e.target);e.target.preload="auto";go(e.target)}}),{rootMargin:"400px"});vids.forEach(v=>vo.observe(v))}else vids.forEach(go);
 const kick=()=>vids.forEach(v=>{if(v.paused&&v.preload==="auto")go(v)});["touchstart","pointerdown","scroll"].forEach(t=>addEventListener(t,kick,{passive:true,once:t!=="scroll"}));
 /* un vídeo que se queda parado (pestaña en segundo plano, etc.) vuelve a arrancar */
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)kick()});

 /* ---------- Al bajar: las secciones aparecen y la maqueta 3D se endereza ---------- */
 const rv=$$("[data-r]");
 if(rv.length&&"IntersectionObserver" in window&&!RM){document.documentElement.classList.add("rv");
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -12% 0px"});rv.forEach(e=>io.observe(e))}

 /* ---------- Formulario de contacto ---------- */
 const f=$("#df");if(!f)return;
 f.addEventListener("submit",async e=>{e.preventDefault();const err=$("#derr"),ok=$("#dokm"),b=$("#dsend");err.textContent="";
  if($("#dw").value)return;
  const pl=$("#dpl"),plt=pl&&pl.value?pl.options[pl.selectedIndex].text:"",d={name:$("#dn").value.trim(),org:$("#do").value.trim(),email:$("#de").value.trim(),size:$("#dp").value,sites:$("#ds").value,msg:((plt?"[Plan: "+plt+"] ":"")+$("#dm").value.trim()).trim()};
  const bad=!d.name?"#dn":!d.org?"#do":!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)?"#de":!$("#dok").checked?"#dok":"";
  if(bad){err.textContent=bad==="#de"?"Escribe un email válido.":bad==="#dok"?"Marca la casilla de privacidad para enviarla.":"Rellena tu nombre y el de la empresa.";$(bad).focus();return}
  b.disabled=true;b.textContent="Enviando…";
  try{const r=await fetch(SB_URL+"/rest/v1/rpc/ep_demo_request",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify({p_data:d})});
   if(!r.ok)throw new Error(String(r.status));
   f.querySelectorAll("input,select,textarea").forEach(x=>x.disabled=true);b.hidden=true;ok.hidden=false;ok.textContent=tr("¡Recibido, {0}! Os escribiremos a {1} para preparar la presentación con vuestros datos.").replace("{0}",d.name.split(" ")[0]).replace("{1}",d.email);ok.setAttribute("tabindex","-1");ok.focus()}
  catch(x){b.disabled=false;b.textContent="Pedir la presentación";err.textContent=tr("No se ha podido enviar ahora mismo. Vuelve a intentarlo en un rato.")}})
})();
/* ---------- Precios: cambia aquí los importes (sin IVA, en euros) ---------- */
const PRECIOS={esencial:29,empresa:79,mesesGratisAlAno:2};
/* ---------- Pagos con tarjeta (v43): enlaces de pago de Stripe ----------
   Pega aquí los enlaces de Stripe (Payment Links, https://buy.stripe.com/…) de cada plan.
   Mientras estén vacíos o sean de prueba (test_), los botones «Contratar ya con tarjeta» no se ven: un enlace
   de prueba rechaza las tarjetas de verdad. Para probarlos, abrid la web con ?pago=prueba.
   Los mismos enlaces van en js/53-pagos.js (la app). Pasos en docs/pagos-stripe.md. */
const PAGOS={esencial:{mes:"https://buy.stripe.com/test_eVqaEW1yAeX4bX47QUd3i00",ano:"https://buy.stripe.com/test_eVqdR81yA3em8KSefid3i01"},empresa:{mes:"https://buy.stripe.com/test_9B6aEW5OQ9CK7GOb36d3i02",ano:"https://buy.stripe.com/test_00w7sK6SUbKSbX49Z2d3i03"}};
(function(){const bs=[...document.querySelectorAll("[data-bill]")];if(!bs.length)return;const PRUEBA=new URLSearchParams(location.search).get("pago")==="prueba";
 const tr=s=>typeof i18nStr==="function"?i18nStr(s):s,eur=n=>n.toLocaleString(document.documentElement.lang||"es")+" €";
 const set=m=>{bs.forEach(b=>b.setAttribute("aria-checked",String(b.dataset.bill===m)));
  document.querySelectorAll("[data-pr]").forEach(e=>{const v=PRECIOS[e.dataset.pr];if(v==null)return;e.textContent=eur(m==="ano"?v*(12-PRECIOS.mesesGratisAlAno):v)});
  document.querySelectorAll("[data-per]").forEach(e=>e.textContent=tr(m==="ano"?"al año":"al mes"));
  /* Con pago anual, cada plan dice cuánto se ahorra */
  document.querySelectorAll("[data-pay]").forEach(e=>{const u=(PAGOS[e.dataset.pay]||{})[m];e.hidden=!/^https:\/\//.test(u||"")||(/\/test_/.test(u)&&!PRUEBA);if(!e.hidden)e.href=u});
 document.querySelectorAll("[data-save]").forEach(e=>{const v=PRECIOS[e.dataset.save];e.hidden=m!=="ano"||v==null;if(!e.hidden)e.textContent=tr("Ahorráis {0} € al año").replace("{0}",(v*PRECIOS.mesesGratisAlAno).toLocaleString(document.documentElement.lang||"es"))})};
 bs.forEach(b=>{b.onclick=()=>set(b.dataset.bill);b.onkeydown=e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const o=bs[(bs.indexOf(b)+1)%bs.length];o.focus();set(o.dataset.bill)}}});
 set("mes")})();
/* Selector de idioma */
if(typeof i18nPicker==="function"){const sel=i18nPicker(document.querySelector(".top nav"));
 /* En pantallas estrechas el selector muestra el código (ES, EN, CA, EU) para que no salga cortado */
 if(sel){const mq=matchMedia("(max-width:760px)"),full=[...sel.options].map(o=>o.textContent);const fit=()=>[...sel.options].forEach((o,i)=>o.textContent=mq.matches?o.value.toUpperCase():full[i]);fit();mq.addEventListener("change",fit)}}
/* ---------- Galería: anillo 3D que gira solo, se arrastra y se mueve con flechas ---------- */
(function(){const st=document.getElementById("ring");if(!st)return;
 const ring=st.querySelector(".ring"),figs=[...ring.children],n=figs.length,step=360/n,RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let a=0,v=0,goal=null,R=0,drag=null,hold=0,vis=false,raf=0,last=0;
 const size=()=>{const w=ring.offsetWidth;R=Math.round(w/2/Math.tan(Math.PI/n)+w*.08);figs.forEach((f,i)=>f.style.transform=`rotateY(${i*step}deg) translateZ(${R}px)`)};
 const paint=()=>{ring.style.transform=`translateZ(${-R}px) rotateY(${a}deg)`;
  figs.forEach((f,i)=>{const c=Math.cos((i*step+a)*Math.PI/180);f.style.setProperty("--o",(c<0?0:.2+.8*Math.pow(c,2.2)).toFixed(3));f.classList.toggle("front",c>=.9);f.style.visibility=c<0?"hidden":"visible";f.setAttribute("aria-hidden",String(c<.9))})};
 const tick=now=>{raf=0;const dt=Math.min(.05,(now-(last||now))/1000);last=now;
  if(!drag){if(goal!==null){a+=(goal-a)*(1-Math.exp(-dt*7));if(Math.abs(goal-a)<.05){a=goal;goal=null}}
   else if(Math.abs(v)>.01){a+=v*dt;v*=Math.exp(-dt*3)}
   else if(!RM&&now>hold)a-=6*dt}
  paint();if(vis&&!document.hidden)raf=requestAnimationFrame(tick)};
 const go=()=>{if(!raf){last=0;raf=requestAnimationFrame(tick)}};
 const move=d=>{hold=performance.now()+5000;v=0;goal=(Math.round(((goal??a))/step)-d)*step;go()};
 st.addEventListener("pointerdown",e=>{drag={x:e.clientX,a,t:performance.now(),lx:e.clientX};goal=null;v=0;st.setPointerCapture(e.pointerId)});
 st.addEventListener("pointermove",e=>{if(!drag)return;const now=performance.now();a=drag.a+(e.clientX-drag.x)*.22;v=(e.clientX-drag.lx)*.22/Math.max(.008,(now-drag.t)/1000);drag.lx=e.clientX;drag.t=now;paint()});
 const up=()=>{if(!drag)return;drag=null;hold=performance.now()+4000;v=Math.max(-260,Math.min(260,v));go()};
 st.addEventListener("pointerup",up);st.addEventListener("pointercancel",up);
 st.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowRight"?1:-1)}});
 document.querySelectorAll(".ring-nav button").forEach(b=>b.onclick=()=>move(+b.dataset.d));
 size();paint();addEventListener("resize",()=>{size();paint()});
 if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)go()}).observe(st);else{vis=true;go()}
 document.addEventListener("visibilitychange",go)})();
/* ---------- Móvil: carruseles (lo que recibís y los precios) y tabla por plan ---------- */
[[".mom-g",".mom-dots i"],[".plans",".plans-dots i"]].forEach(([q,p])=>{const row=document.querySelector(q),dots=[...document.querySelectorAll(p)];if(!row)return;
 const cards=[...row.children],mq=matchMedia("(max-width:760px)");
 const cur=()=>{const c=row.scrollLeft+row.clientWidth/2;let b=0,d=1e9;cards.forEach((k,i)=>{const m=k.offsetLeft-row.offsetLeft+k.offsetWidth/2,x=Math.abs(m-c);if(x<d){d=x;b=i}});return b};
 const paint=()=>{const i=cur();dots.forEach((d,j)=>d.classList.toggle("on",j===i))};
 row.addEventListener("scroll",()=>requestAnimationFrame(paint),{passive:true});
 /* Al llegar al móvil, el de precios se abre en el plan recomendado */
 const start=()=>{if(!mq.matches)return;const r=row.querySelector(".rec");if(r)row.scrollLeft=r.offsetLeft-row.offsetLeft-(row.clientWidth-r.offsetWidth)/2;paint()};
 start();mq.addEventListener("change",start);addEventListener("load",start)});
(function(){const t=document.querySelector(".cmp table"),bs=[...document.querySelectorAll(".cmp-tabs button")];if(!t)return;
 bs.forEach(b=>b.addEventListener("click",()=>{t.dataset.sel=b.dataset.col;bs.forEach(x=>x.setAttribute("aria-pressed",String(x===b)))}))})();
/* ---------- Sin zoom con gestos (pellizco y doble toque) ----------
   La etiqueta viewport lo pide, pero Safari en iPhone la ignora: allí se frenan los gestos a mano.
   La maqueta 3D sigue ampliándose con dos dedos porque usa sus propios eventos (pointer), no el zoom de la página. */
(function(){const no=e=>e.preventDefault();
 ["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t,no,{passive:false}));
 document.addEventListener("touchmove",e=>{if(e.touches.length>1&&!e.target.closest(".m3-stage"))e.preventDefault()},{passive:false});
 let last=0;document.addEventListener("touchend",e=>{const n=Date.now();if(n-last<320&&!e.target.closest("input,select,textarea,button,a,label,summary,.m3-stage"))e.preventDefault();last=n},{passive:false})})();

/* ---------- v40 · Los botones de cada plan lo dejan elegido en el formulario ---------- */
(function(){const sel=document.getElementById("dpl");if(!sel)return;
 document.addEventListener("click",e=>{const a=e.target.closest("[data-plan]");if(!a)return;const v=a.dataset.plan;if([...sel.options].some(o=>o.value===v))sel.value=v});
 const h=new URLSearchParams(location.search).get("plan");if(h&&[...sel.options].some(o=>o.value===h))sel.value=h})();
/* ---------- ¿Qué plan os encaja? Plan, precio por persona y horas que tiene que ahorrar para pagarse ---------- */
(function(){const P=document.getElementById("cp"),Sd=document.getElementById("cs"),Hh=document.getElementById("chh"),He=document.getElementById("che");if(!P||!Sd)return;
 /* los textos se escriben en castellano y el traductor de la web los pasa al idioma elegido */
 const nf=(n,d)=>n.toLocaleString("es-ES",{minimumFractionDigits:n%1&&d===2?2:0,maximumFractionDigits:d}),eur=n=>nf(n,2)+" €",el=id=>document.getElementById(id);
 const N={esencial:"Esencial",empresa:"Empresa",corporativo:"Corporativo"};
 const calc=()=>{const p=Math.max(1,Math.round(+P.value||1)),s=Math.max(1,Math.round(+Sd.value||1)),h=Math.max(0,+Hh.value||0),e=Math.max(0,+He.value||0);
  const k=s>5?"corporativo":(s>1||p>100)?"empresa":"esencial",m=PRECIOS[k],go=el("cgo");
  el("cpl").textContent=N[k];go.dataset.plan=k;
  el("cho").textContent=h&&e?`Hoy: ${nf(h,1)} h × ${eur(e)} = ${eur(h*e)} al mes en papeles.`:"";
  if(m==null){el("cpr").textContent="A medida";el("cpp").textContent="Con más de 5 sedes os preparamos un presupuesto cerrado.";el("can").textContent="";el("cpg").textContent="";go.textContent="Pedir presupuesto";go.removeAttribute("data-app");go.href="#contacto";return}
  const an=m*(12-PRECIOS.mesesGratisAlAno),hh=e?Math.ceil(m/e*10)/10:0;
  el("cpr").textContent=eur(m)+" al mes";
  el("cpp").textContent=eur(Math.max(.01,Math.round(m/p*100)/100))+" por persona al mes";
  el("can").textContent="O "+eur(an)+" al año, con dos meses gratis";
  el("cpg").textContent=hh?`Se paga si os ahorra ${nf(hh,1)} h al mes.`:"";
  if(!go.hasAttribute("data-app")){go.setAttribute("data-app","");go.href=typeof leyApp==="function"?leyApp(window.LEYQ):"../index.html?alta=1"}
  go.textContent="Pedir el piloto gratis"};
 /* − y +: de uno en uno cuando son pocos y a saltos cuando son muchos */
 document.querySelectorAll(".calc-n button").forEach(b=>b.onclick=()=>{const x=b.parentNode.querySelector("input"),v=Math.max(1,Math.round(+x.value||1)),d=+b.dataset.n,q=d<0?v-1:v,s=x===Sd||q<10?1:q<50?5:q<200?10:q<1000?50:500;
  x.value=Math.min(+x.max,Math.max(1,x===Sd?v+d:d>0?Math.floor(v/s)*s+s:Math.ceil(v/s)*s-s));x.dispatchEvent(new Event("input",{bubbles:true}))});
 [P,Sd,Hh,He].forEach(x=>x.addEventListener("input",calc));calc()})();
