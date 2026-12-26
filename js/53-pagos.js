/* =====================================================================
   v43 · Pagar el plan con tarjeta (Stripe)
   - «Tu plan» ofrece «Contratar con tarjeta» para Esencial y Empresa
     (mensual o anual) cuando hay enlaces de pago de Stripe en PAGOS_APP.
     El enlace lleva el código de la organización (client_reference_id),
     así el pago se asocia solo a la organización.
   - Al conectarse, el plan pagado llega del servidor (ep_access, que
     escribe supabase/functions/stripe-webhook, o a mano ep_billing_set) y
     es el único que cuenta: se ve «Pagado con tarjeta», la próxima
     renovación y el enlace para gestionar la suscripción y descargar facturas.
   - Si un pago falla, la app lo avisa; si se cancela, vuelve al piloto
     terminado. Pasos para configurarlo en docs/pagos-stripe.md.
   ===================================================================== */
/* Pega aquí los enlaces de Stripe (los mismos que en web/web.js) y el del portal de clientes */
const PAGOS_APP={esencial:{mes:"https://buy.stripe.com/test_eVqaEW1yAeX4bX47QUd3i00",ano:"https://buy.stripe.com/test_eVqdR81yA3em8KSefid3i01"},empresa:{mes:"https://buy.stripe.com/test_9B6aEW5OQ9CK7GOb36d3i02",ano:"https://buy.stripe.com/test_00w7sK6SUbKSbX49Z2d3i03"},portal:"https://billing.stripe.com/p/login/test_eVqaEW1yAeX4bX47QUd3i00"};
/* v50 · Un enlace de prueba de Stripe (test_) rechaza las tarjetas de verdad: los clientes no lo ven y la petición va
   por el formulario (planPide, js/60-decidir.js). Para probarlos, abrid la app con ?pago=prueba; ?pago=no lo quita. */
{const v=new URLSearchParams(location.search).get("pago");try{if(v==="prueba")localStorage.setItem("ep_pago_prueba","1");else if(v==="no")localStorage.removeItem("ep_pago_prueba")}catch(e){}}
const pagoPrueba=()=>{try{return localStorage.getItem("ep_pago_prueba")==="1"}catch(e){return false}};
const pagoUrl=u=>/^https:\/\//.test(u||"")&&(pagoPrueba()||!/\/test_/.test(u));
function pagoLink(plan,per){const u=(PAGOS_APP[plan]||{})[per];if(!pagoUrl(u))return"";const q=new URLSearchParams();
 if(typeof cloud==="function"&&cloud())q.set("client_reference_id",ORG.code);
 return u+(u.includes("?")?"&":"?")+q.toString()}
/* El plan es el que diga el servidor. Si allí ya no está pagado, aquí tampoco (antes, solo si constaba como cancelado) */
function planServidor(acc){acc=acc||(cloud()&&ORG&&ORG.acc);if(!acc||!acc.plan_status)return;const p=S.get("ep_plan",null)||{};
 if(["trialing","active","past_due"].includes(acc.plan_status)&&PLANES[acc.plan]&&acc.plan!=="piloto"){
  const n={id:acc.plan,ini:String(acc.plan_since||new Date().toISOString()).slice(0,10),src:"pago",st:acc.plan_status,hasta:acc.plan_until||null};
  if(JSON.stringify(n)===JSON.stringify(p))return;S.set("ep_plan",n);if(BIZ.cuota!==undefined&&p.id&&PLANES[p.id]&&+BIZ.cuota===PLANES[p.id].p){delete BIZ.cuota;S.set("ep_biz",BIZ)}}
 else if(acc.plan_status==="canceled"&&p.src!=="cancelado")S.set("ep_plan",{id:"piloto",ini:isoD(new Date(Date.now()-(PLAN_PIL_DIAS+1)*DAY)),src:"cancelado"});
 else if(acc.plan_status!=="canceled"&&p.src)S.set("ep_plan",null);
 else return;
 try{planTodo();plnTodo();decFin()}catch(e){}}
function pagoEstado(p){if(p.src!=="pago")return"";const f=p.hasta?new Date(p.hasta).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}):"";
 if(p.st==="past_due")return`<p class="plav pgfail">No se ha podido cobrar la última cuota. Revisad la tarjeta en «Gestionar suscripción» para no perder el plan.</p>`;
 return`<p class="pgok"><b>${p.hasta?"Pagado con tarjeta":"Plan activo"}</b>${p.st==="trialing"?` · <span>prueba gratuita</span>`:""}${f?` · <span>${p.st==="trialing"?"primer cobro el":"se renueva el"} ${esc(f)}</span>`:""}</p>`}
