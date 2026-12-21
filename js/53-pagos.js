/* =====================================================================
   v43 · Pagar el plan con tarjeta (Stripe)
   - «Tu plan» ofrece «Contratar con tarjeta» para Esencial y Empresa
     (mensual o anual) cuando hay enlaces de pago de Stripe en PAGOS_APP.
     El enlace lleva el código de la organización (client_reference_id),
     así el pago se asocia solo a la organización.
   - Al conectarse, el plan pagado llega del servidor (ep_access, que
     escribe supabase/functions/stripe-webhook) y manda sobre el que se
     elige a mano: se ve «Pagado con tarjeta», la próxima renovación y el
     enlace para gestionar la suscripción y descargar facturas.
   - Si un pago falla, la app lo avisa; si se cancela, vuelve al piloto
     terminado. Pasos para configurarlo en docs/pagos-stripe.md.
   ===================================================================== */
/* Pega aquí los enlaces de Stripe (los mismos que en web/web.js) y el del portal de clientes */
const PAGOS_APP={esencial:{mes:"https://buy.stripe.com/test_eVqaEW1yAeX4bX47QUd3i00",ano:"https://buy.stripe.com/test_eVqdR81yA3em8KSefid3i01"},empresa:{mes:"https://buy.stripe.com/test_9B6aEW5OQ9CK7GOb36d3i02",ano:"https://buy.stripe.com/test_00w7sK6SUbKSbX49Z2d3i03"},portal:"https://billing.stripe.com/p/login/test_eVqaEW1yAeX4bX47QUd3i00"};
const pagoUrl=u=>/^https:\/\//.test(u||"");
function pagoLink(plan,per){const u=(PAGOS_APP[plan]||{})[per];if(!pagoUrl(u))return"";const q=new URLSearchParams();
 if(typeof cloud==="function"&&cloud())q.set("client_reference_id",ORG.code);
 return u+(u.includes("?")?"&":"?")+q.toString()}
/* El plan del servidor manda si está pagado */
function planServidor(acc){acc=acc||(cloud()&&ORG&&ORG.acc);if(!acc||!acc.plan_status)return;const p=S.get("ep_plan",null)||{};
 if(["trialing","active","past_due"].includes(acc.plan_status)&&PLANES[acc.plan]&&acc.plan!=="piloto"){
  const n={id:acc.plan,ini:String(acc.plan_since||new Date().toISOString()).slice(0,10),src:"pago",st:acc.plan_status,hasta:acc.plan_until||null,prev:p.src==="pago"?p.prev:p.id};
  if(JSON.stringify(n)!==JSON.stringify(p)){S.set("ep_plan",n);if(BIZ.cuota!==undefined&&p.id&&PLANES[p.id]&&+BIZ.cuota===PLANES[p.id].p){delete BIZ.cuota;S.set("ep_biz",BIZ)}}}
 else if(acc.plan_status==="canceled"&&p.src==="pago"){S.set("ep_plan",{id:"piloto",ini:isoD(new Date(Date.now()-(PLAN_PIL_DIAS+1)*DAY)),src:"cancelado"})}
 else return;
 try{planTodo();plnTodo()}catch(e){}}
function pagoEstado(p){if(p.src!=="pago")return"";const f=p.hasta?new Date(p.hasta).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}):"";
 if(p.st==="past_due")return`<p class="plav pgfail">No se ha podido cobrar la última cuota. Revisad la tarjeta en «Gestionar suscripción» para no perder el plan.</p>`;
 return`<p class="pgok"><b>Pagado con tarjeta</b>${p.st==="trialing"?` · <span>prueba gratuita</span>`:""}${f?` · <span>${p.st==="trialing"?"primer cobro el":"se renueva el"} ${esc(f)}</span>`:""}</p>`}
