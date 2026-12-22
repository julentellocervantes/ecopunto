/* =====================================================================
   v34 · Deshacer un borrado
   Borrar un registro (en Balance o en el historial) era definitivo: un toque en la × equivocada
   y se perdía. Ahora, durante 10 segundos, una barra permite recuperarlo tal cual estaba.
   - En este dispositivo: vuelve el mismo registro.
   - En una organización compartida: se anota de nuevo con su fecha original (mismas funciones del
     servidor que anotar) y queda en la actividad.
   No sale al deshacer una recogida recién guardada (eso ya es un «deshacer»).
   ===================================================================== */
const DSH={bar:null,rec:null,fn:null,h:0,silencio:false};
function dshHide(){clearTimeout(DSH.h);if(DSH.bar)DSH.bar.classList.remove("on");DSH.rec=DSH.fn=null}
/* v51 · Con una función y su texto vale para cualquier otra cosa que se borre: las entregas al gestor también se recuperan */
function dshShow(rec,fn,tx){let b=DSH.bar;
 if(!b){b=document.createElement("div");b.id="epdel";b.className="epundo";b.setAttribute("role","status");b.setAttribute("aria-live","polite");document.body.appendChild(b);DSH.bar=b;
  b.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;if(x.dataset.u==="1")dshUndo();else dshHide()})}
 DSH.rec=rec;DSH.fn=fn||null;const t=$("#toast");if(t)t.classList.remove("on");try{if(typeof enfHide==="function")enfHide()}catch(e){}
 const nm=fn?"":T[rec.tipo]?T[rec.tipo].n.toLowerCase():rec.tipo;
 b.innerHTML=`<span class="eut">${tx||`<b>Registro borrado: ${fmt(rec.kg)} kg de ${esc(nm)}</b><small>${[fd(rec.ts),dondeDe(rec)].filter(Boolean).map(esc).join(" · ")}</small>`}</span><button type="button" data-u="1" class="euu">Deshacer</button><button type="button" class="eux" aria-label="Cerrar aviso">×</button>`;
 b.classList.add("on");clearTimeout(DSH.h);DSH.h=setTimeout(dshHide,10000)}
async function dshUndo(){const r=DSH.rec,f=DSH.fn;dshHide();if(f){f();return}if(!r)return;
 if(!cloud()){if(recs.some(x=>String(x.id)===String(r.id)))return;recs.push(r);recs.sort((a,b)=>b.ts-a.ts);saveLocal();panel();try{refreshViews()}catch(e){}toast("✓ Registro recuperado");return}
 const it={ts:r.ts,clase:r.clase,zona:r.zona,tipo:r.tipo,kg:r.kg,reuse:!!r.reuse,est:!!r.est};
 await cloudAdd(it);toast(navigator.onLine?"✓ Registro recuperado para todos":"Registro recuperado en el dispositivo; se enviará al volver la conexión")}
{const d0=delRec;delRec=async function(id){const r=recs.find(x=>String(x.id)===String(id)),copia=r?Object.assign({},r):null;
 const res=await d0.apply(this,arguments);
 if(copia&&!DSH.silencio&&!recs.some(x=>String(x.id)===String(id))){if(copia.pend)delete copia.pend;dshShow(copia)}
 return res}}
/* Deshacer una recogida recién guardada usa delRec: ahí no se ofrece deshacer el deshacer */
if(typeof enfUndo==="function"){const u0=enfUndo;enfUndo=async function(){DSH.silencio=true;try{return await u0.apply(this,arguments)}finally{DSH.silencio=false}}}
