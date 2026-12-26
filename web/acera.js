/* EcoPunto · web: el negocio de quien nos visita, en vivo. La escena es la misma de la app (js/acera3d.js).
   1. «¿Qué os pide la ley?»: el nombre se escribe en el rótulo y salen los contenedores que le tocan (web/residuos.js).
   2. «Un día cualquiera» de cada sector: cada momento de la lista pasa en la escena, a su hora. Va solo; al tocar uno, se ve ese.
   Se prepara cuando falta poco para verla y se para fuera de la pantalla. Sin tarjeta gráfica o con el ahorro de datos no se monta
   nada y la página se queda como estaba. */
(function(){
 const red=navigator.connection;if(typeof gl3!=="function"||!gl3()||red&&red.saveData)return;
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches,EST=matchMedia("(max-width:760px)"),tr=s=>typeof i18nStr==="function"?i18nStr(s):s;
 const trae=()=>trae3("objetos3d","contenedores3d","acera3d").then(()=>listo3());
 const cont=(k,v=0)=>({k,c:RESI[k][1],p:!!RESI[k][2],v,ab:0});
 const cerca=(el,fn)=>{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn()}},{rootMargin:"700px 0px"});io.observe(el)};
 /* un nombre largo se parte por sílabas, con su guion, solo si no cabe */
 const VO="aeiouáéíóúàèòüï",JU=/^([bcfgptd][lr]|ch|ll|rr|qu|tz|ts|tx)$/i,silabas=s=>s.replace(/[^\s]{8,}/g,w=>{let q="";for(let i=0;i<w.length;i++){const v=c=>c&&VO.includes(c.toLowerCase());if(i>2&&i<w.length-2&&!v(w[i])&&v(w[i+1])&&(v(w[i-1])||!JU.test(w[i-1]+w[i])))q+="\u00AD";q+=w[i]}return q});
 const campo=document.getElementById("lfno"),rotulo=()=>campo?campo.value.trim():"";

 /* ---------- 1. Vuestro negocio, con vuestro nombre ---------- */
 (function(){const f=document.getElementById("lf"),wrap=f&&f.closest(".lwrap");if(!wrap||!campo)return;
  const h=document.createElement("div");h.className="lesc";h.setAttribute("aria-hidden","true");h.innerHTML='<div class="lesc-cv"></div><div class="lesc-t"></div>';wrap.before(h);
  const lz=h.firstChild,tg=h.lastChild,sel=document.getElementById("lfn");let a=null,esp=0;
  const neg=()=>NEG3[sel.value]?sel.value:"otro",lista=()=>(RESN[sel.value]||RESN.otro).split(" ");
  /* cada uno a su altura: se ven usados, no recién comprados */
  const conts=()=>lista().map((k,i)=>cont(k,.25+(i*37%6)*.11));
  const vista=()=>EST.matches?{modo:"frente",ex:.5,caben:6,pie:30,margen:0}:{modo:"lado",caben:0,pie:34,margen:0};
  const tags=R=>{const id=R.map(r=>r.k).join();if(tg.dataset.k!==id){tg.dataset.k=id;tg.innerHTML=R.map(r=>`<b data-noi18n>${silabas(tr(RESI[r.k][0]))}</b>`).join("")}
   R.forEach((r,i)=>{const b=tg.children[i];b.style.width=(r.w*1.14).toFixed(1)+"px";b.style.transform=`translateX(${(r.x-r.w*.57).toFixed(1)}px)`})};
  const pon=(d,ms)=>{clearTimeout(esp);esp=setTimeout(()=>{if(!a)return;a.centra(6);a.pon(d())},ms)};
  campo.addEventListener("input",()=>pon(()=>({nombre:rotulo()}),90));
  sel.addEventListener("change",()=>pon(()=>({neg:neg(),nombre:rotulo(),conts:conts()}),0));
  /* quién se los lleva: si es una empresa gestora, viene su camión */
  f.addEventListener("change",e=>{if(e.target.name==="lfr"&&e.target.value!=="ayto"&&a)a.camion(lista().slice(0,2)).then(()=>a.pon({conts:conts()}))});
  EST.addEventListener("change",()=>{if(a)a.pon({...vista(),conts:conts()})});
  const fuera=()=>{if(a)a.fin();a=null;h.remove()};
  cerca(h,()=>trae().then(L=>{a=acera3d(L,lz,{neg:neg(),nombre:rotulo(),conts:conts(),...vista(),nubes:true,hora:11,quieto:RM,vivo:36e5,cambia:tags,pierde:fuera});h.classList.add("on")}).catch(e=>{console.warn("Sin 3D:",e.message);fuera()}))})();

 /* ---------- 2. Un día cualquiera ---------- */
 (function(){const sec=document.querySelector(".sdia"),h=sec&&sec.querySelector(".sd3");if(!h)return;
  const LI=[...sec.querySelectorAll("li[data-v]")],INI=Object.fromEntries(h.dataset.c.split(" ").map(x=>{const[k,v]=x.split(":");return[k,+v]})),KS=Object.keys(INI);
  const M=LI.map(l=>{const[hora,...q]=l.dataset.v.split(" ");return{h:+hora,q:q.map(x=>x.split("="))}});
  /* cómo está cada contenedor al empezar cada momento */
  const E=[INI];M.forEach((m,i)=>{const e={...E[i]};m.q.forEach(([q,v])=>{if(q==="cae"){const[k,n]=v.split("*");e[k]=Math.min(1,e[k]+.17*(+n||1))}else if(q==="camion")v.split("+").forEach(k=>{e[k]=0});else if(q==="avisa")e[v]=1});E.push(e)});
  /* lo que se tira de cada cosa, a ojo: solo para el dibujo del gráfico */
  const BA={organico:1,resto:.7,papel:.76,envases:.6,vidrio:.5,madera:.45,metal:.42,animal:.62,aceite:.36,textil:.24,electronica:.3,ler130208:.66,ler160107:.4,ler150202:.52,ler160601:.34,ler140603:.24,toner:.2,pilas:.14,bombillas:.12};
  sec.classList.add("con3");h.innerHTML='<i class="sd-sol"></i><i class="sd-lun"></i><div class="sd-cv" aria-hidden="true"></div>'+(RM?"":'<button type="button" class="sd-par"></button>');
  LI.forEach((l,i)=>{const t=l.querySelector("h3"),b=document.createElement("button");b.type="button";b.append(...t.childNodes);t.append(b);b.onclick=()=>ve(i,true)});
  const cv=h.querySelector(".sd-cv"),sol=h.querySelector(".sd-sol"),lun=h.querySelector(".sd-lun"),par=h.querySelector(".sd-par"),ol=sec.querySelector("ol");
  let a=null,vez=0,act=-1,sigue=!RM;
  /* el sol cruza el cielo de día y la luna, de noche */
  const astro=(e,u)=>{e.hidden=u<=0||u>=1;e.style.left=(6+u*88).toFixed(2)+"%";e.style.top=(58-Math.sin(u*Math.PI)*46).toFixed(2)+"%"};
  const cielo=x=>{h.style.background=cielo3(x);astro(sol,(x-6)/14.6);astro(lun,((x<12?x+24:x)-20.2)/10.4)};
  const marca=i=>{act=i;LI.forEach((l,j)=>{l.classList.toggle("va",j===i);const b=l.querySelector("h3 button");if(j===i)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")})};
  const HACE={camion:v=>a.camion(v.split("+")),avisa:k=>a.sale("x-campana",k,{s:.5,y:1.62}),mira:k=>k?a.mira(k,1.75):a.mira(),visto:()=>a.visto(),pega:()=>a.pega(),ola:()=>a.ola(),renace:()=>a.renace(),
   barras:()=>a.barras(BA),negocio:async v=>{const yo=vez;for(const n of v.split("+")){if(yo!==vez)return;a.pon({neg:n,nombre:""});a.ola(.05);await a.espera(1.7)}}};
  async function ve(i,mano){const yo=++vez,m=M[i];marca(i);if(!a)return;if(mano){a.corta();a.mira()}else{await Promise.all([a.limpia(),a.barras(),a.mira()]);if(yo!==vez)return}
   a.pon({neg:h.dataset.neg,nombre:rotulo(),conts:KS.map(k=>cont(k,E[i][k]))});m.q.forEach(([q,v])=>{if(q==="epoca")a.epoca(v)});
   await a.viaja(m.h,1.5,cielo);if(yo!==vez)return;
   /* lo que cae seguido se solapa un poco; lo demás, cada cosa cuando acaba la anterior */
   for(let j=0;j<m.q.length;j++){const[q,v]=m.q[j];if(q==="cae"){const G=[];let s=0;for(;j<m.q.length&&m.q[j][0]==="cae";j++){const[k,n]=m.q[j][1].split("*"),e=s;s+=.45+(+n||1)*.3;G.push((e?a.espera(e):Promise.resolve()).then(()=>yo===vez&&a.cae(k,{n:+n||1,v:E[i+1][k],ab:0})))}j--;await Promise.all(G)}else if(HACE[q])await HACE[q](v);if(yo!==vez)return}
   await a.espera(mano?4.5:2.4);if(yo===vez&&sigue)ve((i+1)%M.length)}
  /* en el móvil solo se lee el momento que se ve; la lista reserva el sitio del texto más largo y la página no se mueve */
  const mide=()=>{ol.style.minHeight="";if(!EST.matches)return;const P=LI.map(l=>l.querySelector("p").scrollHeight),t=ol.offsetHeight-(act>=0?LI[act].querySelector(".sd-p").offsetHeight:0);ol.style.minHeight=t+Math.max(...P)+"px"};
  LI.forEach(l=>{const p=l.querySelector("p"),w=document.createElement("div");w.className="sd-p";p.before(w);w.append(p)});marca(0);mide();addEventListener("resize",mide);document.fonts&&document.fonts.ready.then(mide);
  if(par){const pinta=()=>{par.classList.toggle("paro",!sigue);par.setAttribute("aria-label",tr(sigue?"Parar la escena":"Seguir con la escena"))};par.onclick=()=>{sigue=!sigue;pinta();if(sigue)ve((act+1)%M.length)};pinta()}
  if(campo)campo.addEventListener("input",()=>{if(a)a.pon({nombre:rotulo()})});
  const fuera=()=>{vez++;if(a)a.fin();a=null;sec.classList.remove("con3");ol.style.minHeight=""};
  cerca(h,()=>trae().then(L=>{a=acera3d(L,cv,{neg:h.dataset.neg,nombre:rotulo(),conts:KS.map(k=>cont(k,INI[k])),modo:"frente",ex:.5,pie:0,nubes:true,hora:M[0].h,ocio:false,quieto:RM,vivo:4e3,pierde:fuera});cielo(M[0].h);h.classList.add("on");
   if(RM)return ve(0,true);
   /* empieza cuando se ve, no antes */
   const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&a){io.disconnect();ve(act<0?0:act)}},{threshold:.35});io.observe(h)}).catch(e=>{console.warn("Sin 3D:",e.message);fuera()}))})();
})();
