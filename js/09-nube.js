/* ---------- Datos compartidos (Supabase) ---------- */
let sb=null,ORG=null,syncOff=false,pulling=null;
/* v50 · Al arrancar se espera a que estén cargados todos los scripts: los de después añaden a connect() el papel de la
   persona, las entregas compartidas y la oferta de subir lo anotado antes */
const conecta=(c,q)=>document.readyState==="loading"?new Promise(r=>document.addEventListener("DOMContentLoaded",()=>r(connect(c,q)),{once:true})):connect(c,q);
/* Lo que trae el enlace de un correo de la cuenta (confirmar, contraseña nueva o caducado): supabase-js lo borra al leerlo */
const CU_HASH=location.hash;
const cloud=()=>!!(sb&&ORG);
const sbCfg=()=>({url:SB_URL,key:SB_KEY});/* v54 · ya no se puede apuntar la app a otro servidor */
const Q=()=>S.get("ep_q",[]),setQ=q=>S.set("ep_q",q);
const saveLocal=()=>{if(!cloud())S.set("ep_recs",recs)};
/* v50 · Los errores de la cuenta llegan del servidor en inglés: se explican en castellano */
const ERR_ES=[[/email_address_not_authorized|email.{0,80}not authorized/i,"Ahora mismo no podemos mandar el correo de confirmación a esa dirección."],
 [/over_email_send_rate_limit|email rate limit|too many requests/i,"Se han pedido varias cuentas seguidas. Prueba dentro de una hora."],
 [/invalid login credentials/i,"El correo o la contraseña no coinciden."],
 [/email not confirmed/i,"Falta confirmar la cuenta: abre el enlace del correo que te enviamos."],
 [/already registered|already been registered/i,"Ya hay una cuenta con ese correo. Entra con su contraseña."],
 [/password should|weak_password|weak password/i,"Esa contraseña es fácil de adivinar. Prueba con otra más larga."],
 [/failed to fetch|networkerror|load failed/i,"No hay conexión con el servidor. Prueba otra vez en un momento."]];
const errMsg=e=>{if(!e)return"Error desconocido";const t=(e.code||"")+" "+(e.message||e.error_description||""),x=ERR_ES.find(r=>r[0].test(t));return x?x[1]:e.message||e.error_description||"Error desconocido"};
const isNet=e=>!e||!e.code||/fetch|network|Failed/i.test(e.message||"");
function sbInit(){const c=sbCfg();sb=null;try{if(c.url&&c.key&&window.supabase)sb=supabase.createClient(c.url,c.key,{auth:{persistSession:true,storageKey:"ep_auth"}})}catch(e){sb=null}
 /* v50 · Al abrir la app y cada vez que se vuelve a ella, el servidor avisa de la sesión varias veces: solo se conecta de nuevo si la
    persona ha cambiado o si no había conexión. Antes se pedía todo tres veces, y en un móvil con mala cobertura se notaba */
 let ses=null;if(sb)sb.auth.onAuthStateChange((ev,s)=>{const u=s&&s.user?s.user.id:"",ya=ses===null||u===ses;/* el primer aviso es el del arranque, que ya conecta por su cuenta */ses=u;if(!ya&&ORG){ORG.acc=null;ORG.role=null;S.set("ep_acc_"+ORG.code,null)}setTimeout(()=>{if(ORG&&(!ya||syncOff))conecta(ORG.code,true);else orgUI()},0)})}
function brandUI(){const nm=(cloud()?ORG.name:CFG.nombre)||"",t=CFG.tag||nm;$$(".brand .tg").forEach(e=>{e.textContent=t;e.title=nm;e.style.display=t?"":"none"});$$(".brand .olg").forEach(e=>e.remove());if(CFG.logo)$$(".brand").forEach(b=>{const i=new Image();i.className="olg";i.src=CFG.logo;i.alt=nm?"Logo de "+nm:"Logo";b.insertBefore(i,b.querySelector(".tg"))})}
function relabel(){brandUI();$("#rcl").textContent="3. "+GL;$("#igrL").textContent=GL;$("#invn").textContent=INV.length?"("+INV.length+")":"";$("#lgh").textContent="Liga de "+GP.toLowerCase();$("#stcl").textContent=GP;;
 $("#rfoot").textContent=cloud()?"Los registros se comparten con "+ORG.name+" (código "+ORG.code+"). No se recogen datos personales.":"Los registros se guardan en este dispositivo. No se recogen datos personales.";
 const sy=$("#sync");sy.hidden=!cloud();if(cloud()){$("#synct").textContent=(syncOff?"Sin conexión · ":"")+ORG.name;sy.classList.toggle("off",syncOff);sy.title=syncOff?"Sin conexión: los registros se enviarán al volver":"Conectado a "+ORG.name}}
