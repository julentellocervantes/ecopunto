/* ---------- 4. Panel ---------- */
/* v50 · Un cliente nuevo no tiene con qué compararse: empezó a anotar a mitad de un mes y el siguiente salía «+1006 %».
   Solo se compara con un periodo que ya se anotaba desde el principio (con un 10 % de margen, o un día) */
const recDesde=()=>recs.reduce((m,r)=>r.ts<m?r.ts:m,Infinity);
const compOk=(a,b)=>recDesde()<=a+Math.max(864e5,(b-a)*.1);
/* v50 · Rótulo corto para las barras de meses: en toneladas si algún mes pasa de 1000 kg, y sin decimales desde 100 kg */
const kgCorto=(v,mx)=>!v?"":mx>=1000?(v/1000).toLocaleString("es-ES",{minimumFractionDigits:1,maximumFractionDigits:1})+" t":v>=100?String(Math.round(v)):fmt(v);
function barsEl(el,e,cf,lf,u,tot){const m=e[0]&&e[0][1]>0?e[0][1]:1;el.innerHTML=e.length?e.map(([k,v])=>`<div class="bar" style="--c:${cf(k)}"><div><span>${esc(lf(k))}</span><span>${fmt(v)} ${u||"kg"}${tot?` <small>${pct1(v/tot)}</small>`:""}</span></div><div class="t"><div class="f" data-w="${v/m*100}"></div></div></div>`).join(""):'<p class="empty">Sin datos todavía</p>';
 requestAnimationFrame(()=>requestAnimationFrame(()=>el.querySelectorAll(".t>.f").forEach(f=>f.style.width=f.dataset.w+"%")))}
/* Un porcentaje que no engaña: lo que no llega al 1 % no es un 0 % */
const pct1=x=>x>0&&x<.01?"<1 %":Math.round(x*100)+" %";
/* v51 · Un comercio pequeño no tiene departamentos: nada de ligas ni de tablas de una fila */
const sinGrupos=()=>CLASES.length<2;
/* v51 · La liga cuenta lo que se separa. Antes sumaba también el resto: ganaba quien más basura hacía */
const ligaDe=L=>{const g={};L.forEach(r=>{if(r.tipo!=="resto")g[r.clase]=(g[r.clase]||0)+r.kg});return Object.entries(g).sort((a,b)=>b[1]-a[1])};
/* v51 · El Resumen cuenta un periodo: todos los meses o el que se toque en la gráfica.
   Los meses van desde el primero con recogidas, 12 como mucho */
let BMES=0;
function balMeses(){const n=new Date(),d0=recDesde(),out=[];
 for(let i=11;i>=0;i--){const a=+new Date(n.getFullYear(),n.getMonth()-i,1),b=+new Date(n.getFullYear(),n.getMonth()-i+1,1);if(b<=d0)continue;
  const L=recs.filter(r=>r.ts>=a&&r.ts<b);out.push({a,b,L,kg:L.reduce((s,r)=>s+r.kg,0),m:MES[new Date(a).getMonth()],nm:cap(new Date(a).toLocaleDateString("es-ES",{month:"long",year:"numeric"})),en:i===0})}
 return out}
function balMesesEl(M,x){const el=$("#bm"),box=$("#bmbox"),con=M.filter(m=>m.kg).length;box.toggleAttribute("data-sin",con<2);if(con<2)return;
 const mx=Math.max(1,...M.map(m=>m.kg)),pon=m=>M.length<7||m===x||m.en||m.kg===mx;
 el.innerHTML=`<div class="bmm" role="group" aria-label="Elegir un mes" style="--n:${M.length}">${M.map(m=>`<button type="button" class="bmb${m.en?" en":""}" data-m="${m.a}" aria-pressed="${m===x}"${m.kg?"":" disabled"}><span class="vh">${esc(m.nm)}: ${fmt(m.kg)} kg</span><b${pon(m)?"":' class="oc"'}>${kgCorto(m.kg,mx)}</b><i style="--k:${(m.kg/mx).toFixed(3)}"></i><small>${m.m}</small></button>`).join("")}</div><p class="hint">Tocad un mes para ver solo ese mes. El de rayas aún no ha acabado.</p>`}
