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
/* v51 · Una fila por sede, la primera la que mejor va, con todo lo suyo: antes había una frase, una clasificación, una lista de
   alertas y una tarjeta por sede, y las mismas cifras salían tres veces.
   La barra lleva el resto al final: donde acaba el color está lo que separa, y la raya es el objetivo */
function sedPanel(box){const ed=xsCanEdit(),[a,z]=perRange(SEDP),L=recs.filter(r=>r.ts>=a&&r.ts<z),R=sedRanking(SEDRK,a,z),Al=sedAlertas(),ob=Math.round(dirBiz().sepm||80),sin=sedeStats(L).find(x=>!x.s.id),
  by={},tot={};L.forEach(r=>{const s=sedeOf(r.zona),k=s?s.id:"";(by[k]=by[k]||{})[r.tipo]=(by[k][r.tipo]||0)+r.kg;tot[r.tipo]=(tot[r.tipo]||0)+r.kg});
 const O=Object.keys(tot).filter(t=>t!=="resto").sort((p,q)=>tot[q]-tot[p]),V=O.length>5?O.slice(0,4):O,c=t=>(T[t]||T.resto).c,hayR=!!tot.resto,tr=t=>typeof i18nStr==="function"?i18nStr(t):t,
  LB={sep:"separado del resto",kgp:"por persona",dias:"días con registro",kg:""},pc=(v,k)=>v/k<.005?"<1":Math.round(v/k*100);
 const barra=x=>{const m=by[x.s.id]||{},ot=O.slice(V.length).reduce((s,t)=>s+(m[t]||0),0),P=V.filter(t=>m[t]).map(t=>[tipoC(t),m[t],`style="--c:${c(t)};flex:${m[t]}"`]).concat(ot?[["Otros",ot,`class="ot" style="flex:${ot}"`]]:[],m.resto?[[tipoC("resto"),m.resto,`style="--c:${c("resto")};flex:${m.resto}"`]]:[]);
  return`<div class="sdbar" role="img" aria-label="${esc(P.map(q=>`${tr(q[0])} ${pc(q[1],x.kg)} %`).join(", "))}"><span class="mmb">${P.map(q=>`<i ${q[2]}></i>`).join("")}</span>${hayR?`<s style="left:${ob}%"></s>`:""}</div>`};
 let hayMv=0;const fila=(r,x)=>{const mv=!r||r.ant===null?"":r.ant>r.pos?`<span class="up" title="Antes ${r.ant}.º">▲ ${r.ant-r.pos}</span>`:r.ant<r.pos?`<span class="dn" title="Antes ${r.ant}.º">▼ ${r.pos-r.ant}</span>`:"",
   f=[SEDRK!=="kg"&&`<b>${fmt(x.kg)}</b> kg`,SEDRK!=="kgp"&&x.kgp!==null&&`<b>${fmt(x.kgp)}</b> kg por persona`,SEDRK!=="sep"&&hayR&&`<b>${Math.round(x.sep)} %</b> separado`,SEDRK!=="dias"&&`<b>${x.dias}</b> ${x.dias===1?"día con registro":"días con registro"}`].filter(Boolean),A=Al.filter(y=>y.s.id===x.s.id),
   d=[x.s.c&&`<span data-noi18n>${esc(x.s.c)}</span>`,x.s.p>0&&`<span>${x.s.p} ${x.s.p===1?"persona":"personas"}</span>`].filter(Boolean).join(", ");if(mv)hayMv=1;
  return`<li class="sdrow" data-sd="${esc(x.s.id)}"><span class="pos">${r?r.pos:""}</span><div class="sdh"><b${x.s.id?" data-noi18n":""}>${esc(x.s.n)}</b>${d?`<small>${d}</small>`:""}</div>
   ${r?`<p class="sdv">${mv}<b>${sedFmt(SEDRK,r.v)}</b>${LB[SEDRK]?`<small>${LB[SEDRK]}</small>`:""}</p>`:""}
   ${x.kg?barra(x)+`<p class="sdk">${f.map(q=>`<span>${q}</span>`).join("")}</p>`:`<p class="sdk"><span>Nada anotado en este periodo</span></p>`}
   ${A.length?`<ul class="sdal">${A.map(y=>`<li class="sa-${y.k}">${esc(y.d)}</li>`).join("")}</ul>`:""}</li>`};
 box.innerHTML=`<div class="sdtop"><div class="field"><label for="sedp">Periodo</label><select id="sedp">${SPER.map(([k,l])=>`<option value="${k}"${k===SEDP?" selected":""}>${l}</option>`).join("")}</select></div>
  <div class="field"><label for="sedrks">Ordenar por</label><select id="sedrks">${SED_RK.map(([k,l])=>`<option value="${k}"${k===SEDRK?" selected":""}>${l}</option>`).join("")}</select></div></div>
 ${L.length?`<ul class="mml">${V.map(t=>`<li><i style="--c:${c(t)}" aria-hidden="true"></i><span>${esc(tipoC(t))}</span></li>`).join("")}${O.length>V.length?`<li><i class="ot" aria-hidden="true"></i><span>Otros</span></li>`:""}${hayR?`<li><i style="--c:${c("resto")}" aria-hidden="true"></i><span>${esc(tipoC("resto"))}</span></li><li class="ob"><s aria-hidden="true"></s><span>Objetivo: ${ob} % separado</span></li>`:""}</ul>`:""}
 <ol class="sdrk">${R.map(r=>fila(r,r.x)).join("")}${sin?fila(null,sin):""}</ol>
 ${hayMv?`<p class="foot">Las flechas comparan con el periodo anterior de la misma duración.</p>`:""}
 <div class="v9row"><button type="button" class="btn ghost" id="sedcp">Copiar para el comité</button><button type="button" class="btn ghost" id="sedcsv">Descargar CSV</button>${ed?`<button type="button" class="btn ghost" id="sedcfg">Editar sedes</button>`:""}</div>`;
 $("#sedp").onchange=e=>{SEDP=e.target.value;S.set("ep_sedp",SEDP);sedView();$("#sedp").focus()};$("#sedrks").onchange=e=>{SEDRK=e.target.value;S.set("ep_sedrk",SEDRK);sedView();$("#sedrks").focus()};$("#sedcsv").onclick=sedCsv;const b=$("#sedcfg");if(b)b.onclick=sedesEdit;
 $("#sedcp").onclick=async()=>{const t=sedTexto();if(!t){toast("Aún no hay registros en este periodo");return}try{await navigator.clipboard.writeText(t);toast("✓ Texto copiado")}catch(e){toast("No se pudo copiar")}}}
/* En Avisos */
{const l0=avList;avList=function(){const L=l0.apply(this,arguments);try{sedAlertas().forEach(x=>L.push({id:x.id,k:"sede",ic:typeof xic==="function"?xic("sede"):"🏢",t:"Sede "+x.t,d:x.d,a:{sede:1}}))}catch(e){}return L}}
{const a0=avOpen;avOpen=function(){const r=a0.apply(this,arguments);try{const L=avList();L.forEach((x,i)=>{if(!x.a||!x.a.sede)return;const d=document.querySelector(".xdlg:last-of-type"),b=d&&d.querySelector(`[data-av="${i}"]`);
 if(b){b.removeAttribute("data-av");b.textContent="Ver sedes";b.onclick=()=>{xDlgClose(true);tab(3);setView("sed")}}})}catch(e){}return r}}
