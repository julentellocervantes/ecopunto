/* =====================================================================
   v50 · Ayudar a decidir (y a renovar)
   1. Informe para quien decide: lo que ha dado el piloto (o el año), el estado
      de la carpeta de auditoría y cómo seguir. Un PDF, sin rellenar nada.
   2. Los últimos días del piloto, Inicio enseña los resultados y ese informe.
   3. Contratar sin tarjeta: la petición sale con los datos de la organización.
   4. Alta desde la web: ?alta=1&neg=hotel&pers=45&sedes=3&rec=gestor
   5. Lo que el piloto no trae (ESG, equipos) enseña un ejemplo de lo que sale.
   ===================================================================== */

/* ---------- Qué plan encaja y por qué ---------- */
function planMotivo(){const u=planUso(),n=Math.max(u.sedes,+BIZ.nsed||0),q=cpQuien();
 if(n>5)return["corporativo","Tenéis más de 5 sedes."];
 if(n>1)return["empresa","Junta y compara vuestras sedes en un solo informe."];
 if(u.pers>100)return["empresa","Sois más de 100 personas."];
 if(cpA().f)return["empresa","Tenéis una auditoría con fecha: incluye la carpeta completa para descargar."];
 if(q==="gestor"||q==="mixto")return["empresa","Con un gestor privado os toca demostrar las entregas: incluye la carpeta de auditoría."];
 return["esencial","Una sede y hasta 100 personas."]}
planSugerido=function(){return planMotivo()[0]};

/* ---------- 1. Informe para quien decide ---------- */
const DEC_MIN={rec:2,mes:45};/* minutos frente a una hoja de cálculo: por recogida y por informe mensual (los mismos que «Lo que EcoPunto os ha dado») */
const decTienes=()=>{try{const d=dirData(dirPil()?"pil":"12m");return d.c.n>=5?d:null}catch(e){return null}};
function decLogros(d){const c=d.c,L=dirIn(d.w.a,d.w.b).slice().sort((a,b)=>a.ts-b.ts),o=[`Cada recogida queda con su fecha, sus kilos, su código LER y de dónde sale.`];
 const m=L.length>=16?Math.ceil(L.length/2):0;
 if(m){const s=X=>{const k=dirCalc(X);return k.sep},a=Math.round(s(L.slice(0,m))),b=Math.round(s(L.slice(m)));
  o.push(b>a+1?`La separación ha subido del ${a} % al ${b} % entre la primera y la segunda mitad.`:b<a-1?`La separación ha bajado del ${a} % al ${b} %: conviene revisar qué acaba en resto.`:`La separación se mantiene en el ${b} %.`)}
 const G=dirGrupos(d).filter(g=>g.c.n>=5&&g.c.sep!==null).sort((x,y)=>y.c.sep-x.c.sep);
 if(G.length>1&&G[0].c.sep-G[G.length-1].c.sep>=5){const a=G[0],b=G[G.length-1];o.push(`Donde mejor se separa: ${a.k} (${Math.round(a.c.sep)} %). Donde más hay que ganar: ${b.k} (${Math.round(b.c.sep)} %).`)}
 const q=dirCalidad(d);o.push(q.pes>=100?"Todos los kilos están pesados con báscula.":`Kilos pesados con báscula: ${q.pes} %. El resto se calcula por bolsas o cubos.`);
 const E=(GES||[]).filter(g=>{const t=new Date(g.f+"T12:00:00").getTime();return t>=d.w.a&&t<=d.w.b});if(E.length)o.push(`Entregas al gestor registradas: ${E.length} (${fmt(E.reduce((s,g)=>s+g.kg,0))} kg).`);
 return o}
/* «Del 2 al 30 de noviembre de 2026»: el mes y el año, una vez si son los mismos */
const decDe=(a,b)=>{const A=new Date(a),B=new Date(b),y=A.getFullYear()===B.getFullYear(),m=y&&A.getMonth()===B.getMonth(),f=(d,o)=>d.toLocaleDateString("es-ES",o);
 return`Del ${m?A.getDate():f(A,{day:"numeric",month:"long",...(y?{}:{year:"numeric"})})} al ${f(B,{day:"numeric",month:"long",year:"numeric"})}`};
