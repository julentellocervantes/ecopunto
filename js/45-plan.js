/* =====================================================================
   v39 · Tu plan de EcoPunto
   Los planes son los de la web (/web/#planes): Piloto gratuito (1 mes),
   Esencial (29 €/mes), Empresa (79 €/mes) y Corporativo (a medida).
   - En el lateral y en Ajustes se ve qué plan tiene la organización y, en el
     piloto, cuántos días le quedan.
   - «Tu plan» enseña el precio, qué incluye, qué no y el uso frente a los
     límites (sedes y personas del plan Esencial).
   - La cuota de «Coste y retorno» sale del plan si nadie la ha cambiado.
   Se guarda por organización (ep_plan). Lo que bloquea el piloto está en js/47-piloto.js.
   v51.1 · Un plan de pago solo cuenta si lo confirma el servidor para la organización conectada (planServidor, js/53-pagos.js):
   ni marcado a mano, como se podía antes, ni traído por una copia de seguridad.
   ===================================================================== */
SPK.add("ep_plan");
const PLAN_PIL_DIAS=30;
const PLANES={
 piloto:{n:"Piloto gratuito",p:0,tag:"Para empezar",win:"Probadlo con vuestro edificio y vuestro equipo antes de pagar nada.",sedes:1,pers:100},
 esencial:{n:"Esencial",p:29,tag:"Una oficina o un local",win:"Dejáis la hoja de cálculo: cada recogida queda anotada y el informe sale en PDF.",sedes:1,pers:100},
 empresa:{n:"Empresa",p:79,tag:"Hasta 5 sedes",win:"El informe ESG del año sale solo, con todas las sedes y departamentos comparados.",sedes:5,pers:0},
 corporativo:{n:"Corporativo",p:null,tag:"Grupos y redes de centros",win:"Toda la red de centros con una herramienta, un contrato y formación en cada sede.",sedes:0,pers:0}};
/* Qué incluye cada plan (la misma tabla que la web) */
const PLAN_INC=[
 ["Anotar recogidas y contenedores con QR",1,1,1,1],
 ["Mapa 3D del edificio",1,1,1,1],
 ["Funciona sin conexión y en 4 idiomas",1,1,1,1],
 ["Balance, meta del mes e informe en PDF",1,1,1,1],
 ["Indicadores ESG (GRI 306), informe anual y Excel",0,0,1,1],
 ["Equipos y RAEE con certificado de borrado",0,0,1,1],
 ["Piloto automático, liga y retos por departamento",1,0,1,1],
 ["Panel de administración e historial de cambios",0,0,1,1],
 ["Resumen para dirección con coste, retorno y tendencia",1,0,1,1],
 ["Carpeta de auditoría y cumplimiento (Ley 7/2022)",0,0,1,1],
 ["Soporte por email",1,1,1,1],
 ["Ayuda con la puesta en marcha",1,0,0,1],
 ["Formación para el equipo de cada sede",0,0,0,1],
 ["Contrato de encargo de tratamiento (RGPD)",1,1,1,1]
];
const PLAN_COL={piloto:1,esencial:2,empresa:3,corporativo:4};
const PLAN_WEB="web/index.html";

function planFirme(p){return p.src==="pago"&&typeof cloud==="function"&&cloud()}
/* v53 · El mes gratis empieza con lo primero que se anota, no el día en que se abre la app. «r» dice que ya ha empezado y dónde: en este
   dispositivo (1) o en una organización (su código), porque quien sale de ella no se lleva su mes */
const planAlgo=()=>recs.some(r=>String(r.id)[0]!=="s")||GES.length>0||INV.length>0;
function planGet(){const g=S.get("ep_plan",null),en=typeof cloud==="function"&&cloud()?ORG.code:1,ajeno=g&&g.id==="piloto"&&(g.src?en===1:!!g.r&&g.r!==1&&g.r!==en),p=g&&PLANES[g.id]&&!ajeno?g:null;
 if(p&&planFirme(p))return p;
 if(p&&p.id==="piloto"){if(p.src||p.r)return p;
  const n=planAlgo()?Object.assign({},p,{r:en}):p.ini===isoD()?p:{id:"piloto",ini:isoD()};if(n!==p)S.set("ep_plan",n);return n}
 const R=recs.filter(r=>String(r.id)[0]!=="s");
 /* con los datos de ejemplo se enseña el plan Empresa, sin guardarlo */if(!p&&R.length<recs.length)return{id:"empresa",ini:isoD(new Date())};
 /* el piloto empezó con la primera recogida, o el día en que se marcó otro plan a mano, si fue antes */
 const t=p&&!p.src?new Date(p.ini+"T12:00:00").getTime():0,n={id:"piloto",ini:isoD(new Date(R.reduce((a,r)=>Math.min(a,+r.ts||a),t>0?Math.min(t,Date.now()):Date.now())))};
 if(planAlgo())n.r=en;S.set("ep_plan",n);return n}
