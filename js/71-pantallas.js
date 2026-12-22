/* =====================================================================
   v51 · Anotar y Ajustes, puestos al día
   1. Anotar: los residuos se eligen con las mismas fichas que en Inicio (dibujo y color de su contenedor) y los dos atajos
      (repetir la última y escanear el QR) van juntos, arriba del formulario. El botón de guardar queda siempre a la vista.
   2. Ajustes: lo primero es la organización, no los colores. La conexión con otro servidor solo se enseña a quien instala
      su propia copia (sin servidor, o abriendo la app con ?servidor=1).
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
