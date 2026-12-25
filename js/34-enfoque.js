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
  b.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;if(x.dataset.u==="1")enfUndo();else{enfHide();if(x.dataset.u==="2")openScan("qr")}})}
 ENF.cur=rec;const t=$("#toast");if(t)t.classList.remove("on");
 const m=enfRaro(rec),nm=T[rec.tipo]?T[rec.tipo].n.toLowerCase():"",puede=enfPuede(rec);
 b.classList.toggle("warn",m!==null);
 b.innerHTML=`<span class="eut"><b>${m!==null?"¿Seguro? ":"✓ Guardado: "}${rec.est?"≈ ":""}${fmt(rec.kg)} kg de ${esc(nm)}</b>`+
  (m!==null?`<small>Es mucho más de lo habitual (suele ser unos ${fmt(m)} kg).</small>`:"")+
  (!puede?`<small>Si es un error, pide a quien lleva la organización que lo borre.</small>`:"")+`</span>`+
  (puede?`<button type="button" data-u="1" class="euu">Deshacer</button>`:"")+`<button type="button" class="eux" aria-label="Cerrar aviso">×</button>`;
 b.classList.add("on");clearTimeout(ENF.h);ENF.h=setTimeout(enfHide,m!==null?14000:8000)}
/* v50 · En la organización compartida, la barra «✓ Guardado» ya lo dice: no se tapa con otro aviso igual. Devuelve si está a la vista */
function enfNube(ok){const b=ENF.bar;if(!b||!b.classList.contains("on"))return false;
 if(!ok&&!b.querySelector(".eusin"))b.querySelector(".eut").insertAdjacentHTML("beforeend",'<small class="eusin">Sin conexión: se enviará al volver.</small>');
 /* v56.0.1 · ya enviada, solo la borra un responsable: el botón no se queda sin hacer nada */
 const u=b.querySelector(".euu");if(ok&&u&&!(ORG&&ORG.is_admin)){u.remove();b.querySelector(".eut").insertAdjacentHTML("beforeend","<small>Si es un error, pide a quien lleva la organización que lo borre.</small>")}return true}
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

/* =====================================================================
   v22 · Primeros pasos
   Una organización recién creada veía los indicadores a cero (y «previsión 0 %» en rojo).
   Ahora el Inicio enseña una lista de puesta en marcha con 5 pasos que se marcan solos:
   primera recogida, contenedores con QR, compartir con el equipo, carpeta de auditoría y primer informe.
   (v50: el objetivo del mes ya lo deja puesto el alta.)
   Desaparece al completarla o con «Ocultar». No sale con los datos de demostración.
   ===================================================================== */
