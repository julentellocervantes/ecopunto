/* =====================================================================
   v54 · Quién entra en EcoPunto y quién puede pedir el piloto
   1. La app no se abre sin la cuenta o el código de una empresa (PUERTA y accOk, en js/01-base.js).
   2. El piloto pide NIF, nombre, teléfono, correo confirmado y aceptar las condiciones, y es uno por empresa.
      Aquí solo se comprueba que estén bien escritos; quien decide es el servidor (ep_create_org, supabase/v54_acceso.sql).
   3. Cuándo empieza y acaba el mes gratis también lo dice el servidor: ni borrar los datos ni cambiar la fecha lo alargan.
   ===================================================================== */

/* ---------- 1. Los datos del alta ---------- */
/* Las mismas cuentas que ep_nif y ep_tel en el servidor */
function altaNif(t){let v=String(t||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(/^ES[A-Z0-9]{9}$/.test(v))v=v.slice(2);
 const L="TRWAGMYFPDXBNJZSQVHLCKE";
 if(/^(\d{8}|[XYZ]\d{7})[A-Z]$/.test(v))return!/^[0X]0{7}/.test(v)&&L[v.slice(0,8).replace(/[XYZ]/,c=>"XYZ".indexOf(c))%23]===v[8]?v:"";
 if(!/^[ABCDEFGHJKLMNPQRSUVW]\d{7}[0-9A-J]$/.test(v)&&!/^[KLM]\d{7}[A-Z]$/.test(v)||/^.0{7}/.test(v))return"";
 if(/[KLM]/.test(v[0])&&L[v.slice(1,8)%23]===v[8])return v;
 let s=0;for(let i=1;i<8;i++){let d=+v[i];if(i%2){d*=2;d=Math.floor(d/10)+d%10}s+=d}const d=(10-s%10)%10;
 return v[8]===String(d)&&!/[KLMNPQRSW]/.test(v[0])||v[8]==="JABCDEFGHI"[d]&&!/[ABEH]/.test(v[0])?v:""}
function altaTel(t){let v=String(t||"").replace(/[^\d+]/g,"").replace(/^00/,"+");if(/^[6-9]\d{8}$/.test(v))v="+34"+v;if(/^34[6-9]\d{8}$/.test(v))v="+"+v;
 return/^\+[1-9]\d{7,14}$/.test(v)&&!/(\d)\1{6}/.test(v)&&!(/^\+34/.test(v)&&!/^\+34[6-9]\d{8}$/.test(v))?v:""}
const altaNom=t=>{const v=String(t||"").trim().replace(/\s+/g," ").slice(0,80);return/^\S{2,}.* \S{2,}/.test(v)?v:""};
const altaLee=()=>({nif:altaNif($("#obnif").value),tel:altaTel($("#obtel").value),nom:altaNom($("#obnom").value),ok:$("#obok").checked});
/* Lo primero que falte, con el cursor puesto ahí */
function altaFalta(){const A=altaLee();
 return!$("#obn").value.trim()?["#obn","Escribe el nombre de la empresa."]:!A.nif?["#obnif","Ese NIF no es válido: revisa las cifras y la letra."]:!A.nom?["#obnom","Escribe tu nombre y apellidos."]:!A.tel?["#obtel","Escribe un teléfono válido."]:
  !OB.ses&&!/^\S+@\S+\.\S+$/.test($("#obe").value.trim())?["#obe","Escribe un correo válido."]:!OB.ses&&$("#obp").value.length<8?["#obp","La contraseña necesita 8 caracteres o más."]:!A.ok?["#obok","Marca la casilla para aceptar las condiciones."]:null}
const altaCampos=["#obnif","#obnom","#obtel","#obe","#obp","#obok"];
{const b=$("#obcr"),c0=b.onclick;b.onclick=function(){const f=altaFalta(),m=$("#obm");altaCampos.forEach(s=>$(s).removeAttribute("aria-invalid"));
 if(f){m.textContent=f[1];if(f[0]==="#obn")obGo(0);const e=$(f[0]);e.setAttribute("aria-invalid","true");e.setAttribute("aria-describedby","obm");e.focus();return}
 return c0.apply(this,arguments)}}
altaCampos.forEach(s=>$(s).addEventListener("input",e=>e.target.removeAttribute("aria-invalid")));

/* Con el correo ya confirmado, el servidor no ha aceptado los datos: se vuelve al alta con todo puesto y se dice por qué */
function altaMal(err,a){const x=a.p_alta||{},m=errMsg(err);openOnb();
 try{$("#obn").value=a.p_name||"";$("#obgr").value=(a.p_groups||[]).join("\n");$("#obz").value=(a.p_zones||[]).join("\n");const s=a.x&&a.x.sec;if(s&&SECT[s])obPonSec(s)}catch(e){}
 $("#obnif").value=x.nif||"";$("#obnom").value=x.nom||"";$("#obtel").value=x.tel||"";obGo(2);CU_YA=false;setTimeout(()=>{$("#obm").textContent=m;$("#obm").scrollIntoView({block:"center"})},60)}

/* ---------- 2. Con la puerta puesta no hay «solo en este dispositivo» ---------- */
if(PUERTA){
 {const g0=obGo;obGo=function(i){const r=g0.apply(this,arguments);$("#obf").hidden=i===2;$("#obl").hidden=true;if(i===2)$("#obt").textContent="Pedir el piloto";return r}}
 {const e0=obEspera;obEspera=function(email){const r=e0.apply(this,arguments),l=$("#obl");$("#obesm").textContent="Hasta que lo abras no se puede entrar. Si no llega en unos minutos, mira en el correo no deseado.";
  l.textContent="Ya lo he confirmado";l.onclick=()=>cuEntrar({correo:email});return r}}
 {const l0=leaveOrg;leaveOrg=function(){const r=l0.apply(this,arguments);if(!wl.isConnected&&!accOk())location.reload();return r}}
 /* sin servidor no se puede crear nada */
 $("#obnosb").textContent="Ahora no hay conexión con el servidor. Prueba otra vez en un momento.";
 accAviso();
}
$("#obre").onclick=()=>cuReenvia($("#obespe").textContent,$("#obre"));
/* En la bienvenida: un correo sin confirmar, otra empresa abierta en este dispositivo o recogidas de antes de esta versión */
function accAviso(){const w=$("#wav");if(!w||!wl.isConnected)return;w.innerHTML="";
 const p=S.get("ep_alta",null),otra=SP.list.find(x=>x.id!==SP.id&&x.id!=="demo"&&accEn(x.id)),n=upLocales().length;
 const pon=(t,B)=>{const d=document.createElement("div");d.className="wav";d.innerHTML=`<p>${t}</p>`;B.forEach(([x,f])=>{const b=document.createElement("button");b.type="button";b.className="lnk";b.textContent=x;b.onclick=()=>f(b);d.append(b)});w.append(d)};
 if(otra)pon(`<span>En este dispositivo también está</span> <b data-noi18n>${esc(spInfo(otra).n)}</b>.`,[["Volver a esa empresa",b=>spGo(otra.id,b)]]);
 if(p&&p.e)pon(`<span>Falta confirmar el correo: abre el enlace que enviamos a</span> <b data-noi18n>${esc(p.e)}</b>.`,[["Ya lo he confirmado",()=>cuEntrar({correo:p.e})],["Enviar otra vez",b=>cuReenvia(p.e,b)]]);
 if(n)pon(`${n===1?"Hay 1 recogida anotada":`Hay ${n} recogidas anotadas`} en este dispositivo. Al entrar con vuestra cuenta de responsable podréis subirlas.`,[["Descargar una copia",()=>v9Backup()]])}

/* ---------- 3. El mes gratis, según el servidor ---------- */
const accSrv=()=>{if(!cloud())return null;const a=ORG.acc||S.get("ep_acc_"+ORG.code,null);return a&&typeof a.abierto==="boolean"?a:null};
{const g0=planGet;planGet=function(){const p=g0.apply(this,arguments),a=p.id==="piloto"&&!p.src?accSrv():null;return a&&a.pil_ini?{id:"piloto",ini:isoD(a.pil_ini),r:ORG.code}:p}}
{const v0=planVer;planVer=function(){const a=accSrv(),p=a&&planGet();if(!a||p.id!=="piloto")return v0.apply(this,arguments);
 return a.cierre&&Date.now()>=new Date(a.cierre)?p.src==="cancelado"?"cancelado":"fin":""}}
/* La primera recogida pone el mes en marcha: se pregunta la fecha entonces */
{const p0=pull;let en=false;pull=async function(){const r=await p0.apply(this,arguments);if(!en&&cloud()&&recs.length&&ORG.acc&&ORG.acc.plan==="piloto"&&ORG.acc.abierto===true&&!ORG.acc.pil_ini){en=true;try{await eqAccess();planTodo()}finally{en=false}}return r}}
try{planTodo();plnTodo()}catch(e){}