function pagoBloque(p){if(esEquipo())return"";
 if(p.src==="pago")return`${pagoEstado(p)}${pagoUrl(PAGOS_APP.portal)?`<a class="btn ghost" id="pgportal" href="${esc(PAGOS_APP.portal)}" target="_blank" rel="noopener">Gestionar suscripción y facturas</a>`:""}`;
 /* Con un plan (en los ejemplos se enseña Empresa) no se vuelve a vender ese ni uno más pequeño: solo el siguiente */
 if(p.id==="empresa"||p.id==="corporativo")return PLANES[p.id].p===null?"":`<p class="pgfalta"><span>¿Aún no lo habéis contratado?</span> <button type="button" class="lnk" data-pide="${p.id}:mes">Contratar ${PLANES[p.id].p} €/mes</button></p>`;
 const L=p.id==="esencial"?["empresa"]:["esencial","empresa"],viva=k=>pagoUrl(PAGOS_APP[k].mes)||pagoUrl(PAGOS_APP[k].ano),alg=L.some(viva);
 const ano=n=>Math.round(n*10),[sg,mot]=typeof planMotivo==="function"?planMotivo():[planSugerido(),""],rec=L.includes("esencial")&&sg==="esencial"&&sinGrupos()?"esencial":"empresa";/* a un comercio pequeño se le destaca el que le basta */
 const ins={esencial:["Anotar, mapa 3D, balance e informe en PDF","Sin fecha de fin: anotáis todo el año","1 sede y hasta 100 personas"],
  empresa:["Todo lo de Esencial","La carpeta de auditoría y el informe ESG, para descargar","Hasta 5 sedes, equipos y RAEE"]};
 return`<h4 class="v9h">${p.id==="esencial"?"El siguiente plan":"Elegid plan y seguid hoy mismo"}</h4>${cloud()||!alg?"":`<p class="hint"><span>El plan se activa en la cuenta de vuestra organización: creadla antes de pagar y se activa solo.</span> <button type="button" class="lnk" data-plcta>Crear la cuenta</button></p>`}
 <div class="pgplans">${L.map(k=>`<div class="pgplan${k===rec?" pgrec":""}" data-k="${k}">${k===sg?`<p class="pgbadge${k===rec?"":" pgfit"}">El que os encaja</p>`:k==="empresa"?`<p class="pgbadge${k===rec?"":" pgfit"}">El más completo</p>`:""}<b class="pgnom">${esc(PLANES[k].n)}</b><span>${esc(k===sg&&mot||PLANES[k].tag)}</span>
 <p class="pgpre"><b>${PLANES[k].p} €</b><small>/mes</small></p><p class="pgwin">${esc(PLANES[k].win)}</p>
 <ul class="pgben">${(ins[k]||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
 <button type="button" class="pgver" data-pgver="${k}" aria-expanded="false" aria-controls="pgdet">Ver ventajas y lo que desbloquea</button>
 <div class="pgbtns">${pagoUrl(PAGOS_APP[k].mes)?`<a class="btn${k===rec?"":" ghost"}" data-pg="${k}:mes" href="${esc(pagoLink(k,"mes"))}" target="_blank" rel="noopener">Contratar ${PLANES[k].p} €/mes</a>`:""}${viva(k)?"":`<button type="button" class="btn${k===rec?"":" ghost"}" data-pide="${k}:mes">Contratar ${PLANES[k].p} €/mes</button><span class="pganow"><button type="button" class="btn ghost" data-pide="${k}:ano">${ano(PLANES[k].p)} €/año</button><small>2 meses gratis · ahorráis ${PLANES[k].p*2} €</small></span>`}${pagoUrl(PAGOS_APP[k].ano)?`<span class="pganow"><a class="btn ghost" data-pg="${k}:ano" href="${esc(pagoLink(k,"ano"))}" target="_blank" rel="noopener">${ano(PLANES[k].p)} €/año</a><small>2 meses gratis · ahorráis ${PLANES[k].p*2} €</small></span>`:""}</div></div>`).join("")}</div>
 <div class="pgdet" id="pgdet" hidden></div>
 <ul class="pgtrust">${alg?"<li>Pago seguro con Stripe</li>":"<li>Os escribimos en menos de 2 días laborables</li>"}<li>Sin permanencia</li><li>Factura con vuestro NIF</li><li>${alg?"Se activa al momento":"Seguís anotando mientras tanto"}</li></ul>`}
/* Detalle de un plan: lo que desbloquea frente al plan actual y todo lo que incluye */
function pagoDetalle(k){const pl=PLANES[k],col=PLAN_COL[k],cur=planGet().id,cc=PLAN_COL[cur]||1;
 const nuevo=PLAN_INC.filter(r=>r[col]&&!r[cc]),todo=PLAN_INC.filter(r=>r[col]&&(cur===k||r[cc]));
 const li=(r,ic)=>`<li>${xic(ic)}<span><b>${esc(r[0])}</b>${PLAN_BEN[r[0]]?`<small>${esc(PLAN_BEN[r[0]])}</small>`:""}</span></li>`;
 const lim=[pl.sedes?(pl.sedes===1?"1 sede":`Hasta ${pl.sedes} sedes`):"Sedes sin límite",pl.pers?`hasta ${pl.pers} personas`:"personas sin límite"].join(" · ");
 const mes=pagoLink(k,"mes");
 return`<div class="pgdcab"><div><p class="pltag">Plan ${esc(pl.n)}</p><p class="pgdt">${esc(pl.win)}</p><p class="pgdlim">${esc(lim)}</p></div><button type="button" class="pgdx" aria-label="Cerrar el detalle">${xic("mvx")}</button></div>
 <div class="pgdcols"><div>${nuevo.length?`<h5 class="pgdh">Lo que desbloqueáis frente a ${esc(PLANES[cur].n)}</h5><ul class="pgdl pgdnew">${nuevo.map(r=>li(r,"leaf")).join("")}</ul>`:`<p class="pgdh">Ya tenéis todo lo de este plan.</p>`}
 </div><div><h5 class="pgdh">${nuevo.length?"Y sigue incluyendo":"Todo lo que incluye"}</h5><ul class="pgdl">${todo.map(r=>li(r,"orok")).join("")}</ul></div></div>
 ${mes?`<a class="btn pgdcta" href="${esc(mes)}" target="_blank" rel="noopener">Contratar ${esc(pl.n)} · ${pl.p} €/mes</a>`:`<button type="button" class="btn pgdcta" data-pide="${k}:mes">Contratar ${esc(pl.n)} · ${pl.p} €/mes</button>`}`}
function pagoVer(k){const d=$("#pgdet");if(!d)return;const abierto=!d.hidden&&d.dataset.k===k;
 document.querySelectorAll("#pgw .pgplan").forEach(c=>{const on=!abierto&&c.dataset.k===k;c.classList.toggle("pgsel",on);const b=c.querySelector(".pgver");if(b){b.setAttribute("aria-expanded",on?"true":"false");b.textContent=on?"Ocultar detalle":"Ver ventajas y lo que desbloquea"}});
 const dl=$("#pldlg");if(dl)dl.classList.toggle("pgancho",!abierto);
 if(abierto){d.hidden=true;d.dataset.k="";return}
 d.innerHTML=pagoDetalle(k);d.dataset.k=k;d.hidden=false;
 const x=d.querySelector(".pgdx");if(x)x.onclick=()=>pagoVer(k);
 d.scrollIntoView({behavior:calm?"auto":"smooth",block:"nearest"})}
function pagoPinta(){const d=$("#pldlg");if(!d)return;const p=planGet(),c=d.querySelector(".plcuerpo");if(!c)return;let w=$("#pgw");
 const h=pagoBloque(p);if(!h){if(w)w.remove();return}
 if(!w){w=document.createElement("div");w.id="pgw";w.className="pgw";const sl=c.querySelector("#pgslot"),btns=c.querySelector(".plbtns");if(sl)sl.replaceWith(w);else if(btns)btns.before(w);else c.appendChild(w)}w.innerHTML=h;d.classList.remove("pgancho");
 w.querySelectorAll(".pgplan").forEach(c=>c.addEventListener("click",e=>{if(e.target.closest("a,[data-pide]"))return;pagoVer(c.dataset.k)}))}
/* Lo pagado llega solo: se pregunta al abrir «Tu plan» y al volver a la app desde la página de pago */
async function planMira(){if(!cloud())return;const a=planGet().src;planServidor(await eqAccess());const p=planGet();if(a!=="pago"&&p.src==="pago")toast(`✓ Plan ${PLANES[p.id].n} activado`)}
{const a0=planAbre;planAbre=function(re){const r=a0.apply(this,arguments);try{pagoPinta();if(re!==true)planMira()}catch(e){}return r}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&$("#pldlg"))planMira()});
/* Avisos: pago fallido */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{const p=planGet();if(p.src==="pago"&&p.st==="past_due")L.push({id:"pg:fail:"+(p.hasta||""),k:"plan",ic:typeof xic==="function"?xic("award"):"🏅",t:"Pago del plan",d:"No se ha podido cobrar la última cuota. Revisad la tarjeta.",a:{plan:1}})}catch(e){}return L}}
