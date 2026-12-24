/* ---------- Registros ---------- */
function seed(){const n=Date.now();let sd=7;const R=()=>(sd=(sd*9301+49297)%233280)/233280,KG={papel:6,envases:4,organico:8,vidrio:7,electronica:3,resto:5,pilas:.6,toner:1.2,bombillas:.8,quimicos:1};
 const ty=["papel","envases","organico","vidrio","electronica","papel","envases","resto","pilas","toner","electronica","bombillas"].filter(t=>TON.includes(t)),out=[];
 for(let i=0;i<42;i++){const t=ty[i%ty.length];out.push({id:"s"+i,ts:n-Math.floor(i*2.1*864e5+R()*6e7),clase:CLASES[Math.floor(R()*CLASES.length)],zona:ZONAS[Math.floor(R()*ZONAS.length)],tipo:t,kg:Math.max(.2,Math.round((KG[t]||2)*(.5+R())*10)/10),reuse:t==="electronica"&&R()<.6})}
 return out}
let recs=S.get("ep_recs",null);if(recs==="demo"){recs=seed();S.set("ep_recs",recs)}else if(!Array.isArray(recs))recs=[];
/* v24: los registros guardados se revisan al cargar: kilos con coma o en texto se convierten, y se descartan
   los que no tienen tipo conocido, fecha válida o unos kilos razonables (más de 0 y hasta 10 000, como al anotar) */
function recsOk(L){return(Array.isArray(L)?L:[]).filter(r=>{if(!r||typeof r!=="object"||!T[r.tipo])return false;
 if(typeof r.kg==="string")r.kg=parseFloat(r.kg.replace(",","."));if(typeof r.ts==="string")r.ts=/^\d+$/.test(r.ts)?+r.ts:Date.parse(r.ts);
 return typeof r.kg==="number"&&r.kg>0&&r.kg<=10000&&Number.isFinite(r.ts)&&r.ts>0})}
recs=recsOk(recs);
let goal=Number(S.get("ep_goal",(60)));if(!(goal>0))goal=(60);
const root=document.documentElement;let calm=false;

/* ---------- Utilidades de interfaz ---------- */
/* v37: el aviso dura según lo largo que sea (unos 60 ms por letra, entre 2,2 y 8 s), se cierra al tocarlo
   y no se va mientras el ratón está encima. */
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.ms=Math.min(8000,Math.max(2200,String(m).length*60));toast.h=setTimeout(()=>t.classList.remove("on"),toast.ms)}
{const t=$("#toast");if(t){t.addEventListener("click",()=>{clearTimeout(toast.h);t.classList.remove("on")});
 t.addEventListener("mouseenter",()=>clearTimeout(toast.h));t.addEventListener("mouseleave",()=>{if(t.classList.contains("on"))toast.h=setTimeout(()=>t.classList.remove("on"),1500)})}}
/* v51 · Una cifra que no cambia se queda quieta, y la que cambia va de la que había a la nueva (no desde cero) y sin decimales si es entera */
function count(el,to,dec,suf){suf=suf||"";const de=el._de||0,n=el._n=(el._n||0)+1,ent=Number.isInteger(to)&&Number.isInteger(de);el._de=to;if(calm||de===to){el.textContent=fmt(to)+suf;return}
 const t0=performance.now();(function f(t){if(el._n!==n)return;const p=Math.max(0,Math.min(1,(t-t0)/800)),v=de+(to-de)*(1-Math.pow(1-p,3));el.textContent=fmt(ent?Math.round(v):v)+suf;if(p<1)requestAnimationFrame(f)})(t0)}
/* v51 · el consejo sale entero: letra a letra se tardaba en leer, movía la tarjeta y en otro idioma empezaba en castellano */
function type(el,txt){el.textContent=txt}
function seg(id,opts,val,cb){const w=$(id),lb=w.parentNode.querySelector(".lb");w.setAttribute("role","radiogroup");if(lb){lb.id=lb.id||id.slice(1)+"L";w.setAttribute("aria-labelledby",lb.id)}w.innerHTML="";
 const bs=opts.map(([v,l])=>{const b=document.createElement("button"),on=v===val;b.type="button";b.setAttribute("role","radio");b.dataset.sg=String(v);b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1;b.className=on?"sel":"";b.textContent=l;b.onclick=()=>{bs.forEach(x=>{const o=x===b;x.classList.toggle("sel",o);x.setAttribute("aria-checked",o);x.tabIndex=o?0:-1});cb(v)};w.appendChild(b);return b});
 w.onkeydown=e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();const i=bs.indexOf(document.activeElement);if(i<0)return;const n=bs[(i+k+bs.length)%bs.length];n.focus();n.click()}}


