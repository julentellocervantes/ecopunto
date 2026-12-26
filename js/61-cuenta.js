/* =====================================================================
   v50 · La cuenta, de principio a fin

   1. Confirmar el correo crea la organización. Al pedir la cuenta, la organización que se estaba
      dando de alta viaja con ella (user_metadata.alta): da igual en qué dispositivo se abra el enlace.
      Antes había que volver, entrar en Ajustes › Responsables y escribirlo todo otra vez.
   2. «Ya tenemos cuenta» en la bienvenida, y «Entrar» en la web (?entrar=1): con el código del
      equipo, sin cuenta, o como responsable. Quien entra como responsable llega a su organización.
   3. Contraseña olvidada: enlace al correo y contraseña nueva.
   4. Con la organización recién creada, lo siguiente es el equipo: código, enlace y QR a la vista.

   Los correos salen de Supabase: docs/correo-cuentas.md explica cómo ponerlo en marcha.
   ===================================================================== */
SPK.add("ep_alta");
let CU_YA=false;
const cuKind=k=>({centro:"edu",empresa:"emp",oficina:"emp"}[k]||"otr");

/* Deja la organización puesta en este dispositivo: en el espacio actual si está libre, o en uno nuevo */
const cuMas=x=>x&&typeof x==="object"&&SECT[x.sec]?{cfg:{sec:x.sec,neg:NEG[x.neg]?x.neg:"",ex:(x.ex||[]).filter(k=>EXTRA.includes(k)),off:(x.off||[]).filter(k=>T[k])},
 biz:Object.assign({},BIZ0,x.pers>0?{pers:+x.pers}:{},x.q?{aud:{q:x.q}}:{},x.nsed>1?{nsed:+x.nsed}:{})}:null;
function cuPon(o,modo,x){const mas=cuMas(x),libre=SP.id!=="demo"&&!S.get("ep_org","")&&(S.get("ep_alta",null)||!S.get("ep_cfg",null)||CFG.nombre===o.name);
 /* ep_nueva: antes que el equipo, los contenedores (80-etiquetas). Se apunta aquí porque al llegar por el correo la respuesta puede venir antes que ese archivo */
 if(modo==="org")try{sessionStorage.setItem("ep_lista",o.code);sessionStorage.setItem("ep_nueva",o.code)}catch(e){}
 if(!libre){spEntra(o,null,modo,mas);return}
 S.set("ep_seen",1);S.set("ep_alta",null);S.set("ep_org",o.code);S.set("ep_orgc_"+o.code,Object.assign({},o,{admin_code:null}));
 const r=S.get("ep_recs",[]);if(Array.isArray(r))S.set("ep_recs",r.filter(x=>String(x.id)[0]!=="s"));
 if(!S.get("ep_cfg",null)){const c=defCfg(cuKind(o.kind));c.nombre=o.name;if(mas){Object.assign(c,mas.cfg);S.set("ep_biz",mas.biz)}S.set("ep_cfg",c);S.set("ep_meta",{centro:o.name,autores:""})}
 obDone(modo+":"+o.code)}
async function cuOrg(code){const {data,error}=await sb.rpc("ep_org",{p_code:code});if(error)throw error;return data}

/* ---------- 1. Del correo de confirmación a la organización ---------- */
/* Con la app abierta en dos pestañas, las dos ven la sesión nueva a la vez: solo una crea la organización */
const cuTurno=f=>navigator.locks&&navigator.locks.request?navigator.locks.request("ep-alta",f):f();
async function cuSigue(u){const a=u&&u.user_metadata&&u.user_metadata.alta;if(CU_YA||!a||!a.p_name||!Array.isArray(a.p_groups))return false;CU_YA=true;
 try{return await cuTurno(async()=>{
  const m=await sb.rpc("ep_my_orgs");if(m.error)throw m.error;
  const ya=(m.data||[]).find(o=>o.name===a.p_name),{x,...datos}=a;let o;
  if(ya)o=await cuOrg(ya.code);else{const r=await sb.rpc("ep_create_org",datos);if(r.error)throw r.error;o=r.data}
  try{await sb.auth.updateUser({data:{alta:null}})}catch(e){}
  if(!ya||S.get("ep_alta",null)||!ORG)cuPon(o,"org",x);return true})}
 catch(e){/* v54 · si lo que falla son los datos, se dice y se corrigen */if(/^(22023|PT409)$/.test(e.code||"")){try{await sb.auth.updateUser({data:{alta:null}})}catch(x){}S.set("ep_alta",null);/* la respuesta puede llegar antes que el último archivo */if(document.readyState==="loading")await new Promise(r=>document.addEventListener("DOMContentLoaded",r,{once:true}));altaMal(e,a);return false}
  CU_YA=false;toast(errMsg(e));return false}}
