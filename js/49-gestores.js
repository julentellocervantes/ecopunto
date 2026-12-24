/* =====================================================================
   v43 · Importar del gestor y cuadre
   1. «Importar del gestor»: el Excel, CSV o PDF que manda el gestor
      autorizado (certificados, listados de retiradas, DI) se convierte en
      entregas del archivo cronológico. Detecta las columnas (fecha, LER,
      residuo, kilos o toneladas, documento y gestor), enseña una vista previa
      y avisa de las entregas que ya estaban.
   2. «Cuadre con el gestor»: kilos anotados en la app frente a kilos que
      certifica el gestor, por residuo y año. Para la auditoría.
   Todo se lee en el dispositivo: los archivos no se suben a ningún sitio.
   ===================================================================== */

/* ---------- Lectores de archivo ---------- */
/* XLSX sin librerías: un .xlsx es un ZIP con XML dentro. */
async function gImpUnzip(buf){const v=new DataView(buf),u8=new Uint8Array(buf),out={};let e=-1;
 for(let i=u8.length-22;i>=Math.max(0,u8.length-65558);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error("El archivo no es un Excel válido");
 const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const dec=new TextDecoder();
 for(let k=0;k<n;k++){if(v.getUint32(p,true)!==0x02014b50)break;
  const meth=v.getUint16(p+10,true),csz=v.getUint32(p+20,true),fl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true),name=dec.decode(u8.subarray(p+46,p+46+fl));
  p+=46+fl+xl+cl;if(!/^xl\/(sharedStrings|workbook|worksheets\/sheet\d+)\.xml$/.test(name))continue;
  const lo=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true),raw=u8.subarray(lo,lo+csz);
  if(meth===0)out[name]=dec.decode(raw);
  else if(meth===8){if(typeof DecompressionStream!=="function")throw new Error("Este navegador no puede abrir Excel: guárdalo como CSV");
   const s=new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));out[name]=await new Response(s).text()}}
 return out}
async function gImpXlsx(buf){const z=await gImpUnzip(buf),P=new DOMParser();
 const ss=z["xl/sharedStrings.xml"]?[...P.parseFromString(z["xl/sharedStrings.xml"],"application/xml").getElementsByTagName("si")].map(si=>[...si.getElementsByTagName("t")].map(t=>t.textContent).join("")):[];
 const sh=Object.keys(z).filter(k=>/worksheets\/sheet\d+\.xml$/.test(k)).sort((a,b)=>parseInt(a.match(/(\d+)\.xml/)[1])-parseInt(b.match(/(\d+)\.xml/)[1]))[0];
 if(!sh)throw new Error("El Excel no tiene hojas");
 const doc=P.parseFromString(z[sh],"application/xml"),rows=[];
 const colN=r=>{const m=String(r||"").match(/^([A-Z]+)/);if(!m)return-1;let n=0;for(const ch of m[1])n=n*26+ch.charCodeAt(0)-64;return n-1};
 [...doc.getElementsByTagName("row")].forEach(rw=>{const row=[];[...rw.getElementsByTagName("c")].forEach((c,j)=>{const i=colN(c.getAttribute("r"));const t=c.getAttribute("t"),vv=c.getElementsByTagName("v")[0],is=c.getElementsByTagName("is")[0];
  let val=t==="s"?(ss[+(vv&&vv.textContent)]||""):t==="inlineStr"?(is?is.textContent:""):(vv?vv.textContent:"");
  /* v55.0.1 · un número de Excel llega con punto decimal: 1.234 toneladas se leían como 1.234.000 kg */if((!t||t==="n")&&val!==""&&isFinite(val))val=+val;
  row[i>=0?i:j]=val});rows.push([...row].map(x=>x==null?"":x))});
 return rows.filter(r=>r.some(x=>String(x).trim()))}
/* PDF: el texto de cada página, por líneas */
async function gImpPdf(buf){const lib=await import(new URL("vendor/pdfjs/pdf.min.mjs",document.baseURI).href);
 lib.GlobalWorkerOptions.workerSrc=new URL("vendor/pdfjs/pdf.worker.min.mjs",document.baseURI).href;
 const pdf=await lib.getDocument({data:new Uint8Array(buf)}).promise,pages=[];
 for(let i=1;i<=Math.min(pdf.numPages,60);i++){const pg=await pdf.getPage(i),tc=await pg.getTextContent(),L={};
  tc.items.forEach(it=>{if(!it.str)return;const y=Math.round(it.transform[5]/3);(L[y]=L[y]||[]).push([it.transform[4],it.str])});
  pages.push(Object.keys(L).sort((a,b)=>b-a).map(y=>L[y].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(" ").replace(/\s+/g," ").trim()).join("\n"))}
 return pages}