/* ---------- Accesibilidad: tamaño de texto y animaciones ---------- */
const SZ=[100,115,130],SN=["normal","grande","muy grande"];let zi=Number(S.get("ep_z",0));if(!(zi>=0&&zi<3))zi=0;
let FIT=1,MAXH=0,LW=0,fitq=0;
function fit(){const vv=window.visualViewport,w=Math.round(root.clientWidth||window.innerWidth),h=Math.round((vv&&vv.height)||window.innerHeight);
 if(Math.abs(w-LW)>2){LW=w;MAXH=0}MAXH=Math.max(MAXH,h);window.__MAXH=MAXH;
 const ph=Math.min(w,MAXH)<600,land=w>MAXH;let f=1;
 if(ph){f=land?Math.min(1,MAXH/430):Math.min(w/390,MAXH/800);f=Math.max(1,Math.min(1.08,f))}
 const ae=document.activeElement,typing=ae&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)&&ae.type!=="range",kb=ph&&typing&&h<MAXH*.78;
 FIT=f;root.style.setProperty("--vh",h+"px");root.style.setProperty("--mh",MAXH+"px");root.classList.add("fit");
 root.toggleAttribute("data-kb",!!kb);root.setAttribute("data-orient",land?"land":"port");setZ();if(kb||!typing)window.scrollTo(0,0)}
function fitSoon(){cancelAnimationFrame(fitq);fitq=requestAnimationFrame(fit)}
function setZ(){root.style.fontSize=(SZ[zi]*FIT).toFixed(1)+"%"}

function setCalm(c,save){calm=c;if(c)root.setAttribute("data-calm","");else root.removeAttribute("data-calm");BG.run(!c);if(save)S.set("ep_calm",c)}


/* ---------- Pestañas ---------- */
let curTab=0;
/* v51 · La sección aparece al momento. Antes la vieja se iba girando y desenfocada (0,3 s) y la nueva entraba igual (0,5 s) */
function go(i,f){const d=i>curTab?1:i<curTab?-1:0;root.dataset.dir=d<0?"b":"f";try{BG.gust(d)}catch(e){}go0(i,f)}
/* v51 · Arriba del todo antes de cambiar de sección, no después: así no se coloca la página dos veces ni se ve subir la sección nueva */
function arriba(){const m=$("#main");try{m.scrollTo({top:0,behavior:"instant"})}catch(e){m.scrollTop=0}}
function go0(i,f){arriba();const ps=$$(".pane");ps[i].style.setProperty("--dx",(i>curTab?30:i<curTab?-30:0)+"px");curTab=i;
 ps.forEach((p,k)=>p.classList.toggle("on",k===i));
 $$(".nv [data-t]").forEach(b=>{const o=+b.dataset.t===i;b.classList.toggle("on",o);if(o)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 const tb=$(".tabbar");if(tb){tb.style.setProperty("--i",i);tb.dataset.i=i}if(i===0)home();if(i===1)rsum();if(i===3){panel();rep()}if(f)ps[i].querySelector("h1").focus({preventScroll:true})}
const HID=["inicio","registrar","equipos","resultados"];
/* v49 · Sin un toque previo el navegador bloquea la vibración y lo anota como error */
const vib=n=>{try{const a=navigator.userActivation;if(a&&!a.hasBeenActive)return;navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
function tab(i){vib(8);go(i,true);try{if(location.hash!=="#"+HID[i])history.pushState({i},"","#"+HID[i])}catch(e){}}
$$("[data-t],[data-g]").forEach(b=>b.onclick=()=>tab(+(b.dataset.t!==undefined?b.dataset.t:b.dataset.g)));
window.addEventListener("popstate",()=>{const i=HID.indexOf(location.hash.slice(1));go(i>=0?i:0)});

