/* =====================================================================
   v21 · Enfoque: datos fiables y un Inicio que va al grano
   1. Deshacer: tras guardar una recogida aparece una barra con «Deshacer» durante 8 s.
      Sin conexión con la nube se deshace siempre; en una organización compartida, si el
      registro aún no ha salido del dispositivo o si eres responsable (como borrar en Balance).
   2. Kilos fuera de lo normal: si lo anotado es mucho más de lo habitual para ese tipo
      (5 veces la mediana de sus últimos registros), la barra lo avisa. Evita el típico 45 por 4,5,
      que estropearía el informe y la auditoría.
   3. Inicio centrado: en un dispositivo nuevo el Inicio enseña lo que se usa a diario.
      «Lo que puedes hacer», «Consejo del día», «Este mes» y «Ahorro estimado» (repiten los
      indicadores o la navegación) quedan en Personalizar, listos para añadirlos.
   Cómo se detecta un guardado: hay varios formularios (Inicio, Anotar, QR, Equipos) y todos
   terminan con un aviso (toast) o refrescando el resumen (rsum). Tras cualquiera de los dos se
   mira si ha aparecido un único registro nuevo, de hace menos de 5 s.
   ===================================================================== */
const ENF={seen:new Set(),bar:null,h:0,cur:null};
const enfSig=r=>r&&[r.ts,r.tipo,r.kg].join("|");
function enfMark(){recs.forEach(r=>ENF.seen.add(enfSig(r)))}
enfMark();

/* Mediana de los últimos 30 registros del mismo tipo (sin contar el nuevo); null si hay menos de 5 */
function enfMed(rec){const L=recs.filter(r=>r!==rec&&r.tipo===rec.tipo&&enfSig(r)!==enfSig(rec)).slice(0,30).map(r=>r.kg).sort((a,b)=>a-b);
 if(L.length<5)return null;const m=L.length>>1;return L.length%2?L[m]:(L[m-1]+L[m])/2}
function enfRaro(rec){const m=enfMed(rec);return m!==null&&rec.kg>=m*5&&rec.kg-m>=5?m:null}

/* ¿Se puede deshacer aquí? */
function enfPuede(rec){if(typeof cloud!=="function"||!cloud())return true;
 const r=recs.find(x=>enfSig(x)===enfSig(rec));return !!(r&&(String(r.id)[0]==="q"||(typeof ORG!=="undefined"&&ORG&&ORG.is_admin)))}

function enfCheck(){if(!Array.isArray(recs))return;
 const nuevos=recs.filter(r=>!ENF.seen.has(enfSig(r)));enfMark();
 if(nuevos.length!==1)return;const rec=nuevos[0];if(!(Date.now()-rec.ts<5000))return;
 /* En la nube, al sincronizar, el mismo registro vuelve con otro id (y a veces otra hora): no se avisa dos veces */
 const L=ENF.last;if(L&&L.tipo===rec.tipo&&L.kg===rec.kg&&Date.now()-L.t<15000)return;
 ENF.last={tipo:rec.tipo,kg:rec.kg,t:Date.now()};enfShow(rec)}

function enfShow(rec){let b=ENF.bar;
 if(!b){b=document.createElement("div");b.id="epundo";b.className="epundo";b.setAttribute("role","status");b.setAttribute("aria-live","polite");document.body.appendChild(b);ENF.bar=b;
  b.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;if(x.dataset.u==="1")enfUndo();else enfHide()})}
 ENF.cur=rec;const t=$("#toast");if(t)t.classList.remove("on");
 const m=enfRaro(rec),nm=T[rec.tipo]?T[rec.tipo].n.toLowerCase():"",puede=enfPuede(rec);
 b.classList.toggle("warn",m!==null);
 b.innerHTML=`<span class="eut"><b>${m!==null?"¿Seguro? ":"✓ Guardado: "}${rec.est?"≈ ":""}${fmt(rec.kg)} kg de ${esc(nm)}</b>`+
  (m!==null?`<small>Es mucho más de lo habitual (suele ser unos ${fmt(m)} kg).</small>`:"")+
  (!puede?`<small>Si es un error, pide a un responsable que lo borre en Balance.</small>`:"")+`</span>`+
  (puede?`<button type="button" data-u="1" class="euu">Deshacer</button>`:"")+`<button type="button" class="eux" aria-label="Cerrar aviso">×</button>`;
 b.classList.add("on");clearTimeout(ENF.h);ENF.h=setTimeout(enfHide,m!==null?14000:8000)}
function enfHide(){clearTimeout(ENF.h);if(ENF.bar)ENF.bar.classList.remove("on");ENF.cur=null}

async function enfUndo(){const rec=ENF.cur;enfHide();if(!rec)return;
 const r=recs.find(x=>enfSig(x)===enfSig(rec));if(!r){toast0("Ese registro ya no está");return}
 if(typeof cloud==="function"&&cloud()){await delRec(String(r.id))}/* nube: mismo camino que borrar en Balance */
 else{recs=recs.filter(x=>x!==r);saveLocal();toast0("Deshecho: "+fmt(r.kg)+" kg de "+(T[r.tipo]?T[r.tipo].n.toLowerCase():""))}
 ENF.seen.delete(enfSig(rec));
 for(const f of ["rsum","home","panel"])try{if(typeof window[f]==="function")window[f]()}catch(e){}}

/* Engancharse a los dos puntos por los que pasan todos los guardados */
const toast0=toast;
toast=function(){const r=toast0.apply(this,arguments);queueMicrotask(enfCheck);return r};
{const rs0=rsum;rsum=function(){const r=rs0.apply(this,arguments);queueMicrotask(enfCheck);return r}}
/* Escape cierra la barra */
addEventListener("keydown",e=>{if(e.key==="Escape"&&ENF.bar&&ENF.bar.classList.contains("on"))enfHide()});

/* 3. Inicio centrado en un dispositivo nuevo (si ya hay un Inicio personalizado, no se toca) */
(function enfInicio(){try{if(S.get("ep_home",null)!==null||typeof wState!=="function")return;
 const s=wState(),fuera=["app","tip","mes","ahorro"].filter(k=>$(`#wg>.w[data-w="${k}"]`));
 fuera.forEach(k=>{if(!s.h.includes(k))s.h.push(k)});if(typeof wSave==="function")wSave();if(typeof wLayout==="function")wLayout()}catch(e){}})();