function refreshViews(){relabel();home();rsum();if(curTab===3){panel();if($("#p4").dataset.v==="inf")rep()}}
function applyOrg(o){ORG=o;CLASES=o.groups.slice();ZONAS=o.zones.slice();GL=o.group_label;GP=o.group_plural;meta.centro=o.name;meta.autores=o.authors||"";
 S.set("ep_org",o.code);S.set("ep_orgc_"+o.code,Object.assign({},o,{admin_code:null}));buildRegSegs();invForm();relabel();
 const tp={centro:"edu",empresa:"emp",oficina:"emp",otro:"otr"}[o.kind]||"edu";
 if(!$("#ql").hidden){const g=$("#qg"),v=g.value;g.innerHTML=`<option value="">Elige…</option>`+CLASES.map(c=>`<option${c===v?" selected":""}>${esc(c)}</option>`).join("");$("#qgl").textContent=GL}
 if(!S.get("ep_cfg",null)&&tp!==CFG.tp){const c=defCfg(tp);c.nombre=o.name;S.set("ep_cfg",c);try{sessionStorage.setItem("ep_skip","1")}catch(e){}location.reload()}}
function leaveOrg(){ORG=null;CNXFIN=CNX;INVOLD=false;S.set("ep_org","");INV=S.get("ep_inv",[]);if(!Array.isArray(INV))INV=[];INVNO="";CLASES=CLASES0.slice();ZONAS=ZONAS0.slice();GL=CFG.gL;GP=cap(CFG.gP);invForm();
 {const r=S.get("ep_recs",[]),m=S.get("ep_meta",{centro:"",autores:""});recs=recsOk(r);meta.centro=m.centro||"";meta.autores=m.autores||""}buildRegSegs();refreshViews();orgUI()}
const toRec=r=>({id:"q"+r.cid,cid:r.cid,ts:r.ts,clase:r.clase,zona:r.zona,tipo:r.tipo,kg:r.kg,reuse:r.reuse,est:!!r.est,pend:1});
/* v50 · Si dos intentos van a la vez, el fallo del viejo no puede tapar la conexión buena del nuevo (con mala cobertura
   la app se quedaba en «Sin conexión» y olvidaba el papel de la persona) */
/* v54 · y si se sale mientras se estaba conectando, esa conexión ya no vuelve a meter en la organización */
let CNX=0,CNXOK=0,CNXFIN=0;
async function connect(code,quiet){code=String(code||"").trim().toUpperCase();if(!code)return;
 if(!sb){if(!quiet)toast("Falta la conexión con el servidor (Ajustes → Conexión)");return}
 const n=++CNX,{data,error}=await sb.rpc("ep_org",{p_code:code});
 if(n<=CNXFIN||error&&n<CNXOK)return;if(!error)CNXOK=Math.max(CNXOK,n);
 if(error){/* solo se sale de la organización si el servidor dice que ya no existe, no por un fallo suyo */if(isNet(error)||!/^P000[12]$/.test(error.code)){const c=S.get("ep_orgc_"+code,null);if(c){syncOff=true;applyOrg(c);recs=S.get("ep_cache_"+code,[]);refreshViews();orgUI()}if(!quiet)toast("Sin conexión con el servidor")}else{if(!quiet)toast(errMsg(error));if(ORG&&ORG.code===code)leaveOrg()}return}
 const first=!ORG||ORG.code!==code;applyOrg(data);if(wl.isConnected&&accOk())enter(true);if(first){recs=S.get("ep_cache_"+code,[]).filter(r=>!r.pend);invAdopt(code)}orgUI();await flush();await Promise.all([pull(),invSync()]);if(!quiet&&first)toast("✓ Conectado a "+data.name)}
/* v56.0.1 · Una petición que ya iba de camino trae la lista de antes de lo último que se ha guardado: se vuelve a pedir al terminar.
   Con ella, lo recién anotado desaparecía de la pantalla hasta la siguiente actualización, un minuto después */
