/* =====================================================================
   v46 · Entregas al gestor y cifras de la empresa en la nube
   Con una organización compartida y una cuenta del equipo, las entregas al gestor
   (Balance › Gestores) y las cifras de la empresa (plantilla, factura del gestor,
   cuota…) se guardan en el servidor (ep_items_list / ep_items_put de
   supabase/v46_nube.sql) y llegan a todos los dispositivos del equipo.
   - Se sigue guardando en el dispositivo: sin red se trabaja igual y se sube al volver.
   - Cada dispositivo recuerda qué versión de cada fila subió (ep_isync_*): así sabe
     qué ha cambiado aquí, qué ha cambiado en otro sitio y qué se ha borrado.
   - Si un dato cambia aquí y en otro dispositivo a la vez, gana el de este dispositivo.
   - Sin cuenta, con papel de dirección (solo consulta) o si el servidor aún no tiene
     v46, todo sigue como antes, solo en este dispositivo.
   ===================================================================== */
const ITM={busy:false,t:0,ok:{},quiet:false};
const itmKey=k=>"ep_isync_"+ORG.code+"_"+k;
const itmJ=v=>JSON.stringify(v);
/* ¿Se puede leer (y escribir) esta clase de datos en la nube? */
function itmPuede(k,escribir){if(!cloud()||!sb||syncOff)return false;const r=eqRole();if(!r)return false;
 if(!escribir)return true;if(r==="direccion")return false;return k==="biz"?r==="responsable":true}
/* Filas locales: id → objeto */
function itmLocal(k){if(k==="ges"){const m={};GES.forEach(x=>{if(x&&x.id)m[x.id]=x});return m}return {biz:BIZ}}
function itmGuarda(k,m){ITM.quiet=true;try{
 if(k==="ges"){GES=Object.values(m).sort((a,b)=>String(b.f).localeCompare(String(a.f))||String(b.id).localeCompare(String(a.id)));S.set("ep_ges",GES)}
 else if(m.biz){BIZ=Object.assign({},BIZ0,m.biz);S.set("ep_biz",BIZ)}}finally{ITM.quiet=false}}
async function itmPull(k){if(!itmPuede(k,false))return false;const code=ORG.code;
 const {data,error}=await sb.rpc("ep_items_list",{p_code:code,p_kind:k});
 if(error||!Array.isArray(data)||!ORG||ORG.code!==code){ITM.ok[k]=false;return false}
 ITM.ok[k]=true;const sy=S.get(itmKey(k),{}),loc=itmLocal(k),nuevo=Object.assign({},loc);let cambia=false;
 const primera=!Object.keys(sy).length;
 data.forEach(r=>{const id=r.id,l=loc[id],sinTocar=l&&itmJ(l)===sy[id];
  if(r.deleted){if(l&&(sinTocar||primera&&k!=="biz")){delete nuevo[id];cambia=true}delete sy[id];return}
  const s=itmJ(r.data);
  if(!l){if(sy[id]===undefined){nuevo[id]=r.data;sy[id]=s;cambia=true}return}/* si estaba sincronizada y ya no está aquí, se borró aquí: se sube el borrado */
  if(itmJ(l)===s){sy[id]=s;return}
  if(sinTocar||(primera&&k==="biz")){nuevo[id]=r.data;sy[id]=s;cambia=true}});
 S.set(itmKey(k),sy);
 if(cambia){itmGuarda(k,nuevo);try{if(k==="ges")gesRender();else bizRender()}catch(e){}try{refreshViews()}catch(e){}}
 return true}
async function itmPush(k){if(!itmPuede(k,true)||ITM.ok[k]!==true)return;const code=ORG.code,sy=S.get(itmKey(k),{}),loc=itmLocal(k),L=[];
 Object.keys(loc).forEach(id=>{const s=itmJ(loc[id]);if(sy[id]!==s)L.push({id,data:JSON.parse(s)/* tal como está ahora: si cambia mientras viaja, se vuelve a enviar */})});
 Object.keys(sy).forEach(id=>{if(!loc[id])L.push({id,deleted:true})});
 for(let i=0;i<L.length;i+=200){const P=L.slice(i,i+200),{error}=await sb.rpc("ep_items_put",{p_code:code,p_kind:k,p_items:P});
  if(error){if(isNet(error)){syncOff=true;try{relabel()}catch(e){}}return}
  if(!ORG||ORG.code!==code)return;const s2=S.get(itmKey(k),{});P.forEach(p=>{if(p.deleted)delete s2[p.id];else s2[p.id]=itmJ(p.data)});S.set(itmKey(k),s2)}
 itmNota()}
async function itmSync(){if(ITM.busy||!cloud())return;ITM.busy=true;try{for(const k of["ges","biz"]){if(await itmPull(k))await itmPush(k)}}catch(e){}finally{ITM.busy=false}itmNota()}
function itmSoon(){clearTimeout(ITM.t);ITM.t=setTimeout(()=>{if(ITM.busy){itmSoon();return}ITM.busy=true;(async()=>{try{for(const k of["ges","biz"])if(ITM.ok[k])await itmPush(k)}catch(e){}finally{ITM.busy=false}})()},1200)}
/* Cada vez que la app guarda entregas o cifras, se suben (un poco después, todas juntas) */
{const s0=S.set;S.set=function(k,v){const r=s0.apply(S,arguments);if((k==="ep_ges"||k==="ep_biz")&&!ITM.quiet&&typeof cloud==="function"&&cloud())itmSoon();return r}}
/* Al conectarse (y al volver la red), se trae lo del servidor y se sube lo pendiente */
{const c0=connect;connect=async function(){const r=await c0.apply(this,arguments);try{if(cloud()){ITM.ok={};await itmSync()}}catch(e){}return r}}
window.addEventListener("online",()=>setTimeout(()=>{if(cloud())itmSync()},1500));
/* Dónde están guardadas las entregas: una línea en Gestores */
function itmNota(){const f=$("#gform");if(!f)return;let n=$("#itmnota");
 const txt=!cloud()?"":ITM.ok.ges?(itmPuede("ges",true)?"Las entregas se guardan en la organización {s}: las ve todo el equipo con cuenta.":"Ves las entregas guardadas en la organización {s}."):
  !eqRole()?"Estas entregas solo están en este dispositivo. Entra con tu cuenta del equipo para guardarlas en la organización.":"";
 if(!txt){if(n)n.remove();return}
 if(!n){n=document.createElement("p");n.id="itmnota";n.className="hint itmnota";n.setAttribute("role","status");const h=f.querySelector(".hint");if(h)h.after(n);else f.prepend(n)}
 n.textContent=txt.replace("{s}",orgNom())}
{const g0=gesRender;gesRender=function(){const r=g0.apply(this,arguments);try{itmNota()}catch(e){}return r}}
