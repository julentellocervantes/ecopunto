/* =====================================================================
   v50 · Residuos por su código LER
   Un taller, una imprenta o una fábrica con ISO 14001 llevan cada residuo con su código de la Lista Europea.
   1. La lista completa (js/ler.js) se carga solo cuando hace falta.
   2. Ajustes: añadir cualquier residuo por su nombre o su código.
   3. Listados y albaranes del gestor: un código que la app no conocía crea su residuo.
   4. Entregas: qué es el código que se escribe, y aviso si ya no existe.
   5. Carpeta: el alta como productor de residuos peligrosos.
   (Los doce de serie y cómo se da de alta uno nuevo están en 01-base.js: LERT y lerReg.)
   ===================================================================== */

/* ---------- 1. La lista ---------- */
/* Un archivo que solo hace falta de vez en cuando: se pide una vez y, si falla la red, se puede volver a pedir */
const PIDE={},PIDEV=(document.currentScript&&document.currentScript.src.match(/\?v=.+$/)||[""])[0];
const pide=(src,mal)=>PIDE[src]||(PIDE[src]=new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src+PIDEV;s.onload=ok;s.onerror=()=>{delete PIDE[src];s.remove();ko(new Error(mal))};document.head.appendChild(s)}));
const lerCarga=()=>pide("js/ler.js","No se ha podido cargar la lista de códigos. Comprueba la conexión.").then(()=>lerM=LERX.M);
/* Lo que escribe el gestor en su listado: sin el código y sin gritar */
const lerLimpio=d=>{let s=String(d||"").replace(/\d{2}[\s.\-]?\d{2}[\s.\-]?\d{2}\s?\*?/g,"").replace(/^[\s\-–:.·]+|[\s\-–:.·]+$/g,"").replace(/\s+/g," ");if(s&&s===s.toUpperCase())s=cap(s.toLowerCase());return s.length>60?s.slice(0,60).replace(/\s+\S*$/,""):s};

/* ---------- 2. Ajustes: añadir otro ---------- */
function lerMas(){const b=$("#cfmas");if(!b)return;let el="";
 b.innerHTML=`<label for="cfmq">Añadir otro residuo, por su nombre o su código</label><input id="cfmq" type="search" autocomplete="off" placeholder="Ejemplo: lodos, soldadura o 12 01 18"><div id="cfmr" class="cfmr" aria-live="polite"></div>`;
 const q=$("#cfmq"),r=$("#cfmr"),lista=()=>{const v=q.value.trim();el="";if(v.length<2){r.innerHTML="";return}
   lerCarga().then(()=>{if(q.value.trim()!==v)return;const L=LERX.busca(v);
    r.innerHTML=L.length?`<ul>${L.map(c=>`<li><button type="button" data-c="${c}"><b data-noi18n>${lerCod(c)}</b> <span>${esc(lerM.get(c).n)}</span>${lerM.get(c).p?`<em>Peligroso</em>`:""}</button></li>`).join("")}</ul>`:`<p class="hint">No está en la lista europea. Prueba con otra palabra o con el código del documento de vuestro gestor.</p>`;
    r.querySelectorAll("[data-c]").forEach(x=>x.onclick=()=>elige(x.dataset.c))}).catch(e=>{r.innerHTML=`<p class="err" role="alert">${esc(e.message)}</p>`})};
 const mete=(k,t)=>{if(!W.ex.includes(k))W.ex.push(k);renderCfg();const i=$(`#cftl input[data-k="${k}"]`);if(i){i.closest("details").scrollIntoView({block:"center"});i.focus({preventScroll:true})}toast(`✓ ${t}: guarda los cambios para usarlo`)};
 const elige=c=>{el=c;const x=lerM.get(c),k="ler"+c;readCfg();
  if(LERT[c]||W.mis.some(m=>m.c===c)){mete(k,T0[k].n);return}
  const ya=LER[c]&&T0[LER[c]]&&!LERD[LER[c]]?T0[LER[c]].n:"";
  r.innerHTML=`<div class="cfme"><p><b data-noi18n>${lerCod(c)}</b> <span>${esc(x.n)}</span></p>${ya?`<p class="hint">Ya tenéis «<span>${esc(ya)}</span>», que incluye este código. Añadidlo solo si queréis llevarlo aparte.</p>`:""}
   <div class="f2"><div class="field"><label for="cfmn">Cómo lo llamáis</label><input id="cfmn" type="text" maxlength="60" autocomplete="off" value="${esc(LERX.corto(c))}"></div>
   <div class="field"><label for="cfmd">Qué hace con él vuestro gestor</label><select id="cfmd"><option value="">No lo sabemos (cuenta como eliminado)</option><option value="rec">Lo recicla</option><option value="val">Lo aprovecha de otra forma (energía, compost)</option><option value="eli">Lo elimina (vertedero o incineración)</option></select></div></div>
   <div class="cfmb"><button type="button" class="btn" id="cfmok">Añadir a la lista</button><button type="button" class="btn ghost" id="cfmno">Buscar otro</button></div></div>`;
  $("#cfmno").onclick=()=>{r.innerHTML="";q.value="";q.focus()};$("#cfmn").focus();$("#cfmn").select();
  $("#cfmok").onclick=()=>{const n=$("#cfmn").value.trim();if(!n){$("#cfmn").focus();return}if(W.mis.length>=30){toast("Podéis añadir hasta 30");return}
   readCfg();const m={c,n:n.slice(0,60),p:x.p,o:$("#cfmd").value};W.mis.push(m);
   /* si ya estaba apuntado con otro nombre (un listado que no se llegó a importar), manda el de ahora */
   if(T[k]){T[k].n=T0[k].n=m.n;LERD[k].o=m.o||"eli";ESG[k][2]=LERD[k].o}lerReg(c,m);mete(k,m.n)}};
 q.addEventListener("input",()=>{clearTimeout(q.t);q.t=setTimeout(lista,180)});q.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();const f=r.querySelector("[data-c]");if(f)f.click()}})}
{const r0=renderCfg;renderCfg=function(){const r=r0.apply(this,arguments);try{lerMas()}catch(e){}return r}}
/* Al guardar, los añadidos que se han desmarcado y nadie ha usado se olvidan */
{const s0=$("#cfsv").onclick;$("#cfsv").onclick=function(){readCfg();const usa=k=>recs.some(r=>r.tipo===k)||(GES||[]).some(g=>g.t===k);W.mis=W.mis.filter(m=>W.ex.includes("ler"+m.c)||usa("ler"+m.c));return s0.apply(this,arguments)}}

