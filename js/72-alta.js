/* =====================================================================
   v51 · Alta más clara
   1. A qué os dedicáis se elige con dibujos y, en concreto, con botones (antes, una lista desplegable de 25 negocios).
   2. Al elegirlo se ve el resultado: vuestro nombre en el rótulo y, en la acera, los contenedores que quedan listos.
   3. El objetivo de kilos se propone solo y se cuenta en una frase; el campo sale si se quiere cambiar.
   4. Departamentos y zonas se quitan y se ponen con un toque, con sugerencias del mismo tipo de negocio.
      Quien tenga treinta puede seguir pegándolos en una lista.
   Los campos de antes (#obneg, #obgr, #obz, #obg) siguen mandando: lo de aquí los rellena.
   ===================================================================== */

/* ---------- 1. A qué os dedicáis ---------- */
const AL_SEC={hosteleria:"cloche",tienda:"shop",taller:"works",oficina:"office",otro:"care"};
/* El orden en pantalla: primero, los negocios que más residuos tienen que separar */
function alSectores(){const w=$("#obsec");if(!w)return;const B=$$("#obsec button");Object.keys(SECT).forEach((k,i)=>{const b=B[i];if(!b||b.querySelector(".ic"))return;b.dataset.k=k;const t=document.createElement("span");t.textContent=b.textContent;b.textContent="";b.insertAdjacentHTML("afterbegin",ICO.html(AL_SEC[k]));b.append(t)});
 Object.keys(AL_SEC).forEach(k=>{const b=w.querySelector(`[data-k="${k}"]`);if(b)w.append(b)})}
function alNeg(){const w=$("#alneg"),L=Object.keys(NEG).filter(k=>NEG[k].s===OB.sec),f=document.activeElement&&w.contains(document.activeElement);
 w.innerHTML=L.map((k,i)=>`<button type="button" role="radio" aria-checked="${k===OB.neg}" tabindex="${k===OB.neg||(!OB.neg&&!i)?0:-1}" data-n="${k}">${esc(NEG[k].n)}</button>`).join("");if(f){const b=w.querySelector('[aria-checked="true"]');if(b)b.focus({preventScroll:true})}}
$("#alneg").addEventListener("click",e=>{const b=e.target.closest("[data-n]");if(!b)return;vib(8);const s=$("#obneg");s.value=b.dataset.n;s.dispatchEvent(new Event("change",{bubbles:true}))});
$("#alneg").addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;const B=$$("#alneg button"),i=B.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const n=B[(i+d+B.length)%B.length];n.focus();n.click()});

/* ---------- 2. El rótulo y la acera ---------- */
/* Una palabra larga se puede partir por una sílaba del medio: «Anticonge-lante», no «Anticongel ante» */
const alParte=x=>x.replace(/\p{L}{11,}/gu,w=>{let m=0;for(let i=3;i<w.length-3;i++)if(/[aeiouáéíóú]/i.test(w[i-1])&&/[^aeiouáéíóú]/i.test(w[i])&&/[aeiouáéíóú]/i.test(w[i+1])&&Math.abs(i-w.length/2)<Math.abs(m-w.length/2))m=i;return m?w.slice(0,m)+"\u00ad"+w.slice(m):w});
/* sobre un contenedor claro (el amarillo), el dibujo va en oscuro */
const alClaro=c=>{const[r,g,b]=h2(c);return(r*299+g*587+b*114)/1000>150};
const alBin=k=>`<li>${cubo(k)}<small>${esc(alParte(cpTr(tipoC(k))))}</small></li>`;
function alCalle(){if(!OB)return;const n=$("#obn").value.trim(),r=$("#alrot"),u=$("#alcub"),c=obCfg(),L=OB.sec?Object.keys(T).filter(k=>tipoOn(c,k)):[];
 r.textContent=n||cpTr("Vuestro nombre");r.classList.toggle("sin",!n);r.style.setProperty("--k",Math.max(12,r.textContent.length));
 const key=L.join();if(u.dataset.k!==key){const ya=new Set((u.dataset.k||"").split(","));u.dataset.k=key;u.innerHTML=L.map(alBin).join("");let i=0;L.forEach((k,j)=>{if(!ya.has(k)){const li=u.children[j];li.classList.add("nu");li.style.setProperty("--i",i++)}})}
 u.hidden=!L.length;$("#alpie").textContent=L.length?"Vuestros contenedores, listos para anotar. Después podéis añadir o quitar.":"Elegid a qué os dedicáis y aquí saldrán vuestros contenedores."}

/* ---------- 3. El objetivo, en una frase ---------- */
function alMeta(){if(!OB)return;const v=parseFloat($("#obg").value)||0,pe=Math.round(parseFloat($("#obpe").value)),p=$("#almeta"),f=$("#almetaf"),ver=f.classList.contains("vh");p.hidden=!ver||!v;if(!ver||!v)return;
 p.innerHTML=`<span>${OB.gtoc?"Vuestro objetivo:":"Objetivo para empezar:"} <b>${fmt(v)} kg al mes</b>.</span> ${!OB.gtoc&&pe>0&&OB.sec?`<span>Es orientativo: en dos semanas lo ajustamos con lo que anotéis.</span> `:""}<button type="button" class="lnk" id="almetab">Cambiar</button>`;
 $("#almetab").onclick=()=>{const g=$("#obg");f.classList.remove("vh");g.tabIndex=0;p.hidden=true;g.focus();g.select()}}