/* ---------- De filas a entregas ---------- */
const GIMP_COL={f:/^(fecha|date|dia)(\s|$)/,ler:/((^|\s)(ler|ewc)(\s|$)|cod(igo)? (ler|residuo)|lista europea)/,t:/(residuo|descripcion|material|fraccion|denominacion|waste)/,
 kg:/(kg|kilo|peso|cantidad|neto|quantity)/,tn:/(tonelada|(^|\s)(t|tn|tm)$)/,n:/(documento|albaran|(^|\s)di(\s|$)|(^|\s)n(o|um)?(\s|$)|numero|referencia|^ref|certificado)/,g:/(gestor|transportista|razon social|empresa|destinatario|planta)/};
function gImpDate(v){v=String(v==null?"":v).trim();if(!v)return"";
 if(/^\d{5}(\.\d+)?$/.test(v)){const d=new Date(Date.UTC(1899,11,30)+Math.floor(+v)*864e5);return d.toISOString().slice(0,10)}
 let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return diaIso(m[1],m[2],m[3]);
 m=v.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);if(m){const y=+m[3]<100?2000+ +m[3]:+m[3];return diaIso(y,m[2],m[1])}return""}
function gImpNum(v){if(typeof v==="number")return v;const s=String(v==null?"":v).replace(/[^\d.,\-]/g,"");if(!s)return NaN;return typeof numES==="function"?numES(s):parseFloat(s.replace(",","."))}
function gImpTipo(ler,desc){const c=String(ler||"").replace(/\D/g,"");if(c.length===6&&typeof LER!=="undefined"&&LER[c]&&GTON().includes(LER[c]))return LER[c];
 const d=norm(desc||"");if(!d)return"";
 const q=lerDe(d);if(q)return q;
 const K=[["escombros",/escombro|construccion|demolicion/],["neumaticos",/neumatico/],["animal",/sandach|subproductos? animal|restos carnic|visceras/],["sanitario",/sanitari|punzante/],["quimicos",/taladrina|contaminad|absorbente|aceites? (de )?(motor|mecaniz|hidraulic|industrial|lubric)/],["madera",/madera|palet/],["metal",/metal|chatarra|viruta|acero|hierro|cobre/],["textil",/textil|ropa/],["voluminosos",/voluminos|mueble/],["papel",/papel|carton/],["envases",/envase|plastic|lata|brik/],["vidrio",/vidrio/],["organico",/organic|biorresiduo|poda|aliment/],["electronica",/raee|electr|informat|ordenador/],["pilas",/pila|bateri|acumulador/],["toner",/toner|cartucho|tinta/],["bombillas",/lampara|bombilla|fluorescente|led/],["quimicos",/quimic|disolvente|pintura|peligros/],["aceite",/aceite/],["resto",/resto|mezcla|asimilable|urbano/]];
 const k=(K.find(([,re])=>re.test(d))||[])[0];if(k&&GTON().includes(k))return k;
 return Object.keys(T).find(k=>GTON().includes(k)&&d.includes(norm(T[k].n)))||""}
/* v50 · Los residuos de un desplegable: primero los que se anotan; después, el resto */
function gtOpts(sel){const o=k=>`<option value="${k}"${k===sel?" selected":""}>${esc(T[k].n)}</option>`,otros=GTON().filter(k=>!TON.includes(k));
 return `<optgroup label="Los que anotáis">${TON.map(o).join("")}</optgroup>`+(otros.length?`<optgroup label="Otros residuos">${otros.map(o).join("")}</optgroup>`:"")}
