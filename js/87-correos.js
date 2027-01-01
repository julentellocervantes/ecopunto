/* =====================================================================
   v59 · Avisos y resúmenes por correo
   La campana solo se ve con la app abierta. Con esto, los avisos y un resumen de la semana y del mes llegan solos al correo de quien
   lleva EcoPunto. Los escribe y los manda el servidor (supabase/v59_correos.sql y supabase/functions/correo-avisos): aquí cada persona
   elige los suyos. A los responsables les llegan de serie; a quien tiene papel de dirección, si los activa.
   El botón de un aviso abre ese contenedor para anotarlo (?aviso=…). El enlace del correo «Elegir qué correos recibo» abre esta ventana (?correos=1).
   ===================================================================== */
SIC.mail='<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 7l8.4 6.4L20.4 7"/>';
const CO_OP=[["avisos","Avisos","Un contenedor lleno, un residuo peligroso o un contrato a punto de cumplir plazo. Cada uno, una sola vez."],
 ["semana","Resumen de la semana","Los lunes por la mañana: lo urgente, lo separado y las próximas fechas."],
 ["mes","Resumen del mes","El día 1, con el mes anterior."]];
const coPuede=()=>!cloud()||!esEquipo();
async function coOpen(){
 const d=xDlg("Correos de EcoPunto",`<p class="wsub">Os escribe EcoPunto, sin tener que abrir la app.</p><div id="coz" aria-live="polite"><p class="hint">Cargando…</p></div>`),z=d.querySelector("#coz"),nota=(t,b,f)=>{z.innerHTML=`<p>${esc(t)}</p>${b?`<button type="button" class="btn" id="cob">${esc(b)}</button>`:""}`;if(b)z.querySelector("#cob").onclick=()=>{xDlgClose(true);setTimeout(f,40)}};
 if(!cloud())return nota("Para mandarlos hace falta que los datos de la organización estén compartidos, no solo en este dispositivo.","Entrar en vuestra organización",()=>cuEntrar());
 const {data:s}=await sb.auth.getSession();if(!z.isConnected)return;
 if(!s||!s.session)return nota("Entra con tu cuenta para elegir cuáles recibes.","Entrar con mi cuenta",()=>cuEntrar({cta:true}));
 const code=ORG.code,{data:c,error}=await sb.rpc("ep_correo_get",{p_code:code});if(!z.isConnected)return;
 if(error)return nota(error.code==="42501"?"Estos correos son para quien es responsable de EcoPunto o tiene papel de dirección.":oldSrv(error)?"Todavía no están disponibles. Prueba dentro de unos días.":errMsg(error));
 z.innerHTML=`<p class="coa"><span>Llegan a</span> <b data-noi18n>${esc(c.email)}</b></p>
 <ul class="aurl">${CO_OP.map(([k,t,x])=>`<li><label class="ck" for="co-${k}"><span><b>${t}</b><small>${x}</small></span><input type="checkbox" id="co-${k}" data-co="${k}"${c[k]?" checked":""}></label></li>`).join("")}</ul>
 <button type="button" class="btn ghost" id="coya">Enviarme un resumen ahora</button><p class="hint">Es para ver cómo es: lleva los últimos siete días. Si no lo encuentras, mira en el correo no deseado.</p>`;
 /* Los cambios van de uno en uno: dos seguidos podían llegar al revés */
 let va=Promise.resolve();
 z.addEventListener("change",e=>{const i=e.target;if(!i.dataset.co)return;va=va.then(async()=>{const v=k=>z.querySelector(`[data-co="${k}"]`).checked;
  const {error}=await sb.rpc("ep_correo_set",{p_code:code,p_avisos:v("avisos"),p_semana:v("semana"),p_mes:v("mes")}).then(r=>r,e=>({error:e}));
  if(error){i.checked=!i.checked;toast(errMsg(error))}else toast("✓ Guardado")})});
 z.querySelector("#coya").onclick=async e=>{const b=e.currentTarget;b.disabled=true;const {error}=await sb.rpc("ep_correo_prueba",{p_code:code});
  if(error){b.disabled=false;toast(errMsg(error));return}toast("✓ Pedido: llega en un par de minutos")}}