function planPuede(){return !(typeof cloud==="function"&&cloud())||!!(typeof ORG!=="undefined"&&ORG&&ORG.is_admin)}
/* Días del piloto: cuántos van, cuántos quedan y cuándo termina */
function planPiloto(p){p=p||planGet();const a=new Date(p.ini+"T00:00:00"),hoy=new Date();hoy.setHours(0,0,0,0);
 const fin=new Date(a);fin.setDate(fin.getDate()+PLAN_PIL_DIAS);const van=Math.max(0,Math.round((hoy-a)/864e5)),quedan=Math.max(0,Math.round((fin-hoy)/864e5));
 return{fin,van:Math.min(van,PLAN_PIL_DIAS),quedan,acabado:quedan<=0}}
/* v53 · Sin plan no se anota: al acabar el mes gratis, o el plan contratado, todo se sigue viendo y descargando. Con un plan ya pedido
   se anota mientras llega la respuesta. En una organización compartida lo tiene que haber dicho el servidor: si aún no ha contestado,
   no se cierra nada. Lo que se ve entonces está en js/73-limites.js */
function planVer(){const p=planGet();if(p.id!=="piloto"||!planPiloto(p).acabado||decPedido()||cloud()&&!ORG.acc&&!S.get("ep_acc_"+ORG.code,null))return"";
 return p.src==="cancelado"?"cancelado":"fin"}
function planFecha(d){return d.toLocaleDateString("es-ES",{day:"numeric",month:"long"})}
function planPrecio(pl){return pl.p===null?"A medida":pl.p===0?"0 €":pl.p+" €/mes"}
/* Uso frente a los límites del plan */
function planUso(){let sedes=1;try{xsLoad();sedes=Math.max(1,XS.sedes.length)}catch(e){}return{sedes,pers:+BIZ.pers||0}}
function planAvisos(id){const pl=PLANES[id],u=planUso(),A=[];
 if(pl.sedes&&u.sedes>pl.sedes)A.push(`Tenéis ${u.sedes} sedes y vuestro plan incluye ${pl.sedes}.`);
 if(pl.pers&&u.pers>pl.pers)A.push(`Sois ${u.pers} personas y vuestro plan llega hasta ${pl.pers}.`);
 if(id==="piloto"&&planPiloto().acabado)A.push("El piloto gratuito ha terminado: elegid un plan para seguir anotando.");
 return A}
/* Plan recomendado según el uso: el más barato que cubre sedes y personas */
function planSugerido(){const u=planUso();if(u.sedes>5)return"corporativo";if(u.sedes>1||u.pers>100)return"empresa";return"esencial"}

/* ---------- Chip del lateral y de Ajustes ---------- */
function planChip(){const p=planGet(),pl=PLANES[p.id];const eq=planSolo();let sub=eq?"Plan activo":planPrecio(pl),pr=null,cls="";
 if(p.id==="piloto"){const t=planPiloto(p);pr=t.van/PLAN_PIL_DIAS;sub=t.acabado?"Terminado":t.quedan===1?"Queda 1 día":`Quedan ${t.quedan} días`;cls=t.acabado?" fin":t.quedan<=7?" pronto":""}
 if(!eq&&planAvisos(p.id).length&&p.id!=="piloto")cls=" pronto";
 return`<small>Tu plan</small><b>${esc(pl.n)}</b><span class="plsub">${esc(sub)}</span>${pr!==null?`<span class="sbar"><i style="--p:${pr}"></i></span>`:""}`+`<span class="plcls" hidden>${cls}</span>`}