function gImpRows(R,origen){if(!R.length)return[];
 /* La cabecera es la primera fila (de las 8 primeras) con fecha y kilos */
 let hi=R.slice(0,8).findIndex(r=>{const h=r.map(x=>norm(String(x)));return h.some(x=>GIMP_COL.f.test(x))&&h.some(x=>GIMP_COL.kg.test(x)||GIMP_COL.tn.test(x))});
 if(hi<0)throw new Error("No se encuentran las columnas de fecha y kilos. La primera fila debe tener los títulos (Fecha, Residuo o LER, Kg…)");
 const h=R[hi].map(x=>norm(String(x))),col=k=>h.findIndex(x=>GIMP_COL[k].test(x));
 const ci={f:col("f"),ler:col("ler"),t:col("t"),kg:h.findIndex(x=>GIMP_COL.kg.test(x)&&!GIMP_COL.tn.test(x)),tn:col("tn"),n:col("n"),g:col("g")};
 if(ci.t===ci.ler)ci.t=h.findIndex((x,i)=>i!==ci.ler&&GIMP_COL.t.test(x));
 const gg=S.get("ep_gg","");
 return R.slice(hi+1).map((r,i)=>{const ler=ci.ler>=0?String(r[ci.ler]||"").trim():"",desc=ci.t>=0?String(r[ci.t]||"").trim():"";
  let kg=ci.kg>=0?gImpNum(r[ci.kg]):NaN;if(!(kg>0)&&ci.tn>=0){const t=gImpNum(r[ci.tn]);if(t>0)kg=t*1000}
  const c=ler.replace(/\D/g,"");
  return{f:gImpDate(r[ci.f]),t:gImpTipo(ler,desc),l:c.length===6?fmtLER(c):"",kg:kg>0?Math.round(kg*100)/100:0,g:(ci.g>=0?String(r[ci.g]||"").trim():"")||gg,n:ci.n>=0?String(r[ci.n]||"").trim().slice(0,40):"",desc,o:origen,fila:hi+i+2}}).filter(x=>x.f||x.kg||x.desc)}
function gImpPdfRows(pages,origen){return pages.map((txt,i)=>{const o=albParse(txt);return{f:o.f||"",t:o.t&&GTON().includes(o.t)?o.t:"",l:o.ler||"",kg:o.kg||0,g:o.g||S.get("ep_gg",""),n:o.n||"",desc:"",o:origen,fila:i+1,pdf:1}}).filter(x=>x.kg||x.f)}
/* Estado de cada fila: nueva, ya estaba o le falta algo */
function gImpEstado(x){if(!x.f||!(x.kg>0)||!x.t||!x.g)return"falta";
 const dup=GES.some(e=>(x.n&&e.n&&norm(e.n)===norm(x.n)&&e.t===x.t)||(e.f===x.f&&e.t===x.t&&Math.abs(e.kg-x.kg)<0.01));return dup?"dup":"ok"}
async function gImpLeer(file){const buf=await file.arrayBuffer(),nm=file.name||"archivo",ext=(nm.split(".").pop()||"").toLowerCase(),origen="Importado de "+nm.slice(0,60);
 if(ext==="pdf"||file.type==="application/pdf")return gImpPdfRows(await gImpPdf(buf),origen);
 if(ext==="xlsx"||/spreadsheetml/.test(file.type))return gImpRows(await gImpXlsx(buf),origen);
 if(ext==="xls")throw new Error("Los Excel antiguos (.xls) no se pueden leer: guárdalo como .xlsx o CSV");
 return gImpRows(v9CsvParse(leeTexto(buf)),origen)}

/* ---------- Diálogo de importación ---------- */
let GIMP=[];
function gImpAbrir(){const d=xDlg("Importar del gestor",`<p class="wsub">Sube el Excel, CSV o PDF que os manda el gestor autorizado (listado de retiradas, certificados o documentos de identificación). Se lee en este dispositivo: el archivo no se envía a ningún sitio.</p>
 <label class="btn" for="gimpf">Elegir archivo</label><input id="gimpf" type="file" accept=".csv,.txt,.xlsx,.pdf,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" class="vh">
 <div id="gimpb" aria-live="polite"></div>`,{wide:true,focus:"label[for=gimpf]"});
 d.querySelector("label[for=gimpf]").tabIndex=0;d.querySelector("label[for=gimpf]").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("#gimpf").click()}});
 $("#gimpf").onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;const b=$("#gimpb");b.innerHTML=`<p>Leyendo «${esc(f.name)}»…</p>`;
  try{GIMP=await gImpLeer(f);gImpPinta()}catch(er){b.innerHTML=`<p class="err" role="alert">${esc(er.message||"No se pudo leer el archivo")}</p>`}}}