let BMIRA=false;
function balMira(a){BMES=BMES===a?0:a;BMIRA=true;panel();BMIRA=false;const f=$(`#bm [data-m="${a}"]`);if(f)f.focus({preventScroll:true})}
$("#bm").addEventListener("click",e=>{const b=e.target.closest(".bmb");if(b)balMira(+b.dataset.m)});
$("#btodo").onclick=()=>balMira(BMES);
/* v51 · Dónde se anotó, sin repetir: «Cocina», no «Cocina · Cocina», y nada si solo hay un sitio */
const dondeDe=r=>[CLASES.length>1||r.clase!==CLASES[0]?r.clase:"",(ZONAS.length>1||r.zona!==ZONAS[0])&&r.zona!==r.clase?zonaL(r.zona):""].filter(Boolean).join(" · ");
function panel(){const s=stats(),pr=Math.min(1,s.mes/goal),pg=$("#pg"),M=balMeses(),x=M.find(m=>m.a===BMES&&m.kg)||null;if(!x)BMES=0;
 const L=x?x.L:M.length?recs.filter(r=>r.ts>=M[0].a):recs,q=stats(L),dias=new Set(L.map(r=>new Date(r.ts).toDateString())).size,ant=x&&M[M.indexOf(x)-1];
 count($("#rpct"),Math.round(pr*100),0," %");$("#rtxt").textContent=fmt(s.mes)+" de "+fmt(goal)+" kg este mes";$("#goal").value=String(goal).replace(".",",");
 if(!BMIRA){pg.style.setProperty("--lvl",0);requestAnimationFrame(()=>requestAnimationFrame(()=>pg.style.setProperty("--lvl",pr)))} // al mirar otro mes, el cubo de este no se vacía
 balMesesEl(M,x);$("#btodo").hidden=!x;
 $("#bper").textContent=x?x.nm:M.length&&recDesde()<M[0].a?"Últimos 12 meses":"Todo el historial";
 /* con el mes anterior, si se anotaba desde el principio y el que se mira ya ha acabado */
 $("#bcmp").textContent=x&&!x.en&&ant&&ant.kg&&compOk(ant.a,ant.b)?(d=>d===0?`Igual que en ${ant.nm.split(" ")[0].toLowerCase()}`:`${d>0?"▲":"▼"} ${Math.abs(d)} % ${d>0?"más":"menos"} que en ${ant.nm.split(" ")[0].toLowerCase()}`)(Math.round((x.kg/ant.kg-1)*100)):"";
 count($("#s1"),q.tot,1);count($("#s2"),q.tot?Math.round((q.tot-q.resto)/q.tot*100):0,0," %");$("#s4").textContent=L.length;$("#s4l").textContent=L.length===1?"recogida":"recogidas";
 const conM=M.filter(m=>m.kg).length;$("#s3l").textContent=!x&&conM>1?"kg de media al mes":"kg por día con recogidas";count($("#s3"),!x&&conM>1?q.tot/conM:dias?q.tot/dias:0,1);
 barsEl($("#bt"),q.bt,k=>T[k].c,k=>T[k].e+" "+T[k].n,"kg",q.tot);$("#bzbox").toggleAttribute("data-sin",q.bz.length<2);barsEl($("#bz"),q.bz.slice(0,8),()=>"var(--verde)",zonaL,"kg",q.tot);
 /* y cuánto separa cada zona: es lo que dice dónde falta un cubo */
 {const re={};L.forEach(r=>{if(r.tipo==="resto")re[r.zona]=(re[r.zona]||0)+r.kg});$$("#bz .bar").forEach((b,i)=>{const [z,kg]=q.bz[i];b.insertAdjacentHTML("beforeend",`<small class="bsep">${pct1((kg-(re[z]||0))/kg)} separado del resto</small>`)})}
 $("#co2b").innerHTML=`<div class="bignum">${fmt(q.co2)} kg CO<sub>2</sub>e</div><p style="margin:0;color:var(--dim)">evitados gracias a lo que se ha reciclado y reutilizado${s.demo?" (incluye datos de demostración)":""}. Es como:</p><div class="eqs">${EQV.map(([e,t,f])=>`<div class="eq"><span aria-hidden="true">${e}</span><b>${fq(q.co2/f)}</b><small>${t}</small></div>`).join("")}</div><details class="stp"><summary>¿Cómo se calcula?</summary><p style="margin:6px 0">Cada kilo se multiplica por un factor según el tipo de residuo (kg de CO2e evitados por kg). Son valores orientativos:</p><ul class="fac">${Object.keys(FAC0).map(k=>`<li><b>${esc(FNAME(k))}:</b> ${fmt(FAC[k])}${FAC[k]!==FAC0[k]?" (personalizado)":" ("+esc(FNOTE[k])+")"}</li>`).join("")}${EQV.map(q=>`<li>${q[0]} ${esc(q[3])}.</li>`).join("")}</ul></details>`;
 /* La liga es la del mes, como en Inicio y en la pantalla de la tele */
 {const n=new Date(),a=+new Date(n.getFullYear(),n.getMonth(),1),mr=recs.filter(r=>r.ts>=a),e=ligaDe(mr),tot={},re={};mr.forEach(r=>{tot[r.clase]=(tot[r.clase]||0)+r.kg;if(r.tipo==="resto")re[r.clase]=(re[r.clase]||0)+r.kg});
  $("#lg").innerHTML=e.slice(0,12).map(([c,v],i)=>`<div class="rec"><span class="rk">${["🥇","🥈","🥉"][i]||i+1}</span><span>${esc(c)}<small>${pct1(v/tot[c])} separado del resto</small></span><b style="font-family:var(--mono)">${fmt(v)} kg</b></div>`).join("")||'<p class="empty">Este mes aún no ha anotado nadie.</p>'}
 $("#rl").innerHTML=recs.slice(0,6).map(r=>`<div class="rec"><span aria-hidden="true">${T[r.tipo].e}</span><span>${esc(T[r.tipo].n)}<small>${[esc(dondeDe(r)),r.tipo==="electronica"?r.reuse?"segunda vida":"reciclado":""].filter(Boolean).join(" · ")}</small></span><b style="font-family:var(--mono)">${r.est?"≈ ":""}${fmt(r.kg)} kg</b><button type="button" class="x" data-id="${esc(r.id)}" aria-label="Borrar registro: ${esc(T[r.tipo].n)}, ${fmt(r.kg)} kg, ${esc(r.clase)}">×</button></div>`).join("")||'<p class="empty">Aún no hay registros. Usa la pestaña Anotar.</p>';
 $$("#rl .x").forEach(b=>{b.hidden=cloud()&&!ORG.is_admin;b.onclick=()=>delRec(b.dataset.id)});
 $("#goal").readOnly=cloud()&&!ORG.is_admin;badges(s);$(".ringwrap").classList.toggle("goal",pr>=1)}
