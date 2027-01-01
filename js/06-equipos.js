/* ---------- 2. Equipos ---------- */
const D={tipo:"portatil",on:true,dano:0,edad:4};
function dr(){const r=diagnose(D);$("#eda").textContent=D.edad+(D.edad===1?" año":" años");
 $("#dout").innerHTML=`<div class="box res" style="--c:${r.col};--tc:${tc(r.col)}">${o3(O3E((DEV.find(x=>x[0]===D.tipo)||["",""])[1].split(" ")[0])||"laptop").replace("o3 ","o3 d3o ")}<span class="tag">Recomendación</span><h2>${esc(r.dec)}</h2>${r.data?'<div class="box res warn" style="margin:0 0 8px;padding:12px"><span class="tag">⚠ Borrado seguro</span><div style="margin-top:6px">Este equipo guarda datos: bórralos antes de repararlo, donarlo o reciclarlo.</div></div>':""}<details class="stp"${matchMedia("(min-width:900px)").matches?" open":""}><summary>Pasos a seguir</summary><ol class="steps">${r.st.map(s=>`<li>${esc(s)}</li>`).join("")}</ol></details><button class="btn ghost" type="button" id="toinv" style="margin-top:12px">➕ Añadir al inventario</button></div>`;
 $("#toinv").onclick=()=>{eView("inv");invForm({tipo:D.tipo,dec:r.dec});$("#imod").focus()}}
seg("#dtipo",DEV.map(x=>[x[0],x[1]]),D.tipo,v=>{D.tipo=v;dr()});
seg("#don",[[true,"Sí enciende"],[false,"No enciende"]],true,v=>{D.on=v;dr()});
seg("#ddano",[[0,"Sin daños"],[1,"Leves"],[2,"Graves"]],0,v=>{D.dano=v;dr()});
$("#dedad").oninput=e=>{D.edad=+e.target.value;dr()};dr();

/* ---------- 3. Registrar ---------- */

const R={t:TON.includes("papel")?"papel":TON[0],c:CLASES.includes(S.get("ep_rc",""))?S.get("ep_rc",""):CLASES[0],z:ZONAS.includes(S.get("ep_rz",""))?S.get("ep_rz",""):ZONAS[0]};
seg("#rt",TON.map(k=>[k,T[k].e+" "+T[k].n]),R.t,v=>{R.t=v;$("#rre").style.display=v==="electronica"?"block":"none";if(estOn)eCalc()});
function buildRegSegs(){const Z=zonasV();if(!CLASES.includes(R.c))R.c=CLASES[0];if(!Z.includes(R.z))R.z=Z[0];
 seg("#rc",CLASES.map(c=>[c,c]),R.c,v=>{R.c=v;S.set("ep_rc",v)});
 seg("#rz",Z.map(z=>[z,zonaC(z)]),R.z,v=>{R.z=v;S.set("ep_rz",v)})}
buildRegSegs();
const kgStep=d=>{const k=$("#rk"),v=parseFloat(k.value.trim().replace(",","."));k.value=String(Math.max(.5,Math.round(((isNaN(v)?0:v)+d)*10)/10)).replace(".",",");k.classList.remove("bad");$("#rerr").textContent=""};
$("#km").onclick=()=>kgStep(-.5);$("#kp").onclick=()=>kgStep(.5);
/* v48 · Reciclado de entrada: contarlo como reutilizado multiplica el ahorro y el CO2 */
let reuse=false;seg("#rseg",[[false,"Reciclado"],[true,"Reutilizado o reparado"]],false,v=>reuse=v);