function gImpPinta(){const b=$("#gimpb");if(!b)return;
 if(!GIMP.length){b.innerHTML=`<p class="err" role="alert">No se han encontrado entregas en el archivo.</p>`;return}
 GIMP.forEach(x=>{x.st=gImpEstado(x);if(x.sel===undefined)x.sel=x.st==="ok"});
 const n={ok:0,dup:0,falta:0};GIMP.forEach(x=>n[x.st]++);const sel=GIMP.filter(x=>x.sel&&x.st!=="falta").length;
 const ESTX={ok:"Nueva",dup:"Ya estaba",falta:"Falta un dato"};
 b.innerHTML=`<p class="gimpres"><b>${GIMP.length}</b> <span>filas leídas</span> · <span class="gi-ok">${n.ok} nuevas</span> · <span class="gi-dup">${n.dup} ya estaban</span> · <span class="gi-falta">${n.falta} con datos por completar</span></p>
 <div class="gimpw" tabindex="0" role="region" aria-label="Tabla"><table class="v9tb gimpt"><caption class="vh">Entregas leídas del archivo</caption><thead><tr><th scope="col"><span class="vh">Añadir</span></th><th scope="col">Fecha</th><th scope="col">Residuo</th><th scope="col">LER</th><th scope="col">kg</th><th scope="col">Gestor</th><th scope="col">Documento</th><th scope="col">Estado</th></tr></thead><tbody>
 ${GIMP.map((x,i)=>`<tr class="gi-${x.st}" data-i="${i}"><td><input type="checkbox" aria-label="Añadir la fila ${x.fila}"${x.sel?" checked":""}${x.st==="falta"?" disabled":""}></td>
  <td><input type="date" data-k="f" value="${esc(x.f)}" aria-label="Fecha"></td>
  <td><select data-k="t" aria-label="Residuo"><option value="">Elige…</option>${gtOpts(x.t)}</select>${x.desc?`<small>${esc(x.desc.slice(0,50))}</small>`:""}</td>
  <td>${esc(x.l||"")}</td><td><input data-k="kg" inputmode="decimal" value="${x.kg?String(x.kg).replace(".",","):""}" aria-label="Kilos" size="6"></td>
  <td><input data-k="g" value="${esc(x.g)}" aria-label="Gestor" maxlength="80"></td><td>${esc(x.n||"")}</td><td>${ESTX[x.st]}</td></tr>`).join("")}</tbody></table></div>
 <p class="hint">Revisa los datos antes de añadirlos. Las filas que ya estaban en el archivo de entregas no se marcan para no duplicarlas.</p>
 <button type="button" class="btn" id="gimpok"${sel?"":" disabled"}>Añadir ${sel} ${sel===1?"entrega":"entregas"}</button>`;
 $$("#gimpb tbody tr").forEach(tr=>{const x=GIMP[+tr.dataset.i];
  tr.querySelector("input[type=checkbox]").onchange=e=>{x.sel=e.target.checked;gImpPinta()};
  tr.querySelectorAll("[data-k]").forEach(el=>el.onchange=()=>{const k=el.dataset.k;if(k==="kg"){const v=gImpNum(el.value);x.kg=v>0?Math.round(v*100)/100:0}else x[k]=el.value.trim();const st0=x.st;x.st=gImpEstado(x);if(st0==="falta"&&x.st==="ok")x.sel=true;gImpPinta()})});
 $("#gimpok").onclick=gImpAnadir}
function gImpAnadir(){const L=GIMP.filter(x=>x.sel&&gImpEstado(x)!=="falta");if(!L.length)return;
 const base=Date.now();L.slice().reverse().forEach((x,i)=>GES.unshift({id:"g"+(base+i).toString(36)+Math.random().toString(36).slice(2,5),f:x.f,t:x.t,kg:x.kg,g:x.g.slice(0,80),n:x.n,o:x.o.slice(0,120),l:x.l||undefined}));
 GES.sort((a,b)=>String(b.f).localeCompare(String(a.f)));S.set("ep_ges",GES);if(L[0].g)S.set("ep_gg",L[0].g);
 xDlgClose(true);try{gesRender()}catch(e){}try{gCuadre()}catch(e){}toast(`✓ ${L.length} ${L.length===1?"entrega añadida":"entregas añadidas"} al archivo`)}

