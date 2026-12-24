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
 return`<li class="hisr"><span class="hise" aria-hidden="true">${t.e}</span><span class="hist"><b>${esc(t.n)}</b><small>${[fd(r.ts),dondeDe(r)].filter(Boolean).map(esc).join(" · ")}${r.tipo==="electronica"?" · "+(r.reuse?"segunda vida":"reciclado"):""}</small></span>
 <b class="hisk">${r.est?"≈ ":""}${fmt(r.kg)} kg</b>${del?`<span class="hisbt"><button type="button" class="hised" data-id="${esc(String(r.id))}" aria-label="Corregir registro: ${esc(t.n)}, ${fmt(r.kg)} kg, ${esc(fd(r.ts))}" title="Corregir">✎</button><button type="button" class="x hisx" data-id="${esc(String(r.id))}" aria-label="Borrar registro: ${esc(t.n)}, ${fmt(r.kg)} kg, ${esc(fd(r.ts))}" title="Borrar">×</button></span>`:'<span class="hisx0" aria-hidden="true"></span>'}</li>`}
function hisPinta(d){const L=hisFiltra(),kg=L.reduce((a,r)=>a+r.kg,0),out=d.querySelector("#hisl"),mas=d.querySelector("#hism");
 d.querySelector("#hisn").textContent=L.length?`${L.length} ${L.length===1?"registro":"registros"} · ${fmt(kg)} kg`:"Ningún registro con estos filtros";
 out.innerHTML=L.slice(0,HIS.n).map(hisFila).join("")||'<li class="empty">Prueba con otro texto, tipo o mes.</li>';
 mas.hidden=L.length<=HIS.n;mas.textContent=`Ver ${Math.min(50,L.length-HIS.n)} más`;
 out.querySelectorAll("button.hised").forEach(b=>b.onclick=()=>{xDlgClose(true);hisEdita(b.dataset.id)});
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
 hisPinta(d);if(seguir)setTimeout(()=>{if(!d.isConnected)return;const m=d.querySelector(".mpdi");if(m)m.scrollTop=0;const q=d.querySelector("#hisq");if(q&&!d.contains(document.activeElement)||document.activeElement.closest("#hisl"))q.focus({preventScroll:true})},80)}
/* Botón bajo «Últimos registros» y la fecha de cada uno en la lista corta */
function hisBoton(){const rl=$("#rl");if(!rl)return;let b=$("#hisv");
 if(!recs.length){if(b)b.remove();return}
 if(!b){b=document.createElement("button");b.type="button";b.id="hisv";b.className="btn ghost hisv";b.onclick=()=>hisAbre();rl.after(b)}
 b.textContent=`Ver todo el historial (${recs.length})`}
{const pv=panel;panel=function(){const r=pv.apply(this,arguments);try{hisBoton()}catch(e){}return r}}
try{hisBoton()}catch(e){}
/* En el buscador de acciones (Ctrl+K) */
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(Array.isArray(A))A.push(["Historial de registros","historial registros buscar borrar corregir todos lista",()=>{tab(3);setView("inf");hisAbre()}]);return A}}

/* =====================================================================
   v26 · Corregir un registro desde el historial
   Antes un error (5 kg en vez de 0,5, el departamento equivocado) solo se arreglaba borrando y
   volviendo a anotar, y la fecha original se perdía. «Corregir» abre el registro con sus datos.
   - En este dispositivo: se cambia en el sitio (con PIN si lo hay).
   - En una organización compartida (solo responsables): se guarda el registro corregido con su
     fecha y después se quita el original, con las mismas funciones del servidor que anotar y borrar;
     el cambio queda en el registro de actividad. Hace falta conexión.
   ===================================================================== */