function add(){const raw=kgRaw($("#rk").value),kg=parseFloat(raw),er=$("#rerr"),k=$("#rk");
 if(!/^\d+(\.\d+)?$/.test(raw)||!(kg>0)||kg>10000){er.textContent=kgMal(k.value,"Escribe los kilos con un número mayor que 0, por ejemplo 2,5.");k.classList.add("bad");k.setAttribute("aria-invalid","true");k.focus();return}
 er.textContent="";k.classList.remove("bad");k.removeAttribute("aria-invalid");
 const t=R.t,it={id:rid(),ts:typeof anotarTs==="function"?anotarTs():Date.now(),clase:R.c,zona:R.z,tipo:t,kg,reuse:t==="electronica"&&reuse,est:estOn,...(estOn?{m:{f:E.f,n:E.n,l:E.l}}:{})};k.value="";estOn=false;fx($("#radd"));
 if(cloud()){cloudAdd(it);return}
 recs.unshift(it);if(it.ts<Date.now()-6e4)recs.sort((a,b)=>b.ts-a.ts);saveLocal();rsum();const c=co2(it);toast("✓ Guardado: "+fmt(kg)+" kg de "+T[t].n.toLowerCase()+(it.ts<Date.now()-6e4?" ("+fd(it.ts)+")":"")+(c>0?" · "+fmt(c)+" kg CO2 evitados":""))}
$("#radd").onclick=add;$("#rk").addEventListener("keydown",e=>{if(e.key==="Enter")add()});

/* ---------- 2b. Inventario de equipos (RAEE) y certificado de borrado ---------- */
/* Sin organización compartida, el inventario vive en este dispositivo (ep_inv). Con organización, en la nube
   (tabla devices) con copia local ep_invc_CÓDIGO para trabajar sin conexión: ver «Inventario en la nube» en 09-nube.js. */