function decPdf(){const d=decTienes();if(!d){toast("Hacen falta al menos 5 recogidas para este informe");return}if(!(window.jspdf&&window.jspdf.jsPDF)){pdfLoad(()=>decPdf());return}
 const pil=!!dirPil(),c=d.c,f=t=>new Date(t).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}),fin=Math.min(d.w.b,Date.now())-1,L=dirIn(d.w.a,d.w.b),ini=pil?d.w.a:Math.min(...L.map(r=>r.ts)),meses=Math.max(1,Math.round((fin-ini)/(30.4*DAY))),
  o=cpDoc(pil?"ECOPUNTO · INFORME DEL PILOTO":"ECOPUNTO · INFORME PARA RENOVAR",orgName(),decDe(ini,fin),pil?"piloto":"renovar"),h=(c.n*DEC_MIN.rec+meses*DEC_MIN.mes)/60;
 o.K([[c.n.toLocaleString("es-ES"),"recogidas anotadas"],[fmt(c.kg)+" kg","de residuos"],[Math.round(c.sep)+" %","separado del resto"],sinGrupos()?[String(new Set(L.map(r=>new Date(r.ts).toDateString())).size),"días con recogidas"]:[c.grp+" de "+CLASES.length,(GP||"grupos").toLowerCase()+" que han anotado"],[fmt(c.co2)+" kg","de CO2e evitados"],[(h<10?h.toFixed(1).replace(".",","):Math.round(h))+" h","de hojas de cálculo (estimación)"]],3);
 o.H("Lo que habéis conseguido");decLogros(d).forEach(x=>o.li(x));
 const by={};L.forEach(r=>by[r.tipo]=(by[r.tipo]||0)+r.kg);
 o.H("Kilos por residuo");o.T([["Residuo",76],["Código LER",34],["kg",34,1],["% del total",34,1]],Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>[T[k]?T[k].n:k,cpLer(k),fmt(v),v/c.kg<.005?"<1 %":Math.round(v/c.kg*100)+" %"]));
 const C=cpData();o.H("La carpeta de auditoría",28+C.L.length*8);o.P(cpTr(`Listo: ${C.ok} de ${C.tot} puntos.`)+" "+cpTr(cpFrase(C)));o.T([["Comprobación",62],["Estado",22,0,cpCol],["Detalle",94]],C.L.map(x=>[x.n,CP_E[x.e][1],cpTxt(x)]));
 if(pil){const[k,por]=planMotivo(),p=PLANES[k],a=PLAN_COL[k];o.H("Cómo seguir",50);
  o.P(p.p===null?`Plan que os encaja: ${p.n}, con presupuesto a medida.`:`Plan que os encaja: ${p.n}, ${p.p} € al mes o ${p.p*10} € al año (dos meses gratis), sin IVA.`,[31,26,20]);o.P(por);
  if(p.sedes>1)o.li(`Hasta ${p.sedes} sedes, comparadas en un solo informe.`);PLAN_INC.filter(r=>r[a]&&!r[1]).forEach(r=>o.li(PLAN_BEN[r[0]]||r[0]));if(k==="esencial")o.li("Seguís anotando sin fecha de fin, con vuestro balance y vuestro informe en PDF.");
  o.y+=2;o.P("Sin permanencia, y todo lo anotado en el piloto se conserva. Para contratar: «Tu plan» en EcoPunto, o ecopunto.work@gmail.com.")}
 else{const F=cpFechas().filter(e=>e.id!=="cierre").slice(0,6);if(F.length){o.H("Próximas fechas");o.T([["Fecha",44],["Qué",134]],F.map(e=>[e.d.toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}),cpTit(e,cpTr)]))}}
 o.y+=2;o.P(`Las horas son una estimación: ${DEC_MIN.rec} minutos por recogida y ${DEC_MIN.mes} por informe mensual, frente a llevarlo en una hoja de cálculo. El CO2e usa los factores WARM v16 de la EPA.`,[112,97,76]);
 saveFile(`EcoPunto_${pil?"informe_del_piloto":"informe_para_renovar"}_${fslug()}.pdf`,o.fin(("EcoPunto · "+(pil?"Informe del piloto":"Informe para renovar")+" · "+orgName()).slice(0,95)))}
