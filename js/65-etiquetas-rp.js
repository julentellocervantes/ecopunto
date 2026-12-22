/* =====================================================================
   v50 · Residuos peligrosos: que no se pase el plazo y que cada envase lleve su etiqueta
   1. Aviso un mes antes de los seis que marca la ley, y otro si se pasan (la campana, y el móvil si tiene permiso).
   2. Etiqueta obligatoria de cada envase (js/etiqueta-rp.js) con lo que la app ya sabe: qué es, su código y desde cuándo
      se guarda. Los peligros y los datos del productor se ponen una vez. Lleva el QR para anotar.
   3. Carpeta: un punto con lo que falta por etiquetar. Tras cada entrega el envase empieza de cero y toca cambiar la fecha.
   Ley 7/2022, art. 21: plazo de almacenamiento, envasado y etiquetado.
   ===================================================================== */
const rpCarga=()=>Promise.all([lerCarga(),pide("js/etiqueta-rp.js","No se ha podido preparar la etiqueta. Comprueba la conexión.")]);
const rpTipos=()=>TON.filter(k=>DIR_PEL.includes(k));
/* Guardado en la carpeta: etq = {tipo:{hp:[5,14], f:"fecha de la etiqueta"}}, prod = {rs,dir,tel,mail} */
const rpEtq=k=>(cpA().etq||{})[k];
/* Con qué hay que contar: lo que tiene kilos sin entregar. Si la etiqueta es anterior a la última entrega, lleva la fecha de otro bidón */
function rpPend(){const sin=[],vieja=[];rpTipos().forEach(k=>{const c=enCasa(k),e=rpEtq(k);if(!c.ini)return;if(!e)sin.push(k);else if(c.ult&&e.f&&e.f<=c.ult)vieja.push(k)});return{sin,vieja}}

/* ---------- 1. Avisos ---------- */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);if(esEquipo())return L;/* las entregas las lleva quien es responsable: el móvil de quien anota no las tiene */
 try{const X=[];
 dirCumple().pel.filter(p=>p.dd>=150).slice(0,4).forEach(p=>{const d=p.fin,x=d<Date.now();
  X.push({id:"pel:"+p.k+":"+(x?"x"+Math.floor(p.dd/30):p.dd>=168?"2":"1"),k:"carpeta",ic:xic("warn"),t:T[p.k].n,d:x?`Lleva ${p.dd} días guardado. El máximo son 6 meses.`:`Hay que entregarlo al gestor antes del ${cpFecha(isoD(d))}.`,a:{au:"pel",lb:"Registrar entrega",t:p.k}})});
 L.unshift(...X);
 if(cpProd()){const v=rpPend().vieja;if(v.length)L.push({id:"etq:"+v.map(k=>k+rpEtq(k).f).join(),k:"carpeta",ic:xic("doc"),t:v.length===1?"Etiqueta por renovar":"Etiquetas por renovar",d:v.map(k=>T[k].n).join(", "),a:{au:"etq",lb:"Imprimir"}})}
 }catch(e){}return L}}
{const u0=auAct;auAct=function(a){if(a.au==="pel"){tab(3);setView("ges");setTimeout(()=>{const g=$("#gt");if(g){g.value=a.t;g.dispatchEvent(new Event("change",{bubbles:true}));g.closest(".box").scrollIntoView({block:"start"});$("#gk").focus({preventScroll:true})}},60);return}
 if(a.au==="etq")return rpDlg();return u0.apply(this,arguments)}}

