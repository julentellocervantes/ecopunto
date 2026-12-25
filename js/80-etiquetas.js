/* =====================================================================
   v58 · Los contenedores y sus etiquetas
   Al terminar el alta ya hay un contenedor por cada residuo, con su zona y su tamaño, y las etiquetas QR listas para imprimir o
   guardar en PDF. Antes había que darlos de alta uno a uno en Ajustes. La misma ventana se abre después desde Primeros pasos,
   Ajustes y el buscador de acciones. La etiqueta en papel es la de js/14-configuracion.js (etqHTML); en PDF se dibuja igual aquí.
   ===================================================================== */
SPK.add("ep_etq");SPK.add("ep_ets");/* etq: ya se han impreso · ets: los puso el alta y falta imprimirlas */

/* ---------- 1. Un contenedor por cada residuo ---------- */
/* En qué zona suele estar cada uno: se busca por este orden entre las zonas del cliente. Si ninguna encaja, la primera */
const ETS_Z=[[/^organico$/,"cocina obrador comedor frescos office bar"],[/^aceite$/,"cocina obrador"],[/^vidrio$/,"bar comedor sala cocina"],[/^envases$/,"comedor bar tienda sala cocina office planta"],[/^papel$/,"recepcion oficina tienda planta almacen"],
 [/^resto$/,"comedor tienda sala recepcion cocina planta"],[/^textil$/,"lavand lavado vestuario almacen"],[/^animal$/,"camara obrador mostrador frescos"],[/^sanitario$/,"consulta cabina habitacion"],[/^(ler|metal)/,"taller nave produccion almacen"],
 [/^(madera|neumaticos)$/,"muelle almacen nave taller"],[/^escombros$/,"obra almacen"],[/./,"almacen trastienda mantenimiento oficina"]];
function etsZona(k,Z){const N=Z.map(z=>norm(z).split(" "));for(const p of ETS_Z.find(x=>x[0].test(k))[1].split(" ")){const i=N.findIndex(n=>n.some(w=>w.startsWith(p)));if(i>=0)return Z[i]}return Z[0]||""}
/* Cuánto cabe, según cuántos sois: hasta 10 personas, hasta 50 y más. Se cambia en la lista */
const ETS_L={pilas:[20],bombillas:[30],toner:[30],quimicos:[30],sanitario:[30],electronica:[100],textil:[100],aceite:[20,60],animal:[60],vidrio:[100,240],metal:[100,240],madera:[360,1000],neumaticos:[1000],escombros:[1000],voluminosos:[1000],
 ler130208:[200],ler120109:[200],ler160107:[60],ler150202:[60],ler160504:[60],ler160601:[100],ler150110:[100]};
const etsLitros=(k,p)=>{const L=ETS_L[k]||(/^ler/.test(k)?[20]:[100,240,360]);return L[Math.min(p>50?2:p>10?1:0,L.length-1)]};
function etsSerie(c=CFG){const O=iniTipos(),p=+BIZ.pers||0;return Object.keys(T).filter(k=>tipoOn(c,k)).sort((a,b)=>O.indexOf(a)-O.indexOf(b)).slice(0,60).map(k=>({n:T[k].n,z:etsZona(k,c.zonas),t:k,l:etsLitros(k,p),k:0}))}
/* Se guardan aquí y, si se lleva la organización, para todo el equipo */
function etsGuarda(L){const n=fixCfg({bins:L}).bins;if(JSON.stringify(n)===JSON.stringify(CFG.bins))return;CFG.bins=n;S.set("ep_cfg",CFG);if(cloud()&&ORG.is_admin)cfSube(CFG,null,["bins"]);try{refreshViews()}catch(e){}}