function planPinta(el){if(!el)return;const h=planChip(),c=(h.match(/<span class="plcls" hidden>([^<]*)<\/span>/)||[])[1]||"";
 el.innerHTML=h.replace(/<span class="plcls" hidden>[^<]*<\/span>/,"");el.className=el.dataset.base+c}
function planLateral(){const f=$(".side-foot");if(!f)return;let b=$("#plside");
 if(!b){b=document.createElement("button");b.type="button";b.id="plside";b.dataset.base="plchip";b.onclick=()=>planAbre();f.insertBefore(b,f.firstChild)}planPinta(b)}
function planAjustes(){const s=$("#scfg");if(!s)return;let b=$("#plaj");
 if(!b){b=document.createElement("button");b.type="button";b.id="plaj";b.dataset.base="plchip plaj";b.onclick=()=>planAbre();s.before(b)}planPinta(b)}
function planTodo(){try{planLateral();planAjustes();if($("#pldlg"))planAbre(true)}catch(e){}}

/* v58.1 · Quien no lleva la organización también tiene el plan: ve cuál es y qué puede usar, sin precios ni pagos */
const planSolo=()=>typeof esEquipo==="function"&&esEquipo();
function planEquipo(p){const pl=PLANES[p.id],col=PLAN_COL[p.id],t=p.id==="piloto"?planPiloto(p):null,fin=planVer();
 return`<div class="plcab"><div><p class="pltag">El plan de vuestra organización</p><p class="plnom">${esc(pl.n)}</p></div></div>
 ${t?`<p class="plest${t.acabado?" fin":""}">${fin==="cancelado"?"Vuestro plan ha terminado":t.acabado?`Terminó el ${esc(planFecha(t.fin))}.`:`<span>Termina el ${esc(planFecha(t.fin))}</span>`}</p>`:""}
 <h4 class="v9h">Lo que incluye</h4><ul class="plinc">${PLAN_INC.filter(r=>r[col]).map(r=>`<li>${esc(r[0])}</li>`).join("")}</ul>
 <p class="foot">El plan vale para todo el equipo. Los pagos y los cambios los lleva quien es responsable de EcoPunto en vuestra organización.</p>`}

/* ---------- Diálogo «Tu plan» ---------- */
function planAbre(re){const p=planGet(),pl=PLANES[p.id],col=PLAN_COL[p.id],av=planAvisos(p.id),u=planUso(),sg=planSugerido();
 const inc=PLAN_INC.filter(r=>r[col]),no=PLAN_INC.filter(r=>!r[col]);
 const pil=p.id==="piloto",est=pil?"":`<p class="plest">Desde el ${esc(planFecha(new Date(p.ini+"T00:00:00")))}</p>`,avs=av.filter(a=>!/^El piloto gratuito ha terminado/.test(a));/* eso ya lo dice la cabecera */
 const lim=(pl.sedes||pl.pers)?`<div class="pluso">${pl.sedes?`<div><small>Sedes</small><b>${u.sedes} de ${pl.sedes}</b><span class="sbar"><i style="--p:${Math.min(1,u.sedes/pl.sedes)}"></i></span></div>`:""}${pl.pers?`<div><small>Personas</small><b>${u.pers?u.pers+" de "+pl.pers:"Sin indicar"}</b><span class="sbar"><i style="--p:${Math.min(1,u.pers/pl.pers)}"></i></span></div>`:""}</div>`:"";
 const upg=p.id==="empresa"?"corporativo":sg==="corporativo"?"corporativo":"empresa",ucol=PLAN_COL[upg];
 const html=planSolo()?planEquipo(p):`${pil?"":`<div class="plcab"><div><p class="pltag">${esc(pl.tag)}</p><p class="plnom">${esc(pl.n)}</p><p class="plpre">${esc(planPrecio(pl))}</p></div><div class="plestw">${est}</div></div>
 <p class="wsub">${esc(pl.win)}</p>`}
 ${planGancho(p)}
 ${pil&&!avs.length?"":lim}
 ${avs.map(a=>`<p class="plav">${esc(a)}</p>`).join("")}
 ${!pil&&av.length?`<p class="plsg"><span>Por lo que usáis, os encaja el plan</span> <b>${esc(PLANES[sg].n)}</b> · <span>${esc(planPrecio(PLANES[sg]))}</span><small>${typeof planMotivo==="function"?esc(planMotivo()[1]):""}</small></p>`:""}
 <div id="pgslot"></div>
 ${no.length?`<h4 class="v9h plnoh">Lo que desbloqueáis con ${esc(PLANES[upg].n)}</h4><ul class="plno">${no.map(r=>`<li${r[ucol]?"":` class="plcorp"`}>${xic("lock")}<span><b>${esc(r[0])}</b>${PLAN_BEN[r[0]]?`<small>${esc(PLAN_BEN[r[0]])}</small>`:""}</span>${r[ucol]?"":`<em>Corporativo</em>`}</li>`).join("")}</ul>`:""}
 <details class="plya"${pil?"":" open"}><summary>Ya incluido en vuestro plan</summary><ul class="plinc">${inc.map(r=>`<li>${esc(r[0])}</li>`).join("")}</ul></details>
 <div class="plbtns"><a class="btn ghost" href="${PLAN_WEB}#planes" target="_blank" rel="noopener">Comparar todos los planes</a><a class="btn ghost" href="${PLAN_WEB}#contacto" target="_blank" rel="noopener">${p.id==="piloto"?"Hablar con nosotros":"Cambiar de plan o pedir factura"}</a></div>
 ${planYa(p)}
 <p class="foot">Precios sin IVA, por organización. Lo que no entra en vuestro plan se activa al cambiar a uno mayor, y todo lo anotado se conserva.</p>`;
 if(re){const d=$("#pldlg");if(!d)return;const o=d.querySelector(".plcfg"),ab=o&&o.open;d.querySelector(".plcuerpo").innerHTML=html;const n=d.querySelector(".plcfg");if(n&&ab)n.open=true;planBotones();return}
 xDlg("Tu plan",`<div class="plcuerpo">${html}</div>`,{wide:false});const d=$(".xdlg:last-of-type");if(d)d.id="pldlg";planBotones()}
