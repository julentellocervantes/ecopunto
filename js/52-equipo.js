/* =====================================================================
   v43 · Equipo y papeles (organizaciones compartidas)
   - Al conectarse, la app pregunta al servidor el papel de quien la usa
     (ep_access, supabase/v43_empresas.sql): responsable, empleado o
     dirección (solo consulta). Sin cuenta, se anota con el código como antes.
   - Ajustes muestra «Tu papel» y, a los responsables, «Equipo y papeles»:
     la lista de personas con su papel, cuándo entraron y cuánto anotan,
     y quién puede anotar (cualquiera con el código, solo con cuenta o solo
     responsables).
   - Con papel de dirección, la app no deja anotar y lo explica.
   Si el servidor aún no tiene v43, todo sigue como antes sin avisar.
   ===================================================================== */
const EQ_ROL={responsable:["Responsable","Configura la organización, borra registros y ve el panel de administración."],
 empleado:["Empleado","Anota recogidas y ve el balance, la carpeta y los informes."],direccion:["Dirección","Solo consulta: ve el balance, «Para dirección» y los informes. No anota."]};
const EQ_ANOTAR=[["todos","Cualquiera con el código de la organización"],["cuenta","Solo quien entra con su cuenta (correo)"],["responsables","Solo responsables"]];
async function eqAccess(){if(!cloud()||!sb)return null;const code=ORG.code;
 try{const {data,error}=await sb.rpc("ep_access",{p_code:code});if(error||!data||!ORG||ORG.code!==code)return null;
  ORG.acc=data;ORG.role=data.role||null;if(data.perms)ORG.perms=data.perms;S.set("ep_acc_"+code,data);return data}catch(e){return null}}
/* v54.4 · Quien entra por primera vez espera a que un responsable lo acepte: el código está en un cartel y cualquiera puede crear una cuenta */
function eqPend(){return cloud()&&!!(ORG.acc&&ORG.acc.pendiente)}
const EQ_ESPERA="Un responsable tiene que aceptarte en el equipo (Ajustes → Equipo y papeles). Avísale: lo hace en un momento.";
/* En Inicio, a los responsables: hay gente esperando */
function eqEsperan(){const n=cloud()&&ORG.is_admin&&ORG.acc?+ORG.acc.esperan||0:0;let b=$("#eqav");if(!n){if(b)b.remove();return}
 if(b&&+b.dataset.n===n)return;if(b)b.remove();const h=$("#pilfin")||$("#arr")||$("#kpis");if(!h)return;
 b=document.createElement("section");b.id="eqav";b.dataset.n=n;b.className="cierre org-only";b.setAttribute("aria-labelledby","eqavh");
 b.innerHTML=`<div><h2 id="eqavh">Hay quien pide entrar en el equipo</h2><p>Hasta que lo aceptes, no verá el inventario ni las entregas. Acepta solo a quien conozcas.</p></div><div class="cierreb"><button type="button" class="btn" id="eqavb">Ver quién es</button></div>`;
 h.before(b);$("#eqavb").onclick=eqAbrir}
/* v56.0.1 · Hasta que conteste el servidor, o sin conexión, vale el último papel que dijo: al abrir la app sin cobertura no se podía
   anotar en las organizaciones que piden cuenta */
{const a0=applyOrg;applyOrg=function(){const v=ORG,r=a0.apply(this,arguments);if(ORG&&!ORG.acc){const c=v&&v.code===ORG.code&&v.acc||S.get("ep_acc_"+ORG.code,null);if(c){ORG.acc=c;ORG.role=c.role||null;if(c.perms&&!ORG.perms)ORG.perms=c.perms}}return r}}
function eqRole(){return cloud()&&ORG?(ORG.role||(ORG.is_admin?"responsable":null)):null}
function eqPuedeAnotar(){if(!cloud())return true;const r=eqRole(),p=(ORG.perms&&ORG.perms.anotar)||"todos";
 if(r==="direccion")return"Tu acceso es de consulta: puedes ver el balance y los informes, pero no anotar. Un responsable puede cambiar tu papel.";
 if(p==="cuenta"&&eqPend())return EQ_ESPERA;if(p==="cuenta"&&!(ORG.acc&&ORG.acc.account))return"En esta organización hay que entrar con una cuenta para anotar: Ajustes → Responsables → Entrar.";
 if(p==="responsables"&&!ORG.is_admin)return"En esta organización solo los responsables pueden anotar.";return true}
/* Aviso en Anotar */
function eqNotaAnotar(){const p=$("#p3");if(!p)return;let n=$("#eqnota");const ok=eqPuedeAnotar();
 if(ok===true){if(n)n.remove();return}
 if(!n){n=document.createElement("p");n.id="eqnota";n.className="plnota eqnota";n.setAttribute("role","status");const h=$("#h3r");if(h)h.after(n);else p.prepend(n)}n.textContent=ok}