let INV=S.get(S.get("ep_org","")?"ep_invc_"+S.get("ep_org",""):"ep_inv",[]),INVNO="";if(!Array.isArray(INV))INV=[];
const DECS=["Reparar","Reutilizar o donar","Reutilizar (uso ligero o repuestos)","Reciclar"];
const SALS=[["reuso","Reutilizado en la propia empresa",1],["dona","Donado a otra entidad",1],["rep","Reparado y devuelto a su puesto",1],["pl","Reciclado en punto limpio",0],["gestor","Entregado a gestor autorizado de RAEE",0]];
const METS=[["clear","Clear: sobrescritura de todo el soporte"],["purge","Purge: borrado criptográfico o Secure Erase"],["destroy","Destroy: destrucción física del soporte"],["reset","Restablecimiento de fábrica"]];
const devOf=id=>DEV.find(x=>x[0]===id)||DEV[0],needW=it=>devOf(it.tipo)[2]>=1,lab=(a,k)=>(a.find(x=>x[0]===k)||[k,k])[1];
const invSt=it=>it.sal?["Salida registrada","var(--dim)"]:needW(it)&&!it.bor?["Pendiente de borrado","var(--warn)"]:needW(it)?["Datos borrados","var(--ac)"]:["En inventario","var(--ac2)"];
const opt=(arr,v)=>arr.map(([k,l])=>`<option value="${esc(k)}"${k===v?" selected":""}>${esc(l)}</option>`).join("");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")},fdi=s=>s?String(s).split("-").reverse().join("/"):"-";
function invForm(p){p=p||{};$("#itipo").innerHTML=opt(DEV.map(d=>[d[0],d[1]]),p.tipo||"portatil");$("#igr").innerHTML=opt(CLASES.map(c=>[c,c]),p.grupo||R.c);$("#igrL").textContent=GL;$("#izo").innerHTML=opt(ZONAS.map(c=>[c,c]),p.zona||R.z);$("#idec").innerHTML=opt(DECS.map(c=>[c,c]),p.dec||DECS[1])}
function eView(v){$$("#p2 .subtabs button").forEach(b=>{const o=b.dataset.e===v;b.classList.toggle("on",o);b.setAttribute("aria-pressed",String(o))});$$("#p2 [data-ev]").forEach(d=>d.hidden=d.dataset.ev!==v);if(v==="inv")invRender()}
$$("#p2 .subtabs button").forEach(b=>b.onclick=()=>eView(b.dataset.e));
/* v51 · Cada aparato, en una ficha que se lee de un vistazo: qué es, dónde está y qué le falta. Dentro, solo los datos que hay */
const invNom=it=>{const p=devOf(it.tipo)[1].split(" "),ic=p.shift(),ti=p.join(" ");return{ic,ti,n:it.mod||ti}};
function itHTML(it){const d=devOf(it.tipo),[st,c]=invSt(it),w=needW(it),k=esc(it.id),N=invNom(it),F=(t,v)=>v?`<div><dt>${t}</dt><dd>${v}</dd></div>`:"";
 let h=`<details class="inv" data-id="${k}"><summary><span class="ivi" aria-hidden="true">${N.ic}</span><span class="nm">${esc(N.n)}</span><span class="code">${[it.cod,it.mod?N.ti:"",ZONAS.length>1?zonaL(it.zona):""].filter(Boolean).map(esc).join(" · ")}</span><span class="tag" style="--c:${c}">${st}</span></summary><dl class="ivd">`
  +F("N.º de serie o etiqueta",esc(it.ser))+(CLASES.length>1?F(esc(GL),esc(it.grupo)):"")+F("Entrada",fd(it.ts))+F("Peso",it.kg?fmt(it.kg)+" kg":"")+F("Recomendación",esc(it.dec))
  +F("Datos",it.bor?"":w?(d[2]==2?"Hay que borrarlos antes de que salga":"Hay que restablecerlo antes de que salga"):"No guarda datos")
  +(it.bor?F("Borrado de datos",`${fdi(it.bor.fecha)} · ${esc(it.bor.resp)}<small>${esc(lab(METS,it.bor.met))}</small>`):"")
  +(it.sal?F("Salida",`${fdi(it.sal.fecha)}${it.sal.ent?" · "+esc(it.sal.ent):""}<small>${esc(lab(SALS,it.sal.dest))}</small>`):"")+"</dl>";
 if(w&&!it.bor)h+=`<div class="iform"><h4>Registrar el borrado de datos</h4><div class="ivf"><div class="field"><label for="bm-${k}">Método (NIST SP 800-88)</label><select id="bm-${k}">${opt(METS.filter(m=>d[2]==1?m[0]=="reset"||m[0]=="destroy":m[0]!="reset"),d[2]==1?"reset":"purge")}</select></div><div class="field"><label for="bh-${k}">Herramienta o procedimiento</label><input id="bh-${k}" type="text" autocomplete="off" placeholder="Ejemplo: nwipe, Secure Erase de la BIOS"></div><div class="field"><label for="br-${k}">Responsable</label><input id="br-${k}" type="text" autocomplete="off"></div><div class="field"><label for="bv-${k}">Verificado por</label><input id="bv-${k}" type="text" autocomplete="off"></div><div class="field"><label for="bf-${k}">Fecha</label><input id="bf-${k}" type="date" value="${today()}"></div></div><label class="ck"><input type="checkbox" id="bk-${k}"> He comprobado que no quedan datos accesibles</label><p class="err" id="be-${k}" role="alert"></p><button class="btn" type="button" data-act="bor" data-id="${k}">Guardar borrado</button></div>`;
 if(it.bor)h+=`<button class="btn ghost" type="button" data-act="cert" data-id="${k}">📄 Descargar certificado de borrado (PDF)</button>`;
 if(!it.sal){if(w&&!it.bor)h+=`<p class="foot">Para registrar la salida, primero hay que borrar los datos.</p>`;
  else h+=`<div class="iform"><h4>Registrar la salida</h4><div class="ivf"><div class="field"><label for="sd-${k}">Destino</label><select id="sd-${k}">${opt(SALS.map(s=>[s[0],s[1]]),it.dec=="Reciclar"?"gestor":it.dec=="Reparar"?"rep":"reuso")}</select></div><div class="field"><label for="sf-${k}">Fecha</label><input id="sf-${k}" type="date" value="${today()}"></div><div class="field"><label for="se-${k}">Quién lo recibe (opcional)</label><input id="se-${k}" type="text" autocomplete="off" placeholder="Ejemplo: ONG, punto limpio municipal"></div></div>${it.kg&&(typeof eqPuedeAnotar!=="function"||eqPuedeAnotar()===true)?`<label class="ck"><input type="checkbox" id="sk-${k}" checked> Sumar ${fmt(it.kg)} kg a las recogidas</label>`:""}<button class="btn" type="button" data-act="sal" data-id="${k}">Guardar salida</button></div>`}
 return h+`<button class="lnk ivx" type="button" data-act="del" data-id="${k}">Eliminar del inventario</button></details>`}