/* Dónde se activa lo que ya se ha contratado: en la cuenta de la organización */
function planYa(p){return p.src==="pago"||SP.id==="demo"||!planPuede()?"":`<details class="plya plcfg"><summary>¿Ya lo habéis contratado?</summary>${cloud()?
 `<p class="wsub"><span>El plan se activa solo en cuanto nos llega el pago. Si tarda, escribidnos a</span> ${decMail("Nuestro plan · "+ORG.name,"Código: "+ORG.code+".")} <span>con vuestro código:</span> <b data-noi18n>${esc(ORG.code)}</b></p>`:
 `<p class="wsub">El plan se activa en la cuenta de vuestra organización. Entrad en ella y aparece aquí solo.</p><div class="plbtns"><button type="button" class="btn ghost" id="plent">Entrar</button><button type="button" class="btn ghost" data-plcta>Crear la cuenta</button></div>`}</details>`}
/* La cuenta se crea con lo que ya hay en este dispositivo: el alta, en su último paso */
function planCuenta(correo){xDlgClose(true);openOnb();obGo(2);if(correo)$("#obe").value=correo}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-plcta]");if(b)planCuenta(b.dataset.plcta)});
function planBotones(){const e=$("#plent"),c=$("#plupcta");if(e)e.onclick=()=>cuEntrar();
 if(c)c.onclick=()=>{const w=$("#pgw")||$("#pldlg .plnoh");if(w)w.scrollIntoView({behavior:calm?"auto":"smooth",block:"start"})}}
/* Para qué sirve cada cosa que aún no tenéis (lo que se gana, no el nombre técnico) */
const PLAN_BEN={
 "Anotar recogidas y contenedores con QR":"Cada recogida queda anotada en segundos, escaneando el QR del contenedor.",
 "Mapa 3D del edificio":"Veis dónde está cada contenedor y qué planta recicla mejor.",
 "Funciona sin conexión y en 4 idiomas":"Sirve en el almacén sin cobertura y para todo el equipo.",
 "Balance, meta del mes e informe en PDF":"Sabéis cuánto recicláis cada mes y lo enseñáis en un PDF.",
 "Soporte por email":"Os respondemos cuando tengáis dudas.",
 "Ayuda con la puesta en marcha":"Os ayudamos a dejarlo listo el primer día.",
 "Indicadores ESG (GRI 306), informe anual y Excel":"La memoria de sostenibilidad sale sola, lista para dirección y auditoría.",
 "Equipos y RAEE con certificado de borrado":"Cada ordenador y móvil con su destino y su certificado: cero sustos con los datos.",
 "Panel de administración e historial de cambios":"Quién anotó qué y cuándo, y permisos por persona.",
 "Resumen para dirección con coste, retorno y tendencia":"Lo que ahorráis y cómo vais, en una pantalla para dirección.",
 "Carpeta de auditoría y cumplimiento (Ley 7/2022)":"Todo lo que os puede pedir un inspector o un auditor, en una descarga.",
 "Piloto automático, liga y retos por departamento":"El equipo compite por reciclar mejor, sin que tengáis que empujar.",
 "Formación para el equipo de cada sede":"Sesiones para que cada sede lo use bien desde el primer día."};
