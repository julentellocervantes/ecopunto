/* =====================================================================
   v51 · Anotar y Ajustes, puestos al día
   1. Anotar: los residuos se eligen con las mismas fichas que en Inicio (dibujo y color de su contenedor) y los dos atajos
      (repetir la última y escanear el QR) van juntos, arriba del formulario. El botón de guardar queda siempre a la vista.
   2. Ajustes: lo primero es la organización, no los colores. La conexión con otro servidor solo se enseña a quien instala
      su propia copia (sin servidor, o abriendo la app con ?servidor=1).
   3. Modo pantalla: en una lista solo se enseñan las filas que caben enteras, y se recoloca al cambiar de tamaño.
   4. Con el teclado, el foco no se sale de la ventana que está abierta.
   ===================================================================== */

/* ---------- 1. Anotar ---------- */
{const cu=$("#cuw"),qr=$("#rsc");
 if(cu&&qr){const f=document.createElement("div"),b=document.createElement("button");f.className="anq";cu.before(f);
  b.type="button";b.id="anqr";b.className="qa";b.innerHTML='<span aria-hidden="true">🔳</span><span>Escanear el QR del contenedor</span>';b.onclick=()=>qr.click();f.append(b,cu)}}
/* Cada ficha, con el color de su contenedor */
function anFichas(){$$("#rt button").forEach(b=>{const t=T[b.dataset.sg];if(t)b.style.setProperty("--c",t.c)})}
{const s0=seg;seg=function(id){const r=s0.apply(this,arguments);if(id==="#rt")anFichas();return r}}
anFichas();

/* ---------- 2. Ajustes ---------- */
{const u0=setUp;setUp=function(){const r=u0.apply(this,arguments),ap=$("#sap"),os=$("#orgsec"),sv=$("#sbcfg");
  if(ap&&os&&!ap.dataset.v51){ap.dataset.v51=1;os.after(ap);const h=$("#stl h3 span:last-child");if(h)h.textContent="Vuestra organización";
   const pl=$("#plaj");if(pl)$("#sheet .top").after(pl)}
  if(sv)sv.hidden=!!sb&&!/[?&]servidor=1/.test(location.search);return r}}

/* ---------- 3. Modo pantalla ---------- */
function kioCabe(){if(!KIO)return;[[".klg",6],[".klast",5]].forEach(([q,n])=>{const c=KIO.querySelector(q),f=c?[...c.querySelectorAll(".kr,li")]:[];if(!f.length)return; // sin recogidas todavía no hay filas que encajar
  if(getComputedStyle(c).overflowY==="visible"){f.slice(n).forEach(x=>x.remove());return} // en el móvil la tarjeta crece: basta con las primeras
  const pie=x=>x.offsetTop+x.offsetHeight-(x.offsetParent===c?0:c.offsetTop),sobra=()=>pie(f[f.length-1])>c.clientHeight-parseFloat(getComputedStyle(c).paddingBottom)+2;
  while(f.length>n&&sobra())f.pop().remove();
  if(sobra())c.classList.add("kap"); // más juntas, antes que esconder una de las primeras
  while(f.length>1&&sobra())f.pop().remove()})}
/* El primer día no hay liga, ni gráfica, ni recogidas: en su sitio, el cartel de qué va en cada contenedor */
function kioCartel(){if(!KIO||recs.length)return;const L=KIO.querySelector(".klg");if(!L)return;[".kch",".klast",...(KIO.classList.contains("kwq")?[".ktip"]:[])].forEach(q=>{const x=KIO.querySelector(q);if(x)x.remove()});
 const c=document.createElement("div"),K=iniTipos().slice(0,10);c.className="kc kdv";c.style.setProperty("--i",4);c.style.setProperty("--n",K.length>5?Math.ceil(K.length/2):K.length);
 c.innerHTML=`<p>¿Dónde va cada cosa?</p><ul>${K.map(k=>`<li>${cubo(k)}<b>${esc(T[k].n)}</b><span>${esc(T[k].cont)}</span></li>`).join("")}</ul><small>Las recogidas saldrán aquí en cuanto anotéis la primera.</small>`;L.replaceWith(c);
 const u=c.querySelector("ul");while(u.children.length>4&&u.scrollHeight>u.clientHeight+2)u.lastElementChild.remove()}
{const k0=kioRender;kioRender=function(){const r=k0.apply(this,arguments);kioCartel();kioCabe();return r};
 let t=0;addEventListener("resize",()=>{if(!KIO)return;clearTimeout(t);t=setTimeout(()=>kioRender(),150)})}

/* ---------- 4. El teclado, dentro de la ventana abierta ---------- */
/* Los diálogos, la hoja «Más» y el tutorial ya lo hacían. En Ajustes, el alta, la recogida rápida del QR, el mapa y el modo
   pantalla, el tabulador seguía por la página de detrás, que no se ve */
const VENT=".kio,#mpov,#sheet:not([hidden]),#ql:not([hidden]),#scan:not([hidden]),#cfg:not([hidden]),#onb:not([hidden])";
function ventana(){if(XD||MV.o||PAL||$(".mpdlg,.tour"))return null;return $$(VENT).map(x=>[+getComputedStyle(x).zIndex||0,x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).pop()||null}
{let t=0;addEventListener("keydown",e=>{t=e.key!=="Tab"?0:e.shiftKey?-1:1},true);
 document.addEventListener("focusin",e=>{const s=t||(e.target.id==="skipl"?1:0);t=0;if(!s)return;const d=ventana();if(!d||d.contains(e.target))return; // solo si se llega tabulando
  const F=[...d.querySelectorAll("button,[href],input,select,textarea,summary,[tabindex]")].filter(x=>x.tabIndex>=0&&!x.disabled&&x.getClientRects().length),x=F[s>0?0:F.length-1];if(x)x.focus()})}
{const k0=kioOpen;kioOpen=function(){const r=k0.apply(this,arguments);if(KIO)KIO.setAttribute("aria-modal","true");return r}}
