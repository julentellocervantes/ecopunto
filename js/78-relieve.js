/* =====================================================================
   v56 · Relieve: lo que se mueve en 3D
   Al guardar una recogida, el objeto cae en su contenedor. Es un adorno: no se puede tocar, dura segundo y medio y no sale
   con «reducir movimiento» ni al importar o subir muchas de golpe.
   ===================================================================== */
{let ult=0;
 const cae=k=>{const q=(T[k]||{}).e,n=O3E(q);if(!O3.has("c-"+k)||!n||document.hidden)return;const t=Date.now();if(t-ult<900)return;ult=t;
  $$(".cae3").forEach(x=>x.remove());const d=document.createElement("div");d.className="cae3";d.setAttribute("aria-hidden","true");d.innerHTML=`<i class="o3 o3-c-${k} cu"></i><i class="o3 o3-${n} ob"></i>`;document.body.append(d);setTimeout(()=>d.remove(),1600)};
 /* Se mira si la primera recogida de la lista es otra: justo después de addRec o, en Anotar, un instante después de fx(), que ahí
    se llama antes de guardar. Lo que llega de la nube de otra persona no cuenta. */
 const id=()=>recs[0]&&recs[0].id,mira=a=>{if(recs[0]&&id()!==a)cae(recs[0].tipo)};
 const f0=fx;fx=function(){const a=id();setTimeout(()=>mira(a),0);return f0.apply(this,arguments)};
 const a0=addRec;addRec=function(){const a=id(),r=a0.apply(this,arguments);mira(a);return r}}
 /* Lo elegido da una vuelta entera. Quien manda es css/relieve.css: cada vez que empieza o se repite su animación «elige3», aquí se
    pasan los 16 dibujos de icons/3d/vuelta. Si aún no han llegado (o no hay red), el objeto salta igual y se queda como está. */
{const L={},pide=k=>L[k]||(L[k]=new Promise((ok,no)=>{const i=new Image();i.src=`icons/3d/vuelta/${k}.webp?v=${EP_VER}`;i.decode().then(()=>ok(i.src),()=>{delete L[k];no()});L[k+" "]=i})),
 clave=e=>[...e.classList].filter(c=>c.startsWith("o3-")).map(c=>c.slice(3)).find(k=>O3V.has(k));
 const gira=e=>{const k=clave(e);if(!k||e.querySelector(".vu3"))return;pide(k).then(u=>{if(!e.isConnected||e.querySelector(".vu3"))return;
  const v=document.createElement("i");v.className="vu3";v.style.backgroundImage=`url("${u}")`;e.append(v);
  const fin=()=>{v.remove();e.classList.remove("gira")},a=v.animate([{backgroundPosition:"0 0"},{backgroundPosition:"100% 0"}],{duration:900,easing:"steps(15)"});a.onfinish=fin;a.oncancel=fin;
  /* el dibujo quieto se quita cuando la vuelta ya se ve, para que no parpadee */
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(v.isConnected)e.classList.add("gira")}))},()=>{})};
 ["animationstart","animationiteration"].forEach(t=>document.addEventListener(t,e=>{if(e.animationName==="elige3")gira(e.target)}));
 /* al poner el dedo ya se pide el dibujo, para que la vuelta empiece con el salto */
 document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("button,label"),o=b&&b.querySelector(".ic.o3"),k=o&&clave(o);if(k&&!calm)pide(k).catch(()=>{})},{passive:true})}