let pullMas=null;
async function pull(){if(!cloud())return;if(pulling){if(!pullMas){const f=()=>{pullMas=null;return pull()};pullMas=pulling.then(f,f)}return pullMas}
 const n=++PULLN;pulling=(async()=>{const code=ORG.code,{data,error}=await sb.rpc("ep_records",{p_code:code});
 if(!ORG||ORG.code!==code)return;
 if(error){syncOff=isNet(error);relabel();return}syncOff=false;
 const have=new Set(data.map(r=>r.client_id)),pend=Q().concat(ENVIADAS.filter(e=>e.n>=n)).filter(q=>q.code===code&&!have.has(q.cid)).map(toRec);ENVIADAS=ENVIADAS.filter(e=>e.n>=n);
 recs=pend.concat(data.filter(r=>T[r.tipo]).map(r=>({id:r.id,cid:r.client_id,ts:Date.parse(r.ts),clase:r.grp,zona:r.zona,tipo:r.tipo,kg:Number(r.kg),reuse:!!r.reuse,est:!!r.est})));
 S.set("ep_cache_"+code,recs);refreshViews()})();try{await pulling}finally{pulling=null}}
/* v56.0.1 · Solo se descarta lo que el servidor rechaza por lo que lleva dentro (una zona que ya no existe, sin permiso…). Antes
   también se tiraba la recogida cuando el servidor fallaba un momento */
const noVale=e=>!!e&&/^(22|23|42501$|P000)/.test(e.code||"");
/* Lo que se envía mientras llega la lista no viene en ella: se conserva hasta la siguiente */
let PULLN=0,ENVIADAS=[],RECHAZA=new Set(),ENVIA="";
let flushing=null;
/* v56.0.1 · Quien anota mientras ya se está enviando espera a ese envío, que sigue hasta vaciar la cola. Antes la segunda recogida
   se quedaba sin enviar un minuto y decía que no había conexión */
function flush(){if(!sb)return Promise.resolve();if(flushing)return flushing;
 return flushing=(async()=>{await null;const vistas=new Set();let it,mal=0;try{while(it=Q().find(x=>!vistas.has(x.cid))){vistas.add(it.cid);ENVIA=it.cid;
 const {error}=await sb.rpc("ep_add",{p_code:it.code,p_client_id:it.cid,p_ts:new Date(it.ts).toISOString(),p_grp:it.clase,p_zona:it.zona,p_tipo:it.tipo,p_kg:it.kg,p_reuse:!!it.reuse,p_est:!!it.est});
 if(error&&isNet(error)){syncOff=true;relabel();break}
 /* v54 · sin plan no se guarda, pero tampoco se tira: se queda en la cola por si lo contratan */
 if(error&&error.code==="PT402"){if(!flush.av){flush.av=1;toast(errMsg(error))}continue}
 /* v54.2 · demasiadas en una hora: esperan en el móvil y salen solas, no se pierden */
 if(error&&error.code==="54000"){if(!flush.mu){flush.mu=1;toast("Hay muchas recogidas seguidas: las que faltan se enviarán solas dentro de un rato")}break}
 if(error&&!noVale(error)){if(++mal>2)break;continue}
 if(error){RECHAZA.add(it.cid);toast("No se pudo guardar un registro: "+errMsg(error))}else ENVIADAS.push(Object.assign({},it,{n:PULLN}));
 setQ(Q().filter(x=>x.cid!==it.cid))}}finally{flushing=null;ENVIA=""}})()}
/* Una recogida que aún no tiene número del servidor puede estar en la cola, saliendo ahora mismo o ya enviada. Si no ha salido, la
   quita de la cola y devuelve null; si ha salido, devuelve el registro ya guardado para que se borre allí */
async function deCola(cid){while(ENVIA===cid)await new Promise(o=>setTimeout(o,50));
 if(Q().some(x=>x.cid===cid)){setQ(Q().filter(x=>x.cid!==cid));return null}
 if(ENVIADAS.some(x=>x.cid===cid))await pull();return recs.find(r=>r.cid===cid&&String(r.id)[0]!=="q")||null}
async function cloudAdd(it){const cid="c"+Date.now().toString(36)+Math.random().toString(36).slice(2,8),q=Object.assign({},it,{cid,code:ORG.code});
 setQ(Q().concat([q]));recs.unshift(toRec(q));rsum();
 await flush();const sent=!Q().some(x=>x.cid===cid);
 /* si el servidor no la admite, ya se ha dicho por qué */
 if(RECHAZA.delete(cid)){if(typeof enfHide==="function")enfHide()}
 else if(!(typeof enfNube==="function"&&enfNube(sent)))toast(sent?"✓ Guardado para todos: "+fmt(it.kg)+" kg de "+T[it.tipo].n.toLowerCase():"Guardado en el dispositivo; se enviará al volver la conexión");pull()}