/* Se llega desde la campana, Ajustes, Ctrl+K y el propio correo */
{const a0=avOpen;avOpen=function(){const r=a0.apply(this,arguments);if(!coPuede())return r;const cf=XD&&XD.d.querySelector(".avcfg");if(cf){const b=document.createElement("button");b.type="button";b.className="btn ghost aulink";b.id="avco";
 b.innerHTML=`${xic("mail")}<span>Recibirlos por correo</span>`;b.onclick=()=>{xDlgClose(true);setTimeout(coOpen,40)};cf.before(b)}return r}}
{const o0=openSheet;openSheet=function(){const r=o0.apply(this,arguments),ya=$("#sco"),an=$("#sauto")||$("#savs");if(ya){ya.hidden=!coPuede();return r}if(!an||!coPuede())return r;
 const b=document.createElement("button");b.type="button";b.id="sco";b.className="srow org-only";b.innerHTML=`<span class="sri">${sico("mail")}</span><span class="srt"><b>Correos de EcoPunto</b><small>Avisos y resúmenes que llegan solos</small></span><span class="srch" aria-hidden="true">›</span>`;
 b.onclick=()=>{closeSheet();setTimeout(coOpen,60)};an.after(b);return r};stb.onclick=openSheet}
{const v0=v9Acts;v9Acts=function(){const A=v0.apply(this,arguments);if(coPuede())A.push(["Correos de EcoPunto","correo email avisos resumen semanal mensual recibir baja",coOpen]);return A}}
if(new URLSearchParams(location.search).has("correos"))setTimeout(()=>{try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}enter();
 /* con la organización ya conectada: antes no se sabe quién es */
 alEntrar(()=>{let n=0;const t=setInterval(()=>{if(S.get("ep_org","")&&!cloud()&&++n<40)return;clearInterval(t);coOpen()},150)})},600);

/* El botón de un aviso: al contenedor del que habla, listo para anotar que está vaciado. El número es el de avList(). */
async function coAviso(id){const ya=()=>toast("✓ Ese contenedor ya está al día"),[k,a,b]=id.split(":");
 if(k==="t"&&T[a]){tab(1);const x=$(`#rt [data-sg="${a}"]`);if(x)x.click();return}
 try{await Promise.all([incSync(true),mapSync()])}catch(e){}mapLoad();
 const ql=o=>openQL({t:o.t,z:o.z||ZONAS[0]||"",l:o.l||30,n:o.n,k:o.k||0}),todos=MAP.pl.flatMap(p=>p.it.map(o=>({p:p.id,o})));
 if(k==="b"){const x=todos.find(x=>x.p===a&&x.o.id===b);if(!x)return avOpen();const s=binSt(x.o);return s.last&&s.s!=="due"?ya():ql(x.o)}
 if(k==="i"){incLoad();const x=INC.find(x=>x.cid===a);if(!x)return avOpen();if(!incOpen().includes(x))return ya();
  if(x.kind==="lleno"&&T[x.tipo]){const m=todos.find(({o})=>o.t===x.tipo&&x.bin&&o.n===x.bin);return ql(m?m.o:{t:x.tipo,z:x.zona,n:x.bin})}}
 avOpen()}
/* Se guarda por si antes hay que entrar con la cuenta, que recarga la página */
{const K="ep_aviso",v=new URLSearchParams(location.search).get("aviso");try{if(v){sessionStorage.setItem(K,v.slice(0,200));history.replaceState(null,"",location.pathname+location.hash)}
 if(sessionStorage.getItem(K))setTimeout(()=>{if(v)enter();
  alEntrar(()=>{let n=0;const t=setInterval(()=>{if(S.get("ep_org","")&&!cloud()&&++n<40)return;clearInterval(t);if(!cloud())return;const id=sessionStorage.getItem(K);sessionStorage.removeItem(K);if(id)coAviso(id)},150)})},600)}catch(e){}}
