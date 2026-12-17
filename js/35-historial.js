/* =====================================================================
   v25 · Historial completo de registros
   En Balance › Informe solo se veían las 6 últimas recogidas: un error de la semana pasada
   no se podía encontrar para borrarlo. «Ver todo el historial» abre una ventana con buscador,
   filtros por tipo y mes, totales del filtro y borrado con los permisos de siempre
   (PIN en local; responsable en una organización compartida).
   ===================================================================== */
const HIS={q:"",t:"",m:"",n:50};
function hisMes(ts){const d=new Date(ts);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
function hisMesTxt(k){const[y,m]=k.split("-");return cap(new Date(+y,+m-1,1).toLocaleDateString("es-ES",{month:"long",year:"numeric"}))}
function hisPuede(r){return!cloud()||(ORG&&ORG.is_admin)||String(r.id)[0]==="q"}
function hisFiltra(){const q=norm(HIS.q.trim());return recs.filter(r=>(!HIS.t||r.tipo===HIS.t)&&(!HIS.m||hisMes(r.ts)===HIS.m)&&
 (!q||norm([T[r.tipo]?T[r.tipo].n:r.tipo,r.clase,r.zona].join(" ")).includes(q))).sort((a,b)=>b.ts-a.ts)}
function hisFila(r){const t=T[r.tipo]||T.resto,del=hisPuede(r);
 return`<li class="hisr"><span class="hise" aria-hidden="true">${t.e}</span><span class="hist"><b>${esc(t.n)}</b><small>${esc(fd(r.ts))} · ${esc(r.clase||"—")} · ${esc(r.zona||"—")}${r.tipo==="electronica"?" · "+(r.reuse?"segunda vida":"reciclado"):""}</small></span>
 <b class="hisk">${r.est?"≈ ":""}${fmt(r.kg)} kg</b>${del?`<button type="button" class="x hisx" data-id="${esc(String(r.id))}" aria-label="Borrar registro: ${esc(t.n)}, ${fmt(r.kg)} kg, ${esc(fd(r.ts))}">×</button>`:'<span class="hisx0" aria-hidden="true"></span>'}</li>`}
function hisPinta(d){const L=hisFiltra(),kg=L.reduce((a,r)=>a+r.kg,0),out=d.querySelector("#hisl"),mas=d.querySelector("#hism");
 d.querySelector("#hisn").textContent=L.length?`${L.length} ${L.length===1?"registro":"registros"} · ${fmt(kg)} kg`:"Ningún registro con estos filtros";
 out.innerHTML=L.slice(0,HIS.n).map(hisFila).join("")||'<li class="empty">Prueba con otro texto, tipo o mes.</li>';
 mas.hidden=L.length<=HIS.n;mas.textContent=`Ver ${Math.min(50,L.length-HIS.n)} más`;
 out.querySelectorAll(".hisx").forEach(b=>b.onclick=async()=>{const id=b.dataset.id;xDlgClose(true);await delRec(id);hisAbre(true)})}
function hisAbre(seguir){if(!seguir){HIS.q="";HIS.t="";HIS.m="";HIS.n=50}
 const tipos=[...new Set(recs.map(r=>r.tipo))].filter(k=>T[k]).sort((a,b)=>T[a].n.localeCompare(T[b].n,"es")),meses=[...new Set(recs.map(r=>hisMes(r.ts)))].sort().reverse();
 const d=xDlg("Historial de registros",`<div class="hisf">
  <div class="field"><label for="hisq">Buscar</label><input id="hisq" type="search" placeholder="Tipo, ${esc(GL.toLowerCase())} o zona" autocomplete="off" value="${esc(HIS.q)}"></div>
  <div class="field"><label for="hist">Tipo</label><select id="hist"><option value="">Todos</option>${tipos.map(k=>`<option value="${k}"${HIS.t===k?" selected":""}>${esc(T[k].n)}</option>`).join("")}</select></div>
  <div class="field"><label for="hism0">Mes</label><select id="hism0"><option value="">Todos</option>${meses.map(k=>`<option value="${k}"${HIS.m===k?" selected":""}>${esc(hisMesTxt(k))}</option>`).join("")}</select></div></div>
  <p class="hisn" id="hisn" role="status" aria-live="polite"></p><ul class="hisl" id="hisl"></ul><button type="button" class="btn ghost" id="hism" hidden></button>
  ${cloud()&&!(ORG&&ORG.is_admin)?'<p class="foot">Para borrar un registro ya enviado, pide a un responsable que lo haga.</p>':""}`,{wide:true,focus:"#hisq"});
 const re=()=>{HIS.n=50;hisPinta(d)};
 d.querySelector("#hisq").oninput=e=>{HIS.q=e.target.value;re()};
 d.querySelector("#hist").onchange=e=>{HIS.t=e.target.value;re()};
 d.querySelector("#hism0").onchange=e=>{HIS.m=e.target.value;re()};
 d.querySelector("#hism").onclick=()=>{HIS.n+=50;hisPinta(d)};
 hisPinta(d)}
/* Botón bajo «Últimos registros» y la fecha de cada uno en la lista corta */
function hisBoton(){const rl=$("#rl");if(!rl)return;let b=$("#hisv");
 if(!recs.length){if(b)b.remove();return}
 if(!b){b=document.createElement("button");b.type="button";b.id="hisv";b.className="btn ghost hisv";b.onclick=()=>hisAbre();rl.after(b)}
 b.textContent=`Ver todo el historial (${recs.length})`}
{const pv=panel;panel=function(){const r=pv.apply(this,arguments);try{hisBoton()}catch(e){}return r}}
try{hisBoton()}catch(e){}
/* En el buscador de acciones (Ctrl+K) */
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(Array.isArray(A))A.push(["Historial de registros","historial registros buscar borrar corregir todos lista",()=>{tab(3);setView("inf");hisAbre()}]);return A}}