function hisOpts(L,v){const a=L.slice();if(v&&!a.includes(v))a.unshift(v);return a.map(x=>`<option${x===v?" selected":""}>${esc(x)}</option>`).join("")}
function hisEdita(id){const r=recs.find(x=>String(x.id)===String(id));if(!r){toast("Ese registro ya no está");hisAbre(true);return}
 if(cloud()&&!(ORG&&ORG.is_admin)&&String(r.id)[0]!=="q"){toast("Solo un responsable puede corregir registros");return}
 const tipos=(typeof TON!=="undefined"&&TON.length?TON:Object.keys(T)).slice();if(!tipos.includes(r.tipo))tipos.unshift(r.tipo);
 const d=xDlg("Corregir registro",`<form class="hised" id="hised" novalidate>
  <div class="field"><label for="het">Tipo</label><select id="het">${tipos.map(k=>`<option value="${k}"${k===r.tipo?" selected":""}>${esc(T[k].n)}</option>`).join("")}</select></div>
  <div class="field"><label for="hek">Kilos</label><input id="hek" type="text" inputmode="decimal" autocomplete="off" value="${esc(String(r.kg).replace(".",","))}" aria-describedby="heerr"></div>
  <div class="field"><label for="hed">Fecha</label><input id="hed" type="date" value="${isoD(r.ts)}" max="${isoD()}"></div>
  <div class="field"><label for="hec">${esc(GL)}</label><select id="hec">${hisOpts(CLASES,r.clase)}</select></div>
  <div class="field"><label for="hez">Zona</label><select id="hez">${hisOpts(ZONAS,r.zona)}</select></div>
  <label class="hechk" id="herw"><input type="checkbox" id="her"${r.reuse?" checked":""}> Segunda vida (reutilizado, no reciclado)</label>
  <label class="hechk"><input type="checkbox" id="hee"${r.est?" checked":""}> Peso estimado (no pesado en báscula)</label>
  <p class="err" id="heerr" role="alert"></p>
  <div class="hebt"><button type="button" class="btn ghost" id="hecan">Cancelar</button><button type="submit" class="btn" id="heok">Guardar corrección</button></div>
  ${cloud()&&String(r.id)[0]!=="q"?'<p class="foot">Se guarda como un registro nuevo con la misma fecha y se quita el original. Queda anotado en la actividad.</p>':""}</form>`,{focus:"#hek"});
 const rw=()=>{d.querySelector("#herw").hidden=d.querySelector("#het").value!=="electronica"};rw();d.querySelector("#het").onchange=rw;
 d.querySelector("#hecan").onclick=()=>{xDlgClose(true);hisAbre(true)};
 d.querySelector("#hised").onsubmit=async e=>{e.preventDefault();const er=d.querySelector("#heerr"),k=d.querySelector("#hek");er.textContent="";k.removeAttribute("aria-invalid");
  const kg=parseFloat(k.value.trim().replace(",","."));
  if(!(kg>0&&kg<=10000)){er.textContent="Escribe los kilos: un número mayor que 0 y hasta 10 000.";k.setAttribute("aria-invalid","true");k.focus();return}
  const dv=d.querySelector("#hed").value;if(!dv||dv>isoD()){er.textContent="Elige una fecha que no sea futura.";d.querySelector("#hed").focus();return}
  const tipo=d.querySelector("#het").value;
  let ts=r.ts;if(dv!==isoD(r.ts)){const[y,m,dd]=dv.split("-").map(Number),o=new Date(r.ts);ts=new Date(y,m-1,dd,o.getHours(),o.getMinutes()).getTime();if(ts>Date.now())ts=Date.now()}
  const nv={tipo,kg:Math.round(kg*100)/100,ts,clase:d.querySelector("#hec").value,zona:d.querySelector("#hez").value,reuse:tipo==="electronica"&&d.querySelector("#her").checked,est:d.querySelector("#hee").checked};
  if(["tipo","kg","ts","clase","zona","reuse","est"].every(c=>nv[c]===r[c]||(c==="reuse"||c==="est")&&!!nv[c]===!!r[c])){xDlgClose(true);hisAbre(true);toast("No había nada que cambiar");return}
  const ok=d.querySelector("#heok");ok.disabled=true;
  try{if(await hisGuarda(r,nv)){xDlgClose(true);hisAbre(true)}}finally{ok.disabled=false}};
}
async function hisGuarda(r,nv){
 if(!cloud()){if(!(await askPin("Escribe el PIN para corregir el registro.")))return false;Object.assign(r,nv);recs.sort((a,b)=>b.ts-a.ts);saveLocal();panel();toast("✓ Registro corregido");return true}
 if(String(r.id)[0]==="q"){const cid=String(r.id).slice(1);while(ENVIA===cid)await new Promise(o=>setTimeout(o,50));
  if(Q().some(x=>x.cid===cid)){setQ(Q().map(x=>x.cid===cid?Object.assign({},x,nv):x));Object.assign(r,nv);panel();flush();toast("✓ Registro corregido");return true}
  /* v55.0.1 · ya se había enviado: se corrige en el servidor */
  r=await deCola(cid);if(!r||!ORG.is_admin){toast("Solo un responsable puede corregir registros");return false}}
 if(!navigator.onLine){toast("Para corregir un registro compartido hace falta conexión");return false}
 const cid="c"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 const a=await sb.rpc("ep_add",{p_code:ORG.code,p_client_id:cid,p_ts:new Date(nv.ts).toISOString(),p_grp:nv.clase,p_zona:nv.zona,p_tipo:nv.tipo,p_kg:nv.kg,p_reuse:!!nv.reuse,p_est:!!nv.est});
 if(a.error){toast("No se pudo corregir: "+errMsg(a.error));return false}
 const b=await sb.rpc("ep_delete",{p_id:r.id});
 if(b.error){toast("Se guardó la corrección, pero el registro original sigue ahí. Bórralo desde el historial.");await pull();return true}
 Object.assign(r,nv,{cid});await pull();panel();toast("✓ Registro corregido para todos");return true}

/* v28 · Descargar en CSV exactamente lo filtrado (mismo formato que Balance › Datos) */
function hisCsv(L){const q=csvQ;
 return["fecha,"+q(GL.toLowerCase())+",zona,tipo,kg,segunda_vida,metodo,co2e_evitado_kg"].concat(L.map(r=>[isoD(r.ts),q(r.clase),q(r.zona),q(T[r.tipo]?T[r.tipo].n:r.tipo),r.kg,r.tipo==="electronica"?(r.reuse?"si":"no"):"",r.est?"estimado":"pesado",Math.round(co2(r)*100)/100].join(","))).join("\n")}
function hisCsvNombre(){const p=["EcoPunto",fslug(),"historial"];if(HIS.t&&T[HIS.t])p.push(norm(T[HIS.t].n).replace(/ /g,"_"));if(HIS.m)p.push(HIS.m);if(HIS.q.trim())p.push("busqueda");return p.join("_")+".csv"}
{const hp=hisPinta;hisPinta=function(d){hp(d);let b=d.querySelector("#hiscsv");const n=hisFiltra().length;
 if(!b){const w=document.createElement("div");w.className="hisbar";const s=d.querySelector("#hisn");s.before(w);w.appendChild(s);
  b=document.createElement("button");b.type="button";b.id="hiscsv";b.className="btn ghost hiscsv";w.appendChild(b);
  b.onclick=()=>{const L=hisFiltra();if(L.length)saveFile(hisCsvNombre(),hisCsv(L))}}
 b.hidden=!n;b.textContent=n===recs.length?"Descargar CSV":`Descargar CSV (${n})`}}