/* Ajustes: «Tu papel» y botón del equipo */
function eqAjustes(){const st=$("#orgst");if(!st)return;let b=$("#eqrol");
 if(!cloud()){if(b)b.remove();return}
 if(!b){b=document.createElement("div");b.id="eqrol";b.className="eqrol";st.after(b)}
 const r=eqRole(),R=EQ_ROL[r];
 b.innerHTML=`${R?`<p><span>Tu papel:</span> <b>${esc(R[0])}</b> · <small>${esc(R[1])}</small></p>`:eqPend()?`<p class="hint">${EQ_ESPERA}</p>`:`<p class="hint">Estás dentro con el código. Si entras con tu correo (más abajo, en Responsables), quedas en la lista del equipo.</p>`}${ORG.is_admin?`<button type="button" class="btn ghost" id="eqbtn">Equipo y papeles</button>`:""}`;
 const e=$("#eqbtn");if(e)e.onclick=eqAbrir}
let EQL=null;
async function eqAbrir(){if(!cloud()||!ORG.is_admin){toast("Solo un responsable puede ver el equipo");return}
 xDlg("Equipo y papeles",`<div id="eqb"><p>Cargando el equipo…</p></div>`,{wide:true});
 const {data,error}=await sb.rpc("ep_members",{p_code:ORG.code});const b=$("#eqb");if(!b)return;
 if(error){b.innerHTML=`<p class="err" role="alert">${/Could not find|PGRST202|does not exist/.test(errMsg(error))?"Falta actualizar el servidor: ejecuta supabase/v43_empresas.sql en Supabase.":esc(errMsg(error))}</p>`;return}
 EQL=data||[];eqPinta()}