/* En «Para dirección», con «Todo el piloto» elegido, el botón principal es ese informe */
{const v0=dirView;dirView=function(){const r=v0.apply(this,arguments);try{if(dirPil()&&$("#dirper")&&$("#dirper").value==="pil"&&decTienes()){const b=$("#dirpdf");b.textContent="Informe del piloto (PDF)";b.onclick=decPdf}}catch(e){}return r}}

/* ---------- 2. Últimos días del piloto, en Inicio ---------- */
/* v53 · Sin plan: qué ha pasado y cómo seguir. Lo mismo en Inicio, en Anotar, en Gestores y al intentar anotar (js/73-limites.js) */
function sinPlan(v){const yo=planPuede();return{t:v==="fin"?"Vuestro mes gratis ha terminado":"Vuestro plan ha terminado",
 p:yo?"Todo lo anotado sigue aquí: podéis verlo y descargarlo. Para seguir anotando, elegid un plan.":"Todo lo anotado sigue aquí. Para seguir anotando, un responsable tiene que elegir un plan.",
 b:yo?`<button type="button" class="btn" data-lm="plan">Elegir plan</button>${decTienes()?`<button type="button" class="btn ghost" data-lm="inf">${v==="fin"?"Informe del piloto (PDF)":"Informe para renovar (PDF)"}</button>`:""}`:ORG.acc&&ORG.acc.account?"":`<button type="button" class="btn ghost" data-lm="entra">Entrar con mi cuenta</button>`}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-lm]");if(!b)return;const k=b.dataset.lm;xDlgClose(true);if(k==="plan")planAbre();else if(k==="inf")decPdf();else cuEntrar({cta:1})});
/* Los últimos días se puede cerrar. Al acabar se queda, porque ya no se puede anotar; y con un plan pedido dice por qué se sigue pudiendo */
function decFin(){let b=$("#pilfin");const v=planVer(),t=dirPil(),q=!v&&planGet().id==="piloto"&&planPiloto().acabado?decPedido():null,d=t&&(v||t.quedan<=5)?decTienes():null,k=t?planGet().ini:"";
 if(!v&&!q&&(!d||S.get("ep_pilfin","")===k)){if(b)b.remove();document.body.classList.remove("pilfin");return}
 const h=$("#arr")||$("#kpis")||$("#p1 .hhead");if(!h)return;if(!b){b=document.createElement("section");b.id="pilfin";b.className="cierre org-only";b.setAttribute("aria-labelledby","pilfinh");($("#kpis")||h).before(b)}
 document.body.classList.add("pilfin");
 if(v){const s=sinPlan(v);b.innerHTML=`<div><h2 id="pilfinh">${s.t}</h2><p>${s.p}</p>${d&&planPuede()?`<p>En el mes gratis habéis anotado <b>${d.c.n}</b> recogidas y <b>${fmt(d.c.kg)} kg</b>, con un <b>${Math.round(d.c.sep)} %</b> separado.</p>`:""}</div>${s.b?`<div class="cierreb">${s.b}</div>`:""}`;return}
 if(q){b.innerHTML=`<div><h2 id="pilfinh">Plan ${esc(PLANES[q.k].n)} pedido</h2><p>${decPedidoTxt(q)} <span>Mientras tanto podéis seguir anotando.</span></p></div>`;return}
 b.innerHTML=`<div><h2 id="pilfinh">${t.quedan===1?"El piloto termina mañana":`El piloto termina en ${t.quedan} días`}</h2><p><span>Lleváis <b>${d.c.n}</b> recogidas y <b>${fmt(d.c.kg)} kg</b>, con un <b>${Math.round(d.c.sep)} %</b> separado.</span> <span>El informe se lo explica en dos páginas a quien decide.</span></p></div>
 <div class="cierreb"><button type="button" class="btn" id="pilfininf">Informe del piloto (PDF)</button><button type="button" class="btn ghost" id="pilfinpl">Ver planes y precios</button><button type="button" class="x" id="pilfinx" aria-label="Cerrar este aviso">×</button></div>`;
 $("#pilfininf").onclick=decPdf;$("#pilfinpl").onclick=()=>planAbre();$("#pilfinx").onclick=()=>{S.set("ep_pilfin",k);b.remove();document.body.classList.remove("pilfin")}}
