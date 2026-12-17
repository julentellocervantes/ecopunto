/* =====================================================================
   v29 · Que no se pierdan los datos de este dispositivo
   Sin organización compartida, todo vive en el navegador. Borrar los datos de navegación, o que
   Safari limpie una web tras días sin abrirla, lo borra todo. La copia de seguridad ya existía,
   pero nadie la recordaba.
   - Se anota cuándo se hizo la última copia y se muestra en «Copia de seguridad e importar».
   - Aviso en la campana (con «Descargar») si hay registros y la última copia tiene más de 30 días,
     o nunca se ha hecho y el primer registro tiene más de 14.
   - Se pide al navegador almacenamiento persistente (una vez) tras las primeras recogidas.
   ===================================================================== */
const BK_DIAS=30;
function bkUltima(){return +S.get("ep_bklast",0)||0}
function bkToca(){if(cloud()||recs.length<5)return false;const l=bkUltima(),now=Date.now();
 if(l)return now-l>BK_DIAS*DAY;const first=Math.min(...recs.map(r=>r.ts));return now-first>14*DAY}
{const b0=v9Backup;v9Backup=function(){const r=b0.apply(this,arguments);S.set("ep_bklast",Date.now());try{avBadge(avList())}catch(e){}return r}}
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{if(bkToca()){const l=bkUltima();
 L.push({id:"bk:"+Math.floor(Date.now()/(7*DAY)),k:"bk",ic:"💾",t:"Copia de seguridad",
  d:l?`La última es de hace ${Math.floor((Date.now()-l)/DAY)} días. Los datos solo están en este dispositivo.`:`Aún no hay ninguna y los ${recs.length} registros solo están en este dispositivo.`,a:{bk:1}})}}catch(e){}return L}}
{const d0=v9Data;v9Data=function(){const r=d0.apply(this,arguments);try{const d=document.querySelector(".xdlg:last-of-type")||document.querySelector(".xdlg"),w=d&&d.querySelector(".wsub");
 if(w&&!cloud()){const p=document.createElement("p");p.className="bkult"+(bkToca()?" warn":"");p.id="bkult";const l=bkUltima();
  p.textContent=l?`Última copia: ${new Date(l).toLocaleDateString(document.documentElement.lang||"es-ES",{day:"numeric",month:"long",year:"numeric"})} (hace ${Math.max(0,Math.floor((Date.now()-l)/DAY))} días).`:"Todavía no has hecho ninguna copia en este dispositivo.";w.after(p)}}catch(e){}return r}}
/* Almacenamiento persistente: tras guardar unas recogidas en modo local */
function bkPersist(){if(cloud()||S.get("ep_persist",0)||recs.length<3)return;if(!(navigator.storage&&navigator.storage.persist))return;
 S.set("ep_persist",1);navigator.storage.persisted().then(p=>p||navigator.storage.persist()).catch(()=>{})}
{const s0=S.set;S.set=function(k){const r=s0.apply(this,arguments);if(k==="ep_recs")try{bkPersist()}catch(e){}return r}}
try{avBadge(avList())}catch(e){}
