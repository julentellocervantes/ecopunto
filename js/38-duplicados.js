/* =====================================================================
   v31 · ¿La misma recogida dos veces?
   En equipos pasa a menudo: dos personas vacían el mismo contenedor (o una toca dos veces) y
   la recogida se anota dos veces, inflando el balance. Si al guardar ya hay una recogida igual
   (mismo tipo, kilos, grupo y zona) de hace menos de 10 minutos, se pregunta antes de guardar.
   Solo al anotar con fecha «Hoy»: con fechas pasadas dos recogidas iguales el mismo día son normales.
   ===================================================================== */
const DUP_MS=10*6e4;
function dupBusca(){const raw=$("#rk").value.trim().replace(",","."),kg=parseFloat(raw);
 if(!/^\d+(\.\d+)?$/.test(raw)||!(kg>0)||kg>10000)return null;
 if(typeof RF!=="undefined"&&RF.v!=="hoy")return null;
 const now=Date.now();return recs.find(r=>r.tipo===R.t&&r.clase===R.c&&r.zona===R.z&&Math.abs(r.kg-kg)<.005&&now-r.ts>=0&&now-r.ts<DUP_MS)||null}
function dupCierra(){const d=$("#rdup");if(d)d.hidden=true}
{const add0=add;let ok=false;
 const box=document.createElement("div");box.id="rdup";box.className="rdup";box.hidden=true;box.setAttribute("role","alertdialog");box.setAttribute("aria-labelledby","rdupt");
 box.innerHTML='<p id="rdupt"></p><div class="rdupb"><button type="button" class="btn ghost" id="rdupno">No, es la misma</button><button type="button" class="btn" id="rdupsi">Guardar otra</button></div>';
 const er=$("#rerr");if(er)er.after(box);
 add=function(){if(ok){ok=false;dupCierra();return add0.apply(this,arguments)}
  const r=dupBusca();if(!r){dupCierra();return add0.apply(this,arguments)}
  const min=Math.round((Date.now()-r.ts)/6e4),quien=cloud()&&!String(r.id).startsWith("q")?" (puede que la anotara otra persona)":"";
  $("#rdupt").textContent=`${min<1?"Hace un momento":"Hace "+min+" min"} ya se anotó lo mismo: ${fmt(r.kg)} kg de ${[T[r.tipo].n.toLowerCase(),dondeDe(r)].filter(Boolean).join(" · ")}${quien}. ¿Es otra recogida?`;
  box.hidden=false;try{box.scrollIntoView({block:"nearest",behavior:calm?"auto":"smooth"})}catch(e){}$("#rdupsi").focus({preventScroll:true})};
 $("#radd").onclick=add;
 // Intro en «Kilos»: la pregunta pasa el foco a «Guardar otra» y, sin preventDefault, el mismo Intro
 // la activaría y guardaría el duplicado. Se atiende aquí una sola vez (06-equipos.js también escucha Intro).
 $("#rk").addEventListener("keydown",e=>{if(e.key==="Enter"){e.stopImmediatePropagation();e.preventDefault();add()}},{capture:true});
 $("#rdupsi").onclick=()=>{ok=true;add()};
 $("#rdupno").onclick=()=>{dupCierra();$("#rk").value="";toast("No se ha guardado nada");$("#rk").focus({preventScroll:true})};
 box.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();$("#rdupno").click()}});
 // Si se cambia algo del formulario, la pregunta deja de valer
 $("#p3").addEventListener("input",e=>{if(e.target.id==="rk")dupCierra()});
 $("#p3").addEventListener("click",e=>{if(e.target.closest("#rt,#rc,#rz,#rdt"))dupCierra()})}
