/* =====================================================================
   v43 · Panel de varias sedes
   1. Ranking de sedes por separación, kilos por persona o constancia, con el
      puesto que tenían en el periodo anterior.
   2. Alertas por sede: sin registros desde hace días, separación por debajo
      del objetivo y caída fuerte de kilos. Salen en la vista y en Avisos.
   3. CSV de la comparación y texto para el comité.
   ===================================================================== */
SPK.add("ep_sedrk");
const SED_RK=[["sep","Separación"],["kgp","Kilos por persona"],["dias","Días con registro"],["kg","Kilos"]];
let SEDRK=S.get("ep_sedrk","sep");if(!SED_RK.some(r=>r[0]===SEDRK))SEDRK="sep";
/* Periodo anterior de la misma duración (los mismos días) */
function sedPrev(a,z){const fin=Math.min(z,Date.now()),d=fin-a;if(z!==Infinity&&z<=Date.now())return[a-(z-a),a];return[a-d,a]}
function sedRanking(k,a,z){k=k||SEDRK;const L=recs.filter(r=>r.ts>=a&&r.ts<z),[pa,pz]=sedPrev(a,z),P=compOk(pa,pz)?recs.filter(r=>r.ts>=pa&&r.ts<pz):[];
 const val=x=>k==="kgp"?(x.kgp===null?-1:x.kgp):k==="kg"?x.kg:k==="dias"?x.dias:(x.kg?x.sep:-1);
 const ord=St=>St.filter(x=>x.s.id).sort((p,q)=>val(q)-val(p));
 const now=ord(sedeStats(L)),ant=ord(sedeStats(P)).filter(x=>x.kg>0);
 return now.map((x,i)=>{const j=ant.findIndex(y=>y.s.id===x.s.id);return{x,pos:i+1,ant:j<0?null:j+1,v:val(x)}})}
function sedFmt(k,v){if(v<0)return"—";return k==="sep"?Math.round(v)+" %":k==="dias"?String(v):fmt(v)+" kg"}
/* Alertas por sede (últimos 30 días frente a los 30 anteriores) */
function sedAlertas(){try{xsLoad()}catch(e){return[]}if(XS.sedes.length<2)return[];
 const now=Date.now(),obj=(typeof dirBiz==="function"?dirBiz().sepm:80),A=[];
 const L30=recs.filter(r=>r.ts>=now-30*DAY),P30=recs.filter(r=>r.ts>=now-60*DAY&&r.ts<now-30*DAY),S30=sedeStats(L30),SP=sedeStats(P30);
 XS.sedes.forEach(s=>{const mine=recs.filter(r=>sedeOf(r.zona)===s);if(!mine.length)return;const last=Math.max(...mine.map(r=>r.ts)),dd=Math.floor((now-last)/DAY);
  const x=S30.find(y=>y.s.id===s.id),p=SP.find(y=>y.s.id===s.id);
  if(dd>=7)A.push({id:"sd:"+s.id+":idle:"+Math.floor(last/DAY),s,k:"idle",t:s.n,d:`Lleva ${dd} días sin registrar recogidas`});
  if(x&&x.kg>=20&&Math.round(x.sep)<obj)A.push({id:"sd:"+s.id+":sep:"+Math.floor(now/(7*DAY)),s,k:"sep",t:s.n,d:`En los últimos 30 días separa el ${Math.round(x.sep)} %, por debajo del objetivo (${obj} %)`});
  if(x&&p&&p.kg>=20&&x.kg<p.kg*0.6)A.push({id:"sd:"+s.id+":caida:"+Math.floor(now/(7*DAY)),s,k:"caida",t:s.n,d:`Ha registrado un ${Math.round((1-x.kg/p.kg)*100)} % menos de kilos que en los 30 días anteriores`})});
 return A}
function sedCsv(){const [a,z]=perRange(SEDP),St=sedeStats(recs.filter(r=>r.ts>=a&&r.ts<z)),per=(SPER.find(p=>p[0]===SEDP)||[,""])[1];
 const rows=[["Sede","Ciudad","Personas","Kilos","Kg por persona","Separado (%)","CO2 evitado (kg)","Recogidas","Días con registro"]].concat(St.map(x=>[x.s.n,x.s.c||"",x.s.p||"",x.kg.toFixed(1).replace(".",","),x.kgp===null?"":x.kgp.toFixed(2).replace(".",","),x.kg?Math.round(x.sep):"",x.co2.toFixed(1).replace(".",","),x.n,x.dias]));
 saveFile(`Sedes_${fslug()}_${norm(per).replace(/\s+/g,"_")}.csv`,"\ufeff"+rows.map(r=>r.map(csvQ).join(";")).join("\n"))}