/* v51 · Con aparatos dentro, lo primero es la lista; sin ninguno, el formulario, y ni resumen a cero ni un CSV vacío */
function invSitio(){const l=$("#ilist").closest(".box"),r=$("#ist").closest(".box").parentElement,g=r.parentElement,hay=INV.length>0||!!INVNO;r.hidden=!INV.length;g.classList.toggle("ivno",!hay);
 let b=$("#ivnew");if(!b){b=document.createElement("button");b.type="button";b.id="ivnew";b.className="lnk";b.textContent="Añadir otro equipo";b.onclick=()=>{$("#iadd").closest(".box").scrollIntoView({block:"start",behavior:calm?"auto":"smooth"});$("#itipo").focus({preventScroll:true})};l.querySelector("h3").after(b)}
 b.hidden=!INV.length;
 if(l.parentElement===g){if(hay&&g.firstElementChild!==l)g.prepend(l);else if(!hay&&g.firstElementChild===l)g.append(l)}}
const INVCTA="Para ver el inventario, entra con tu cuenta: lleva números de serie y nombres, y el código solo no basta.";
function invRender(open){const op=new Set($$("#ilist details[open]").map(x=>x.dataset.id));if(open)op.add(open);if(!invCloud())S.set("ep_inv",INV);$("#invn").textContent=INV.length?"("+INV.length+")":"";
 const pend=INV.filter(i=>needW(i)&&!i.bor).length;
 $("#ist").innerHTML=[[INV.length,"equipos"],[pend,"pendientes de borrado"],[INV.filter(i=>i.bor).length,"con borrado certificado"],[INV.filter(i=>i.sal).length,"salidas registradas"]].map(([v,t])=>`<div class="stat"><b>${v}</b><small>${t}</small></div>`).join("");
 $("#ilist").innerHTML=INVNO?`<p class="empty">${esc(INVNO)}</p>${INVNO===INVCTA?`<p class="empty"><button type="button" class="btn" id="ivcta">Entrar con mi cuenta</button></p>`:""}`:INV.length?INV.map(itHTML).join(""):`<p class="ivq">Aún no hay ninguno. Con cada aparato que retiréis:</p><ol class="ivp"><li><b>Dadlo de alta</b><span>Portátil, móvil, impresora… Queda con su código y su ficha.</span></li><li><b>Registrad el borrado de sus datos</b><span>Sale un certificado en PDF con el método, el responsable y la fecha.</span></li><li><b>Registrad la salida</b><span>A quién se entrega. Sus kilos se suman a las recogidas.</span></li></ol>`;
 if($("#ivcta"))$("#ivcta").onclick=()=>cuEntrar({cta:true});
 $$("#ilist details").forEach(x=>{if(op.has(x.dataset.id))x.open=true});invSitio()}
