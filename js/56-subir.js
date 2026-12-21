/* =====================================================================
   v47 · Subir los datos de este dispositivo y descargar todo
   1. Al conectarse a una organización compartida como responsable, si este
      dispositivo tiene registros anotados antes (sin conexión), la app ofrece
      subirlos a la organización de una vez (ep_import, supabase/v47_importar_exportar.sql).
      No duplica: cada registro sube con el id que tenía aquí. Los datos de ejemplo no suben.
   2. Importar un CSV como responsable también usa ep_import: antes, por encima de
      300 registros en una hora, el servidor rechazaba el resto y se perdían.
   3. Ajustes › «Descargar todo»: la copia completa de la organización (registros,
      entregas al gestor, cifras de la empresa, equipo, inventario, sedes, mapa,
      avisos y auditoría) en Excel y en JSON.
   Sin el SQL de v47, todo sigue como antes.
   ===================================================================== */
const UP_LOTE=1000;
const upKey=()=>"ep_upl_"+ORG.code;
/* Registros de este dispositivo que no son de ejemplo */
function upLocales(){const r=S.get("ep_recs",[]);return Array.isArray(r)?recsOk(r).filter(x=>String(x.id)[0]!=="s"):[]}
const upItem=r=>({id:("loc-"+r.id).slice(0,64),ts:new Date(r.ts).toISOString(),grp:r.clase,zona:r.zona,tipo:r.tipo,kg:Number(r.kg),reuse:!!r.reuse,est:!!r.est});
/* Sube en lotes; devuelve {nuevos, repetidos, descartados} o null si el servidor no tiene ep_import */
async function upEnviar(L,prog){const tot={nuevos:0,repetidos:0,descartados:0},code=ORG.code;
 for(let i=0;i<L.length;i+=UP_LOTE){const {data,error}=await sb.rpc("ep_import",{p_code:code,p_items:L.slice(i,i+UP_LOTE)});
  if(error){if(i===0&&(error.code==="PGRST202"||/ep_import/.test(error.message||"")))return null;throw error}
  ["nuevos","repetidos","descartados"].forEach(k=>tot[k]+=Number(data&&data[k])||0);if(prog)prog(Math.min(L.length,i+UP_LOTE),L.length)}
 return tot}
function upResumen(t){return [t.nuevos?`${t.nuevos} nuevos`:"",t.repetidos?`${t.repetidos} ya estaban`:"",t.descartados?`${t.descartados} no encajan con los grupos o zonas de la organización`:""].filter(Boolean).join(" · ")||"Nada que subir"}
/* 1. Ofrecer subir lo de este dispositivo */
function upOfrece(){if(!cloud()||eqRole()!=="responsable"||S.get(upKey(),0))return;const L=upLocales();if(!L.length)return;
 const kg=L.reduce((s,r)=>s+r.kg,0);
 const d=xDlg("Subir los datos de este dispositivo",`<p class="wsub">Este dispositivo tiene ${L.length} registros (${fmt(kg)} kg) anotados antes de conectarse a ${esc(ORG.name)}. Si los subes, los verá todo el equipo y contarán en el balance y los informes.</p>
  <p class="hint">No se duplican aunque los subas dos veces. Los datos de ejemplo no se suben.</p><div id="upst" aria-live="polite"></div>
  <div class="v9row"><button type="button" class="btn" id="upgo">Subir ${L.length} registros</button><button type="button" class="btn ghost" id="upno">Ahora no</button></div>`);
 $("#upno").onclick=()=>{S.set(upKey(),"no");xDlgClose()};
 $("#upgo").onclick=async()=>{const b=$("#upgo");b.disabled=true;const st=$("#upst");
  try{const t=await upEnviar(L.map(upItem),(n,m)=>{st.textContent=`Subiendo… ${n} de ${m}`});
   if(!t){st.textContent="El servidor aún no admite subir datos de golpe.";b.disabled=false;return}
   S.set(upKey(),"ok");st.textContent="✓ "+upResumen(t);toast("✓ Datos subidos a "+ORG.name);await pull();setTimeout(()=>xDlgClose(),1500)}
  catch(e){st.textContent="No se ha podido subir: "+errMsg(e);b.disabled=false}}}
{const c0=connect;connect=async function(){const r=await c0.apply(this,arguments);try{upOfrece()}catch(e){}return r}}
/* 2. Importar CSV como responsable: de golpe y sin perder registros */
{const i0=v9Import;v9Import=async function(R){if(!R||!R.ok||!R.ok.length||!cloud()||eqRole()!=="responsable")return i0.apply(this,arguments);
 const sal=Date.now().toString(36);
 try{const t=await upEnviar(R.ok.map((r,i)=>upItem(Object.assign({},r,{id:"csv-"+sal+"-"+i}))));if(!t)return i0.apply(this,arguments);
  await pull();refreshViews();toast("✓ "+upResumen(t))}catch(e){toast("No se ha podido importar: "+errMsg(e))}}}
/* 3. Descargar todo */
async function upTodo(){if(!cloud()||eqRole()!=="responsable"){toast("Solo un responsable puede descargar todo");return}
 const {data,error}=await sb.rpc("ep_export",{p_code:ORG.code});if(error||!data){toast("No se ha podido preparar la copia: "+errMsg(error));return}
 const d=isoD(),base=`EcoPunto_${fslug()}_${d}`,tn=k=>T[k]?T[k].n:k,f=v=>v?String(v).slice(0,10):"";
 const R=data.registros||[],G=data.entregas_gestor||[],E=(data.responsables||[]).map(x=>[x.email,"responsable",f(x.desde)]).concat((data.equipo||[]).map(x=>[x.email,x.papel,f(x.desde)]));
 const sh=[{n:"Registros",h:[0],w:[12,22,22,22,10,12,12,28],rows:[["Fecha",GL,"Zona","Residuo","Kg","Reutilizado","Estimado","Anotado por"]].concat(R.map(r=>[f(r.fecha),r.grupo,r.zona,tn(r.tipo),Number(r.kg),r.reutilizado?"Sí":"",r.estimado?"Sí":"",r.anotado_por||""]))},
  {n:"Entregas al gestor",h:[0],w:[12,22,12,10,24,16,30],rows:[["Fecha","Residuo","Código LER","Kg","Gestor","Documento","Observaciones"]].concat(G.map(x=>[x.f,tn(x.t),x.l||"",Number(x.kg)||0,x.g||"",x.n||"",x.o||""]))},
  {n:"Equipo",h:[0],w:[32,16,12],rows:[["Correo","Papel","Desde"]].concat(E)}];
 dlBlob(xlsx(sh),base+".xlsx");
 dlBlob(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}),base+".json");
 toast(`✓ Copia descargada: ${R.length} registros y ${G.length} entregas`)}
{const os=openSheet;openSheet=function(){os.apply(this,arguments);const has=$("#supall"),ok=cloud()&&eqRole()==="responsable";
 if(!ok){if(has)has.remove();return}if(has)return;const anchor=$("#sv9dat");if(!anchor)return;
 const b=document.createElement("button");b.type="button";b.id="supall";b.className="srow org-only";
 b.innerHTML=`<span class="sri">${sico("dl")}</span><span class="srt"><b>Descargar todo</b><small>Copia completa de la organización en Excel y JSON</small></span><span class="srch" aria-hidden="true">›</span>`;
 b.onclick=()=>{closeSheet();setTimeout(upTodo,60)};anchor.after(b)}}
