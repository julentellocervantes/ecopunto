/* EcoPunto · panel de administración (admin.html)
   Usa la misma sesión que la app (storageKey "ep_auth") y las funciones del servidor de supabase/v6_inventario_auditoria.sql. */
(function(){
/* v54.2 · Nunca dentro de la página de otro (js/00-tema.js) */
try{if(window.top!==window.self&&window.top.location.origin!==location.origin)throw 0}catch(e){document.documentElement.style.display="none";return}
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
const cfg={url:SB_URL,key:SB_KEY};
const sb=window.supabase?supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:true,storageKey:"ep_auth"}}):null;
const base=location.href.split(/[?#]/)[0].replace(/admin\.html$/,"");
const fdt=s=>s?new Date(s).toLocaleString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—";
const fmt=n=>(Math.round((+n||0)*10)/10).toLocaleString("es-ES");
/* v50 · Los errores de la cuenta llegan del servidor en inglés: se explican en castellano */
const ERR_ES=[[/email_address_not_authorized|email.{0,80}not authorized/i,"Ahora mismo no podemos mandar el correo de confirmación a esa dirección."],
 [/over_email_send_rate_limit|email rate limit|too many requests/i,"Se han pedido varias cuentas seguidas. Prueba dentro de una hora."],
 [/invalid login credentials/i,"El correo o la contraseña no coinciden."],
 [/email not confirmed/i,"Falta confirmar la cuenta: abre el enlace del correo que te enviamos."],
 [/already registered|already been registered/i,"Ya hay una cuenta con ese correo. Entra con su contraseña."],
 [/password should|weak_password|weak password/i,"Esa contraseña es fácil de adivinar. Prueba con otra más larga."],
 [/failed to fetch|networkerror|load failed/i,"No hay conexión con el servidor. Prueba otra vez en un momento."]];
const errMsg=e=>{if(!e)return"Error desconocido";const t=(e.code||"")+" "+(e.message||e.error_description||""),x=ERR_ES.find(r=>r[0].test(t));return x?x[1]:e.message||e.error_description||"Error desconocido"};
let T=null;const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(T);T=setTimeout(()=>t.classList.remove("on"),3200)};
const show=id=>["login","noorg","panel"].forEach(x=>$("#"+x).hidden=x!==id);
const ACT={registro_borrado:["Registro borrado","bad"],equipo_alta:["Equipo dado de alta","ok"],equipo_borrado_datos:["Borrado de datos certificado","ok"],
 equipo_salida:["Salida de equipo",""],equipo_cambio:["Equipo modificado",""],equipo_eliminado:["Equipo eliminado","bad"],
 configuracion_cambiada:["Configuración cambiada",""],responsable_anadido:["Responsable añadido","ok"],responsable_quitado:["Responsable quitado","bad"],
 codigo_cambiado:["Código de acceso cambiado","bad"],papel_cambiado:["Papel cambiado",""],plan_cambiado:["Plan cambiado (pago)","ok"],codigo_responsable_cambiado:["Código de responsable cambiado",""],permisos_cambiados:["Permisos cambiados",""],mapa_cambiado:["Mapa del edificio cambiado",""],organizacion_creada:["Organización creada","ok"],aviso_cerrado:["Aviso de contenedor resuelto","ok"],pagina_publica:["Página pública de impacto",""],errores_borrados:["Lista de errores borrada",""]};
const actName=a=>(ACT[a]||[a])[0];
function detail(a,d){d=d||{};if(a==="aviso_cerrado")return `${d.contenedor||d.tipo||""} · ${d.aviso||""}${d.zona?" · "+d.zona:""}`;if(a==="pagina_publica")return d.activa?"Activada":"Desactivada";if(a==="registro_borrado")return `${fmt(d.kg)} kg de ${d.tipo} · ${d.grupo} · ${d.zona} · ${fdt(d.fecha)}${d.estimado?" · estimado":""}`;
 if(/^equipo_/.test(a))return [d.codigo,d.tipo,d.serie?"n.º serie "+d.serie:"",d.borrado&&a==="equipo_borrado_datos"?"método "+d.borrado.met+" · "+(d.borrado.resp||""):"",d.salida&&a==="equipo_salida"?"destino "+d.salida.dest+(d.salida.ent?" · "+d.salida.ent:""):""].filter(Boolean).join(" · ");
 if(a==="permisos_cambiados")return `Anotar: ${d.anotar} · Inventario: ${d.inventario}${d.mapa?" · Mapa: "+d.mapa:""}`;
 if(a==="mapa_cambiado")return `${d.plantas} planta${d.plantas==1?"":"s"} · ${d.salas} salas · ${d.contenedores} contenedores`;
 if(a==="configuracion_cambiada")return `${d.nombre||""} · ${(d.grupos||[]).length} grupos · ${(d.zonas||[]).length} zonas · meta ${d.meta} kg`;
 if(a==="responsable_quitado")return d.email||"";if(a==="organizacion_creada")return d.nombre||"";return ""}
let ORGS=[],CODE="",OV=null,AUD=[],AP=0,ACC=null,MEM=null;const APN=25;

async function start(){if(!sb){show("noorg");$("#noorg h1").textContent="No se pudo cargar la conexión con el servidor";return}
 const {data}=await sb.auth.getSession();const u=data.session&&data.session.user;
 $("#who").hidden=!u;if(!u){show("login");$("#le").focus();return}
 $("#whoe").textContent=u.email;
 const r=await sb.rpc("ep_my_orgs");if(r.error){toast(errMsg(r.error));show("noorg");return}
 ORGS=r.data||[];if(!ORGS.length){show("noorg");return}
 const want=(new URLSearchParams(location.search).get("org")||localStorage.getItem("ep_admin_org")||"").toUpperCase();
 CODE=(ORGS.find(o=>o.code===want)||ORGS[0]).code;
 $("#org").innerHTML=ORGS.map(o=>`<option value="${esc(o.code)}"${o.code===CODE?" selected":""}>${esc(o.name)} · ${esc(o.code)}</option>`).join("");
 show("panel");await load()}

async function load(){localStorage.setItem("ep_admin_org",CODE);
 const [ov,au,ac,mb]=await Promise.all([sb.rpc("ep_admin_overview",{p_code:CODE}),sb.rpc("ep_audit",{p_code:CODE,p_limit:2000}),sb.rpc("ep_access",{p_code:CODE}),sb.rpc("ep_members",{p_code:CODE})]);
 ACC=ac.error?null:ac.data;MEM=mb.error?null:mb.data||[];
 /* v54 · el panel entra con el plan Empresa, y eso lo dice el servidor */
 if(ov.error&&ov.error.code==="PT402"){show("noorg");$("#noorg h1").textContent=ov.error.message;$("#noorg .hint").textContent="En la app podéis ver los planes, invitar al equipo y descargar todos vuestros datos.";
  /* v55.0.1 · quien lleva varias se quedaba aquí encerrado, sin poder abrir las que sí tienen el plan */
  let b=$("#otras");if(!b){b=document.createElement("div");b.id="otras";b.className="codes";$("#noorg").appendChild(b)}
  const L=ORGS.filter(o=>o.code!==CODE);b.hidden=!L.length;b.innerHTML=L.map(o=>`<button type="button" class="btn ghost sm" data-otra="${esc(o.code)}" data-noi18n>${esc(o.name)}</button>`).join("");
  b.onclick=e=>{const x=e.target.closest("[data-otra]");if(!x)return;CODE=x.dataset.otra;$("#org").value=CODE;show("panel");load()};return}
 if(ov.error){toast(/Could not find|PGRST202/.test(errMsg(ov.error))?"Falta actualizar el servidor: ejecuta supabase/v6_inventario_auditoria.sql":errMsg(ov.error));return}
 OV=ov.data;AUD=au.error?[]:au.data||[];AP=0;render();eqRender();incLoadA();errLoad()}
/* v9: avisos de contenedores enviados desde el QR */
const INKN={lleno:"Lleno",roto:"Roto",mal:"Mal separado",otro:"Otro"};
async function incLoadA(){const b=$("#inc");if(!b)return;const {data,error}=await sb.rpc("ep_inc_list",{p_code:CODE});
 if(error){b.innerHTML=`<tr><td colspan="5" class="empty">${/Could not find|PGRST202/.test(errMsg(error))?"Falta actualizar el servidor: ejecuta supabase/v9_mejoras.sql":esc(errMsg(error))}</td></tr>`;return}
 const L=data||[];b.innerHTML=L.length?L.map(x=>`<tr${x.closed?' class="done"':""}><td>${fdt(x.ts)}</td><td>${esc(x.bin||x.tipo)}${x.zona?`<small> · ${esc(x.zona)}</small>`:""}</td><td>${esc(INKN[x.kind]||x.kind)}</td><td>${esc(x.note||"")}</td><td>${x.closed?"Resuelto":`<button type="button" class="lnk" data-ic="${esc(x.id)}">Marcar resuelto</button>`}</td></tr>`).join(""):'<tr><td colspan="5" class="empty">No hay avisos. Todo en orden.</td></tr>';
 b.querySelectorAll("[data-ic]").forEach(x=>x.onclick=async()=>{x.disabled=true;const {error}=await sb.rpc("ep_inc_close",{p_code:CODE,p_id:x.dataset.ic});if(error){toast(errMsg(error));x.disabled=false;return}toast("✓ Aviso resuelto");incLoadA()})}
document.addEventListener("click",e=>{if(e.target&&e.target.id==="incr")incLoadA()});

/* v13: errores que la app ha detectado sola en los dispositivos */
function devName(ua){ua=ua||"";const os=/iPhone|iPad/.test(ua)?"iPhone/iPad":/Android/.test(ua)?"Android":/Windows/.test(ua)?"Windows":/Mac OS/.test(ua)?"Mac":/Linux/.test(ua)?"Linux":"";
 const br=/EdgA?\//.test(ua)?"Edge":/SamsungBrowser/.test(ua)?"Samsung":/Firefox|FxiOS/.test(ua)?"Firefox":/CriOS|Chrome\//.test(ua)?"Chrome":/Safari/.test(ua)?"Safari":"";return [br,os].filter(Boolean).join(" · ")||"—"}
async function errLoad(){const b=$("#errs");if(!b)return;const {data,error}=await sb.rpc("ep_errors",{p_code:CODE,p_limit:200});
 if(error){b.innerHTML=`<tr><td colspan="5" class="empty">${/Could not find|PGRST202/.test(errMsg(error))?"Falta actualizar el servidor: ejecuta supabase/v13_errores.sql":esc(errMsg(error))}</td></tr>`;return}
 const L=data||[];b.innerHTML=L.length?L.map(x=>`<tr><td>${fdt(x.last_at)}</td><td>${esc(x.n)}</td><td><code class="emsg">${esc(x.msg)}</code></td><td>${esc((x.src||"").split("/").pop()||"—")}${x.line?":"+esc(x.line):""}<small> · ${esc(x.page||"")}</small></td><td>${esc(devName(x.ua))}${x.ver?`<small> · v${esc(x.ver)}</small>`:""}</td></tr>`).join(""):'<tr><td colspan="5" class="empty">Sin errores. Todo funciona.</td></tr>'}
document.addEventListener("click",async e=>{const t=e.target;if(!t)return;if(t.id==="errr")errLoad();
 if(t.id==="errx"){if(!t.dataset.sure){t.dataset.sure=1;t.dataset.t=t.textContent;t.textContent="¿Seguro? Pulsa otra vez";setTimeout(()=>{t.textContent=t.dataset.t;delete t.dataset.sure},5000);return}
  delete t.dataset.sure;t.textContent=t.dataset.t;const {error}=await sb.rpc("ep_errors_clear",{p_code:CODE});if(error){toast(errMsg(error));return}toast("Lista de errores borrada");errLoad()}});

function render(){const o=OV.org,p=o.perms||{};
 $("#kpis").innerHTML=[[OV.records,"registros"],[fmt(OV.kg)+" kg","recogidos en total"],[OV.devices,"equipos en inventario"],[OV.admins.length,OV.admins.length===1?"responsable":"responsables"],[OV.last_record?fdt(OV.last_record).split(",")[0]:"—","último registro"]].concat(ACC&&ACC.plan&&ACC.plan_status!=="piloto"?[[PLN[ACC.plan]||ACC.plan,ACC.plan_status==="past_due"?"plan · pago pendiente":ACC.plan_until?"plan · hasta "+fdt(ACC.plan_until).split(",")[0]:"plan"]]:[])
  .map(([v,t])=>`<div class="kpi"><b>${esc(v)}</b><small>${esc(t)}</small></div>`).join("");
 $("#admins").innerHTML=OV.admins.map(a=>`<li><span class="av">${esc((a.email||"?")[0].toUpperCase())}</span><span class="tx"><b>${esc(a.email)}</b><small>Desde ${fdt(a.since).split(",")[0]} · último acceso ${fdt(a.last_sign_in)}</small></span>${a.me?'<span class="tag">Tú</span>':""}${OV.admins.length>1?`<button type="button" class="lnk" data-rm="${esc(a.user_id)}" data-em="${esc(a.email)}">Quitar</button>`:""}</li>`).join("");
 $("#acode").textContent=o.admin_code||"—";$("#ocode").textContent=o.code;
 $("#pan").value=["responsables","cuenta"].includes(p.anotar)?p.anotar:"todos";$("#pinv").value=p.inventario==="responsables"?"responsables":"todos";if($("#pmap"))$("#pmap").value=p.mapa==="responsables"?"responsables":"todos";
 const acts=[...new Set(AUD.map(a=>a.action))],cur=$("#af").value;
 $("#af").innerHTML='<option value="">Todo</option>'+acts.map(a=>`<option value="${esc(a)}"${a===cur?" selected":""}>${esc(actName(a))}</option>`).join("");
 audRender()}

function audRender(){const f=$("#af").value,L=AUD.filter(a=>!f||a.action===f),n=Math.max(1,Math.ceil(L.length/APN));AP=Math.min(AP,n-1);
 $("#aud").innerHTML=L.length?L.slice(AP*APN,AP*APN+APN).map(a=>`<tr><td>${fdt(a.ts)}</td><td>${esc(a.actor_email||"Alguien con el código")}</td><td class="act ${(ACT[a.action]||[])[1]||""}">${esc(actName(a.action))}</td><td>${esc(detail(a.action,a.detail))}</td></tr>`).join(""):'<tr><td colspan="4" class="empty">Aún no hay cambios registrados.</td></tr>';
 $("#apg").innerHTML=n>1?`<button type="button" class="btn ghost sm" id="app"${AP?"":" disabled"}>‹ Anteriores</button><span>${AP+1} / ${n}</span><button type="button" class="btn ghost sm" id="apn"${AP<n-1?"":" disabled"}>Siguientes ›</button>`:"";
 const a=$("#app"),b=$("#apn");if(a)a.onclick=()=>{AP--;audRender()};if(b)b.onclick=()=>{AP++;audRender()}}

const cq=v=>{let s=String(v==null?"":v);if(/^[=+@\t\r]|^-[^\d.,]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};/* v37: sin inyección de fórmulas */
const csv=(head,rows)=>"﻿"+[head.join(",")].concat(rows.map(r=>r.map(cq).join(","))).join("\n");
/* v43: equipo y papeles (supabase/v43_empresas.sql) */
const PLN={esencial:"Esencial",empresa:"Empresa",corporativo:"Corporativo",piloto:"Piloto"},ROL={empleado:"Empleado",direccion:"Dirección",responsable:"Responsable"};
function eqRender(){const sec=$("#seq");if(!sec)return;sec.hidden=!MEM;if(!MEM)return;const nA=MEM.filter(m=>m.role==="responsable").length;
 $("#eqtb").innerHTML=MEM.map(m=>{const solo=m.role==="responsable"&&nA<=1;return`<tr><td>${esc(m.email)}${m.me?' <span class="tag">Tú</span>':""}</td><td><select data-u="${esc(m.user_id)}" aria-label="Papel de ${esc(m.email)}"${solo?" disabled":""}>${m.role==="pendiente"?`<option value="" selected disabled>Pide entrar</option>`:""}${Object.entries(ROL).map(([k,n])=>`<option value="${k}"${k===m.role?" selected":""}>${n}</option>`).join("")}</select></td><td>${fdt(m.since).split(",")[0]}</td><td>${fdt(m.last_seen)}</td><td>${m.records||0}</td><td>${solo?"":`<button type="button" class="lnk" data-out="${esc(m.user_id)}">${m.role==="pendiente"?"Rechazar":"Sacar del equipo"}</button>`}</td></tr>`}).join("")||'<tr><td colspan="6">Aún no ha entrado nadie con su cuenta.</td></tr>';
 document.querySelectorAll("#eqtb select[data-u]").forEach(x=>x.onchange=()=>eqSet(x.dataset.u,x.value));
 document.querySelectorAll("#eqtb [data-out]").forEach(x=>x.onclick=()=>{if(x.dataset.ok!=="1"){x.dataset.ok="1";x.textContent="¿Seguro? Toca otra vez";return}eqSet(x.dataset.out,"fuera")})}
async function eqSet(u,role){const {data,error}=await sb.rpc("ep_member_set",{p_code:CODE,p_user:u,p_role:role});if(error){toast(errMsg(error));eqRender();return}MEM=data||[];eqRender();toast(role==="fuera"?"Ha salido del equipo":"Papel cambiado");load()}
function save(name,text,type){const b=new Blob([text],{type:type||"text/csv;charset=utf-8"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const isoD=(d=new Date())=>{d=new Date(d);return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)},stamp=()=>isoD(),slug=()=>((OV&&OV.org.name)||"org").normalize("NFD").replace(/[^\w]+/g,"_").replace(/^_|_$/g,"");
async function exp(){const {data,error}=await sb.rpc("ep_export",{p_code:CODE});if(error){toast(errMsg(error));return null}return data}
async function busy(btn,fn){btn.disabled=true;try{await fn()}finally{btn.disabled=false}}

$("#lgo").onclick=()=>busy($("#lgo"),async()=>{const email=$("#le").value.trim(),password=$("#lp").value;$("#lerr").textContent="";
 const {error}=await sb.auth.signInWithPassword({email,password});if(error){$("#lerr").textContent=errMsg(error);return}$("#lp").value="";start()});
$("#lp").addEventListener("keydown",e=>{if(e.key==="Enter")$("#lgo").click()});
$("#out").onclick=async()=>{await sb.auth.signOut();location.reload()};
$("#org").onchange=e=>{CODE=e.target.value;load()};
$("#reload").onclick=()=>busy($("#reload"),load);
$("#af").onchange=()=>{AP=0;audRender()};
$("#admins").onclick=async e=>{const b=e.target.closest("[data-rm]");if(!b)return;
 if(!b.dataset.sure){b.dataset.sure=1;b.textContent="¿Seguro? Pulsa otra vez";return}
 const {error}=await sb.rpc("ep_admin_remove",{p_code:CODE,p_user:b.dataset.rm});if(error){toast(errMsg(error));return}toast("Responsable quitado: "+b.dataset.em);load()};
$("#acopy").onclick=async()=>{try{await navigator.clipboard.writeText(OV.org.admin_code);toast("Código de responsable copiado")}catch(e){prompt("Copia el código:",OV.org.admin_code)}};
$("#ocopy").onclick=async()=>{const u=base+"?org="+OV.org.code;try{await navigator.clipboard.writeText(u);toast("Enlace para unirse copiado")}catch(e){prompt("Copia el enlace:",u)}};
const rot=(which,btn,msg)=>async()=>{if(!btn.dataset.sure){btn.dataset.sure=1;btn.dataset.t=btn.textContent;btn.textContent="¿Seguro? Pulsa otra vez";setTimeout(()=>{btn.textContent=btn.dataset.t;delete btn.dataset.sure},5000);return}
 delete btn.dataset.sure;btn.textContent=btn.dataset.t;const {data,error}=await sb.rpc("ep_admin_rotate",{p_code:CODE,p_which:which});if(error){toast(errMsg(error));return}
 if(which==="code"){const o=ORGS.find(x=>x.code===CODE);CODE=data.code;if(o)o.code=CODE;$("#org").innerHTML=ORGS.map(o=>`<option value="${esc(o.code)}"${o.code===CODE?" selected":""}>${esc(o.name)} · ${esc(o.code)}</option>`).join("")}
 toast(msg);load()};
$("#arot").onclick=rot("admin",$("#arot"),"Nuevo código de responsable creado");
$("#orot").onclick=rot("code",$("#orot"),"Nuevo código de acceso. Compártelo con el equipo.");
$("#psave").onclick=()=>busy($("#psave"),async()=>{const {error}=await sb.rpc("ep_admin_perms",{p_code:CODE,p_perms:{anotar:$("#pan").value,inventario:$("#pinv").value,mapa:$("#pmap").value}});if(error){toast(errMsg(error));return}toast("Permisos guardados");load()});

$("#xall").onclick=()=>busy($("#xall"),async()=>{const d=await exp();if(d)save(`EcoPunto_auditoria_${slug()}_${stamp()}.json`,JSON.stringify(d,null,2),"application/json")});
$("#xrec").onclick=()=>busy($("#xrec"),async()=>{const d=await exp();if(!d)return;
 save(`EcoPunto_registros_${slug()}_${stamp()}.csv`,csv(["id","fecha","grupo","zona","tipo","kg","reutilizado","estimado","anotado_por","guardado_en_servidor"],d.registros.map(r=>[r.id,r.fecha,r.grupo,r.zona,r.tipo,String(r.kg).replace(".",","),r.reutilizado?"sí":"no",r.estimado?"sí":"no",r.anotado_por||"código de organización",r.guardado])))});
$("#xinv").onclick=()=>busy($("#xinv"),async()=>{const d=await exp();if(!d)return;
 save(`EcoPunto_equipos_${slug()}_${stamp()}.csv`,csv(["codigo","tipo","marca_modelo","n_serie","grupo","zona","fecha_entrada","peso_kg","recomendacion","borrado_metodo","borrado_herramienta","borrado_fecha","borrado_responsable","verificado_por","salida_destino","salida_receptor","salida_fecha","actualizado"],
  d.equipos.map(i=>[i.cod,i.tipo,i.mod,i.ser,i.grupo,i.zona,i.ts?isoD(i.ts):"",i.kg||"",i.dec,i.bor&&i.bor.met,i.bor&&i.bor.herr,i.bor&&i.bor.fecha,i.bor&&i.bor.resp,i.bor&&i.bor.ver,i.sal&&i.sal.dest,i.sal&&i.sal.ent,i.sal&&i.sal.fecha,i.actualizado])))});
$("#xaud").onclick=()=>busy($("#xaud"),async()=>{const d=await exp();if(!d)return;
 save(`EcoPunto_historial_${slug()}_${stamp()}.csv`,csv(["fecha","quien","accion","detalle"],d.auditoria.map(a=>[a.fecha,a.quien||"alguien con el código",actName(a.accion),detail(a.accion,a.detalle)])))});
if(sb)sb.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT")show("login")});
start();
})();
/* Selector de idioma */
if(typeof i18nPicker==="function"){const w=document.createElement("div");w.className="lngw";document.querySelector("header.top").appendChild(w);i18nPicker(w)}