SPK.add("ep_pilfin");SPK.add("ep_pide");
{const w0=wRender;wRender=function(){const r=w0.apply(this,arguments);try{decFin()}catch(e){}return r}}
/* …y en «Tu plan» (el botón lo pone planGancho, en 45-plan.js) */
{const s0=planBotones;planBotones=function(){const r=s0.apply(this,arguments),b=$("#plinf");if(b)b.onclick=decPdf;
 /* con un plan contratado, el mismo informe sirve para aprobar la renovación */
 const t=$("#pldlg .plbtns");if(t&&planGet().id!=="piloto"&&!t.querySelector("#plren")&&decTienes()){const n=document.createElement("button");n.type="button";n.id="plren";n.className="btn ghost";n.textContent="Informe para renovar (PDF)";n.onclick=decPdf;t.prepend(n)}return r}}

/* ---------- 3. Contratar sin tarjeta ----------
   La petición llega por el mismo camino que el formulario de la web (ep_demo_request), con el plan,
   la forma de pago y el código de la organización ya puestos. */
const DEC_CORREO="ecopunto.work@gmail.com";
async function decEnvia(d){const u=planUso(),r=await fetch(SB_URL+"/rest/v1/rpc/ep_demo_request",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify({p_data:Object.assign({size:decTalla(u.pers),sites:decSedes(Math.max(u.sedes,+BIZ.nsed||0))},d)})});if(!r.ok)throw new Error(r.status)}
const decMail=(asunto,txt)=>`<a href="mailto:${DEC_CORREO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(txt)}">${DEC_CORREO}</a>`;
const decTalla=n=>n>500?"Más de 500":n>100?"101-500":n>25?"26-100":n>0?"1-25":"",decSedes=n=>n>5?"Más de 5":n>1?"2-5":"1";
function planPide(k,per){const p=PLANES[k],org=orgName(),cod=cloud()?ORG.code:"";
 const d=xDlg("Seguir con el plan "+p.n,`<p class="wsub">Os escribimos en menos de 2 días laborables con la factura y la forma de pago. Mientras tanto podéis seguir anotando: no se pierde nada.</p>
 ${p.p===null?"":`<div class="field"><span class="lb" id="pppL">Cómo queréis pagarlo</span><div class="seg" id="ppp" role="radiogroup" aria-labelledby="pppL"></div></div>`}
 <div class="field"><label for="ppn">Nombre y apellidos</label><input id="ppn" type="text" maxlength="80" autocomplete="name"></div>
 <div class="f2"><div class="field"><label for="ppe">Correo</label><input id="ppe" type="email" maxlength="120" autocomplete="email"></div><div class="field"><label for="ppt">Teléfono (opcional)</label><input id="ppt" type="tel" maxlength="30" autocomplete="tel"></div></div>
 <label class="cpck"><input type="checkbox" id="ppok"><span><span>He leído la</span> <a href="legal/privacidad.html" target="_blank" rel="noopener">política de privacidad</a> <span>y acepto que me contactéis sobre EcoPunto.</span></span></label>
 <p class="err" id="pperr" role="alert"></p><button type="button" class="btn" id="ppgo">Enviar</button>`);
 if(sb)sb.auth.getSession().then(({data})=>{const u=data&&data.session&&data.session.user,i=$("#ppe");if(u&&u.email&&i&&!i.value)i.value=u.email}).catch(()=>{});
 let pg=per||"mes";if(p.p!==null)seg("#ppp",[["mes",`${p.p} € al mes`],["ano",`${p.p*10} € al año`]],pg,v=>{pg=v});
 $("#ppgo").onclick=async()=>{const er=$("#pperr"),n=$("#ppn").value.trim(),e=$("#ppe").value.trim(),t=$("#ppt").value.trim(),mal=!n?"#ppn":!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)?"#ppe":!$("#ppok").checked?"#ppok":"";
  if(mal){er.textContent=mal==="#ppn"?"Escribe tu nombre.":mal==="#ppe"?"Escribe un correo válido.":"Marca la casilla de privacidad para enviarlo.";$(mal).focus();return}er.textContent="";
  const msg=`[Contratar desde la app] Plan ${p.n}${p.p===null?"":pg==="ano"?`, ${p.p*10} € al año`:`, ${p.p} € al mes`}.${cod?" Código: "+cod+".":" Aún sin cuenta en la app."}${t?" Teléfono: "+t+".":""}`,b=$("#ppgo");b.disabled=true;b.textContent="Enviando…";
  try{await decEnvia({name:n,org,email:e,msg});
   S.set("ep_pide",{k,f:isoD(),e});if(cloud()&&ORG.is_admin)try{/* v54 · los 15 días de margen los da el servidor */await sb.rpc("ep_plan_pide",{p_code:cod,p_plan:k});await eqAccess()}catch(x){}if(xsCloud()&&ORG.is_admin){xsLoad();XS.ped={k,f:isoD()};xsSave()}plnTodo();decFin();d.querySelector(".mpdi").innerHTML=`<button type="button" class="mpx mpdx" aria-label="Cerrar">×</button><h3 tabindex="-1" id="ppfin">Recibido</h3><p class="wsub">Os escribiremos en menos de 2 días laborables a este correo:</p><p><b data-noi18n>${esc(e)}</b></p>${cod?"":`<p class="hint">El plan se activa en la cuenta de vuestra organización. Podéis crearla ya: lo anotado aquí se conserva.</p><button type="button" class="btn" data-plcta="${esc(e)}">Crear la cuenta</button>`}<button type="button" class="btn${cod?"":" ghost"}" id="ppx">Seguir con EcoPunto</button>`;
   d.querySelectorAll(".mpdx,#ppx").forEach(x=>x.onclick=()=>xDlgClose());$("#ppfin").focus()}
  catch(x){b.disabled=false;b.textContent="Enviar";er.innerHTML=`<span>No se ha podido enviar. Escribidnos y lo hacemos a mano:</span> ${decMail("Plan "+p.n+" · "+org,msg)}`}}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pide]");if(!b)return;e.preventDefault();const[k,per]=b.dataset.pide.split(":");planPide(k,per)});