function eqPinta(){const b=$("#eqb");if(!b)return;const nA=EQL.filter(m=>m.role==="responsable").length,an=(ORG.perms&&ORG.perms.anotar)||"todos";
 const f=s=>s?new Date(s).toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"}):"—";
 const PE=EQL.filter(m=>m.role==="pendiente"),EL=EQL.filter(m=>m.role!=="pendiente");if(ORG.acc)ORG.acc.esperan=PE.length;eqEsperan();
 b.innerHTML=`${PE.length?`<section class="eqpe"><h4>Piden entrar</h4><ul>${PE.map(m=>`<li><b data-noi18n>${esc(m.email)}</b><span><button type="button" class="btn" data-si="${esc(m.user_id)}" aria-label="Aceptar a ${esc(m.email)}">Aceptar</button><button type="button" class="btn ghost" data-no="${esc(m.user_id)}" aria-label="Rechazar a ${esc(m.email)}">Rechazar</button></span></li>`).join("")}</ul><p class="hint">Acepta solo a quien conozcas: verá el inventario y las entregas al gestor.</p></section>`:""}<ul class="eqroles">${Object.entries(EQ_ROL).map(([k,[n,d]])=>`<li><b>${esc(n)}</b> <span>${esc(d)}</span></li>`).join("")}</ul>
 <div class="gimpw" tabindex="0" role="region" aria-label="Tabla"><table class="v9tb eqt"><caption class="vh">Personas del equipo</caption><thead><tr><th scope="col">Persona</th><th scope="col">Papel</th><th scope="col">Desde</th><th scope="col">Último acceso</th><th scope="col">Recogidas</th><th scope="col"><span class="vh">Acciones</span></th></tr></thead><tbody>
 ${EL.map((m,i)=>{const solo=m.role==="responsable"&&nA<=1;return`<tr data-i="${i}"><td>${esc(m.email)}${m.me?` <span class="tag">Tú</span>`:""}</td>
  <td><select data-u="${esc(m.user_id)}" aria-label="Papel de ${esc(m.email)}"${solo?" disabled":""}>${Object.entries(EQ_ROL).map(([k,[n]])=>`<option value="${k}"${k===m.role?" selected":""}>${esc(n)}</option>`).join("")}</select></td>
  <td>${f(m.since)}</td><td>${f(m.last_seen)}</td><td>${m.records||0}</td><td>${solo?"":`<button type="button" class="lnk eqfuera" data-u="${esc(m.user_id)}">Sacar del equipo</button>`}</td></tr>`}).join("")||`<tr><td colspan="6">Aún no ha entrado nadie con su cuenta.</td></tr>`}</tbody></table></div>
 <p class="hint">Para sumar a alguien: comparte el enlace o el QR de la organización (Ajustes → Invita a tu equipo). Cuando entre con su correo, aparece aquí para que lo aceptes.</p>
 <p class="hint">Si alguien deja la empresa, sácalo del equipo y cambia el código: con el de ahora podría volver a entrar. Los demás tendrán que entrar con el nuevo, y los QR de los contenedores hay que imprimirlos otra vez.</p>
 <button type="button" class="btn ghost" id="eqcod">Cambiar el código</button>
 <div class="field"><label for="eqan">Quién puede anotar recogidas</label><select id="eqan">${EQ_ANOTAR.map(([k,l])=>`<option value="${k}"${k===an?" selected":""}>${esc(l)}</option>`).join("")}</select></div>
 <p class="hint">«Solo quien entra con su cuenta» deja de aceptar recogidas anotadas solo con el código: cada recogida queda a nombre de alguien.</p>`;
 $$("#eqb select[data-u]").forEach(s=>s.onchange=()=>eqSet(s.dataset.u,s.value));
 $$("#eqb [data-si]").forEach(b=>b.onclick=()=>{b.disabled=true;eqSet(b.dataset.si,"empleado")});$$("#eqb [data-no]").forEach(b=>b.onclick=()=>{b.disabled=true;eqSet(b.dataset.no,"fuera")});
 $$("#eqb .eqfuera").forEach(x=>x.onclick=()=>{const m=EQL.find(y=>y.user_id===x.dataset.u);if(!m)return;
  if(x.dataset.ok!=="1"){x.dataset.ok="1";x.textContent="¿Seguro? Toca otra vez";setTimeout(()=>{if(x.isConnected){x.dataset.ok="";x.textContent="Sacar del equipo"}},4000);return}eqSet(m.user_id,"fuera")});
 /* v54 · el código nuevo, también sin el panel de administración */
 $("#eqcod").onclick=async()=>{const b=$("#eqcod");if(b.dataset.ok!=="1"){b.dataset.ok="1";b.textContent="¿Seguro? Toca otra vez";setTimeout(()=>{if(b.isConnected){b.dataset.ok="";b.textContent="Cambiar el código"}},4000);return}
  b.disabled=true;await flush();if(Q().some(q=>q.code===ORG.code)){toast("Hay recogidas sin enviar: prueba cuando haya conexión");b.disabled=false;return}
  const v=ORG.code,{data,error}=await sb.rpc("ep_admin_rotate",{p_code:v,p_which:"code"});if(error){toast(errMsg(error));b.disabled=false;return}
  S.set("ep_upl_"+data.code,S.get("ep_upl_"+v,0));S.set("ep_orgc_"+data.code,Object.assign({},data,{admin_code:null}));S.set("ep_org",data.code);try{sessionStorage.setItem("ep_lista",data.code)}catch(e){}obDone("org:"+data.code)};
 $("#eqan").onchange=async e=>{const p=Object.assign({anotar:"todos",inventario:"todos",mapa:"todos"},ORG.perms||{},{anotar:e.target.value});
  const {data,error}=await sb.rpc("ep_admin_perms",{p_code:ORG.code,p_perms:p});if(error){toast(errMsg(error));e.target.value=an;return}
  if(data&&data.perms)ORG.perms=data.perms;else ORG.perms=p;toast("✓ Permiso guardado");eqNotaAnotar()}}
async function eqSet(uid,role){const {data,error}=await sb.rpc("ep_member_set",{p_code:ORG.code,p_user:uid,p_role:role});
 if(error){toast(errMsg(error));eqPinta();return}EQL=data||[];eqPinta();toast(role==="fuera"?"✓ Ha salido del equipo":"✓ Papel cambiado");
 const me=EQL.find(m=>m.me);if(me&&me.role!=="responsable"){connect(ORG.code,true)}}
/* Enganches */
{const w0=wRender;wRender=function(){const r=w0.apply(this,arguments);try{eqEsperan()}catch(e){}return r}}
{const c0=connect;connect=async function(){const r=await c0.apply(this,arguments);try{if(cloud()){await eqAccess();eqAjustes();eqNotaAnotar();eqEsperan();if(typeof planServidor==="function")planServidor()}}catch(e){}return r}}
{const o0=orgUI;orgUI=async function(){const r=await o0.apply(this,arguments);try{eqAjustes()}catch(e){}return r}}
{const l0=leaveOrg;leaveOrg=function(){const r=l0.apply(this,arguments);try{eqAjustes();eqNotaAnotar()}catch(e){}return r}}
{const a0=addRec;addRec=function(it){const ok=eqPuedeAnotar();if(ok!==true){toast(ok);eqNotaAnotar();return}return a0.apply(this,arguments)}}
{const g0=go;go=function(){const r=g0.apply(this,arguments);try{eqNotaAnotar()}catch(e){}return r}}
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(cloud()&&ORG.is_admin)A.push(["Equipo y papeles","equipo papeles roles usuarios personas permisos empleado direccion responsable invitar",eqAbrir]);return A}}