$("#iadd").onclick=()=>{const raw=kgRaw($("#ikg").value),er=$("#ierr");let kg=0;
 if(raw){kg=parseFloat(raw);if(!/^\d+(\.\d+)?$/.test(raw)||!(kg>0)||kg>2000){er.textContent=kgMal($("#ikg").value,"Escribe el peso con un número, por ejemplo 2,1, o déjalo vacío.");$("#ikg").focus();return}}er.textContent="";
 const y=new Date().getFullYear(),nx=INV.reduce((m,i)=>{const p=String(i.cod).split("-");return p[1]==y?Math.max(m,+p[2]||0):m},0)+1;
 const it={id:"i"+Date.now(),cod:"EQ-"+y+"-"+String(nx).padStart(3,"0"),ts:Date.now(),tipo:$("#itipo").value,mod:$("#imod").value.trim().slice(0,80),ser:$("#iser").value.trim().slice(0,60),grupo:$("#igr").value,zona:$("#izo").value,kg,dec:$("#idec").value,bor:null,sal:null};
 INV.unshift(it);invSave(it);["#imod","#iser","#ikg"].forEach(s=>$(s).value="");invRender(it.id);fx($("#iadd"));toast("✓ "+it.cod+" añadido"+(needW(it)?": pendiente de borrado":""));
 const f=[...$$("#ilist details")].find(x=>x.dataset.id===it.id);if(f)setTimeout(()=>f.scrollIntoView({block:"start",behavior:calm?"auto":"smooth"}),60)};
$("#ilist").onclick=e=>{const b=e.target.closest("[data-act]");if(!b)return;const it=INV.find(i=>i.id===b.dataset.id);if(!it)return;
 const k=it.id,v=x=>{const el=document.getElementById(x+"-"+k);return el?(el.type==="checkbox"?el.checked:el.value.trim()):""},a=b.dataset.act;
 if(a==="bor"){const er=document.getElementById("be-"+k);if(!v("br")){er.textContent="Escribe quién ha hecho el borrado.";document.getElementById("br-"+k).focus();return}if(!v("bk")){er.textContent="Marca la casilla cuando hayas comprobado el borrado.";return}
  it.bor={met:v("bm"),herr:v("bh").slice(0,120),resp:v("br").slice(0,80),ver:v("bv").slice(0,80),fecha:v("bf")||today()};invSave(it);invRender(k);fx(b);toast("✓ Borrado registrado: ya puedes descargar el certificado")}
 else if(a==="sal"){const dest=v("sd"),s=SALS.find(x=>x[0]===dest)||SALS[0];it.sal={dest,fecha:v("sf")||today(),ent:v("se").slice(0,80)};
  if(it.kg&&v("sk")){addRec({id:rid(),ts:Date.now(),clase:it.grupo,zona:it.zona,tipo:"electronica",kg:it.kg,reuse:!!s[2],inv:it.cod})}invSave(it);invRender(k);toast("✓ Salida registrada")}
 else if(a==="cert")cert(it);
 else if(a==="del"){if(invCloud()&&!ORG.is_admin){toast("Solo un responsable puede eliminar equipos del inventario compartido");return}const n=INV.indexOf(it);INV=INV.filter(i=>i!==it);invRemove(it);invRender();
  dshShow(null,()=>{INV.splice(Math.min(n,INV.length),0,it);invSave(it);invRender();toast("✓ Equipo recuperado")},`<b>Equipo eliminado</b><small>${esc(it.cod)} · ${esc(invNom(it).n)}</small>`)}};