/* Con la petición ya enviada, «Tu plan» lo dice */
const decPedidoTxt=q=>q.e?`<span>Os escribimos en menos de 2 días laborables a</span> <span data-noi18n>${esc(q.e)}</span>.`:`<span>Os escribimos en menos de 2 días laborables.</span>`;
/* v53 · El plan que pide un responsable vale para todo el equipo: viaja con los ajustes compartidos, sin el correo */
function decPedido(){let x=null;if(cloud()){xsLoad();x=XS.ped}const q=[S.get("ep_pide",null),x].filter(q=>q&&PLANES[q.k]).sort((a,b)=>a.f<b.f?1:-1)[0];return q&&planGet().src!=="pago"&&planGet().id!==q.k&&(Date.now()-new Date(q.f))/DAY<15?q:null}
{const a0=planAbre;planAbre=function(){const r=a0.apply(this,arguments);try{const q=decPedido(),w=$("#pldlg .plcuerpo");if(q&&w&&!w.querySelector(".plpide")){const p=document.createElement("p");p.className="pgok plpide";p.setAttribute("role","status");p.innerHTML=`<b>Plan ${esc(PLANES[q.k].n)} pedido.</b> ${decPedidoTxt(q)}`;const c=w.querySelector(".plcab,.plup");c?c.after(p):w.prepend(p)}}catch(e){}return r}}

/* Alta sin salida: si el correo de confirmación no sale, la organización compartida nos la piden y siguen en su dispositivo */
function obFallo(error,email){if(!/email_address_not_authorized|not authorized|over_email_send_rate_limit|email rate limit/i.test((error.code||"")+" "+(error.message||"")))return;
 const m=$("#obm"),nom=$("#obn").value.trim();m.innerHTML=`<span>No podemos mandar ahora el correo de confirmación. Dejadnos la petición y os activamos el piloto en menos de 2 días laborables.</span> <button type="button" class="btn ghost" id="obped">Enviar la petición</button>`;
 $("#obped").onclick=async()=>{const b=$("#obped"),A=altaLee(),txt=`[Activar piloto] ${nom}. Correo de la cuenta: ${email}. NIF ${A.nif}. Teléfono ${A.tel}. ${A.nom}.`;b.disabled=true;b.textContent="Enviando…";
  try{await decEnvia({name:A.nom||nom,org:nom,email,msg:txt});m.innerHTML=`<span>Recibido. Os escribiremos a</span> <b data-noi18n>${esc(email)}</b>.`;if(!PUERTA){$("#obl").hidden=false;$("#obl").textContent="Entendido, seguir en este dispositivo";$("#obl").focus()}}
  catch(x){m.innerHTML=`<span>No se ha podido enviar. Escribidnos y lo hacemos a mano:</span> ${decMail("Piloto · "+nom,txt)}`}}}