/* ---------- 2. La ventana: se revisan y se imprimen ---------- */
const etsBase=()=>CFG.base||defBase()||location.href.split(/[?#]/)[0];
function etsAbre(o={}){const alta=!!o.alta,una=ZONAS.length<2,L=(CFG.bins.length?CFG.bins:etsSerie()).map(b=>({...b}));let a=null;
 const d=xDlg(alta?"Vuestros contenedores, listos":"Etiquetas de los contenedores",`<div class="ets3" aria-hidden="true"></div>
  <p class="wsub etsx">${alta?"<span>Hay uno por cada residuo, con su código QR.</span> ":""}<span>Quien vacía uno escanea su etiqueta y lo anota en dos toques.</span>${una?"":" <span>La zona sale en la etiqueta: revisadla antes de imprimir.</span>"}</p>
  <ul class="etsl"><li><label class="vh" for="etsmas">Añadir otro contenedor</label><select id="etsmas"></select></li></ul>
  <div class="etsp"><button type="button" class="btn" id="etsi"></button><button type="button" class="btn ghost" id="etsd">Guardar en PDF</button><button type="button" class="btn ghost" id="etsno">${alta?"Seguir":"Cerrar"}</button><p class="hint" id="etsok" role="status"></p></div>`,
  {wide:true,focus:"#etsi",onClose:()=>{if(a){a.fin();a=null}etsGuarda(L);if(o.luego)o.luego()}});
 d.classList.add("etsd");const ul=d.querySelector(".etsl"),mas=d.querySelector("#etsmas"),bi=d.querySelector("#etsi"),bd=d.querySelector("#etsd"),h=d.querySelector(".ets3");
 const conts=()=>[...new Set(L.map(b=>b.t))].map(k=>({k,c:T[k].c,p:!!(LERD[k]&&LERD[k].p),v:0,ab:0}));
 const lts=l=>[...new Set(LITBIN.map(x=>x[2]).concat(l))].sort((x,y)=>x-y).map(x=>`<option value="${x}"${x===l?" selected":""}>${fmt(x)} L</option>`).join("");
 function lista(){ul.innerHTML=L.map((b,i)=>`<li><i class="o3 o3-c-${b.t}" aria-hidden="true"></i><div class="etsn"><b>${esc(b.n)}</b><div class="etsf">${una?"":`<select data-i="${i}" data-c="z" aria-label="Zona">${[...new Set(ZONAS.concat(b.z||[]))].map(z=>`<option value="${esc(z)}"${z===b.z?" selected":""}>${esc(zonaL(z))}</option>`).join("")}</select>`}<select data-i="${i}" data-c="l" aria-label="Litros">${lts(b.l)}</select><button type="button" class="x" data-i="${i}" aria-label="Quitar contenedor: ${esc(b.n)}">×</button></div></div></li>`).join("")||'<li class="etsv">Añadid al menos un contenedor para imprimir su etiqueta.</li>';ul.append(mas.parentNode);
  bi.textContent=L.length===1?"Imprimir la etiqueta":L.length?`Imprimir las ${L.length} etiquetas`:"Imprimir las etiquetas";bi.disabled=bd.disabled=!L.length}
 mas.innerHTML='<option value="">Añadir otro contenedor…</option>'+iniTipos().concat(Object.keys(T).filter(k=>!TON.includes(k)&&tipoOn(CFG,k))).map(k=>`<option value="${k}">${esc(T[k].n)}</option>`).join("");
 mas.onchange=()=>{const k=mas.value;mas.value="";if(!T[k]||L.length>=60)return;let n=T[k].n,j=1;while(L.some(b=>b.n===n))n=T[k].n+" "+ ++j;L.push({n,z:etsZona(k,ZONAS),t:k,l:etsLitros(k,+BIZ.pers||0),k:0});lista();mas.focus({preventScroll:true});if(a){a.pon({conts:conts()});a.toca(k)}};
 ul.onchange=e=>{const s=e.target.closest("select[data-c]");if(!s)return;const b=L[+s.dataset.i];if(s.dataset.c==="z")b.z=s.value;else b.l=+s.value;if(a)a.toca(b.t)};
 ul.onclick=e=>{const x=e.target.closest(".x");if(!x)return;const i=+x.dataset.i;L.splice(i,1);lista();if(a)a.pon({conts:conts()});const s=ul.querySelectorAll(".x");(s[Math.min(i,s.length-1)]||mas).focus({preventScroll:true})};
 const fin=()=>{etsGuarda(L);S.set("ep_etq",1);d.querySelector("#etsok").textContent="Pegad cada una en la parte de delante de su contenedor.";d.querySelector("#etsno").classList.remove("ghost");bi.classList.add("ghost");try{arrRender()}catch(e){}};
 bi.onclick=()=>{etsGuarda(L);etsImprime(CFG.bins);fin()};
 bd.onclick=async()=>{bd.disabled=true;bd.textContent="Preparando el PDF…";try{etsGuarda(L);await etsPdf(CFG.bins);fin()}catch(e){toast("No se ha podido hacer el PDF. Prueba con «Imprimir».")}bd.disabled=!L.length;bd.textContent="Guardar en PDF"};
 d.querySelector("#etsno").onclick=()=>xDlgClose();lista();
 /* arriba, vuestro negocio: caen los contenedores y a cada uno se le pega su etiqueta */
 if(typeof acePuede!=="function"||!acePuede())h.remove();else{h.dataset.cielo=aceCielo(aceHora());aceTrae().then(async L3=>{const logo=await aceLogo(CFG.logo);if(!h.isConnected||!h.clientWidth)return;const n=conts().length;
  a=acera3d(L3,h,{neg:aceNeg(CFG.neg,CFG.sec),nombre:CFG.nombre,logo,conts:conts(),modo:"frente",ex:.5,caben:ACE_MV.matches?6:12,pie:3,hora:aceHora(),quieto:aceQuieta(),sinqr:true,vivo:45e3,pierde:()=>{a=null;h.remove()}});h.classList.add("on");
  const q=a;q.espera(1+n*.085).then(()=>q.pega())}).catch(e=>{console.warn("Sin 3D en las etiquetas:",e.message);h.remove()})}
 return d}
/* etqHTML pinta con la configuración que se está editando (W); aquí, con la guardada */
function etsImprime(L){const w=W;W=CFG;try{$("#printv").innerHTML=L.map(b=>etqHTML(b,etsBase())).join("")}finally{W=w}setTimeout(()=>window.print(),80)}

/* ---------- 3. En PDF: para mandarlas a quien tiene la impresora ---------- */
/* La misma etiqueta, dibujada con líneas y letra de verdad: sale nítida a cualquier tamaño y doce ocupan menos que una foto.
   Medidas en milímetros: 95 × 136, cuatro por hoja. X, Y: su esquina en la hoja */
function etsDib(d,b,X,Y,im){const t=T0[b.t]||T[b.t],P=LERD[b.t],nm=CFG.nombre||"",tr=s=>cpTr(String(s)),TI=[31,26,20],C=X+47.5,hex=c=>{c=c.replace("#","");if(c.length<6)c=[...c].map(x=>x+x).join("");return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))},rot=!!d.getFontList().titulos;
 /* g: 2 rotulada, 1 negrita, 0 normal */
 const letra=(z,g)=>{if(g===2&&rot)d.setFont("titulos","normal");else d.setFont("helvetica",g?"bold":"normal");d.setFontSize(z)},cabe=(s,z,an,g)=>{letra(z,g);while(z>7&&d.getTextWidth(s)>an)letra(z-=.5,g);return z},pon=(s,x,y,c=TI,al="center")=>{d.setTextColor(...c);d.text(s,x,y,{align:al})};
 /* la banda con el color y el nombre del residuo */
 const ch=P?18:13.4;d.setFillColor(...hex(t.c));d.roundedRect(X+.3,Y+.3,94.4,ch+5,4,4,"F");d.setFillColor(255,255,255);d.rect(X,Y+ch,95,6,"F");
 const ti=tr(t.n).toUpperCase();cabe(ti,23,87,2);pon(ti,C,Y+9.4,hex(tc(t.c)));if(P){const s="LER "+P.c+(P.p?" · "+tr("Residuo peligroso"):"");cabe(s,9.5,87,1);pon(s,C,Y+14.9,hex(tc(t.c)))}
 /* el QR: cada fila, de un trazo por tramo; con el logo en medio */
 const q=qrcode(0,"Q");q.addData(binURL(b,etsBase()));q.make();const N=q.getModuleCount(),m=(P?80:84)/(N+2),X0=C-m*N/2,Y0=Y+ch+2+m;d.setFillColor(0,0,0);
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(!q.isDark(i,j))continue;let k=j;while(k+1<N&&q.isDark(i,k+1))k++;d.rect(X0+j*m,Y0+i*m,(k-j+1)*m,m+.012,"F");j=k}
 const cy=Y0+m*N/2,an=CFG.logo&&(CFG.logoR||1)>1.6,lw=an?29:20,lh=an?15:20;d.setFillColor(255,255,255);d.roundedRect(C-lw/2-.5,cy-lh/2-.5,lw+1,lh+1,3,3,"F");
 if(im.lg){const r=im.lg.width/im.lg.height,w=Math.min(lw-3.2,(lh-3.2)*r),h=w/r;d.addImage(CFG.logo,"PNG",C-w/2,cy-h/2,w,h,"ets-logo")}else d.addImage(im.ep,"PNG",C-lw/2+1,cy-lh/2+1,lw-2,lh-2,"ets-ep");
 /* de quién es, EcoPunto y, abajo, dónde va */
 let y=Y0+m*N+2.6;const marca=(z,v,mk)=>{letra(z,2);const wa=d.getTextWidth("ECO"),wb=d.getTextWidth("PUNTO"),k=mk?10:0,x=C-(wa+wb+k)/2;if(mk)d.addImage(im.ep,"PNG",x,v-6.2,8,8,"ets-ep");pon("ECO",x+k,v,[43,129,80],"left");pon("PUNTO",x+k+wa,v,TI,"left")};
 if(nm){const s=nm.toUpperCase(),z=nm.length>22?17:nm.length>13?22:28;letra(z,2);const R=[""];s.split(/\s+/).forEach(p=>{const v=(R[R.length-1]+" "+p).trim();if(d.getTextWidth(v)<=85||!R[R.length-1])R[R.length-1]=v;else R.push(p)});
  R.slice(0,2).forEach((r,i)=>{const e=i===1&&R.length>2?r+"…":r;cabe(e,z,85,2);y+=z*(i?.36:.272);pon(e,C,y)});marca(17.5,y+8.4,true)}else marca(35,y+9.4);
 const pie=tr(b.n)+(b.z?" · "+tr(zonaL(b.z)):"");cabe(pie,12,85,1);pon(pie,C,Y+126.4);const s2=tr("Al vaciarlo, escanéalo con la cámara del móvil");cabe(s2,8.5,85,0);pon(s2,C,Y+131.2,[91,77,59]);
 d.setDrawColor(...TI);d.setLineWidth(.6);d.roundedRect(X+.3,Y+.3,94.4,135.4,4,4,"S")}