/* ---------- 4. Departamentos y zonas ---------- */
const alT=k=>$(k==="g"?"#obgr":"#obz"),alQ=k=>$(`.alq[data-k="${k}"]`);
const AL_GEN={/* lo que suele faltar en las listas de cada ramo */
 hosteleria:{g:["Pisos","Recepción","Terraza","Lavandería","Mantenimiento","Administración"],z:["Terraza","Lavandería","Plantas","Aseos","Almacén","Exterior"]},
 tienda:{g:["Ventas","Caja","Almacén","Reparto","Limpieza","Administración"],z:["Tienda","Trastienda","Almacén","Oficina","Aseos","Exterior"]},
 taller:{g:["Producción","Mantenimiento","Almacén","Reparto","Oficina","Limpieza"],z:["Nave","Taller","Almacén","Muelle","Oficinas","Vestuarios"]},
 oficina:{g:["Administración","Comercial","Dirección","IT","Recepción","Limpieza"],z:["Cocina","Recepción","Sala de reuniones","Archivo","Aseos","Almacén"]},
 otro:{g:["Administración","Recepción","Cocina","Limpieza","Mantenimiento","Voluntariado"],z:["Recepción","Cocina","Comedor","Aseos","Almacén","Exterior"]}};
/* y lo del negocio en concreto: a un bar no se le ofrecen «Pisos» ni a una peluquería un obrador */
const AL_NEG={
 restaurante:{g:["Terraza","Limpieza","Reparto","Administración"],z:["Terraza","Cámara frigorífica","Aseos","Exterior"]},
 cafeteria:{g:["Cocina","Terraza","Limpieza","Administración"],z:["Cocina","Terraza","Aseos","Exterior"]},
 peluqueria:{g:["Recepción","Limpieza"],z:["Recepción","Aseos"]},
 farmacia:{g:["Laboratorio","Administración","Limpieza"],z:["Laboratorio","Oficina","Aseos"]},
 clinica:{g:["Laboratorio","Administración","Limpieza"],z:["Recepción","Laboratorio","Aseos"]},
 gimnasio:{g:["Cafetería","Limpieza","Administración"],z:["Piscina","Cafetería","Aseos","Almacén"]},
 academia:{g:["Dirección","Administración","Limpieza"],z:["Sala de profesores","Cocina","Aseos","Exterior"]},
 residencia:{g:["Enfermería","Lavandería","Mantenimiento","Administración"],z:["Enfermería","Aseos","Almacén","Exterior"]}};
function alSug(k,L){const nn=x=>norm(x).replace(/e?s$/,""),ya=new Set(L.map(nn)),out=[],s=obNeg(),mete=x=>{const n=nn(x);if(!ya.has(n)){ya.add(n);out.push(x)}};/* «Oficinas» sobra si ya está «Oficina» */
 (OB.quit&&OB.quit[k]||[]).forEach(mete);(s&&s[k]||[]).forEach(mete);(AL_NEG[OB.neg]||AL_GEN[OB.sec]||AL_GEN.otro)[k].forEach(mete);return out.slice(0,6)}
function alPinta(k){const q=alQ(k),L=lines(alT(k).value);
 q.querySelector(".alcl").innerHTML=L.map((x,i)=>`<li><span>${esc(x)}</span>${L.length>1?`<button type="button" data-i="${i}" aria-label="Quitar ${esc(x)}">×</button>`:""}</li>`).join("");
 q.querySelector(".alsug").innerHTML=L.length<40?alSug(k,L).map(x=>`<button type="button" data-x="${esc(x)}">+ <span>${esc(x)}</span></button>`).join(""):""}
function alPon(k,L){alT(k).value=L.slice(0,40).join("\n");alPinta(k)}
function alMete(k,x){const L=lines(alT(k).value);x=String(x).trim().slice(0,40);if(!x)return false;if(L.some(y=>norm(y)===norm(x))){toast("Ya está en la lista");return false}
 if(OB.quit)OB.quit[k]=(OB.quit[k]||[]).filter(y=>norm(y)!==norm(x));alPon(k,L.concat(x));return true}
$$(".alq").forEach(q=>{const k=q.dataset.k,i=q.querySelector(".aladd input"),mas=()=>{if(alMete(k,i.value)){i.value="";vib(8)}i.focus()};
 q.querySelector(".aladd button").onclick=mas;i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();mas()}});
 q.addEventListener("click",e=>{const x=e.target.closest(".alcl [data-i]"),s=e.target.closest(".alsug [data-x]");
  if(x){const L=lines(alT(k).value),n=+x.dataset.i,[f]=L.splice(n,1);OB.quit=OB.quit||{};OB.quit[k]=[f].concat(OB.quit[k]||[]);alPon(k,L);vib(6);const B=q.querySelectorAll(".alcl button");(B[Math.min(n,B.length-1)]||i).focus({preventScroll:true})}
  else if(s){const n=[...q.querySelectorAll(".alsug button")].indexOf(s);alMete(k,s.dataset.x);vib(8);const B=q.querySelectorAll(".alsug button");(B[Math.min(n,B.length-1)]||i).focus({preventScroll:true})}});
 alT(k).addEventListener("input",()=>{if(!$('[data-ob="1"]').classList.contains("lista"))alPinta(k)})});