/* ---------- 2. Etiquetas ---------- */
function rpDlg(){rpCarga().then(()=>{RP.estilo();const A=cpA(),P=A.prod||{},ks=rpTipos(),pd=rpPend(),toca=[...pd.sin,...pd.vieja],
  E=ks.map(k=>{const c=enCasa(k),e=rpEtq(k)||{},l=cpLer(k,Date.now()).replace(/\D/g,"");return{k,l,hp:(e.hp||RP.USO[l]||[]).slice(),f:c.ini?isoD(c.ini):"",on:toca.includes(k)||!toca.length&&!!LERD[k]}});
 const res=x=>x.hp.length?x.hp.map(h=>"HP"+h).join(" · "):"";
 xDlg("Etiquetas de residuos peligrosos",`<p class="wsub">La que tiene que llevar cada envase. Elegid cuáles imprimir y comprobad los peligros (HP) con el contrato de vuestro gestor: proponemos los habituales, pero cambian de un caso a otro.</p>
 <ul class="rpl">${E.map((x,i)=>`<li><label class="rpc"><input type="checkbox" data-on="${i}"${x.on?" checked":""}><span>${esc(T[x.k].n)}</span> <small data-noi18n>${esc(LERX.cod(x.l))}</small></label>
  <details data-i="${i}"><summary><span>Peligros</span>: <b data-hp="${i}" data-noi18n>${res(x)||"—"}</b></summary><div class="rph" role="group" aria-label="Peligros">${Object.entries(RP.HP).map(([h,[n]])=>`<label><input type="checkbox" data-h="${h}"${x.hp.includes(+h)?" checked":""}><b data-noi18n>HP${h}</b> <span>${n}</span></label>`).join("")}</div>
  <div class="field"><label for="rpf${i}">Se guarda desde el</label><input id="rpf${i}" data-f="${i}" type="date" max="${isoD()}" value="${x.f}"><p class="hint">Sale de la primera recogida después de la última entrega. Vacía, se escribe a mano.</p></div></details></li>`).join("")}</ul>
 <h4 class="v9h">Productor</h4>
 <div class="f2"><div class="field"><label for="rprs">Nombre o razón social</label><input id="rprs" type="text" maxlength="80" autocomplete="organization" value="${esc(P.rs||orgName())}"></div><div class="field"><label for="rpni">NIMA</label><input id="rpni" type="text" maxlength="40" autocomplete="off" value="${esc((A.pro||{}).n||"")}"></div></div>
 <div class="field"><label for="rpdi">Dirección postal</label><input id="rpdi" type="text" maxlength="120" autocomplete="street-address" value="${esc(P.dir||"")}"></div>
 <div class="f2"><div class="field"><label for="rpte">Teléfono</label><input id="rpte" type="tel" maxlength="30" autocomplete="tel" value="${esc(P.tel||"")}"></div><div class="field"><label for="rpma">Correo</label><input id="rpma" type="email" maxlength="80" autocomplete="email" value="${esc(P.mail||"")}"></div></div>
 <div class="rpv" id="rpv" role="img" aria-label="Así queda la primera etiqueta"></div>
 <p class="err" id="rper" role="alert"></p><button type="button" class="btn" id="rpok">Imprimir</button><p class="hint">Dos por hoja A4. Pegadla bien sujeta y a la vista, y quitad la anterior.</p>`,{wide:true});
 const d=XD.d,v=i=>d.querySelector(i).value.trim(),prod=()=>({rs:v("#rprs").slice(0,80),dir:v("#rpdi").slice(0,120),tel:v("#rpte").slice(0,30),mail:v("#rpma").slice(0,80)}),
  una=(x,b)=>{const p=prod();return RP.html({res:T[x.k].n,ler:x.l,desc:(lerM.get(x.l)||{}).n,hp:x.hp,f:x.f,prod:p.rs,nima:v("#rpni"),dir:p.dir,tel:p.tel,mail:p.mail,qr:rpQR(x.k,b),pie:"Escanéalo al anotar"})},
  ver=()=>{const x=E.find(x=>x.on),b=d.querySelector("#rpv");b.innerHTML=x?una(x):"";d.querySelector("#rpok").disabled=!x};
 d.addEventListener("input",e=>{const t=e.target,b=t.closest("[data-i]");
  if(t.dataset.on)E[+t.dataset.on].on=t.checked;else if(t.dataset.f)E[+t.dataset.f].f=t.value;
  else if(t.dataset.h&&b){const x=E[+b.dataset.i];x.hp=[...b.querySelectorAll("[data-h]:checked")].map(h=>+h.dataset.h);d.querySelector(`[data-hp="${b.dataset.i}"]`).textContent=res(x)||"—"}
  ver()});ver();
 d.querySelector("#rpok").onclick=()=>{const L=E.filter(x=>x.on),s=L.find(x=>!x.hp.length);
  if(s){d.querySelector("#rper").textContent=`Falta decir qué peligros tiene: ${T[s.k].n}.`;const t=d.querySelector(`[data-i="${E.indexOf(s)}"]`);t.open=true;t.querySelector("summary").focus();return}
  const etq=Object.assign({},A.etq),n=v("#rpni");L.forEach(x=>etq[x.k]={hp:x.hp,f:x.f||isoD()});
  /* Una por envase: si el residuo tiene varios contenedores dados de alta, cada uno lleva la suya con su QR */
  const h=L.flatMap(x=>{const B=(CFG.bins||[]).filter(b=>b.t===x.k);return B.length?B.map(b=>una(x,b)):[una(x)]}).join("");
  xDlgClose();cpSet(Object.assign({etq,prod:prod()},n?{pro:{n:n.slice(0,40)}}:{}));rpImp(h)}
}).catch(e=>toast(e.message))}
function rpQR(k,b){try{b=b||(CFG.bins||[]).find(x=>x.t===k)||{t:k,z:zonasV()[0]||ZONAS[0]||"",l:60,n:"",k:0};return qrSVG(binURL({t:b.t,z:b.z,l:b.l||60,n:b.n||"",k:b.k||0},(typeof defBase==="function"&&defBase())||location.href.split(/[?#]/)[0]),"M")}catch(e){return""}}
function rpImp(h){const v=$("#printv");v.classList.add("rps");v.innerHTML=h;const fin=()=>{v.classList.remove("rps");v.innerHTML=""};addEventListener("afterprint",fin,{once:true});setTimeout(()=>window.print(),120)}

/* ---------- 3. La carpeta ---------- */
CP_LEY.etq="Ley 7/2022, art. 21";
{const d0=cpData;cpData=function(){const C=d0.apply(this,arguments);if(!cpProd())return C;const{sin,vieja}=rpPend(),hay=Object.keys(cpA().etq||{}).length,N=L=>L.map(k=>T[k].n),i=C.L.findIndex(x=>x.id==="pel"),
 x={id:"etq",n:"Etiquetas de los residuos peligrosos",e:sin.length?hay?"ojo":"falta":vieja.length?"ojo":hay?"ok":"falta",
  d:sin.length?["Sin etiqueta preparada:",...N(sin)]:vieja.length?["Se entregaron: cambiad la fecha de",...N(vieja)]:hay?"Con su código, sus peligros y la fecha en que se empezó a guardar.":"Cada envase lleva la suya, con su código, sus peligros y la fecha.",a:[sin.length||vieja.length||!hay?"Imprimir":"Ver",rpDlg]};
 C.L.splice(i<0?C.L.length:i,0,x);C.tot++;if(x.e==="ok")C.ok++;else C.falta.push(x);return C}}
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(Array.isArray(A)&&rpTipos().length)A.push(["Etiquetas de residuos peligrosos","etiqueta peligroso hp pictogramas bidon envase imprimir nima ler",rpDlg]);return A}}
/* Ajustes › Contenedores: quien imprime el QR de un bidón de aceite necesita también esta */
{const r0=renderCfg;renderCfg=function(){const r=r0.apply(this,arguments),p=$("#cfbl");let b=$("#cfrp");const si=(W.bins||[]).some(x=>LERD[x.t]&&LERD[x.t].p);
 if(si&&!b&&p){b=document.createElement("p");b.id="cfrp";b.className="hint";b.innerHTML=`Los residuos peligrosos necesitan además su etiqueta obligatoria, que también lleva QR. <button type="button" class="lnk">Preparar etiquetas</button>`;b.querySelector("button").onclick=rpDlg;p.after(b)}
 else if(!si&&b)b.remove();return r}}
try{dirCumView();wCumple();avBadge(avList())}catch(e){}