function addRec(it){if(cloud()){cloudAdd(it);return}recs.unshift(it);saveLocal()}
async function delRec(id){if(!cloud()){if(!(await askPin("Escribe el PIN para borrar el registro.")))return;recs=recs.filter(r=>String(r.id)!==id);saveLocal();panel();toast("Registro borrado");return}
 /* v56.0.1 · lo que no ha salido del móvil lo quita cualquiera (el botón «Deshacer» se ofrecía y no hacía nada); y si se estaba
    enviando, se borra también en el servidor: antes volvía a aparecer */
 let n=id;if(id[0]==="q"){const r=await deCola(id.slice(1));if(!r){recs=recs.filter(x=>x.id!==id);panel();toast("Registro borrado");return}n=r.id}
 if(!ORG.is_admin){toast("Solo un responsable puede borrar registros");return}
 const {error}=await sb.rpc("ep_delete",{p_id:n});if(error){toast(errMsg(error));return}
 recs=recs.filter(r=>r.id!==id&&r.id!==n);panel();toast("Registro borrado");pull()}
const OPRE={centro:["Clase","Clases",CLASES0,ZONAS0],empresa:["Departamento","Departamentos",["Dirección","Administración","Informática","Comercial","Producción","Recepción"],["Oficinas","Sala de reuniones","Office y cocina","Recepción","Almacén","Zona de impresoras"]],oficina:["Equipo","Equipos",["Equipo 1","Equipo 2","Equipo 3","Recepción"],["Planta baja","Primera planta","Sala de reuniones","Office y cocina","Zona de impresoras"]],otro:["Grupo","Grupos",["Grupo 1","Grupo 2","Grupo 3"],["Zona 1","Zona 2","Zona 3"]]};
let OK="centro";
const olines=t=>t.split("\n").map(x=>x.trim()).filter(Boolean);
function fillOrgForm(o,create){OK=o.kind||"centro";$("#on").value=o.name||"";$("#ogl").value=o.group_label;$("#ogp").value=o.group_plural;$("#og").value=o.groups.join("\n");$("#oz").value=o.zones.join("\n");$("#oa").value=o.authors||"";
 seg("#okd",[["centro","Centro educativo"],["empresa","Empresa"],["oficina","Oficina"],["otro","Otro"]],OK,v=>{OK=v;if(create){const p=OPRE[v];$("#ogl").value=p[0];$("#ogp").value=p[1];$("#og").value=p[2].join("\n");$("#oz").value=p[3].join("\n")}})}
function readOrgForm(){return{name:$("#on").value.trim(),kind:OK,group_label:$("#ogl").value.trim()||"Grupo",group_plural:$("#ogp").value.trim()||"Grupos",groups:olines($("#og").value),zones:olines($("#oz").value),goal:cloud()&&Number(ORG.goal)||60,authors:$("#oa").value.trim()}}
async function saveOrg(o){const {data,error}=await sb.rpc("ep_update_org",{p_code:ORG.code,p_name:o.name,p_kind:o.kind,p_group_label:o.group_label,p_group_plural:o.group_plural,p_groups:o.groups,p_zones:o.zones,p_goal:o.goal,p_authors:o.authors});
 if(error){toast(errMsg(error));return false}applyOrg(data);refreshViews();orgUI();toast("✓ Configuración guardada");return true}