const cq=csvQ;
$("#icsv").onclick=()=>saveFile("EcoPunto_inventario.csv",["codigo,tipo,marca_modelo,n_serie,"+GL.toLowerCase()+",zona,fecha_entrada,peso_kg,recomendacion,borrado_metodo,borrado_herramienta,borrado_fecha,borrado_responsable,verificado_por,salida_destino,salida_receptor,salida_fecha"].concat(INV.map(i=>[i.cod,devOf(i.tipo)[1].replace(/^\S+\s/,""),i.mod,i.ser,i.grupo,i.zona,isoD(i.ts),i.kg||"",i.dec,i.bor?lab(METS,i.bor.met):"",i.bor?i.bor.herr:"",i.bor?i.bor.fecha:"",i.bor?i.bor.resp:"",i.bor?i.bor.ver:"",i.sal?lab(SALS,i.sal.dest):"",i.sal?i.sal.ent:"",i.sal?i.sal.fecha:""].map(cq).join(","))).join("\n"));
function cert(it){const J=window.jspdf&&window.jspdf.jsPDF;if(!J){pdfLoad(()=>cert(it));return}
 const d=new J({unit:"mm",format:"a4"}),W=210,M=18,dv=devOf(it.tipo),b=it.bor,org=(typeof orgName==="function"&&orgName())||meta.centro||ORGF,cl=s=>String(s==null?"-":s).replace(/[^\x00-\xFF]/g,"").trim()||"-";
 const tx=(t,x,y,sz,bo,c,al)=>{d.setFont("helvetica",bo?"bold":"normal");d.setFontSize(sz);d.setTextColor(...(c||[31,26,20]));d.text(cl(t),x,y,al?{align:al}:undefined)};
 docCab(d,{k:"borrado",m:M,cab:"ECOPUNTO · N.º "+it.cod,tit:"Certificado de borrado de datos",sub:cl(org)});
 let y=62;const H=t=>{y+=5;tx(t,M,y,14,1,[31,26,20]);d.setFillColor(43,129,80);d.rect(M,y+2.2,16,1.3,"F");d.setFillColor(226,216,199);d.rect(M+16,y+2.6,W-2*M-16,.5,"F");y+=11};
 const row=(k,v)=>{tx(k,M,y,9,1,[91,77,59]);const l=d.splitTextToSize(cl(v),118);d.setFont("helvetica","normal");d.setFontSize(10);d.setTextColor(31,26,20);d.text(l,M+56,y);y+=Math.max(7,l.length*5+2)};
 const P=t=>{const l=d.splitTextToSize(cl(t),W-2*M);d.setFont("helvetica","normal");d.setFontSize(10);d.setTextColor(62,52,40);d.text(l,M,y);y+=l.length*4.8+3};
 H("1. Equipo");row("Tipo",dv[1]);row("Marca y modelo",it.mod||"-");row("N.º de serie o etiqueta",it.ser||"-");row("Procedencia",it.grupo+" · "+zonaL(it.zona));row("Fecha de entrada",fd(it.ts));
 H("2. Borrado");row("Método",lab(METS,b.met));row("Herramienta o procedimiento",b.herr||"-");row("Fecha del borrado",fdi(b.fecha));row("Responsable",b.resp);row("Verificado por",b.ver||"-");row("Resultado","Comprobado: no quedan datos accesibles en el equipo.");
 H("3. Declaración");
 P("La persona responsable declara que el equipo identificado arriba se ha sometido al procedimiento indicado, según las categorías de la guía NIST SP 800-88 Rev. 1 (Clear, Purge y Destroy), y que se ha comprobado que la información que contenía no puede recuperarse con los medios propios de ese método.");
 P("Este certificado es un registro interno de "+org+". Si el equipo se entrega a un gestor autorizado de RAEE, guarda también el justificante que emita el gestor.");
 y+=8;const bw=(W-2*M-12)/3;["Responsable del borrado","Verificación","Sello y fecha"].forEach((t,i)=>{const x=M+i*(bw+6);d.setDrawColor(185,155,104);d.roundedRect(x,y,bw,32,2,2,"S");tx(t,x+3,y+6,8,1,[91,77,59]);tx(i==0?b.resp:i==1?(b.ver||""):"",x+3,y+28,9,0)});
 d.setFillColor(226,216,199);d.rect(M,287,W-2*M,.4,"F");tx("EcoPunto · Generado el "+fd(Date.now())+" · Ref. NIST SP 800-88 Rev. 1",M,292,8,0,[112,97,76]);
 saveFile("Certificado_borrado_"+it.cod+".pdf",d.output("arraybuffer"))}