async function etsPdf(L){const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});await pdfLoad();
 const ep=await img("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(EP_MARK.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" '))),c=document.createElement("canvas");c.width=c.height=400;c.getContext("2d").drawImage(ep,0,0,400,400);
 const im={ep:c.toDataURL("image/png"),lg:CFG.logo?await img(CFG.logo).catch(()=>null):null},d=new window.jspdf.jsPDF({unit:"mm",format:"a4",compress:true});
 L.forEach((b,i)=>{if(i&&i%4===0)d.addPage();etsDib(d,b,i%2?107:8,i%4>1?148:8,im)});saveFile("Etiquetas_QR_"+fslug()+".pdf",d.output("blob"))}

/* ---------- 4. Dónde se abre ---------- */
/* Al terminar el alta: primero los contenedores y luego el equipo */
{const c0=cuPon;cuPon=function(o,modo){if(modo==="org")try{sessionStorage.setItem("ep_nueva",o.code)}catch(e){}return c0.apply(this,arguments)};
 const d0=obDone;obDone=function(m){if(/^org:/.test(m||"")&&!cloud())try{sessionStorage.setItem("ep_nueva",m.slice(4))}catch(e){}return d0.apply(this,arguments)};
 const l0=cuLista;cuLista=function(){let n="";try{n=sessionStorage.getItem("ep_nueva")||"";sessionStorage.removeItem("ep_nueva")}catch(e){}
  if(n&&n===ORG.code&&ORG.is_admin){if(!CFG.bins.length){S.set("ep_ets",1);etsGuarda(etsSerie())}return etsAbre({alta:true,luego:()=>l0()})}
  const r=l0.apply(this,arguments);
  /* con un código nuevo, las etiquetas ya pegadas llevan el de antes */
  if(!n&&CFG.bins.length&&ORG.is_admin){const b=$("#cuno");if(b){const p=document.createElement("p");p.className="hint";p.id="cuetq";p.innerHTML='<span>Las etiquetas QR que ya tengáis pegadas llevan el código de antes.</span> <button type="button" class="lnk">Imprimirlas otra vez</button>';p.querySelector("button").onclick=()=>{xDlgClose(true);CU_LISTA=false;etsAbre()};b.after(p)}}return r}}