/* ---------- 4. Alta desde la web ---------- */
/* El orden de los botones en pantalla no es el de SECT (js/72): se buscan por su clave */
function obPonSec(k){const b=$(`#obsec [data-k="${k}"]`)||$$("#obsec button")[Object.keys(SECT).indexOf(k)];if(b)b.click()}
function altaWeb(P){const reales=recs.some(r=>String(r.id)[0]!=="s")||(S.get("ep_cfg",null)&&!/\(demo\)$/.test(CFG.nombre)&&CFG.nombre);
 enter();if(cloud()||reales){toast("Ya tenéis una organización en este dispositivo");return}
 const k=NEG[P.get("neg")]?P.get("neg"):"",sec=k?NEG[k].s:SECT[P.get("sec")]?P.get("sec"):"",pers=Math.round(+P.get("pers")),sed=Math.round(+P.get("sedes")),rec=P.get("rec");
 setTimeout(()=>{openOnb();OB.web={q:CP_Q.some(x=>x[0]===rec)?rec:""};
  /* el nombre que se ha escrito en la web espera en esta pestaña (web/ley.js): no va en la dirección */
  try{const n=(sessionStorage.getItem("ep_alta_nombre")||"").trim().slice(0,80);if(n&&!$("#obn").value.trim()){$("#obn").value=n;$("#obn").dispatchEvent(new Event("input",{bubbles:true}))}}catch(e){}
  if(sed>1&&sed<1000)$("#obns").value=sed;
  if(pers>0&&pers<1e5){$("#obpe").value=pers;$("#obpe").dispatchEvent(new Event("input",{bubbles:true}))}
  if(sec)obPonSec(sec);
  if(k){$("#obneg").value=k;$("#obneg").dispatchEvent(new Event("change",{bubbles:true}))}},calm?0:320)}
{const s0=obSave;obSave=function(){const w=OB&&OB.web;if(w&&w.q){BIZ.aud=Object.assign({},BIZ.aud,{q:w.q});S.set("ep_biz",BIZ)}return s0.apply(this,arguments)}}
{const P=new URLSearchParams(location.search);if(P.has("alta")){try{history.replaceState(null,"",location.pathname+location.hash);sessionStorage.setItem("ep_intro","1")}catch(e){}
 /* con la app entera cargada: el alta la terminan de montar archivos posteriores a este */
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>altaWeb(P));else altaWeb(P)}}

/* ---------- 5. Ejemplos en lo que el plan no trae ---------- */
const PIL_EJ={4:`<div class="plej"><p class="plejt">Así sale, con datos de ejemplo</p><table><tbody><tr><th scope="row">GRI 306-3 · Residuos generados</th><td>14.820 kg</td></tr><tr><th scope="row">GRI 306-4 · No destinados a eliminación</th><td>11.410 kg</td></tr><tr><th scope="row">GRI 306-5 · Destinados a eliminación</th><td>3.410 kg</td></tr></tbody></table></div>`,
 5:`<div class="plej"><p class="plejt">Así sale, con datos de ejemplo</p><table><tbody><tr><th scope="row">Equipo</th><td>Portátil</td></tr><tr><th scope="row">Borrado de datos</th><td>Certificado en PDF</td></tr><tr><th scope="row">Destino</th><td>Entregado a gestor autorizado de RAEE</td></tr></tbody></table></div>`};
{const t0=pilTarjeta;pilTarjeta=function(n,fila){const nuevo=n&&n.dataset.bq!=="1",r=t0.apply(this,arguments);if(nuevo){const c=n.querySelector(".plbqt");if(c){if(PIL_EJ[fila])c.querySelector(".plbqb").insertAdjacentHTML("beforebegin",PIL_EJ[fila]);const a=c.querySelector(".plbqb a");if(a){const b=document.createElement("button");b.type="button";b.className="btn ghost";b.dataset.pide=plnQuien(fila);b.textContent="Contratar";a.replaceWith(b)}}}return r}}
{const n0=$("#plnb"),n1=$("#plne");[n0,n1].forEach(n=>{if(n)delete n.dataset.bq});plnTodo()}
try{decFin();if(cloud())cpTodo()}catch(e){}