/* ---------- Cuadre con el gestor ---------- */
let GCY=String(new Date().getFullYear());
/* v50 · Lo anotado después de la última entrega sigue en casa: no falta, está por entregar (el bidón de aceite de un taller) */
function gCuadreData(y){const a=new Date(+y,0,1).getTime(),b=new Date(+y+1,0,1).getTime(),M={},U={},N=t=>M[t]=M[t]||{t,app:0,ges:0,cas:0};
 GES.filter(e=>String(e.f).slice(0,4)===String(y)).forEach(e=>{N(e.t).ges+=e.kg;if(!(U[e.t]>=e.f))U[e.t]=e.f});
 recs.filter(r=>r.ts>=a&&r.ts<b&&r.tipo!=="resto").forEach(r=>{const x=N(r.tipo);x.app+=r.kg;if(U[r.tipo]&&isoD(r.ts)>U[r.tipo])x.cas+=r.kg});
 return Object.values(M).map(x=>{const s=x.app-x.cas;return Object.assign(x,{dif:x.ges-s,pc:s>0?(x.ges-s)/s*100:null})}).sort((p,q)=>(q.app+q.ges)-(p.app+p.ges))}
const gCuEst=x=>!x.ges?["sin","Sin entrega al gestor"]:!x.app?["sin","Sin anotar en la app"]:Math.abs(x.pc)<=15?["ok","Cuadra"]:["dif",x.pc>0?"El gestor certifica más":"El gestor certifica menos"];
/* Para el CSV y el Excel de la carpeta: se compara lo anotado hasta la última entrega; lo de después está por entregar */
const GCU_W=[28,30,20,16,14,16,26],gCuFilas=(y,n,pc)=>[["Residuo","Anotado hasta la última entrega (kg)","Según el gestor (kg)","Diferencia (kg)","Diferencia (%)","Por entregar (kg)","Estado"],
 ...gCuadreData(y).map(x=>[T[x.t]?T[x.t].n:x.t,n(x.app-x.cas),n(x.ges),x.ges&&x.app?n(x.dif):"",x.ges&&x.pc!==null?pc(x.pc):"",x.cas>.05?n(x.cas):"",gCuEst(x)[1]])];
/* v50 · Sin báscula, la app aprende de los kilos que certifica el gestor: lo pesado se da por bueno y se corrige lo estimado.
   Se mira de una entrega a otra, porque lo que había antes de la primera puede no estar anotado. Si ya se ajustó, desde la
   primera entrega posterior. Devuelve por cuánto hay que multiplicar, o 0 si no hay con qué o la diferencia es normal */
function gCuAj(k){const L=recs.filter(r=>r.tipo===k);if(!L.length)return 0;const d0=(CFG.cald||{})[k]||"",d1=isoD(L.reduce((m,r)=>Math.min(m,r.ts),Infinity)),
  E=(GES||[]).filter(e=>e.t===k&&String(e.f)>=(d0>d1?d0:d1)).map(e=>[String(e.f),e.kg]).sort((a,b)=>a[0]<b[0]?-1:1);if(E.length<2)return 0;
 const a=E[0][0],b=E[E.length-1][0],s=A=>A.reduce((t,r)=>t+r.kg,0),R=L.filter(r=>isoD(r.ts)>a&&isoD(r.ts)<=b),es=s(R.filter(r=>r.est)),pe=s(R)-es,ge=E.filter(e=>e[0]>a).reduce((t,e)=>t+e[1],0);
 if(!ge||es<=0||es<(es+pe)*.3)return 0;const q=(ge-pe)/es;return q>=.2&&q<=5&&Math.abs(q-1)>.15?q:0}
function gCuAjusta(A){const h=isoD();A.forEach(([t,q])=>{const v=Math.round(kgL(t)*q*1000)/1000;if(v>0&&v<20){CFG.cal[t]=v;CFG.cald[t]=h}});S.set("ep_cfg",CFG);if(cloud())cfSube(CFG,null,["cal","cald"]);
 gCuadre();try{refreshViews()}catch(e){}toast("✓ Desde ahora, sin báscula se calcula con los kilos de vuestro gestor")}