async function orgUI(){const u=sb?(await sb.auth.getSession()).data.session:null,user=u&&u.user;
 $("#orgst").textContent=!sb?"Ahora los datos solo se guardan en este dispositivo. Para compartirlos, añade la conexión con el servidor.":cloud()?"Conectado a «"+ORG.name+"» · código "+ORG.code+(ORG.is_admin?" · eres responsable":""):"Ahora los datos solo se guardan en este dispositivo. Escribe el código para compartirlos.";
 $("#orgjoin").hidden=!sb||cloud();$("#orgin").hidden=!cloud();$("#adm").hidden=!sb;
 $("#admout").hidden=!!user;$("#admin").hidden=!user;if(!user)return;
 $("#admwho").textContent="Sesión iniciada: "+user.email;$("#admpanel").href="admin.html"+(cloud()&&ORG.is_admin?"?org="+ORG.code:"");$("#admpanel").hidden=!(cloud()&&ORG.is_admin);
 if(cloud()){const u=(defBase()||location.href.split("?")[0])+"?org="+ORG.code;try{$("#oiqr").innerHTML=qrSVG(u,"M")}catch(e){}$("#oicp").onclick=async()=>{try{await navigator.clipboard.writeText(u);toast("✓ Enlace copiado")}catch(e){prompt("Copia este enlace:",u)}}}
  const isA=cloud()&&ORG.is_admin;$("#admjoin").hidden=!cloud()||isA;$("#admcfg").hidden=cloud()&&!isA;
 $("#admh").textContent=isA?"Configuración de «"+ORG.name+"»":"Crear una organización nueva";$("#osv").textContent=isA?"Guardar cambios":"Crear organización";
 if(!$("#admcfg").hidden&&!$("#admcfg").contains(document.activeElement))fillOrgForm(isA?ORG:{kind:{edu:"centro",emp:"empresa",otr:"otro"}[CFG.tp]||"centro",name:"",group_label:GL,group_plural:GP,groups:CLASES0,zones:ZONAS0,name:CFG.nombre,authors:""},!isA);
 $("#ocodes").hidden=!isA;if(isA)$("#ocodes").innerHTML="Código para todos: "+esc(ORG.code)+"<br>Código de responsable: "+esc(ORG.admin_code||"")}
$("#ocb").onclick=()=>connect($("#oc").value);$("#oc").addEventListener("keydown",e=>{if(e.key==="Enter")connect($("#oc").value)});
$("#olv").onclick=leaveOrg;$("#sync").onclick=()=>{openSheet();setTimeout(()=>$("#orgsec").scrollIntoView({block:"start"}),50)};
async function auth(signUp){const email=$("#ae").value.trim(),password=$("#ap").value;if(!email||password.length<8){toast("Escribe el email y una contraseña de 8 caracteres o más");return}
 const {data,error}=signUp?await sb.auth.signUp({email,password,options:{emailRedirectTo:defBase()||undefined}}):await sb.auth.signInWithPassword({email,password});
 if(error){toast(errMsg(error));return}$("#ap").value="";if(signUp&&!data.session)toast("Revisa tu correo para confirmar la cuenta y luego entra");else toast("✓ Sesión iniciada")}
$("#ali").onclick=()=>auth(false);$("#asu").onclick=()=>auth(true);
$("#alo").onclick=async()=>{await sb.auth.signOut();toast("Sesión cerrada")};
$("#aaj").onclick=async()=>{const {data,error}=await sb.rpc("ep_join_admin",{p_code:ORG.code,p_admin_code:$("#aac").value});if(error){toast(errMsg(error));return}applyOrg(data);refreshViews();orgUI();toast("✓ Ya eres responsable")};
$("#osv").onclick=async()=>{const o=readOrgForm();if(!o.name||!o.groups.length||!o.zones.length){toast("Pon un nombre, al menos un grupo y una zona");return}
 if(cloud()&&ORG.is_admin){await saveOrg(o);return}
 /* v54 · crear una pide los datos de la empresa: se hace en el alta */
 closeSheet();openOnb();$("#obn").value=o.name;obGo(2)};
window.addEventListener("online",()=>{if(cloud())flush().then(pull).then(invSync)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&cloud())flush().then(pull).then(invSync)});
setInterval(()=>{if(!document.hidden&&cloud())flush().then(pull).then(invSync)},60000);

/* ---------- Inventario de equipos en la nube ----------
   Con organización compartida, cada equipo es una fila de «devices» (ep_inv_put / ep_inv_list / ep_inv_del).
   Los cambios van a una cola (ep_invq) y se envían al haber conexión; ep_invc_CÓDIGO guarda la última copia.
   La primera vez que un dispositivo entra en una organización, sube los equipos que tenía guardados solo en él. */
