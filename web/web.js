/* EcoPunto · web de presentación: animación al bajar y solicitud de demo.
   La solicitud se guarda en Supabase con la función ep_demo_request (supabase/v8_empresas.sql). */
(function(){
 const SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
 const $=s=>document.querySelector(s);
 /* Aparecer al bajar */
 if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll(".feats article,.steps li,.plan,.split>*,.demo>*").forEach((el,i)=>{el.classList.add("reveal");el.style.transitionDelay=(i%3)*80+"ms";io.observe(el)})}
 /* Solicitud de demo */
 const f=$("#df");if(!f)return;
 f.addEventListener("submit",async e=>{e.preventDefault();const err=$("#derr"),ok=$("#dokm"),b=$("#dsend");err.textContent="";
  if($("#dw").value)return;
  const d={name:$("#dn").value.trim(),org:$("#do").value.trim(),email:$("#de").value.trim(),size:$("#dp").value,sites:$("#ds").value,msg:$("#dm").value.trim()};
  const bad=!d.name?"#dn":!d.org?"#do":!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)?"#de":!$("#dok").checked?"#dok":"";
  if(bad){err.textContent=bad==="#de"?"Escribe un email válido.":bad==="#dok"?"Marca la casilla de privacidad para enviarla.":"Rellena tu nombre y el de la empresa.";$(bad).focus();return}
  b.disabled=true;b.textContent="Enviando…";
  try{const r=await fetch(SB_URL+"/rest/v1/rpc/ep_demo_request",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify({p_data:d})});
   if(!r.ok)throw new Error(String(r.status));
   f.querySelectorAll("input,select,textarea").forEach(x=>x.disabled=true);b.hidden=true;ok.hidden=false;ok.textContent="¡Recibido, "+d.name.split(" ")[0]+"! Os escribiremos a "+d.email+" para preparar la demo. Mientras, podéis probar la demo de empresa sin registro.";ok.focus&&ok.setAttribute("tabindex","-1");ok.focus()}
  catch(x){b.disabled=false;b.textContent="Enviar solicitud";err.textContent="No se ha podido enviar ahora mismo. Vuelve a intentarlo en un rato o prueba directamente la demo de empresa."}})
})();
/* Selector de idioma */
if(typeof i18nPicker==="function")i18nPicker(document.querySelector(".top nav"));