function gCuadre(){const box=$("#gcuab");if(!box)return;
 /* v51 · sin ninguna entrega no hay con qué comparar: a quien le recoge el ayuntamiento le salía una tabla de rayas */
 box.closest(".box").hidden=!GES.length;if(!GES.length){box.innerHTML="";return}
 const ys=[...new Set(recs.map(r=>new Date(r.ts).getFullYear()).concat(GES.map(e=>+String(e.f).slice(0,4))).filter(y=>y>2000))].sort((a,b)=>b-a);if(!ys.length)ys.push(new Date().getFullYear());
 if(!ys.map(String).includes(GCY))GCY=String(ys[0]);
 const D=gCuadreData(GCY),AJ=xsCanEdit()&&!(typeof sdVista==="function"&&sdVista())?D.map(x=>[x.t,gCuAj(x.t)]).filter(x=>x[1]):[];
 box.innerHTML=`<div class="sdtop"><label for="gcuy">Año</label><select id="gcuy">${ys.map(y=>`<option${String(y)===GCY?" selected":""}>${y}</option>`).join("")}</select></div>
 ${D.length?`<div class="gimpw" tabindex="0" role="region" aria-label="Tabla"><table class="v9tb gcut" role="table"><caption class="vh">Kilos anotados frente a kilos del gestor</caption><thead><tr><th scope="col">Residuo</th><th scope="col">En la app (kg)</th><th scope="col">Del gestor (kg)</th><th scope="col">Diferencia</th><th scope="col">Estado</th></tr></thead><tbody>
 ${D.map(x=>{const[e,t]=gCuEst(x);return`<tr class="gc-${e}" role="row"><td role="cell">${esc(T[x.t]?T[x.t].n:x.t)}</td><td role="cell"><i class="gcl" aria-hidden="true">En la app</i> ${fmt(x.app-x.cas)}</td><td role="cell"><i class="gcl" aria-hidden="true">Gestor</i> ${x.ges?fmt(x.ges):"—"}</td><td role="cell">${x.pc===null||!x.ges?"—":(x.pc>0?"+":"")+Math.round(x.pc)+" %"}</td><td role="cell">${t}${x.cas>.05?`<small>Por entregar: ${fmt(x.cas)} kg</small>`:""}</td></tr>`}).join("")}</tbody></table></div>`:`<p class="empty">Aún no hay recogidas ni entregas este año.</p>`}
 ${AJ.length?`<div class="gcuaj"><h4 id="gcuajh">Afinar lo que se calcula sin báscula</h4><p>Vuestro gestor certifica otros kilos:</p><ul>${AJ.map(([t,q])=>`<li><span>${esc(T[t].n)}</span> <b>${q>1?"+":"-"}${Math.round(Math.abs(q-1)*100)} %</b></li>`).join("")}</ul><button type="button" class="btn" id="gcuajb">Calcular con los kilos del gestor</button><p class="hint">Vale para lo que se anote desde ahora. Lo ya anotado no cambia.</p></div>`:""}
 <p class="foot">Se compara lo anotado hasta la última entrega de cada residuo. Una diferencia de hasta el 15 % es normal (humedad, taras, recogidas a caballo entre dos meses). Si es mayor, revisa los kilos estimados y que cada retirada esté registrada.</p>
 ${D.length?`<button type="button" class="btn ghost" id="gcucsv">Descargar el cuadre (CSV)</button>`:""}`;
 const aj=$("#gcuajb");if(aj)aj.onclick=()=>gCuAjusta(AJ);
 $("#gcuy").onchange=e=>{GCY=e.target.value;gCuadre()};
 const c=$("#gcucsv");if(c)c.onclick=()=>{const rows=gCuFilas(GCY,v=>v.toFixed(1).replace(".",","),v=>Math.round(v));
  saveFile(`Cuadre_gestor_${fslug()}_${GCY}.csv`,"\ufeff"+rows.map(r=>r.map(csvQ).join(";")).join("\n"))}}

/* ---------- Enganche en Balance › Gestores ---------- */
function gImpInit(){const f=$("#gform");if(!f||$("#gimpbtn"))return;const bar=$(".albh")||f.querySelector(".hint");
 const b=document.createElement("button");b.type="button";b.id="gimpbtn";b.className="qa phbtn";b.style.setProperty("--b","var(--azul, #2563eb)");
 b.innerHTML=`<span aria-hidden="true">${xic("autruck")}</span><span>Importar del gestor<small>Excel, CSV o PDF</small></span>`;b.onclick=gImpAbrir;if(bar)bar.append(b);else f.appendChild(b);
 const arch=$('#p4 .box[data-s="ges"] #gl');const host=arch&&arch.closest(".box");
 if(host&&!$("#gcuab")){const bx=document.createElement("div");bx.className="box wide";bx.dataset.s="ges";bx.innerHTML=`<h3>Cuadre con el gestor</h3><div id="gcuab"></div>`;host.after(bx)}}
{const gi=gesInit;gesInit=function(){gi.apply(this,arguments);try{gImpInit()}catch(e){}}}
{const gr=gesRender;gesRender=function(){const r=gr.apply(this,arguments);try{gCuadre()}catch(e){}return r}}
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);A.push(["Importar del gestor","importar gestor excel csv pdf certificado albaran entregas cuadre",()=>{tab(3);setView("ges");setTimeout(gImpAbrir,60)}]);return A}}
