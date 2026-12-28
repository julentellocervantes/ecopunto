/* v58.5 · La barra de arriba en el móvil y la tableta (css/barra.css) */
{const hd=document.querySelector(".col>header"),h=document.createElement("span");h.className="hst";h.innerHTML="<i aria-hidden=\"true\"></i><span>Sin conexión</span>";
 hd.querySelector(".brand .wm").after(h);
 const red=()=>{hd.classList.toggle("sinred",cloud()&&syncOff);hd.classList.toggle("mismo",/^eco\s?punto$/i.test(((cloud()?ORG.name:CFG.nombre)||"").trim()))};
 {const r0=relabel;relabel=function(){const r=r0.apply(this,arguments);red();return r}}
 red();
 {const b=$("#hav");if(b)b.querySelector(".xic").insertAdjacentHTML("afterend",'<i class="hcam" aria-hidden="true"></i>')}
 /* La franja de la hora y la batería va del color de lo que tiene debajo: el papel de la barra con la app abierta y, en la entrada
    y en el ordenador, el fondo del tema */
 const tono=()=>{if(!MV_MQ.matches||wl.isConnected)return;const c=thOf(root.dataset.th)[4];document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute("content",c))};
 {const t0=thApply;thApply=function(){const r=t0.apply(this,arguments);tono();return r}}
 MV_MQ.addEventListener("change",()=>thApply(S.get("ep_th",THD)||THD));
 if(wl.isConnected)new MutationObserver((_,o)=>{if(!wl.isConnected){o.disconnect();tono()}}).observe(wl.parentNode,{childList:true});
 tono()}