/* El enlace del correo puede llegar caducado o ya usado: se dice y se ofrece otro */
const cuMal=/[#&]error(_code)?=/.test(CU_HASH),cuRec=/[#&]type=recovery/.test(CU_HASH);
if(sb)sb.auth.onAuthStateChange((ev,s)=>{if(s&&s.user&&!cuRec)setTimeout(()=>cuSigue(s.user),0)});
if(cuMal)setTimeout(()=>{try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}enter();cuEntrar({aviso:"Ese enlace ha caducado o ya se usó. Entra con tu contraseña y, si falta confirmar la cuenta, te enviamos otro."})},calm?0:400);

/* En Inicio, mientras falte confirmar el correo */
function cuAviso(){let b=$("#cuav");const p=S.get("ep_alta",null),ok=p&&p.e&&!cloud()&&(Date.now()-new Date(p.f))/DAY<15;
 if(!ok){if(b)b.remove();return}if(b)return;const h=$("#pilfin")||$("#arr")||$("#kpis");if(!h)return;
 b=document.createElement("section");b.id="cuav";b.className="cierre org-only";b.setAttribute("aria-labelledby","cuavh");
 b.innerHTML=`<div><h2 id="cuavh">Falta confirmar el correo</h2><p><span>Abre el enlace que enviamos a</span> <b data-noi18n>${esc(p.e)}</b><span>. Al pulsarlo, la organización se crea sola y podrás invitar al equipo.</span></p></div>
 <div class="cierreb"><button type="button" class="btn" id="cuavya">Ya lo he confirmado</button><button type="button" class="btn ghost" id="cuavot">Enviar otra vez</button><button type="button" class="x" id="cuavx" aria-label="Cerrar este aviso">×</button></div>`;
 h.before(b);$("#cuavya").onclick=()=>cuEntrar({correo:p.e});$("#cuavx").onclick=()=>{S.set("ep_alta",null);b.remove()};
 $("#cuavot").onclick=()=>cuReenvia(p.e,$("#cuavot"))}
async function cuReenvia(m,b){b.disabled=true;const {error}=await sb.auth.resend({type:"signup",email:m,options:{emailRedirectTo:defBase()||undefined}});b.disabled=false;toast(error?errMsg(error):"✓ Correo enviado otra vez")}
{const w0=wRender;wRender=function(){const r=w0.apply(this,arguments);try{cuAviso()}catch(e){}return r}}

