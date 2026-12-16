/* EcoPunto · web de presentación: juego de clasificar, recorrido con capturas y solicitud de demo.
   La solicitud se guarda en Supabase con la función ep_demo_request (supabase/v8_empresas.sql). */
(function(){
 const SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const tr=s=>typeof i18nStr==="function"?i18nStr(s):s;

 /* ---------- Juego: ¿a qué contenedor va? ---------- */
 const K="#16181A",W='stroke="'+K+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
 const BINS=[
  {id:"env",n:"Envases",c:"#F2C21F",d:"#C99A06"},
  {id:"pap",n:"Papel",c:"#1F5FAF",d:"#164784"},
  {id:"vid",n:"Vidrio",c:"#2B8150",d:"#1E5C39"},
  {id:"org",n:"Orgánico",c:"#7B4A26",d:"#5A361B"},
  {id:"pun",n:"Punto limpio",c:"#C23A2C",d:"#8F2A20"}];
 const ITEMS=[
  {n:"Lata de refresco",b:"env",t:"Latas, botellas de plástico y briks van al amarillo.",s:'<rect x="38" y="20" width="44" height="80" rx="8" fill="#E04B3A" '+W+'/><path d="M38 32h44M38 88h44" '+W+' fill="none"/><path d="M48 46c6 8 18 8 24 0v28c-6 8-18 8-24 0z" fill="#fff" opacity=".85"/><rect x="54" y="13" width="12" height="7" rx="2" fill="#C9CDD1" '+W+'/>'},
  {n:"Botella de agua",b:"env",t:"Con el tapón puesto: el tapón también es envase.",s:'<path d="M50 22h20v10l8 12v54a6 6 0 0 1-6 6H48a6 6 0 0 1-6-6V44l8-12z" fill="#BFE3F7" '+W+'/><rect x="49" y="12" width="22" height="10" rx="3" fill="#1F5FAF" '+W+'/><path d="M42 62h36M42 76h36" '+W+' fill="none"/>'},
  {n:"Brik de leche",b:"env",t:"Los briks son envases, aunque lleven cartón.",s:'<path d="M36 40l12-22h24l12 22v62H36z" fill="#fff" '+W+'/><path d="M36 40h48M48 18l-4 22M72 18l4 22" '+W+' fill="none"/><rect x="44" y="56" width="32" height="30" rx="4" fill="#5B9BEA" '+W+'/><circle cx="66" cy="28" r="5" fill="#F2C21F" '+W+'/>'},
  {n:"Periódico",b:"pap",t:"Papel y cartón limpios, al azul.",s:'<path d="M22 28h64v68H30a8 8 0 0 1-8-8z" fill="#fff" '+W+'/><path d="M86 40h12v48a8 8 0 0 1-8 8h-4" fill="#E8EBE6" '+W+'/><rect x="32" y="38" width="44" height="12" fill="'+K+'"/><path d="M32 60h20M32 70h20M32 80h20M58 60h18M58 70h18M58 80h18" '+W+' fill="none"/>'},
  {n:"Caja de cartón",b:"pap",t:"Pliégala para que ocupe menos.",s:'<path d="M20 46l40-18 40 18v44l-40 16-40-16z" fill="#C8955C" '+W+'/><path d="M20 46l40 16 40-16M60 62v44" '+W+' fill="none"/><path d="M40 37l40 17v12" '+W+' fill="none" opacity=".7"/>'},
  {n:"Tarro de mermelada",b:"vid",t:"Sin la tapa: la tapa metálica va al amarillo.",s:'<rect x="34" y="34" width="52" height="66" rx="12" fill="#E9F5EE" '+W+'/><rect x="38" y="52" width="44" height="44" rx="8" fill="#B23A4A"/><rect x="32" y="18" width="56" height="16" rx="4" fill="#D7B13A" '+W+'/><rect x="44" y="60" width="32" height="18" rx="3" fill="#fff" '+W+'/>'},
  {n:"Botella de vino",b:"vid",t:"Solo envases de vidrio: vasos y ventanas no van aquí.",s:'<path d="M52 10h16v26c0 6 12 10 12 22v44a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6V58c0-12 12-16 12-22z" fill="#2E6B45" '+W+'/><rect x="44" y="62" width="32" height="26" rx="3" fill="#F4F6F2" '+W+'/><path d="M52 18h16" '+W+'/>'},
  {n:"Corazón de manzana",b:"org",t:"Restos de comida, al marrón.",s:'<path d="M44 26c-14 4-16 20-6 28-10 8-10 24 4 32 8 4 12 2 18 2s10 2 18-2c14-8 14-24 4-32 10-8 8-24-6-28-6-2-12 0-16 2-4-2-10-4-16-2z" fill="#F4E7C4" '+W+'/><path d="M44 26c6 10 6 18 0 28M76 26c-6 10-6 18 0 28M42 86c6-10 30-10 36 0" fill="#D84A3B" '+W+'/><path d="M60 24V10M60 14c6-6 14-6 18-2-6 6-12 6-18 2" fill="#2B8150" '+W+'/>'},
  {n:"Piel de plátano",b:"org",t:"Restos de fruta y posos de café, también al marrón.",s:'<path d="M60 30c-4 20-4 44 0 66" stroke="'+K+'" stroke-width="4" fill="none"/><path d="M58 34c-14 6-30 22-34 50 10-6 20-14 30-28M62 34c14 6 30 22 34 50-10-6-20-14-30-28M58 36c-6 20-8 40-4 62h12c4-22 2-42-4-62z" fill="#F2D14A" '+W+'/><rect x="54" y="18" width="12" height="16" rx="3" fill="#6B5A2A" '+W+'/>'},
  {n:"Pila",b:"pun",t:"Las pilas nunca a la basura: tienen su propio contenedor.",s:'<rect x="40" y="28" width="40" height="76" rx="8" fill="#2B2E31" '+W+'/><rect x="40" y="28" width="40" height="30" rx="8" fill="#F2C21F" '+W+'/><rect x="52" y="16" width="16" height="12" rx="3" fill="#C9CDD1" '+W+'/><path d="M60 70v18M51 79h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'},
  {n:"Móvil viejo",b:"pun",t:"Es un RAEE: al punto limpio, con los datos borrados.",s:'<rect x="36" y="12" width="48" height="96" rx="10" fill="#2B2E31" '+W+'/><rect x="42" y="24" width="36" height="66" rx="3" fill="#5B9BEA"/><path d="M42 40l36 26M42 60l24-20" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="60" cy="99" r="4" fill="#C9CDD1"/>'}];
 const binSVG=b=>'<svg viewBox="0 0 80 100" aria-hidden="true"><path d="M10 30h60l-6 58H16z" fill="'+b.c+'" '+W+'/><path d="M24 40v38M40 40v38M56 40v38" stroke="'+b.d+'" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="92" r="6" fill="'+K+'"/><circle cx="60" cy="92" r="6" fill="'+K+'"/><g class="lid"><rect x="4" y="18" width="72" height="12" rx="4" fill="'+b.d+'" '+W+'/><rect x="30" y="10" width="20" height="8" rx="3" fill="none" '+W+'/></g></svg>';

 const box=$("#sorter");
 if(box){
  const bins=$("#bins"),item=$("#stitem"),nm=$("#stname"),msg=$("#stmsg"),okE=$("#stok"),nE=$("#stn");
  BINS.forEach(b=>{const x=document.createElement("button");x.type="button";x.className="bin";x.dataset.b=b.id;x.innerHTML=binSVG(b)+"<span>"+b.n+"</span>";x.onclick=()=>pick(b.id,x);bins.appendChild(x)});
  const ROUND=6;let deck=[],cur=null,ok=0,n=0,first=0,miss=false,busy=false;
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const say=(cls,parts,tip)=>{msg.className="st-msg "+cls;msg.textContent="";parts.forEach((p,i)=>{const s=document.createElement(p[1]?"b":"span");s.textContent=tr(p[0]);msg.appendChild(s);if(i<parts.length-1)msg.appendChild(document.createTextNode(" "))});const t=document.createElement("span");t.className="tip";t.textContent=tr(tip);msg.appendChild(t)};
  const show=()=>{cur=deck.shift();miss=false;item.className="st-item";item.style.transform="";item.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true">'+cur.s+"</svg>";nm.textContent=tr(cur.n);void item.offsetWidth;if(!RM)item.classList.add("enter");busy=false};
  const start=()=>{deck=shuffle(ITEMS.slice()).slice(0,ROUND);ok=0;n=0;first=0;okE.textContent="0";nE.textContent="0";msg.className="st-msg";msg.textContent="";const d=box.querySelector(".st-done");if(d)d.remove();box.querySelector(".st-stage").hidden=false;bins.hidden=false;$("#sthelp").hidden=false;show()};
  const finish=()=>{box.querySelector(".st-stage").hidden=true;bins.hidden=true;$("#sthelp").hidden=true;msg.className="st-msg";msg.textContent="";
   const d=document.createElement("div");d.className="st-done";
   d.innerHTML='<p class="big"><span></span>/'+ROUND+'<small>a la primera</small></p><p class="t1"></p><div class="btns" style="justify-content:center;margin:0"><button type="button" class="btn alt">Jugar otra vez</button><a class="btn pri" href="../?demo=emp">Probar la app</a></div>';
   d.querySelector(".big span").textContent=first;
   d.querySelector(".t1").textContent=tr(first===ROUND?"Perfecto. En la oficina, anotarlo es igual de rápido: se escanea el QR del contenedor y listo.":"En la oficina no hace falta acertar a la primera: la app dice dónde va cada cosa y se anota escaneando el QR del contenedor.");
   d.querySelector("button").onclick=start;box.appendChild(d);d.querySelector("button").focus({preventScroll:true})};
  const pick=(id,el)=>{if(busy||!cur)return;el=el||bins.querySelector('[data-b="'+id+'"]');const b=BINS.find(x=>x.id===cur.b);n++;nE.textContent=n;
   if(id===cur.b){busy=true;ok++;okE.textContent=ok;if(!miss)first++;say("ok",[["Bien."]],cur.t);el.classList.add("eat");
    const r1=item.getBoundingClientRect(),r2=el.getBoundingClientRect(),cur0=item.style.transform.match(/-?[\d.]+/g)||[0,0];
    const dx=r2.left+r2.width/2-(r1.left+r1.width/2)+(+cur0[0]),dy=r2.top+r2.height*.2-(r1.top+r1.height/2)+(+cur0[1]);
    item.classList.remove("enter","drag");item.classList.add("gone");item.style.transform="translate("+dx+"px,"+dy+"px) scale(.15) rotate(25deg)";
    setTimeout(()=>{el.classList.remove("eat");deck.length?show():finish()},RM?300:620)}
   else{miss=true;say("bad",[["Casi. Este va en"],[b.n,1]],cur.t);item.classList.remove("enter","no");item.style.transform="";void item.offsetWidth;item.classList.add("no");
    busy=true;setTimeout(()=>{busy=false;item.classList.remove("no")},RM?150:480)}};
  /* Arrastrar con el dedo o el ratón */
  let st=null,hot=null;
  const binAt=(x,y)=>{for(const e of document.elementsFromPoint(x,y)){const b=e.closest&&e.closest(".bin");if(b)return b}return null};
  item.addEventListener("pointerdown",e=>{if(busy)return;e.preventDefault();item.setPointerCapture(e.pointerId);st={x:e.clientX,y:e.clientY,id:e.pointerId};item.classList.remove("enter","back","no");item.classList.add("drag")});
  item.addEventListener("pointermove",e=>{if(!st||e.pointerId!==st.id)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;item.style.transform="translate("+dx+"px,"+dy+"px) rotate("+Math.max(-14,Math.min(14,dx/12))+"deg)";
   const b=binAt(e.clientX,e.clientY);if(b!==hot){hot&&hot.classList.remove("hot");hot=b;hot&&hot.classList.add("hot")}});
  const up=e=>{if(!st||e.pointerId!==st.id)return;st=null;item.classList.remove("drag");const b=hot;hot&&hot.classList.remove("hot");hot=null;
   if(b)pick(b.dataset.b,b);else{item.classList.add("back");item.style.transform=""}};
  item.addEventListener("pointerup",up);item.addEventListener("pointercancel",up);
  start();
 }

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

 /* ---------- Solicitud de demo ---------- */
 const f=$("#df");if(!f)return;
 f.addEventListener("submit",async e=>{e.preventDefault();const err=$("#derr"),ok=$("#dokm"),b=$("#dsend");err.textContent="";
  if($("#dw").value)return;
  const d={name:$("#dn").value.trim(),org:$("#do").value.trim(),email:$("#de").value.trim(),size:$("#dp").value,sites:$("#ds").value,msg:$("#dm").value.trim()};
  const bad=!d.name?"#dn":!d.org?"#do":!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)?"#de":!$("#dok").checked?"#dok":"";
  if(bad){err.textContent=bad==="#de"?"Escribe un email válido.":bad==="#dok"?"Marca la casilla de privacidad para enviarla.":"Rellena tu nombre y el de la empresa.";$(bad).focus();return}
  b.disabled=true;b.textContent="Enviando…";
  try{const r=await fetch(SB_URL+"/rest/v1/rpc/ep_demo_request",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify({p_data:d})});
   if(!r.ok)throw new Error(String(r.status));
   f.querySelectorAll("input,select,textarea").forEach(x=>x.disabled=true);b.hidden=true;ok.hidden=false;ok.textContent="¡Recibido, "+d.name.split(" ")[0]+"! Os escribiremos a "+d.email+" para preparar la demo. Mientras, podéis probar la demo de empresa sin registro.";ok.setAttribute("tabindex","-1");ok.focus()}
  catch(x){b.disabled=false;b.textContent="Enviar solicitud";err.textContent="No se ha podido enviar ahora mismo. Vuelve a intentarlo en un rato o prueba directamente la demo de empresa."}})
})();
/* Selector de idioma */
if(typeof i18nPicker==="function")i18nPicker(document.querySelector(".top nav"));