/* Si el servidor aún no tiene las funciones del inventario (SQL anterior a v6), se sigue usando el inventario del dispositivo. */
let INVOLD=false;const invCloud=()=>cloud()&&!INVOLD,oldSrv=e=>!!e&&(e.code==="PGRST202"||/Could not find the function/i.test(e.message||""));
const IQ=()=>{const q=S.get("ep_invq",[]);return Array.isArray(q)?q:[]},setIQ=q=>S.set("ep_invq",q);
function invQueue(op,it){const code=ORG.code;setIQ(IQ().filter(q=>!(q.code===code&&q.cid===it.id)).concat([{code,cid:it.id,op,data:op==="put"?JSON.parse(JSON.stringify(it)):null}]));S.set("ep_invc_"+code,INV);invFlush()}
function invSave(it){if(invCloud())invQueue("put",it);else S.set("ep_inv",INV)}
function invRemove(it){if(invCloud())invQueue("del",it);else S.set("ep_inv",INV)}
function invAdopt(code){INV=S.get("ep_invc_"+code,[]);if(!Array.isArray(INV))INV=[];INVNO="";
 const up=S.get("ep_inv_up",{})||{},loc=S.get("ep_inv",[]);
 if(!up[code]&&Array.isArray(loc)&&loc.length){const have=new Set(INV.map(i=>i.id));const add=loc.filter(i=>i&&i.id&&!have.has(i.id));
  setIQ(IQ().concat(add.map(i=>({code,cid:i.id,op:"put",data:i}))));INV=add.concat(INV);up[code]=1;S.set("ep_inv_up",up);if(add.length)toast("Subiendo "+add.length+" equipo"+(add.length===1?"":"s")+" de este dispositivo al inventario compartido")}
 else if(!up[code]){up[code]=1;S.set("ep_inv_up",up)}}
let invFlushing=null;
/* v56.0.1 · Igual que las recogidas: si el equipo vuelve a cambiar mientras se envía, ese cambio también sale, y un fallo pasajero no lo tira */
function invFlush(){if(!sb||INVOLD)return Promise.resolve();if(invFlushing)return invFlushing;
 return invFlushing=(async()=>{await null;const vistas=new Set(),cl=x=>JSON.stringify([x.code,x.cid,x.op,x.data]);let q,mal=0;try{while(q=IQ().find(x=>!vistas.has(cl(x)))){const k=cl(q);vistas.add(k);
 const {error}=q.op==="del"?await sb.rpc("ep_inv_del",{p_code:q.code,p_client_id:q.cid}):await sb.rpc("ep_inv_put",{p_code:q.code,p_client_id:q.cid,p_data:q.data});
 if(error&&(isNet(error)||oldSrv(error)))break;
 if(error&&error.code==="PT402")continue;
 if(error&&!noVale(error)){if(++mal>2)break;continue}
 if(error)toast("Inventario: "+errMsg(error));
 setIQ(IQ().filter(x=>cl(x)!==k))}}finally{invFlushing=null}})()}
async function invPull(){if(!cloud())return;const code=ORG.code,{data,error}=await sb.rpc("ep_inv_list",{p_code:code});if(!ORG||ORG.code!==code)return;
 if(error&&oldSrv(error)){INVOLD=true;{const up=S.get("ep_inv_up",{})||{};delete up[code];S.set("ep_inv_up",up);setIQ(IQ().filter(q=>q.code!==code))}INVNO="";INV=S.get("ep_inv",[]);if(!Array.isArray(INV))INV=[];invRefresh();return}
 if(error){if(!isNet(error)){INV=[];INVNO=errMsg(error);const r=(ORG.perms&&ORG.perms.inventario)==="responsables";if(error.code==="42501"&&!r&&!ORG.is_admin){const{data:u}=await sb.auth.getSession();INVNO=u&&u.session?EQ_ESPERA:INVCTA}}invRefresh();return}
 INVNO="";let L=(Array.isArray(data)?data:[]).filter(d=>d&&d.id);IQ().filter(q=>q.code===code).forEach(q=>{L=L.filter(x=>x.id!==q.cid);if(q.op==="put"&&q.data)L.unshift(q.data)});
 INV=L;S.set("ep_invc_"+code,INV);invRefresh()}
async function invSync(){if(!cloud()||INVOLD)return;await invFlush();await invPull()}
function invRefresh(){try{$("#ifoot").textContent=(invCloud()?"El inventario se comparte con "+ORG.name+" y queda registro de cada cambio.":"El inventario se guarda en este dispositivo.")+" Los equipos con datos no pueden salir sin borrado registrado.";$("#invn").textContent=INV.length?"("+INV.length+")":"";if(!$("#p2").hidden&&$("#p2 [data-ev=\"inv\"]")&&!$("#p2 [data-ev=\"inv\"]").hidden)invRender();if(typeof wRender==="function"&&curTab===0)wRender()}catch(e){}}