$("#goal").onchange=e=>{const x=String(e.target.value).trim().replace(/\s*kg$/i,"").replace(",","."),v=/^\d+(\.\d+)?$/.test(x)?parseFloat(x):NaN,ge=$("#goalerr");
 if(ge)ge.textContent=v>0&&v<100000?"":"Escribe un número de kilos entre 1 y 99.999, por ejemplo 60 o 62,5.";e.target.toggleAttribute("aria-invalid",!(v>0&&v<100000));
 if(v>0&&v<100000){goal=v;if(cloud()){if(ORG.is_admin)saveOrg(Object.assign({},ORG,{goal:v}))}else S.set("ep_goal",v)}panel()};
/* Al abrir la app en esta vista, los ficheros que vienen después (gestores, residuos por código) aún no están: se espera a que acabe de cargar */
const alCargar=f=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>setTimeout(f,0),{once:true}):setTimeout(f,0);
function setView(v){$("#p4").dataset.v=v;if(v==="ges")alCargar(()=>gesRender());$$("#p4 .subtabs button").forEach(b=>{const o=b.dataset.v===v;b.classList.toggle("on",o);b.setAttribute("aria-pressed",String(o))});$("#main").scrollTop=0;if(v==="inf")rep();else panel()}
$$("#p4 .subtabs button").forEach(b=>b.onclick=()=>setView(b.dataset.v));$("#tor").onclick=()=>setView("inf");
/* ---------- Informe ---------- */
const meta=S.get("ep_meta",{centro:"",autores:""});if(meta.autores==="Rostyslav Dariichuk y Julen Tello Cervantes"&&CFG.tp!=="edu")meta.autores="";
const h2=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),fd=ts=>new Date(ts).toLocaleDateString("es-ES");
function stats(L){L=L||recs;const tot=L.reduce((a,r)=>a+r.kg,0),el=L.filter(r=>r.tipo=="electronica"),ek=el.reduce((a,r)=>a+r.kg,0),sl=el.filter(r=>r.reuse).reduce((a,r)=>a+r.kg,0),n=new Date(),mes=L.filter(r=>{const d=new Date(r.ts);return d.getMonth()==n.getMonth()&&d.getFullYear()==n.getFullYear()}).reduce((a,r)=>a+r.kg,0);
 const g=(f,vf)=>{const m={};L.forEach(r=>m[r[f]]=(m[r[f]]||0)+(vf?vf(r):r.kg));return Object.entries(m).sort((a,b)=>b[1]-a[1])};
 return{co2:L.reduce((a,r)=>a+co2(r),0),cc:g("clase",co2),tot,ek,sl,pc:ek?sl/ek*100:0,mes,bt:g("tipo"),bz:g("zona"),bc:g("clase"),demo:L.some(r=>String(r.id)[0]=="s"),resto:L.filter(r=>r.tipo=="resto").reduce((a,r)=>a+r.kg,0)}}
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
function PER(){const v=($("#mper")||{}).value||"todo",n=new Date(),y=n.getFullYear(),m=n.getMonth();let a=0,b=Infinity,lb="Todo el historial";
 if(v==="mes"){a=new Date(y,m,1).getTime();lb="Este mes"}else if(v==="pmes"){a=new Date(y,m-1,1).getTime();b=new Date(y,m,1).getTime();lb="Mes anterior"}else if(v==="tri"){a=new Date(y,m-2,1).getTime();lb="Últimos 3 meses"}else if(v==="ano"){a=new Date(y,0,1).getTime();lb="Este año"}
 return{a,b,lb,L:recs.filter(r=>r.ts>=a&&r.ts<b)}}