const ARR={open:false,off:()=>!!S.get("ep_arr_off",false),rep:()=>!!S.get("ep_rep1",false)};
function arrReal(){return recs.filter(r=>String(r.id)[0]!=="s")}
const arrDias=()=>new Set(arrReal().map(r=>isoD(r.ts))).size;
function arrPasos(){const nube=typeof cloud==="function"&&cloud();return[
 {k:"rec",t:"Anotad la primera recogida",d:"Elegid el tipo, escribid los kilos y guardad.",ok:arrReal().length>0,go:()=>{const w=$('#wg>.w[data-w="quick"]');if(w){w.scrollIntoView({block:"center",behavior:"smooth"});const i=w.querySelector(".qkg");if(i)setTimeout(()=>i.focus({preventScroll:true}),350)}else tab(1)}},
 ...(+BIZ.nsed>1&&(!nube||ORG.is_admin)&&!plnFalta("sed")?[{k:"sed",t:"Cread vuestras sedes",d:"Cada una con sus zonas, su enlace y su QR.",ok:XS.sedes.length>1,go:()=>sedesEdit()}]:[]),
 /* En un comercio de pocas personas lo que cuesta es acordarse cada día: su segundo paso es el cierre del día, no los QR */
 ...(sinGrupos()?[{k:"cie",t:"Cerrad el día con un toque",d:arrDias()<CD_MIN?`Con ${CD_MIN} días anotados, la app os propone lo de siempre y solo confirmáis.`:"La app os propone lo de siempre: revisadlo y confirmad.",ok:Object.keys(S.get("ep_cdia",null)||{}).length>0,go:()=>{tab(0);const w=$('#wg>.w[data-w="'+(arrDias()<CD_MIN?"quick":"dia")+'"]');if(w)w.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"})}}]:[
 {k:"qr",t:"Dad de alta los contenedores e imprimid sus QR",d:"Escaneando el QR se anota en dos toques.",ok:CFG.bins&&CFG.bins.length>0,go:()=>{if(typeof openCfg==="function"){openCfg();setTimeout(()=>{const l=$("#cfbl");if(l)l.scrollIntoView({block:"center"})},350)}}}]),
 {k:"eq",t:sinGrupos()?"Guardadlo en la nube":"Compartid la organización con el equipo",d:sinGrupos()?"Si cambiáis de móvil, no se pierde nada.":"Todos los móviles suman en la misma liga e informe.",ok:nube,go:()=>{if(typeof openOnb==="function"){openOnb();if(typeof obGo==="function")obGo(2)}}},
 {k:"carp",t:"Mirad qué os falta para una auditoría",d:"La carpeta se llena sola con lo que anotáis.",ok:!!S.get("ep_carp",0),go:()=>{if(typeof cpIr==="function")cpIr()}},
 {k:"inf",t:"Descargad el primer informe",d:"Listo para dirección o una auditoría.",ok:ARR.rep(),go:()=>{tab(3);setView("inf")}}]}
function arrRender(){let b=$("#arr");const h=$("#kpis")||$("#p1 .hhead");if(!h)return;
 const P=arrPasos(),hechos=P.filter(p=>p.ok).length,demo=recs.some(r=>String(r.id)[0]==="s");
 if(ARR.off()||demo||hechos===P.length||esEquipo()){if(b)b.remove();return}
 if(!b){b=document.createElement("section");b.id="arr";b.className="arr";b.setAttribute("aria-labelledby","arrt");(($("#kpis"))||h).before(b)}
 b.innerHTML=`<div class="arrh"><div><h2 id="arrt">Primeros pasos</h2><p>${hechos} de ${P.length} hechos</p></div>
  <button type="button" class="arrx">Ocultar</button></div>
  <div class="arrbar" role="progressbar" aria-label="Primeros pasos" aria-valuemin="0" aria-valuemax="${P.length}" aria-valuenow="${hechos}"><i style="width:${hechos/P.length*100}%"></i></div>
  <ol class="arrl${P.length===6?" seis":""}" id="arrl">${P.map((p,i)=>`<li class="${p.ok?"ok":i===P.findIndex(q=>!q.ok)?"next":""}"><button type="button" data-a="${i}"${p.ok?' aria-disabled="true"':""}><span class="arrn" aria-hidden="true">${p.ok?"✓":i+1}</span><span class="arrtx"><b>${esc(p.t)}</b><small>${p.ok?"Hecho":esc(p.d)}</small></span>${p.ok?"":'<span class="arrgo" aria-hidden="true">→</span>'}</button></li>`).join("")}</ol>
  <button type="button" class="arrmas" aria-controls="arrl" aria-expanded="${ARR.open?"true":"false"}">${ARR.open?"Ver solo el siguiente paso":"Ver los "+P.length+" pasos"}</button>`;
 b.classList.toggle("open",!!ARR.open);
 b.querySelector(".arrmas").onclick=()=>{ARR.open=!ARR.open;arrRender();const m=$("#arr .arrmas");if(m)m.focus()};
 b.querySelector(".arrx").onclick=()=>{S.set("ep_arr_off",true);b.remove();toast("Primeros pasos ocultos. Todo sigue en Ajustes y en cada sección.")};
 b.querySelectorAll("[data-a]").forEach(x=>x.onclick=()=>{const p=P[+x.dataset.a];if(p&&!p.ok)p.go()})}
{const wr2=wRender;wRender=function(){const r=wr2.apply(this,arguments);try{arrRender()}catch(e){}return r}}
/* El paso «informe» se marca al descargar el PDF */
document.addEventListener("click",e=>{if(e.target.closest("#dpdf")&&!ARR.rep()){S.set("ep_rep1",true);setTimeout(()=>{try{arrRender()}catch(e){}},50)}},true);
/* Los demás pasos se revisan al volver al Inicio y al cerrar Ajustes */
{const g2=go;go=function(i){const r=g2.apply(this,arguments);if(i===0)try{arrRender()}catch(e){}return r}}
try{arrRender()}catch(e){}

/* v23 · El asistente de organización (#onb) es un diálogo modal: Escape lo cierra (como su ×)
   y el foco vuelve a donde estaba, p. ej. al paso de «Primeros pasos» que lo abrió. */
{let obPrev=null;const o0=openOnb;openOnb=function(){obPrev=document.activeElement;return o0.apply(this,arguments)};
 const back=()=>{let p=obPrev;obPrev=null;if(!p)return;
  /* «Primeros pasos» se vuelve a pintar al cerrar: se busca el mismo paso en la lista nueva */
  const k=p.dataset&&p.dataset.a;setTimeout(()=>{if(ventana())return;/* ya se ha abierto otra */if(!p.isConnected&&k!=null)p=document.querySelector('#arr [data-a="'+k+'"]');if(p&&p.isConnected&&typeof p.focus==="function")p.focus({preventScroll:true})},30)};
 document.addEventListener("keydown",e=>{const o=$("#onb");if(e.key!=="Escape"||!o||o.hidden)return;
  if(document.querySelector(".sheet.on,#sheet.on,[role=dialog]:not([hidden]):not(#onb) [aria-modal]"))return;e.preventDefault();o.hidden=true;try{arrRender()}catch(x){}back()});
 const x=$("#obx");if(x)x.addEventListener("click",back)}

/* v23 · Balance sin registros: en vez de una pantalla de ceros, un aviso que explica qué saldrá aquí y lleva a anotar */
function balVacio(){const p=$("#p4"),d=p&&p.querySelector(".dash");if(!d)return;let n=$("#balvac");
 if(recs.length){if(n)n.remove();return}
 if(!n){n=document.createElement("div");n.id="balvac";n.className="balvac";n.setAttribute("role","note");
  n.innerHTML='<div><b>Aún no hay recogidas</b><span>Cuando anotéis la primera, aquí saldrán los kilos de cada residuo, cuánto separáis y cómo va el mes.</span></div><button type="button" class="btn">Anotar la primera</button>';
  n.querySelector("button").onclick=()=>tab(1);d.before(n)}}
{const pv=panel;panel=function(){const r=pv.apply(this,arguments);try{balVacio()}catch(e){}return r}}
try{balVacio()}catch(e){}

/* v24 · Versión de la app al pie de Ajustes: es lo primero que se pregunta cuando algo falla */
{const v=$("#stver");if(v&&window.EP_VER)v.textContent="EcoPunto "+window.EP_VER.replace(/\.0$/,"")}