$("#allis").onclick=()=>{const b=$("#allis"),on=$('[data-ob="1"]').classList.toggle("lista");b.setAttribute("aria-pressed",String(on));b.textContent=on?"Volver a los botones":"Escribirlos en una lista";
 ["g","z"].forEach(k=>{const t=alT(k);t.classList.toggle("vh",!on);t.tabIndex=on?0:-1;if(!on)alPon(k,lines(t.value))});if(on)alT("g").focus()};
/* Cómo los llamáis: lo normal es un botón; con «Otro nombre» salen los dos campos */
const AL_NOM=[["Departamento","departamentos"],["Equipo","equipos"],["Turno","turnos"],["Tienda","tiendas"],["Planta","plantas"]];
function alNombres(){const g=$("#obgl").value.trim(),p=$("#obgp").value.trim(),i=AL_NOM.findIndex(n=>norm(n[0])===norm(g)&&norm(n[1])===norm(p)),w=$("#alnoms"),otro=OB.nomo||i<0;
 w.innerHTML=AL_NOM.map((n,j)=>`<button type="button" aria-pressed="${!otro&&j===i}" class="${!otro&&j===i?"sel":""}" data-j="${j}">${cap(n[1])}</button>`).join("")+`<button type="button" aria-pressed="${otro}" class="${otro?"sel":""}" data-j="-1">Otro nombre</button>`;
 $("#alnom .bf").hidden=!otro;const P=cap(p||"departamentos"),G=(g||"departamento").toLowerCase(),I=alQ("g").querySelector(".aladd input");$("#obgrl").textContent=P;$("#alnomb").textContent=`No los llamamos ${P.toLowerCase()}`;I.placeholder="Añadir "+G;I.setAttribute("aria-label","Añadir "+G);
 if(OB.st===1)$("#obt").textContent=P+" y zonas"}
$("#alnomb").onclick=()=>{const w=$("#alnom"),o=w.hidden;w.hidden=!o;$("#alnomb").setAttribute("aria-expanded",String(o));if(o)alNombres()};
$("#alnoms").addEventListener("click",e=>{const b=e.target.closest("[data-j]");if(!b)return;const j=+b.dataset.j;vib(8);OB.nomo=j<0;if(j>=0){$("#obgl").value=AL_NOM[j][0];$("#obgp").value=AL_NOM[j][1]}alNombres();if(j<0)$("#obgl").focus();else $(`#alnoms [data-j="${j}"]`).focus({preventScroll:true})});
["#obgl","#obgp"].forEach(s=>$(s).addEventListener("input",alNombres));

/* ---------- Enganches ---------- */
function alTodo(){if(!OB)return;alSectores();alNeg();alCalle();alMeta();$$(".obst li")[1].hidden=obSalta()}
{const s0=obSector;obSector=function(){const r=s0.apply(this,arguments);alTodo();return r};
 const m0=obMeta;obMeta=function(){const r=m0.apply(this,arguments);alMeta();return r};
 const l0=obLogo;obLogo=function(){const r=l0.apply(this,arguments);$("#oblgp").hidden=!OB.logo;$("label[for=oblg]").textContent=OB.logo?"Cambiar el logo":"Añadir vuestro logo";return r};
 const g0=obGo;obGo=function(i){const r=g0.apply(this,arguments),L=$$(".obst li");$("#obt").textContent=["Vuestro negocio","","Guardarlo en la nube"][i];L[1].hidden=obSalta();L[1].textContent=cap($("#obgp").value.trim()||"departamentos");
  if(i===1){alPinta("g");alPinta("z");alNombres()}if(i===2&&sb)$("#obf").textContent="Ahora no";return r};
 const o0=openOnb;openOnb=function(){$("#almetaf").classList.add("vh");$("#obg").tabIndex=-1;const r=o0.apply(this,arguments);
  /* quien viene de mirar un negocio de ejemplo suele ser de ese ramo */
  let de="";try{de=sessionStorage.getItem("ep_de")||"";sessionStorage.removeItem("ep_de")}catch(e){}if(!OB.sec&&de&&SECT[de])obPonSec(de);
  alTodo();return r}}
$("#obn").addEventListener("input",alCalle);$("#obg").addEventListener("input",alMeta);$("#obpe").addEventListener("input",alMeta);
{const b=$("#demox"),e=NEJ[S.get("ep_ej","")];if(b&&e)b.addEventListener("click",()=>{try{sessionStorage.setItem("ep_de",e.sec||"")}catch(x){}},true)}