/* ---------- 3. Listados y albaranes con códigos nuevos ---------- */
const lerNuevo=(c,d)=>{const x=lerM&&lerM.get(c);return x?lerReg(c,{n:lerLimpio(d)||LERX.corto(c),p:x.p}):""};
{const l0=gImpLeer;gImpLeer=async function(){try{await lerCarga()}catch(e){}return l0.apply(this,arguments)}}
{const g0=gImpTipo;gImpTipo=function(ler,desc){const c=String(ler||"").replace(/\D/g,"");return c.length===6&&!LER[c]&&lerNuevo(c,desc)||g0.apply(this,arguments)}}
{const a0=albParse;albParse=function(){const o=a0.apply(this,arguments),c=String(o.ler||"").replace(/\D/g,"");if(c.length===6&&!LER[c]){const k=lerNuevo(c,"");if(k)o.t=k}return o}}
{const o0=albOCR;albOCR=async function(){lerCarga().catch(()=>{});return o0.apply(this,arguments)}}
{const r0=gImpRows;gImpRows=function(){const L=r0.apply(this,arguments);L.forEach(x=>{if(x.l)x.l=lerCod(x.l)});return L}}

/* ---------- 4. El código de una entrega ---------- */
function lerPista(){const i=$("#gler"),h=$("#glerh");if(!i||!h)return;const c=i.value.replace(/\D/g,"");h.textContent="";h.classList.remove("ojo");if(c.length!==6)return;
 const f=$("#gf").value;if(LER_FUERA[c]&&(!f||new Date(f).getTime()>=PILAS26)){h.classList.add("ojo");h.textContent=`Ese código dejó de usarse el 9 de diciembre de 2026: ahora es el ${LER_FUERA[c]}. Si vuestro gestor aún pone el antiguo, dejadlo como está y avisadle.`;return}
 lerCarga().then(()=>{if($("#gler").value.replace(/\D/g,"")!==c)return;const x=lerM.get(c);if(!x){if(!LER_FUERA[c]){h.classList.add("ojo");h.textContent="Ese código no está en la lista europea. Revísalo en el documento."}return}
  i.value=lerCod(c);h.textContent=x.n+(x.p?" · Peligroso":"");
  if(!LER[c]){const k=lerNuevo(c,"");if(k)$("#gt").innerHTML=gtOpts(k)}else if(GTON().includes(LER[c]))$("#gt").value=LER[c]}).catch(()=>{})}
{const g0=gesInit;gesInit=function(){const r=g0.apply(this,arguments),i=$("#gler");if(i&&!$("#glerh")){const h=document.createElement("p");h.id="glerh";h.className="hint glerh";h.setAttribute("aria-live","polite");i.after(h);i.addEventListener("change",lerPista);$("#gf").addEventListener("change",lerPista);
  const b=$("#gadd"),o0=b.onclick;b.onclick=function(){const n=GES.length,x=o0.apply(this,arguments);if(GES.length>n)h.textContent="";return x}}return r}}

/* ---------- 5. Carpeta: el alta como productor de residuos peligrosos ---------- */
/* Ley 7/2022, art. 35: quien produce residuos peligrosos lo comunica a su comunidad autónoma antes de empezar */
const cpProd=()=>TON.some(k=>k==="sanitario"||LERD[k]&&LERD[k].p);
CP_LEY.pro="Ley 7/2022, art. 35";
{const d0=cpData;cpData=function(){const C=d0.apply(this,arguments);if(!cpProd())return C;const p=cpA().pro||{},i=C.L.findIndex(x=>x.id==="pel"),x={id:"pro",n:"Alta como productor de residuos peligrosos",e:p.n?"ok":"falta",d:p.n?`Número de productor o NIMA: ${p.n}.`:"Se comunica a vuestra comunidad autónoma. Apuntad aquí el número que os dieron.",a:[p.n?"Cambiar":"Apuntar",cpProDlg]};
 C.L.splice(i<0?C.L.length:i,0,x);C.tot++;if(p.n)C.ok++;else C.falta.push(x);return C}}
function cpProDlg(){const p=cpA().pro||{};
 xDlg("Alta como productor",`<p class="wsub">Quien genera aceite de motor, disolventes, trapos sucios u otros residuos peligrosos tiene que comunicarlo a su comunidad autónoma antes de empezar. El número viene en la respuesta y también lo piden los gestores en su contrato.</p>
 <div class="field"><label for="cpprn">Número de productor o NIMA</label><input id="cpprn" type="text" maxlength="40" autocomplete="off" value="${esc(p.n||"")}"></div>
 <button type="button" class="btn" id="cpprok">Guardar</button>`,{focus:"#cpprn"});
 $("#cpprok").onclick=()=>{const n=$("#cpprn").value.trim().slice(0,40);xDlgClose();cpSet({pro:n?{n}:0});if(n)toast("✓ Número guardado")}}