function monthly(n){const d=new Date(),out=[];for(let i=n-1;i>=0;i--){const a=new Date(d.getFullYear(),d.getMonth()-i,1),b=new Date(d.getFullYear(),d.getMonth()-i+1,1),L=recs.filter(r=>r.ts>=a&&r.ts<b);out.push({k:MES[a.getMonth()]+" "+String(a.getFullYear()).slice(2),kg:L.reduce((x,r)=>x+r.kg,0),co2:L.reduce((x,r)=>x+co2(r),0),n:L.length})}return out}
/* v51 · Las secciones del informe, según lo que haya: sin departamentos no hay liga, y con una sola zona no hay nada que repartir */
const infSecc=L=>[["res","Resumen ejecutivo"],["ind","Indicadores frente a objetivos"],["co2","Impacto climático"],["tipo","Kilos por tipo de residuo"],new Set(L.map(r=>r.zona)).size>1?["zona","Kilos por zona"]:0,
 sinGrupos()?0:["liga","Liga de "+GP.toLowerCase()],["mes","Evolución mes a mes"],["fin","Conclusiones"]].filter(Boolean);
const low1=t=>t.charAt(0).toLowerCase()+t.slice(1);
function rep(){$("#mc").value=meta.centro;$("#mc").placeholder=CFG.nombre||"Empresa u oficina";$("#ma").value=meta.autores;$("#mc").readOnly=$("#ma").readOnly=cloud();pvr()}
$("#mper").onchange=()=>pvr();$("#mc").oninput=e=>{if(cloud())return;meta.centro=e.target.value;S.set("ep_meta",meta);pvr()};$("#ma").oninput=e=>{if(cloud())return;meta.autores=e.target.value;S.set("ep_meta",meta)};
async function saveFile(name,data){try{const d=window.claude&&await claude.use("downloads");if(d){await d.save({filename:name,data});toast("✓ Archivo guardado");return}}catch(e){if(e&&e.code=="declined")return}
 try{const b=data instanceof Blob?data:new Blob([data]),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;a.click();toast("✓ Descargando")}catch(e){toast("No se pudo guardar")}}