/* En Primeros pasos: ya están creados, falta imprimirlas */
{const p0=arrPasos;arrPasos=function(){const P=p0.apply(this,arguments),q=P.find(p=>p.k==="qr");if(q&&cloud()){const hay=CFG.bins.length>0;q.ok=!!S.get("ep_etq",0)||hay&&!S.get("ep_ets",0)||recs.some(r=>r.via==="qr");
 if(hay){q.t="Imprimid las etiquetas de los contenedores";q.d="Una en cada uno: al escanearla se anota en dos toques."}q.go=()=>etsAbre()}return P}}
/* En Ajustes, debajo de la organización; en Configurar, también en PDF; y en el buscador de acciones y en «Más» */
const etsPin=async()=>{if(await askPin("Escribe el PIN para cambiar la configuración.")){closeSheet();etsAbre()}};
{const o0=openSheet;openSheet=function(){const r=o0.apply(this,arguments),c=$("#scfg");let b=$("#setq");if(!b&&c&&c.querySelector(".srt")){b=c.cloneNode(true);b.id="setq";b.classList.remove("org-only");const q=$("#sqr .sri");if(q)b.querySelector(".sri").innerHTML=q.innerHTML;
  b.querySelector(".srt b").textContent="Etiquetas QR de los contenedores";b.querySelector(".srt small").textContent="Para imprimir o guardar en PDF";b.onclick=etsPin;c.after(b)}
  if(b)b.hidden=!cloud()||!ORG.is_admin;return r}
 const p=$("#bprint");if(p&&!$("#bpdf")){const b=document.createElement("button");b.type="button";b.className="btn ghost";b.id="bpdf";b.textContent="Guardar las etiquetas en PDF";b.style.marginTop="8px";p.after(b);
  b.onclick=async()=>{readCfg();if(!W.bins.length){$("#berr").textContent="Añade al menos un contenedor para imprimir su QR.";return}b.disabled=true;const c={bins:CFG.bins,nombre:CFG.nombre,logo:CFG.logo,logoR:CFG.logoR,base:CFG.base};Object.assign(CFG,{nombre:W.nombre,logo:W.logo,logoR:W.logoR,base:W.base});
   try{await etsPdf(W.bins)}catch(e){toast("No se ha podido hacer el PDF. Prueba con «Imprimir».")}finally{Object.assign(CFG,c);b.disabled=false}}}}
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(Array.isArray(A)&&cloud()&&ORG.is_admin)A.push(["Etiquetas QR de los contenedores","etiquetas qr imprimir pdf contenedores pegatinas",()=>etsAbre()]);return A}}
if(typeof mvLinks==="function"){const m0=mvLinks;mvLinks=function(){return m0.apply(this,arguments).map(a=>a[1]==="Etiquetas QR de los contenedores"?["qr",a[1],a[2]]:a)}}
try{arrRender()}catch(e){}
