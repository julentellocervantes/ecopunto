/* =====================================================================
   v53 · Lo que no entra en vuestro plan
   Sin plan (el mes gratis ha terminado o el contratado ya no está pagado), EcoPunto se queda como archivo: todo se ve y se descarga, se
   puede borrar, deshacer un borrado y hacer copias, pero no se anota nada nuevo. Cuándo pasa lo decide planVer (js/45-plan.js) y qué se
   dice, sinPlan (js/60-decidir.js).
   - Inicio esconde «Anotar ahora» y el cierre del día; Anotar y la entrega al gestor enseñan cómo seguir en vez del formulario.
   - Todo lo que añade algo pregunta antes (lmNo): da igual si se llega desde un QR, el mapa, un aviso, un archivo o el teclado.
   - Lo anotado sin cobertura antes de acabar se envía igual.
   El límite está en la app, no en el servidor.
   ===================================================================== */
const lmTarj=(id,s)=>{const d=document.createElement("div");d.id=id;d.className="plnota plbq lmc";d.innerHTML=`<span class="plbqi" aria-hidden="true">${xic("lock")}</span><span class="plbqt"><b>${s.t}</b><span>${s.p}</span>${s.b?`<span class="plbqb">${s.b}</span>`:""}</span>`;return d};
let LMV="";
function lmPinta(){const v=planVer(),s=v?sinPlan(v):null,cambia=v!==LMV;LMV=v;document.body.classList.toggle("solover",!!v);
 [["lm3","#h3r"],["lmg","#p4 .subtabs"]].forEach(([id,q])=>{const n=$("#"+id),e=$(q);if(n)n.remove();if(s&&e)e.after(lmTarj(id,s))});
 if(!cambia)return;
 /* el QR de un contenedor se abre antes de saber qué plan hay */
 if(v&&!$("#ql").hidden){closeQL();lmNo()}
 try{decFin();refreshViews()}catch(e){}}
function lmNo(){const v=planVer();if(!v)return false;const s=sinPlan(v);xDlg(s.t,`<p class="wsub">${s.p}</p>${s.b?`<div class="plbqb">${s.b}</div>`:""}`);return true}
/* v55.0.1 · Y quien no puede anotar en esta organización lo sabe antes de guardar. Solo lo miraba un formulario: desde un QR, Inicio o el
   cierre del día salía «✓ Guardado» y no se guardaba nada */
const eqNo=()=>{const m=eqPuedeAnotar();if(m===true)return false;toast(m);eqNotaAnotar();if(!$("#ql").hidden)$("#qerr").textContent=m;return true};
{const antes=f=>function(){return lmNo()?undefined:f.apply(this,arguments)};
 /* el escáner también busca dónde va un producto, y eso sigue: solo se cierra el que abre un contenedor para anotar */
 {const o0=openScan;openScan=function(m){return m!=="all"&&lmNo()?undefined:o0.apply(this,arguments)}}
 add=antes(add);addRec=antes(addRec);qSave2=antes(qSave2);openQL=antes(openQL);cdCierra=antes(cdCierra);v9Import=antes(v9Import);
 const conPapel=f=>function(){return eqNo()?undefined:f.apply(this,arguments)};add=conPapel(add);qSave2=conPapel(qSave2);cdCierra=conPapel(cdCierra);v9Import=conPapel(v9Import);
 gImpAbrir=antes(gImpAbrir);gImpAnadir=antes(gImpAnadir)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#radd,#qok,#gadd,#gimpbtn,#iadd");if(b&&(lmNo()||/^(radd|qok)$/.test(b.id)&&eqNo())){e.preventDefault();e.stopImmediatePropagation()}},true);
/* Lo que pide anotar, vaciar o ponerse al día ya no viene a cuento */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);return planVer()?L.filter(x=>["plan","bk","cola","nube","inc","carpeta"].includes(x.k)||/^au:rep/.test(x.id)):L}}
/* Y lo que hace el piloto automático, los equipos por borrar o la comparación de sedes, solo en los planes que lo traen */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments),a=plnFalta(6),s=plnFalta("sed"),q=plnFalta(5);return a||s||q?L.filter(x=>!(q&&x.k==="inv")&&!(a&&["auto","reto"].includes(x.k))&&!(s&&/^sd:/.test(x.id))):L}}
{const t0=plnTodo;plnTodo=function(){const r=t0.apply(this,arguments);try{lmPinta()}catch(e){}return r}}
{const a0=eqAccess;eqAccess=async function(){const r=await a0.apply(this,arguments);try{lmPinta()}catch(e){}return r}}
{const l0=leaveOrg;leaveOrg=function(){const r=l0.apply(this,arguments);try{planTodo();plnTodo()}catch(e){}return r}}
/* Lo que cambia en los ajustes compartidos: cuándo empezó el mes y si se ha pedido un plan */
{const x0=xsSync;xsSync=async function(){const r=await x0.apply(this,arguments);try{lmPinta()}catch(e){}return r}}
plnTodo();
try{auRun()}catch(e){}
