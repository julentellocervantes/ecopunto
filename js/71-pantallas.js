/* =====================================================================
   v51 · Anotar y Ajustes, puestos al día
   1. Anotar: los residuos se eligen con las mismas fichas que en Inicio (dibujo y color de su contenedor) y los dos atajos
      (repetir la última y escanear el QR) van juntos, arriba del formulario. El botón de guardar queda siempre a la vista.
   2. Ajustes: lo primero es la organización, no los colores. La conexión con otro servidor solo se enseña a quien instala
      su propia copia (sin servidor, o abriendo la app con ?servidor=1).
   3. Modo pantalla: en una lista solo se enseñan las filas que caben enteras, y se recoloca al cambiar de tamaño.
   ===================================================================== */

/* ---------- 1. Anotar ---------- */
{const cu=$("#cuw"),qr=$("#rsc");
 if(cu&&qr){const f=document.createElement("div"),b=document.createElement("button");f.className="anq";cu.before(f);
  b.type="button";b.id="anqr";b.className="qa";b.innerHTML='<span aria-hidden="true">🔳</span><span>Escanear el QR del contenedor</span>';b.onclick=()=>qr.click();f.append(b,cu)}}
/* Cada ficha, con el color de su contenedor */
function anFichas(){$$("#rt button").forEach((b,i)=>{const t=T[TON[i]];if(t)b.style.setProperty("--c",t.c)})}
{const s0=seg;seg=function(id){const r=s0.apply(this,arguments);if(id==="#rt")anFichas();return r}}
anFichas();

/* ---------- 2. Ajustes ---------- */
{const u0=setUp;setUp=function(){const r=u0.apply(this,arguments),ap=$("#sap"),os=$("#orgsec"),sv=$("#sbcfg");
  if(ap&&os&&!ap.dataset.v51){ap.dataset.v51=1;os.after(ap);const h=$("#stl h3 span:last-child");if(h)h.textContent="Vuestra organización";
   const pl=$("#plaj");if(pl)$("#sheet .top").after(pl)}
  if(sv)sv.hidden=!!sb&&!/[?&]servidor=1/.test(location.search);return r}}

/* ---------- 3. Modo pantalla ---------- */
function kioCabe(){if(!KIO)return;[[".klg",6],[".klast",5]].forEach(([q,n])=>{const c=KIO.querySelector(q);if(!c)return;const f=[...c.querySelectorAll(".kr,li")];
  if(getComputedStyle(c).overflowY==="visible"){f.slice(n).forEach(x=>x.remove());return} // en el móvil la tarjeta crece: basta con las primeras
  const pie=x=>x.offsetTop+x.offsetHeight-(x.offsetParent===c?0:c.offsetTop),sobra=()=>pie(f[f.length-1])>c.clientHeight-parseFloat(getComputedStyle(c).paddingBottom)+2;
  while(f.length>n&&sobra())f.pop().remove();
  if(sobra())c.classList.add("kap"); // más juntas, antes que esconder una de las primeras
  while(f.length>1&&sobra())f.pop().remove()})}
{const k0=kioRender;kioRender=function(){const r=k0.apply(this,arguments);kioCabe();return r};
 let t=0;addEventListener("resize",()=>{if(!KIO)return;clearTimeout(t);t=setTimeout(()=>kioRender(),150)})}