function sedTexto(){const [a,z]=perRange(SEDP),R=sedRanking("sep",a,z).filter(r=>r.x.kg>0),per=((SPER.find(p=>p[0]===SEDP)||[,""])[1]).toLowerCase(),Al=sedAlertas();
 if(!R.length)return"";const top=R[0],last=R[R.length-1];
 return`Sedes de ${orgName()} (${per}): ${R.length} sedes con registros. La que mejor separa es ${top.x.s.n} (${Math.round(top.x.sep)} %)`+(R.length>1?` y la que más margen tiene es ${last.x.s.n} (${Math.round(last.x.sep)} %).`:".")+(Al.length?` Alertas: ${Al.map(x=>x.t+": "+x.d.charAt(0).toLowerCase()+x.d.slice(1)).join("; ")}.`:" Ninguna sede tiene alertas.")}
function sedExtra(){const box=$("#sedb");if(!box||!XS.sedes.length||$("#sedrk"))return;
 const [a,z]=perRange(SEDP),R=sedRanking(SEDRK,a,z),Al=sedAlertas(),cmp=box.querySelector(".sdcmp");
 const w=document.createElement("div");w.id="sedrk";w.className="sedrk";
 w.innerHTML=`<div class="sdtop"><h4 class="v9h">Ranking de sedes</h4><label for="sedrks" class="vh">Ordenar por</label><select id="sedrks">${SED_RK.map(([k,l])=>`<option value="${k}"${k===SEDRK?" selected":""}>${l}</option>`).join("")}</select></div>
 <ol class="sdrk">${R.map(r=>{const mv=r.ant===null?"":r.ant>r.pos?`<span class="up" title="Antes ${r.ant}.º">▲ ${r.ant-r.pos}</span>`:r.ant<r.pos?`<span class="dn" title="Antes ${r.ant}.º">▼ ${r.pos-r.ant}</span>`:`<span class="ig" title="Igual que antes">=</span>`;
  return`<li><span class="pos">${r.pos}</span><b>${esc(r.x.s.n)}</b><span class="val">${sedFmt(SEDRK,r.v)}</span>${mv}</li>`}).join("")}</ol>
 ${R.some(r=>r.ant!==null)?`<p class="foot">Las flechas comparan con el periodo anterior de la misma duración.</p>`:""}
 <h4 class="v9h">Alertas por sede</h4>${Al.length?`<ul class="sdal">${Al.map(x=>`<li class="sa-${x.k}"><b>${esc(x.t)}</b> <span>${esc(x.d)}</span></li>`).join("")}</ul>`:`<p class="wsub wok">✓ Ninguna sede tiene alertas en los últimos 30 días.</p>`}
 <div class="v9row"><button type="button" class="btn ghost" id="sedcsv">Descargar CSV</button><button type="button" class="btn ghost" id="sedcp">Copiar para el comité</button></div>`;
 if(cmp)cmp.before(w);else box.appendChild(w);
 $("#sedrks").onchange=e=>{SEDRK=e.target.value;S.set("ep_sedrk",SEDRK);sedView()};$("#sedcsv").onclick=sedCsv;
 $("#sedcp").onclick=async()=>{const t=sedTexto();if(!t){toast("Aún no hay registros en este periodo");return}try{await navigator.clipboard.writeText(t);toast("✓ Texto copiado")}catch(e){toast("No se pudo copiar")}}}
{const s0=sedView;sedView=function(){const r=s0.apply(this,arguments);try{sedExtra()}catch(e){}return r}}
/* En Avisos */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{sedAlertas().forEach(x=>L.push({id:x.id,k:"sede",ic:typeof xic==="function"?xic("sede"):"🏢",t:"Sede "+x.t,d:x.d,a:{sede:1}}))}catch(e){}return L}}
{const a0=avOpen;avOpen=function(){const r=a0.apply(this,arguments);try{const L=avList();L.forEach((x,i)=>{if(!x.a||!x.a.sede)return;const d=document.querySelector(".xdlg:last-of-type"),b=d&&d.querySelector(`[data-av="${i}"]`);
 if(b){b.removeAttribute("data-av");b.textContent="Ver sedes";b.onclick=()=>{xDlgClose(true);tab(3);setView("sed")}}})}catch(e){}return r}}
