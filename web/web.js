/* EcoPunto · web de presentación: portada viva con capturas reales, recorrido, maqueta 3D y formulario de contacto.
   La solicitud se guarda en Supabase con la función ep_demo_request (supabase/v8_empresas.sql). */
(function(){
 const SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const tr=s=>typeof i18nStr==="function"?i18nStr(s):s;

 /* ---------- Portada: avisos que van apareciendo junto a las capturas ---------- */
 const pings=$$(".pings li");
 if(pings.length){let i=0;const tick=()=>{pings.forEach((p,k)=>{p.classList.toggle("on",k===i);p.classList.toggle("out",k===(i+pings.length-1)%pings.length)});i=(i+1)%pings.length};
  if(!RM){tick();setInterval(()=>{if(!document.hidden)tick()},2600)}else pings[0].classList.add("on")}
 /* El portátil y el móvil se inclinan un poco siguiendo el ratón */
 const stage=$("#stage");
 if(stage&&!RM&&matchMedia("(hover:hover) and (pointer:fine)").matches){let raf=0;
  addEventListener("pointermove",e=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;stage.style.setProperty("--rx",(-y*5).toFixed(2)+"deg");stage.style.setProperty("--ry",(x*7).toFixed(2)+"deg")})},{passive:true})}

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

 /* ---------- Recorrido: la captura cambia con el paso que se lee ---------- */
 const steps=$$(".steps li"),shots=$$(".shot-l");
 if(steps.length&&"IntersectionObserver" in window){
  let on=0;
  const set=i=>{if(i===on)return;steps.forEach(s=>s.classList.toggle("on",+s.dataset.s===i));
   shots.forEach(s=>{const k=+s.dataset.s;s.classList.remove("was");if(k===on)s.classList.add("was");s.classList.toggle("on",k===i)});on=i};
  steps[0].classList.add("on");
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)set(+e.target.dataset.s)}),{rootMargin:"-45% 0px -45% 0px"});
  steps.forEach(s=>io.observe(s));
 }

 /* ---------- Formulario de contacto ---------- */
 const f=$("#df");if(!f)return;
 f.addEventListener("submit",async e=>{e.preventDefault();const err=$("#derr"),ok=$("#dokm"),b=$("#dsend");err.textContent="";
  if($("#dw").value)return;
  const d={name:$("#dn").value.trim(),org:$("#do").value.trim(),email:$("#de").value.trim(),size:$("#dp").value,sites:$("#ds").value,msg:$("#dm").value.trim()};
  const bad=!d.name?"#dn":!d.org?"#do":!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)?"#de":!$("#dok").checked?"#dok":"";
  if(bad){err.textContent=bad==="#de"?"Escribe un email válido.":bad==="#dok"?"Marca la casilla de privacidad para enviarla.":"Rellena tu nombre y el de la empresa.";$(bad).focus();return}
  b.disabled=true;b.textContent="Enviando…";
  try{const r=await fetch(SB_URL+"/rest/v1/rpc/ep_demo_request",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify({p_data:d})});
   if(!r.ok)throw new Error(String(r.status));
   f.querySelectorAll("input,select,textarea").forEach(x=>x.disabled=true);b.hidden=true;ok.hidden=false;ok.textContent=tr("¡Recibido, {0}! Os escribiremos a {1} para preparar la presentación con vuestros datos.").replace("{0}",d.name.split(" ")[0]).replace("{1}",d.email);ok.setAttribute("tabindex","-1");ok.focus()}
  catch(x){b.disabled=false;b.textContent="Enviar solicitud";err.textContent=tr("No se ha podido enviar ahora mismo. Vuelve a intentarlo en un rato.")}})
})();
/* ---------- Precios: cambia aquí los importes (sin IVA, en euros) ---------- */
const PRECIOS={esencial:29,empresa:79,mesesGratisAlAno:2};
(function(){const bs=[...document.querySelectorAll("[data-bill]")];if(!bs.length)return;
 const tr=s=>typeof i18nStr==="function"?i18nStr(s):s,eur=n=>n.toLocaleString(document.documentElement.lang||"es")+" €";
 const set=m=>{bs.forEach(b=>b.setAttribute("aria-checked",String(b.dataset.bill===m)));
  document.querySelectorAll("[data-pr]").forEach(e=>{const v=PRECIOS[e.dataset.pr];if(v==null)return;e.textContent=eur(m==="ano"?v*(12-PRECIOS.mesesGratisAlAno):v)});
  document.querySelectorAll("[data-per]").forEach(e=>e.textContent=tr(m==="ano"?"al año":"al mes"))};
 bs.forEach(b=>{b.onclick=()=>set(b.dataset.bill);b.onkeydown=e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const o=bs[(bs.indexOf(b)+1)%bs.length];o.focus();set(o.dataset.bill)}}});
 set("mes")})();
/* Selector de idioma */
if(typeof i18nPicker==="function"){const sel=i18nPicker(document.querySelector(".top nav"));
 /* En pantallas estrechas el selector muestra el código (ES, EN, CA, EU) para que no salga cortado */
 if(sel){const mq=matchMedia("(max-width:760px)"),full=[...sel.options].map(o=>o.textContent);const fit=()=>[...sel.options].forEach((o,i)=>o.textContent=mq.matches?o.value.toUpperCase():full[i]);fit();mq.addEventListener("change",fit)}}