/* ---------- 2. Entrar ---------- */
function cuEntrar(o){o=o||{};if(!sb){toast("Esta copia de la app no tiene servidor para compartir datos");return}
 const cta=!!(o.correo||o.cta),d=xDlg(cta?"Entrar con tu cuenta":"Entrar en vuestra organización",`${o.aviso?`<p class="cpdw" role="status">${esc(o.aviso)}</p>`:""}
 ${cta?"":`<form id="cuf1" class="cuf" novalidate><h4>Con el código del equipo</h4><p class="wsub">Os lo da quien lleva EcoPunto en la empresa. Para anotar no hace falta cuenta.</p>
 <div class="spj cuj"><input id="cuc" type="text" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Ejemplo: K7P3QXMD" aria-label="Código de la organización"><button class="btn" id="cucb">Entrar</button></div><p class="err" id="cuce" role="alert"></p></form>`}
 <form id="cuf2" class="cuf" novalidate>${cta?"":"<h4>Con tu cuenta</h4>"}
 <div class="field"><label for="cue">Correo</label><input id="cue" type="email" maxlength="120" autocomplete="username" value="${esc(o.correo||"")}"></div>
 <div class="field"><label for="cup">Contraseña</label><input id="cup" type="password" autocomplete="current-password"></div>
 <p class="err" id="cuer" role="alert"></p><button class="btn" id="cub">Entrar</button><button type="button" class="lnk" id="cuo">He olvidado la contraseña</button></form>`,{focus:o.correo?"#cup":cta||o.aviso?"#cue":"#cuc"});
 if(!cta)$("#cuf1").onsubmit=async e=>{e.preventDefault();const c=$("#cuc").value.trim().toUpperCase(),er=$("#cuce");er.textContent="";if(!c){er.textContent="Escribe el código.";$("#cuc").focus();return}
  const b=$("#cucb");b.disabled=true;try{cuPon(await cuOrg(c),"join")}catch(x){er.textContent=errMsg(x);b.disabled=false;$("#cuc").select()}};
 $("#cuf2").onsubmit=async e=>{e.preventDefault();const m=$("#cue").value.trim(),p=$("#cup").value,er=$("#cuer");er.textContent="";
  if(!/^\S+@\S+\.\S+$/.test(m)||!p){er.textContent=!p&&/@/.test(m)?"Escribe la contraseña.":"Escribe un correo válido.";(!p&&/@/.test(m)?$("#cup"):$("#cue")).focus();return}
  const b=$("#cub");b.disabled=true;const {data,error}=await sb.auth.signInWithPassword({email:m,password:p});
  if(error){b.disabled=false;er.textContent=errMsg(error);$("#cup").select();
   if(/not.confirmed/i.test((error.code||"")+(error.message||""))){const x=document.createElement("button");x.type="button";x.className="lnk";x.textContent="Enviar otra vez";x.onclick=()=>cuReenvia(m,x);er.append(" ",x)}return}await cuLlega(data.user);b.disabled=false};
 $("#cuo").onclick=()=>cuOlvido($("#cue").value.trim());return d}
/* Con la sesión abierta: a su organización; si lleva varias, a elegir; si no tiene ninguna, a crearla */
async function cuLlega(u){if(u&&u.user_metadata&&u.user_metadata.alta&&u.user_metadata.alta.p_name){if(!CU_YA)await cuSigue(u);return}
 const {data,error}=await sb.rpc("ep_my_orgs");if(error){toast(errMsg(error));return}const L=data||[];
 const va=async c=>{try{cuPon(await cuOrg(c),"join")}catch(e){toast(errMsg(e))}};
 if(L.length===1){await va(L[0].code);return}
 /* v58.1 · quien es del equipo no lleva ninguna organización, pero ya está en la suya con el código: se queda en ella (o espera a que lo acepten) */
 if(!L.length&&cloud()){const r=await eqAccess();if(r&&r.account){xDlgClose(true);try{await itmSync();await invPull();refreshViews()}catch(e){}toast(eqPend()?EQ_ESPERA:"✓ Ya estás dentro con tu cuenta");return}}
 if(!L.length){xDlgClose(true);if(accOk())$("#app").inert=false;toast("Esa cuenta aún no tiene ninguna organización: créala ahora");openOnb();return}
 xDlg("¿En cuál entras?",`<div class="cul">${L.map((x,i)=>`<button type="button" class="btn ghost" data-cu="${i}" data-noi18n>${esc(x.name)}</button>`).join("")}</div>`).querySelectorAll("[data-cu]").forEach(b=>b.onclick=()=>{b.disabled=true;va(L[+b.dataset.cu].code)})}

/* ---------- 3. Contraseña olvidada ---------- */
function cuOlvido(m){xDlg("Contraseña nueva",`<form id="cuf3" novalidate><p class="wsub">Te enviamos un enlace al correo para poner otra.</p><div class="field"><label for="cuoe">Correo</label><input id="cuoe" type="email" maxlength="120" autocomplete="username" value="${esc(m||"")}"></div><p class="err" id="cuoer" role="alert"></p><button class="btn" id="cuob">Enviar el enlace</button></form>`);
 $("#cuf3").onsubmit=async e=>{e.preventDefault();const v=$("#cuoe").value.trim(),er=$("#cuoer");er.textContent="";if(!/^\S+@\S+\.\S+$/.test(v)){er.textContent="Escribe un correo válido.";$("#cuoe").focus();return}
  const b=$("#cuob");b.disabled=true;const {error}=await sb.auth.resetPasswordForEmail(v,{redirectTo:defBase()||undefined});b.disabled=false;if(error){er.textContent=errMsg(error);return}
  $("#cuf3").innerHTML=`<p role="status" tabindex="-1" id="cuok"><span>Si hay una cuenta con</span> <b data-noi18n>${esc(v)}</b><span>, en un minuto tendrá el enlace. Mira también en el correo no deseado.</span></p>`;$("#cuok").focus()}}
function cuNueva(){enter();xDlg("Pon una contraseña nueva",`<form id="cuf4" novalidate><div class="field"><label for="cunp">Contraseña (8 caracteres o más)</label><input id="cunp" type="password" autocomplete="new-password" minlength="8"></div><p class="err" id="cuner" role="alert"></p><button class="btn" id="cunb">Guardar y entrar</button></form>`);
 $("#cuf4").onsubmit=async e=>{e.preventDefault();const v=$("#cunp").value,er=$("#cuner");er.textContent="";if(v.length<8){er.textContent="Escribe 8 caracteres o más.";$("#cunp").focus();return}
  const b=$("#cunb");b.disabled=true;const {data,error}=await sb.auth.updateUser({password:v});b.disabled=false;if(error){er.textContent=errMsg(error);return}
  toast("✓ Contraseña cambiada");if(cloud()){xDlgClose();return}await cuLlega(data.user)}}
if(sb&&cuRec)sb.auth.getSession().then(({data})=>{if(data&&data.session)cuNueva();else{enter();cuEntrar({aviso:"Ese enlace ha caducado o ya se usó. Pide otro en «He olvidado la contraseña»."})}});

/* ---------- 4. Organización creada: ahora, el equipo ---------- */
function cuLista(){const url=(defBase()||location.href.split("?")[0])+"?org="+ORG.code;let qr="";try{qr=qrSVG(url,"M")}catch(e){}
 xDlg("Invita a tu equipo",`<p class="wsub">Quien entre con este código anota desde su móvil, sin cuenta ni contraseña, y todo suma en el mismo balance.</p>
 <div class="culs">${qr?`<div class="cuqr" aria-hidden="true">${qr}</div>`:""}<div><span class="lb">Código del equipo</span><b class="cucod" data-noi18n>${esc(ORG.code)}</b><span class="hint">O que escaneen este QR con la cámara.</span></div></div>
 <button type="button" class="btn" id="culi">Enviar el enlace al equipo</button><button type="button" class="btn ghost" id="cuno">Lo haré después</button>`,{onClose:()=>{CU_LISTA=false;try{upOfrece()}catch(e){}}});
 $("#culi").onclick=orInvite;$("#cuno").onclick=()=>xDlgClose()}
let CU_LISTA=false;
{let c="";try{c=sessionStorage.getItem("ep_lista")||"";if(c)sessionStorage.removeItem("ep_lista")}catch(e){}
 if(c&&sb){CU_LISTA=true;let n=0;const t=setInterval(()=>{if(document.readyState!=="loading"&&cloud()&&ORG.code===c&&!syncOff){clearInterval(t);cuLista()}else if(++n>60){clearInterval(t);CU_LISTA=false}},250)}}
/* Subir lo anotado en este dispositivo se ofrece después, no encima */
{const u0=upOfrece;upOfrece=function(){if(CU_LISTA)return;return u0.apply(this,arguments)}}

/* ---------- 5. Un equipo, los mismos datos ---------- */
/* A qué se dedica la organización decide qué tipos se anotan y qué pide la carpeta, y el piloto empieza una sola vez:
   lo pone el responsable y vale en todos los dispositivos (antes, cada móvil tenía su sector vacío y su propio mes) */
function orgSube(){if(!xsCloud()||!ORG.is_admin)return;const p=planGet();let c=0;
 if(!XS.neg&&CFG.sec){XS.neg={s:CFG.sec,n:CFG.neg||"",off:CFG.off.filter(k=>!EXTRA.includes(k)).slice(0,20)};c=1}
 if(CFG.mis.some(m=>!(XS.mis||[]).some(x=>x.c===m.c))){XS.mis=misFix((XS.mis||[]).concat(CFG.mis));c=1}
 /* v53 · empieza con lo primero que se anota: lo que una versión anterior apuntó antes de eso no cuenta */
 if(!planAlgo()){if(XS.pil&&!syncOff){delete XS.pil;c=1}}else if(!XS.pil&&p.id==="piloto"&&!p.src){XS.pil=p.ini;c=1}
 if(c)xsSave()}
function orgBaja(){if(!cloud())return;xsLoad();const n=XS.neg,p=planGet();let c=0;
 if(XS.ex)tonAdd(XS.ex);
 if(n){if(CFG.sec!==n.s||(CFG.neg||"")!==n.n){CFG.sec=n.s;CFG.neg=n.n;c=1}tonQuita(n.off||[])}
 if(XS.pil&&!(ORG.acc&&ORG.acc.pil_ini)&&p.id==="piloto"&&!p.src&&p.ini!==XS.pil&&planAlgo()){S.set("ep_plan",{id:"piloto",ini:XS.pil,r:ORG.code});c=1}
 if(c)try{planTodo();plnTodo();refreshViews()}catch(e){}}
{const x0=xsSync;xsSync=async function(){const r=await x0.apply(this,arguments);try{orgSube();orgBaja()}catch(e){}return r}}
/* v53 · Con lo primero que se anota empieza el mes: se apunta en ese momento, no la próxima vez que se abra la app */
{const p0=pull;pull=async function(){const r=await p0.apply(this,arguments);try{if(xsCloud()&&xsListo()&&!XS.pil)orgSube()}catch(e){}return r}}
try{orgBaja()}catch(e){}
/* Si la organización pide cuenta para anotar, el aviso de Anotar lleva a entrar o a crearla */
{const n0=eqNotaAnotar;eqNotaAnotar=function(){const r=n0.apply(this,arguments);try{const n=$("#eqnota");
 if(n&&cloud()&&ORG.perms&&ORG.perms.anotar==="cuenta"&&!(ORG.acc&&ORG.acc.account)){n.textContent="En esta organización, cada recogida va a nombre de alguien: para anotar hace falta una cuenta.";
  const b=document.createElement("button");b.type="button";b.className="wmini";b.id="eqentra";b.textContent="Entrar o crear mi cuenta";
  b.onclick=()=>{openSheet();setTimeout(()=>{const a=$("#adm");a.hidden=false;a.open=true;a.scrollIntoView({block:"start"});$("#ae").focus({preventScroll:true})},60)};n.append(" ",b)}}catch(e){}return r}}

/* ---------- 6. Una cuenta, varias empresas (una consultora, un grupo con varios CIF) ---------- */
const cuSesion=()=>sb?sb.auth.getSession().then(({data})=>data&&data.session||null,()=>null):Promise.resolve(null);
/* Alta de la segunda: con la sesión abierta no se vuelve a pedir correo y contraseña */
{const g0=obGo;obGo=function(i){const r=g0.apply(this,arguments);if(i===2&&sb)cuSesion().then(s=>{const v=s&&s.user&&s.user.email||"",F=["#obe","#obp"].map(x=>$(x).closest(".field"));let p=$("#obya");if(p)p.remove();OB.ses=!!v;F.forEach(f=>f.hidden=!!v);if(!v)return;
  p=document.createElement("p");p.id="obya";p.innerHTML=`<span>Se crea con tu cuenta:</span> <b data-noi18n>${esc(v)}</b> <button type="button" class="lnk">Usar otra</button>`;F[0].before(p);
  p.querySelector("button").onclick=()=>{OB.ses=false;p.remove();F.forEach(f=>f.hidden=false);$("#obe").focus()}});return r}}
{const b=$("#obcr"),c0=b.onclick;b.onclick=async function(){if(!OB.ses)return c0.apply(this,arguments);const m=$("#obm");b.disabled=true;m.textContent="Creando…";
 try{await obCrea()}catch(e){m.textContent="No he podido conectar con el servidor. Prueba otra vez en un momento.";$("#obl").hidden=false}finally{b.disabled=false}}}
/* El menú del logo: las empresas de la cuenta, también en un ordenador nuevo, y cómo va la carpeta de cada una.
   La de la empresa abierta se apunta al abrir el menú, que es por donde se cambia a otra */
SPK.add("ep_cpres");
{const o0=openSpm;openSpm=function(){const r=o0.apply(this,arguments),m=$("#spm")||$(".orov .orls");if(!m)return r;
 try{if((!cloud()||ORG.is_admin)&&recs.some(x=>String(x.id)[0]!=="s")){const C=cpData();S.set("ep_cpres",{ok:C.ok,tot:C.tot,f:isoD()})}
  if(SP.list.length>1)m.querySelectorAll("[data-sp]").forEach(b=>{const c=SP.peek(b.dataset.sp,"ep_cpres");if(c&&c.tot)b.querySelector(".tx").insertAdjacentHTML("beforeend",`<small class="spcp${c.ok<c.tot?" ojo":""}">Carpeta de auditoría: ${c.ok} de ${c.tot}${c.f===isoD()?"":` (${new Date(c.f+"T00:00:00").toLocaleDateString("es-ES",{day:"numeric",month:"short"})})`}</small>`)})}catch(e){}
 cuSesion().then(async s=>{if(!s||!m.isConnected)return;const {data}=await sb.rpc("ep_my_orgs"),ya=SP.list.map(x=>String(SP.peek(x.id,"ep_org")||"").toUpperCase()),L=(data||[]).filter(o=>!ya.includes(o.code));if(!L.length||!m.isConnected)return;
  (m.querySelector(".sep")||m.querySelector("#ornew")).insertAdjacentHTML("beforebegin",`<h3 class="mvh3">Con tu cuenta</h3>${L.map((o,i)=>`<button type="button" class="spr" data-spo="${i}" style="--c:var(--azul)"><span class="av" data-noi18n>${esc((o.name.match(/\p{L}|\d/gu)||["?"]).slice(0,2).join("").toUpperCase())}</span><span class="tx"><b data-noi18n>${esc(o.name)}</b><small>Abrir en este dispositivo</small></span></button>`).join("")}`);
  m.querySelectorAll("[data-spo]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{const o=await cuOrg(L[+b.dataset.spo].code);if(MV.o)mvClose(true);spEntra(o,b)}catch(e){b.disabled=false;toast(errMsg(e))}})}).catch(()=>{});return r}}

/* Bienvenida, Ajustes y enlace «Entrar» de la web */
{const b=$("#wcu");if(b)b.onclick=()=>{enter();setTimeout(()=>cuEntrar(),calm?0:500)};const o=$("#aol");if(o)o.onclick=()=>{const m=$("#ae").value.trim();closeSheet();setTimeout(()=>cuOlvido(m),60)}}
{const P=new URLSearchParams(location.search);if(P.has("entrar")){try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}
 if(!S.get("ep_org","")){try{sessionStorage.setItem("ep_intro","1")}catch(e){}enter();setTimeout(()=>{if(!cloud())cuEntrar()},calm?0:500)}}}
try{cuAviso()}catch(e){}