/* Gancho de arriba: cómo va el piloto, con sus 30 días a la vista, o por qué subir de plan */
function planGancho(p){if(p.src==="pago"&&p.id!=="esencial")return"";let t="",d="";
 if(p.id==="piloto"){const k=planPiloto(p),van=Math.min(PLAN_PIL_DIAS,k.van+1);
  /* un plan de pago que se cancela no es un piloto: ni sus 30 días ni su fecha */
  if(p.src==="cancelado")return`<div class="plup plpil fin"><div><p class="plupt">Vuestro plan ha terminado</p><p class="plupd">Todo lo anotado sigue aquí: podéis verlo y descargarlo. Para seguir anotando, elegid un plan.</p></div>${decTienes()?'<button type="button" class="btn" id="plinf">Informe para renovar (PDF)</button>':""}</div>`;
  return`<div class="plup plpil${k.acabado?" fin":""}"><div><p class="plupt">${k.acabado?"Vuestro piloto ha terminado":k.quedan<=1?"Último día de piloto":`Os quedan ${k.quedan} días de piloto`}</p>
  <span class="pldias" aria-hidden="true">${Array.from({length:PLAN_PIL_DIAS},(_,i)=>`<i${i<van||k.acabado?' class="on"':""}></i>`).join("")}</span>
  ${k.acabado?`<p class="plest fin">Terminó el ${esc(planFecha(k.fin))}.</p>`:`<p class="plest"><span>Día ${van} de ${PLAN_PIL_DIAS}</span> · <span>termina el ${esc(planFecha(k.fin))}</span></p>`}
  <p class="plupd">${k.acabado?"Todo lo anotado sigue aquí: podéis verlo y descargarlo. Para seguir anotando, elegid un plan.":"Lo que anotéis se queda con vosotros: al contratar seguís donde estabais."}</p></div>${typeof decTienes==="function"&&decTienes()?'<button type="button" class="btn" id="plinf">Informe del piloto (PDF)</button>':""}</div>`}
 else if(p.id==="esencial"){t=`Pasad a Empresa por ${PLANES.empresa.p-PLANES.esencial.p} € más al mes`;d="El informe ESG del año sale solo, con hasta 5 sedes comparadas, y descargáis la carpeta de auditoría."}
 else return"";
 return`<div class="plup"><div><p class="plupt">${esc(t)}</p><p class="plupd">${esc(d)}</p></div><button type="button" class="btn" id="plupcta">Ver planes y precios</button></div>`}

/* ---------- La cuota de «Coste y retorno» sale del plan ---------- */
{const db=dirBiz;dirBiz=function(){const b=db.apply(this,arguments);if(BIZ.cuota===undefined){const pl=PLANES[planGet().id];b.cuota=pl.p===null?DIR_BIZ0.cuota:pl.p}return b}}

/* ---------- Buscador (Ctrl+K) y menú «Más» del móvil ---------- */
{const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);A.push(["Tu plan","plan precio suscripcion cuota piloto factura esencial empresa corporativo",()=>planAbre()]);return A}}
if(typeof mvLinks==="function"){const ml=mvLinks;mvLinks=function(){return ml.apply(this,arguments).map(a=>a[1]==="Tu plan"?["award",a[1],a[2]]:a)}}

{const o0=openSheet;openSheet=function(){const r=o0.apply(this,arguments);planAjustes();return r}}
{const h0=home;home=function(){const r=h0.apply(this,arguments);try{planLateral()}catch(e){}return r}}
planTodo();