function csvText(){const recs=PER().L,q=csvQ,sd=typeof XS!=="undefined"&&XS.sedes.length>1;return["fecha,"+(sd?"sede,":"")+q(GL.toLowerCase())+",zona,tipo,kg,segunda_vida,metodo,co2e_evitado_kg"].concat(recs.map(r=>[isoD(r.ts),...(sd?[q((sedeOf(r.zona)||{}).n||"")]:[]),q(r.clase),q(r.zona),T[r.tipo].n,r.kg,r.tipo=="electronica"?(r.reuse?"si":"no"):"",r.est?"estimado":"pesado",Math.round(co2(r)*100)/100].join(","))).join("\n")}
const fslug=()=>(meta.centro||CFG.nombre||"EcoPunto").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\w]+/g,"_").replace(/^_|_$/g,"").slice(0,40)||"EcoPunto";
$("#dcsv").onclick=()=>saveFile("EcoPunto_"+fslug()+"_datos.csv",csvText());
$("#dpdf").onclick=()=>{const J=window.jspdf&&window.jspdf.jsPDF;if(!J){pdfLoad(()=>$("#dpdf").onclick());return}
 const pe=PER(),RR=pe.L,s=stats(RR),d=new J({unit:"mm",format:"a4"}),W=210,M=16,CW=178,nm=fmt,now=new Date();let y=60;
 const tx=(t,x,yy,sz,b,c,al)=>{d.setFont("helvetica",b?"bold":"normal");d.setFontSize(sz);d.setTextColor(...(c||[20,40,32]));d.text(String(t),x,yy,al?{align:al}:undefined)};
 const fl=c=>d.setFillColor(...c),chk=h=>{if(y+h>278){d.addPage();y=20}};
 /* v22: el título se lleva consigo lo que va debajo (nada de títulos sueltos al pie de página) */
 const H=(t,sig=22)=>{chk(17+sig);y+=7;tx(t,M,y,14,1,[17,20,18]);fl([22,163,74]);d.rect(M,y+2.2,16,1.3,"F");fl([226,230,226]);d.rect(M+16,y+2.6,CW-16,.5,"F");y+=10};
 const SC=infSecc(RR),con=k=>SC.some(a=>a[0]===k),HS=(k,sig,x)=>{const i=SC.findIndex(a=>a[0]===k);H((i+1)+". "+SC[i][1]+(x||""),sig)};
 const P=t=>{d.setFont("helvetica","normal");d.setFontSize(10);const l=d.splitTextToSize(t,CW);chk(l.length*5+2);d.setTextColor(50,70,62);d.text(l,M,y);y+=l.length*4.8+2};
 /* v22: una tabla corta (hasta 10 filas) no se parte; una larga repite la cabecera en cada página */
 const tbl=(cols,rows)=>{chk(rows.length<=10?16+rows.length*6.4:16+3*6.4);
  const head=()=>{fl([17,20,18]);d.roundedRect(M,y-4.6,CW,7.4,1.5,1.5,"F");let x=M+2;cols.forEach(c=>{tx(c[0],c[2]?x+c[1]-4:x,y,9,1,[255,255,255],c[2]?"right":0);x+=c[1]});y+=7.2};head();
  rows.forEach((r,i)=>{if(y+8>278){d.addPage();y=20;head()}if(i%2==0){fl([244,246,243]);d.rect(M,y-4,CW,6.4,"F")}let x=M+2;cols.forEach((c,j)=>{tx(String(r[j]).slice(0,c[3]||60),c[2]?x+c[1]-4:x,y,9,0,[30,50,42],c[2]?"right":0);x+=c[1]});y+=6.4});y+=3};
 const bars=(arr,cf)=>{const m=arr[0]?arr[0][1]:1;arr.forEach(([k,v])=>{chk(8);tx((T[k]?T[k].n:k).slice(0,30),M,y,9,0);fl([236,239,235]);d.roundedRect(M+62,y-3.6,88,4.8,2.4,2.4,"F");const bw=Math.max(1.2,88*v/m);fl(cf(k));d.roundedRect(M+62,y-3.6,bw,4.8,Math.min(2.4,bw/2),Math.min(2.4,bw/2),"F");tx(nm(v)+" kg",M+CW,y,9,1,[30,50,42],"right");y+=7});y+=2};
 const sorted=RR.slice().sort((a,b)=>b.ts-a.ts),f1=sorted.length?fd(sorted[sorted.length-1].ts):"-",f2=sorted.length?fd(sorted[0].ts):"-";
 d.setFillColor(17,20,18);d.rect(0,0,W,46,"F");d.setFillColor(22,163,74);d.rect(0,46,W*.62,3,"F");d.setFillColor(74,222,128);d.rect(W*.62,46,W*.23,3,"F");d.setFillColor(201,206,201);d.rect(W*.85,46,W*.15+.2,3,"F");d.setFillColor(28,33,30);d.circle(W-10,4,34,"F");
 const ORGN=meta.centro||CFG.nombre||"Organización";let lx=M;if(CFG.logo){try{const lh=20,lw=Math.min(44,lh*(CFG.logoR||1));fl([255,255,255]);d.roundedRect(M,13,lw+4,lh+4,2,2,"F");d.addImage(CFG.logo,"PNG",M+2,15,lw,lh);lx=M+lw+10}catch(e){}}
  tx("ECOPUNTO · INFORME DE GESTIÓN DE RESIDUOS",lx,17,9,1,[74,222,128]);tx(ORGN.slice(0,44),lx,29,21,1,[255,255,255]);tx(pe.lb+(RR.length?" · "+f1+" - "+f2:""),lx,38,10,0,[163,171,165]);tx(fd(now),W-M,15,10,0,[163,171,165],"right");
 if(s.demo){fl([242,194,31]);d.roundedRect(M,y-5,CW,9,2,2,"F");tx("Informe de demostración: incluye datos de ejemplo, no son resultados reales.",M+3,y+1,9.5,1,[31,26,20]);y+=10}
  if(meta.autores){tx("Elaborado por: "+meta.autores,M,y,10,0,[50,70,62]);y+=6}tx("Periodo analizado: "+pe.lb.toLowerCase()+(RR.length?" ("+f1+" - "+f2+")":""),M,y,10,0,[50,70,62]);y+=11;
 /* v50 · Lo que importa en cualquier negocio es cuánto se separa; la segunda vida, solo si se anotan aparatos. El objetivo
    es mensual: en un periodo más largo se compara con la media (y en «Mes anterior», con ese mes, no con el actual) */
 const conE=s.ek>0,sp=s.tot?Math.round((s.tot-s.resto)/s.tot*100):0,spm=dirBiz().sepm,uno=pe.lb==="Este mes"||pe.lb==="Mes anterior",ms=uno?1:Math.max(1,(Math.min(Date.now(),pe.b)-Math.max(pe.a,Math.min(recDesde(),Date.now())))/(30.44*DAY)),mk=s.tot/ms;
 const w=(CW-9)/4,KC=[[22,163,74],[17,20,18],[74,222,128],[120,128,122]];d.setDrawColor(222,226,222);d.setLineWidth(.35);[[nm(s.tot),"kg totales"],[nm(s.co2),"kg CO2e evitados"],conE?[nm(s.sl),"kg de electrónica reutilizada"]:[nm(RR.length),"recogidas"],[sp+" %","separado del resto"]].forEach((k,i)=>{const x=M+i*(w+3);fl([248,249,247]);d.roundedRect(x,y,w,25,3,3,"FD");fl(KC[i]);d.roundedRect(x,y,w,2.6,1.3,1.3,"F");tx(k[0],x+4,y+13.5,18,1,[17,20,18]);tx(k[1],x+4,y+20.5,7.5,0,[89,97,91])});y+=31;
 const top=s.bt[0],zt=s.bz[0];
 HS("res");
 P(RR.length?[RR.length===1?`El ${f1} se registró 1 recogida de ${nm(s.tot)} kg.`:`Entre el ${f1} y el ${f2} se han registrado ${nm(RR.length)} recogidas con un total de ${nm(s.tot)} kg.`,
  `El residuo más recogido es ${low1(T[top[0]].n)} (${nm(top[1])} kg, el ${Math.round(top[1]/s.tot*100)} % del total)${con("zona")?` y la zona con más actividad es «${zt[0]}»`:""}.`,
  `El ${sp} % se ha separado y no ha ido al contenedor de resto.`,conE?`En electrónica, ${nm(s.sl)} de ${nm(s.ek)} kg han tenido una segunda vida.`:"",
  `En total se han evitado unos ${nm(s.co2)} kg de CO2 equivalente.`].filter(Boolean).map(cpTr).join(" "):"Todavía no hay recogidas registradas.");
 const ke=RR.filter(r=>r.est).reduce((a,r)=>a+r.kg,0);if(RR.length&&s.tot>0){chk(26);let x=M;s.bt.forEach(([k,v])=>{const ww=CW*v/s.tot;fl(h2(T[k].c));d.rect(x,y,Math.max(.4,ww),6,"F");x+=ww});y+=11;let lx2=M;s.bt.slice(0,6).forEach(([k,v])=>{const lb=(T[k].n.split(/ y | \(| de cocina| usad/)[0])+" "+Math.round(v/s.tot*100)+" %";fl(h2(T[k].c));d.roundedRect(lx2,y-2.8,3,3,.6,.6,"F");tx(lb,lx2+4.5,y,8,0,[60,68,62]);lx2+=d.getTextWidth(lb)+11});y+=7}
 if(ke>0)P("De ese total, "+nm(ke)+" kg ("+Math.round(ke/s.tot*100)+" %) se han estimado por volumen (bolsas o cubos) y el resto se ha pesado en báscula.");
 HS("ind",14+5*6.4+3);
 const ncl=new Set(RR.map(r=>r.clase)).size,pm=mk/goal*100,iw=INV.filter(needW),ib=iw.filter(i=>i.bor).length;
 tbl([["Indicador",64],["Resultado",44],["Meta",40],["Estado",30]],[["Tasa de separación",sp+" %","min. "+spm+" %",sp>=spm?"Cumple":"En progreso"],[uno?"Objetivo mensual de kilos":"Kilos al mes, de media",nm(mk)+" kg",nm(goal)+" kg",pm>=100?"Cumple":"En progreso"],sinGrupos()?0:[GP+" que registran",ncl+" de "+CLASES.length,"Todos",ncl>=CLASES.length?"Cumple":"En progreso"],
  conE?["Electrónica con segunda vida",Math.round(s.pc)+" %","min. 40 %",s.pc>=40?"Cumple":"En progreso"]:0,iw.length?["Equipos con datos borrados",ib+" de "+iw.length,"100 %",ib>=iw.length?"Cumple":"En progreso"]:0].filter(Boolean));
 HS("co2",14+(sinGrupos()?0:14+Math.min(10,s.cc.length)*6.4));/* v23: el texto y su tabla van juntos */
 P(`El reciclaje y la reutilización registrados han evitado unos ${nm(s.co2)} kg de CO2 equivalente. Es como no recorrer ${fq(s.co2/EQV[0][2])} km en coche, o lo que absorben ${nm(s.co2/EQV[1][2])} árboles durante un año.`);
 if(!sinGrupos())tbl([[GL,90,0,40],["Kilos",40,"r"],["kg CO2e evitados",48,"r"]],s.cc.map(([c,v])=>[c,nm((s.bc.find(x=>x[0]==c)||[0,0])[1])+" kg",nm(v)]));
 P(cpTr("Factores usados (kg de CO2e evitados por kg):")+" "+Object.keys(FAC0).filter(k=>k==="reuso"?s.sl>0:s.bt.some(x=>x[0]===k)).map(k=>low1(cpTr(FNAME(k)))+" "+nm(FAC[k])).join("; ")+". "+cpTr("Proceden de EPA WARM v16, salvo los estimados. Son valores orientativos, no una huella de carbono certificada."));
 if(s.sl>0)P("Para la electrónica reutilizada se parte de que fabricar un portátil nuevo emite unos 200-300 kg de CO2e, más de 100 kg por kilo de equipo, y se cuenta solo una quinta parte porque no todo equipo reutilizado evita una compra nueva.");
 HS("tipo",Math.min(5,s.bt.length)*8);bars(s.bt,k=>h2(T[k].c));
 if(con("zona")){HS("zona",Math.min(5,s.bz.length)*8);bars(s.bz,()=>[22,163,74])}
 if(con("liga")){const lig=ligaDe(RR);HS("liga",14+Math.min(10,lig.length)*6.4);tbl([["Posición",24],[GL,90,0,40],["Kilos separados",34,"r"],["kg CO2e",30,"r"]],lig.map((c,i)=>[i+1,c[0],nm(c[1])+" kg",nm((s.cc.find(x=>x[0]==c[0])||[0,0])[1])]))}
 {/* v22: la evolución empieza en el primer mes con registros (sin meses vacíos de antes de empezar) */
  let mm=monthly(6);while(mm.length>2&&!mm[0].n)mm=mm.slice(1);
  HS("mes",52," (últimos "+mm.length+" meses)");{chk(52);const mx=Math.max(1,...mm.map(x=>x.kg)),bw=CW/mm.length,ch=34;fl([244,246,243]);d.roundedRect(M,y-2,CW,ch+12,2,2,"F");mm.forEach((x,i)=>{const hh=Math.max(.8,ch*x.kg/mx),bx=M+i*bw+bw*.25;fl(i===mm.length-1?[22,163,74]:[74,222,128]);d.roundedRect(bx,y+ch-hh,bw*.5,hh,1.2,1.2,"F");tx(nm(x.kg),bx+bw*.25,y+ch-hh-1.5,7.5,1,[17,20,18],"center");tx(x.k,bx+bw*.25,y+ch+5,8,0,[89,97,91],"center")});y+=ch+16}tbl([["Mes",40],["Recogidas",34,"r"],["Kilos",34,"r"],["kg CO2e",34,"r"],["Vs. mes anterior",36,"r"]],mm.map((x,i)=>{/* solo se comparan meses enteros: ni el que está a medias ni el primero, si se empezó a mitad */
    const u=mm.length-1-i,a=+new Date(now.getFullYear(),now.getMonth()-u-1,1),b=+new Date(now.getFullYear(),now.getMonth()-u,1);
    return[x.k,x.n,nm(x.kg)+" kg",nm(x.co2),!u?"En curso":i&&mm[i-1].kg&&compOk(a,b)?(x.kg>=mm[i-1].kg?"+":"")+Math.round((x.kg/mm[i-1].kg-1)*100)+" %":"-"]}))}
 HS("fin",30);
 const rs=stats(RR.filter(r=>r.tipo==="resto")).bc[0];
 P("- "+cpTr(sp>=spm?`Se separa el ${sp} %: se cumple el objetivo del ${spm} %.`:`Se separa el ${sp} %, por debajo del objetivo del ${spm} %: conviene revisar qué acaba en el contenedor de resto.`));
 if(rs&&CLASES.length>1&&rs[1]>s.resto*.4)P("- "+cpTr(`La mayor parte del resto sale de «${rs[0]}» (${nm(rs[1])} kg): es por donde conviene empezar.`));
 if(conE)P("- "+(s.pc>=40?"Se supera la meta de segunda vida: conviene mantener la revisión de equipos antes de darlos de baja y el borrado seguro de datos.":"La segunda vida de la electrónica está por debajo de la meta del 40 %: conviene revisar y reparar los equipos antes de reciclarlos."));
 P("- "+(pm>=100?"Se alcanza el objetivo mensual de kilos registrados.":"Falta un "+Math.max(0,Math.round(100-pm))+" % para el objetivo mensual: recordar el registro en las reuniones y reforzar la liga."));
 if(!sinGrupos())P("- "+(ncl>=CLASES.length?"Todos los grupos ("+GP.toLowerCase()+") participan en el registro.":"Participan "+ncl+" de "+CLASES.length+" "+GP.toLowerCase()+": conviene implicar al resto."));
 if(s.demo)P("Nota: este informe incluye registros de demostración. Los resultados reales dependerán de los registros de la organización.");
 const REFS=["Ley 7/2022, de 8 de abril, de residuos y suelos contaminados para una economía circular.",...(conE?["ITU y UNITAR (2024). The Global E-waste Monitor 2024.","Real Decreto 110/2015, sobre residuos de aparatos eléctricos y electrónicos."]:[]),...(iw.length?["NIST SP 800-88 Rev. 1, Guidelines for Media Sanitization."]:[]),"U.S. EPA (2023). Waste Reduction Model (WARM) v16: Management Practices Chapters.","Directiva (UE) 2022/2464 sobre información corporativa en materia de sostenibilidad (CSRD) y norma ESRS E5, Uso de recursos y economía circular."];
 /* v23: referencias en letra pequeña, como una bibliografía: caben al final sin abrir una página casi vacía */
 {d.setFontSize(8);const rh=REFS.reduce((a,t)=>a+d.splitTextToSize("- "+t,CW).length*3.6+1,0);chk(16+rh)}y+=5;fl([226,230,226]);d.rect(M,y-4,CW,.4,"F");y+=2;tx("Referencias",M,y,10,1,[17,20,18]);y+=5;
 REFS.forEach(t=>{d.setFont("helvetica","normal");d.setFontSize(8);const l=d.splitTextToSize("- "+t,CW);chk(l.length*3.6+1);d.setTextColor(90,104,97);d.text(l,M,y);y+=l.length*3.6+1});
 /* v23: el detalle de registros pasa a un anexo: las conclusiones quedan junto al análisis y la tabla larga fluye al final */
 if(RR.length){y+=4;H("Anexo. Detalle de registros",14+3*6.4);/* las columnas, solo las que dicen algo; la del residuo se queda con el ancho que sobra */
  const co=[["Fecha",24,0,0,r=>fd(r.ts)],...(sinGrupos()?[]:[[GL,34,0,18,r=>r.clase]]),...(con("zona")?[["Zona",42,0,24,r=>zonaL(r.zona)]]:[]),["Tipo",0,0,40,r=>T[r.tipo].n],["Kg",20,"r",0,r=>nm(r.kg)],...(conE?[["2.ª vida",18,0,0,r=>r.tipo=="electronica"?(r.reuse?"Sí":"No"):"-"]]:[])];
  co.find(c=>c[0]==="Tipo")[1]=CW-2-co.reduce((a,c)=>a+c[1],0);tbl(co,sorted.slice(0,80).map(r=>co.map(c=>c[4](r))));
 if(RR.length>80)P("Se muestran los 80 registros más recientes; el resto está disponible en el CSV.");}
 const N=d.getNumberOfPages();for(let i=1;i<=N;i++){d.setPage(i);fl([22,163,74]);d.rect(M,287,CW,.5,"F");tx(("EcoPunto · "+ORGN).slice(0,90),M,292,8,0,[100,120,112]);tx("Página "+i+" de "+N,W-M,292,8,0,[100,120,112],"right")}
 saveFile("Informe_EcoPunto_"+fslug()+"_"+isoD(now)+".pdf",d.output("arraybuffer"))};