function pagoBloque(p){if(p.src==="pago")return`${pagoEstado(p)}${pagoUrl(PAGOS_APP.portal)?`<a class="btn ghost" id="pgportal" href="${esc(PAGOS_APP.portal)}" target="_blank" rel="noopener">Gestionar suscripción y facturas</a>`:""}`;
 const L=["esencial","empresa"].filter(k=>pagoUrl(PAGOS_APP[k].mes)||pagoUrl(PAGOS_APP[k].ano));if(!L.length)return"";
 const ano=n=>Math.round(n*10),sg=planSugerido(),rec=L.includes("empresa")?"empresa":L[0];
 const ins={esencial:["Anotar, mapa 3D, balance e informe en PDF","Sin fecha de fin: seguís con todo lo del piloto","1 sede y hasta 100 personas"],
  empresa:["Todo lo de Esencial","Informe ESG (GRI 306) y Excel listos para auditoría","Hasta 5 sedes, equipos y RAEE y Ley 7/2022"]};
 return`<h4 class="v9h">Elegid plan y seguid hoy mismo</h4>${cloud()?"":`<p class="hint">Para que el pago se asocie solo a vuestra organización, conectadla antes (Ajustes → Compartir datos). Si no, escribidnos el correo con el que pagasteis.</p>`}
 <div class="pgplans">${L.map(k=>`<div class="pgplan${k===rec?" pgrec":""}">${k===rec?`<p class="pgbadge">El más completo</p>`:k===sg?`<p class="pgbadge pgfit">Encaja con vuestro uso</p>`:""}<b class="pgnom">${esc(PLANES[k].n)}</b><span>${esc(PLANES[k].tag)}</span>
 <p class="pgpre"><b>${PLANES[k].p} €</b><small>/mes</small></p><p class="pgwin">${esc(PLANES[k].win)}</p>
 <ul class="pgben">${(ins[k]||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
 <div class="pgbtns">${pagoUrl(PAGOS_APP[k].mes)?`<a class="btn${k===rec?"":" ghost"}" data-pg="${k}:mes" href="${esc(pagoLink(k,"mes"))}" target="_blank" rel="noopener">Contratar ${PLANES[k].p} €/mes</a>`:""}${pagoUrl(PAGOS_APP[k].ano)?`<span class="pganow"><a class="btn ghost" data-pg="${k}:ano" href="${esc(pagoLink(k,"ano"))}" target="_blank" rel="noopener">${ano(PLANES[k].p)} €/año</a><small>2 meses gratis · ahorráis ${PLANES[k].p*2} €</small></span>`:""}</div></div>`).join("")}</div>
 <ul class="pgtrust"><li>Pago seguro con Stripe</li><li>Sin permanencia</li><li>Factura con vuestro NIF</li><li>Se activa al momento</li></ul>`}
function pagoPinta(){const d=$("#pldlg");if(!d)return;const p=planGet(),c=d.querySelector(".plcuerpo");if(!c)return;let w=$("#pgw");
 const h=pagoBloque(p);if(!h){if(w)w.remove();return}
 if(!w){w=document.createElement("div");w.id="pgw";w.className="pgw";const sl=c.querySelector("#pgslot"),btns=c.querySelector(".plbtns");if(sl)sl.replaceWith(w);else if(btns)btns.before(w);else c.appendChild(w)}w.innerHTML=h;
 /* Con el plan pagado, no se elige a mano */
 if(p.src==="pago"){const cfg=c.querySelector(".plcfg");if(cfg)cfg.remove()}}
{const a0=planAbre;planAbre=function(){const r=a0.apply(this,arguments);try{pagoPinta()}catch(e){}return r}}
/* La tarjeta del piloto y los avisos: si hay enlaces de pago, «Contratar» abre «Tu plan» */
{const s0=planSet;planSet=function(id){const p=S.get("ep_plan",null);if(p&&p.src==="pago"){toast("El plan está pagado con tarjeta: se cambia desde «Gestionar suscripción»");return}return s0.apply(this,arguments)}}
/* Avisos: pago fallido */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{const p=planGet();if(p.src==="pago"&&p.st==="past_due")L.push({id:"pg:fail:"+(p.hasta||""),k:"plan",ic:typeof xic==="function"?xic("award"):"🏅",t:"Pago del plan",d:"No se ha podido cobrar la última cuota. Revisad la tarjeta.",a:{plan:1}})}catch(e){}return L}}
