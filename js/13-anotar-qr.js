/* =====================================================================
   v2 · Organización configurable, QR por contenedor, registro rápido,
   peso estimado por bolsas o cubos, app instalable y sin conexión
   ===================================================================== */
/* Recipientes habituales. SUPOSICIÓN: tamaños típicos; se pueden cambiar aquí. */
const LITROS=[["p30","Papelera (bolsa ~30 L)",30],["c20","Cubo (~20 L)",20],["b100","Bolsa grande (~100 L)",100]];
/* v50 · Los contenedores con ruedas de un hotel y los bidones de un taller, solo al preparar sus QR */
const LITBIN=LITROS.concat([["b60","Bidón (~60 L)",60],["b200","Bidón (~200 L)",200],["r240","Contenedor con ruedas (~240 L)",240],["r360","Contenedor con ruedas (~360 L)",360],["r1000","Contenedor grande (~1.000 L)",1000]]);
const litName=l=>{const x=LITBIN.find(y=>y[2]==l);return x?x[1]:l+" L"};
/* kg por litro de residuo suelto, sin compactar. SUPOSICIÓN: valores orientativos
   a partir de tablas de conversión volumen-peso (EPA 2016 y similares).
   Cada organización puede calibrarlos pesando una papelera llena. */
const DENS={papel:.09,envases:.03,vidrio:.35,organico:.55,pilas:1.2,electronica:.25,toner:.15,bombillas:.1,quimicos:.8,metal:.3,madera:.2,aceite:.9,textil:.15,voluminosos:.1,animal:.6,neumaticos:.1,sanitario:.12,escombros:1.2,resto:.12};
lerEach((k,d)=>{DENS[k]=d.dn});
const kgL=t=>(CFG.cal&&CFG.cal[t]>0?CFG.cal[t]:DENS[t]||.1);
const r1=n=>Math.max(.1,Math.round(n*10)/10);
const FR=[[.25,"¼"],[.5,"½"],[.75,"¾"],[1,"Lleno"]];
const frName=f=>(FR.find(x=>x[0]==f)||[0,""])[1];
function binKg(b){return b.k>0?b.k:r1((b.l||30)*kgL(b.t))}
function applyLabels(){{const h0=$("#h0");if(h0)h0.textContent=CFG.lu}
 $$(".w2").forEach(e=>{e.textContent=CFG.tag;e.style.display=CFG.tag?"":"none"});brandUI()}
applyLabels();
const closeSheetQ=()=>{sheet.hidden=true;stb.setAttribute("aria-expanded","false")};

/* ---------- Registrar: estimar por bolsas o cubos ---------- */
const E={l:30,f:0,n:1};let estOn=false;
function eCalc(){$("#enn").textContent=E.n;if(!E.f)return;const kg=r1(E.l*kgL(R.t)*E.f*E.n);$("#rk").value=String(kg).replace(".",",");$("#rk").classList.remove("bad");$("#rerr").textContent="";estOn=true;
 $("#rest .note").textContent=`≈ ${fmt(kg)} kg: ${E.n} × ${frName(E.f)} de ${E.l} L de ${T[R.t].n.toLowerCase()}. Se guardará como peso estimado.`}
seg("#erc",LITROS.map(x=>[x[2],x[1]]),30,v=>{E.l=v;eCalc()});
seg("#efl",FR.map(x=>[x[0],x[1]]),null,v=>{E.f=v;eCalc()});
{const fb=$("#efl button");if(fb)fb.tabIndex=0}
$("#enm").onclick=()=>{E.n=Math.max(1,E.n-1);eCalc()};$("#enp").onclick=()=>{E.n=Math.min(50,E.n+1);eCalc()};
$("#rk").addEventListener("input",()=>{estOn=false});$("#km").addEventListener("click",()=>{estOn=false});$("#kp").addEventListener("click",()=>{estOn=false});

/* ---------- Registro rápido (al escanear el QR de un contenedor) ---------- */
let QB=null,QF=0,QN=1,QK=false,qre=false,qlRet=null;
function parseBin(P){return{t:P.get("t"),z:(P.get("z")||"").slice(0,60),l:Math.min(1000,Math.max(1,+P.get("l")||30)),n:(P.get("n")||"").slice(0,40),k:Math.min(1000,Math.max(0,parseFloat(P.get("k"))||0)),o:(P.get("o")||"").toUpperCase().slice(0,12)}}
/* v48 · Un QR sin código de organización, abierto en un móvil que no tiene ninguna, guardaba en ese móvil y decía
   «Guardado»: la empresa nunca lo veía. Ahora se avisa antes, y se puede escribir el código. */
const qlSolo=()=>!cloud()&&!S.get("ep_cfg",null)&&!S.get("ep_org","")&&!(QB&&QB.o);
function qlSoloUI(){const s=!!QB&&qlSolo(),x=$("#qsolo");if(!x)return;x.hidden=!s;$("#qsolocod").hidden=!sb;$("#qg").closest(".qrow").hidden=s;$("#qok").textContent=s?"Guardar solo en este móvil":"2. Guardar"}
$("#qsolob").onclick=async()=>{const c=$("#qsoloc").value.trim();if(!c){$("#qsoloc").focus();return}const b=$("#qsolob");b.disabled=true;try{await connect(c)}finally{b.disabled=false}qlSoloUI()};
function openQL(b){if(!b||!T[b.t]){toast("Este QR no es de EcoPunto");return}
 QB=b;QF=0;QN=1;QK=false;qre=false;qlRet=document.activeElement;const t=T[b.t];
 $("#qhd").style.setProperty("--c",t.c);const tg=$("#qtag");tg.style.setProperty("--c",t.c);tg.style.setProperty("--tc",tc(t.c));tg.textContent=t.cont.toUpperCase();
 $("#qlt").textContent=t.e+" "+t.n;$("#qz").textContent=[b.n,b.z].filter(Boolean).join(" · ");
 const qf=$("#qf");qf.innerHTML="";FR.forEach(([f,l])=>{const x=document.createElement("button");x.type="button";x.setAttribute("role","radio");x.setAttribute("aria-checked","false");x.style.setProperty("--f",f*100+"%");x.style.setProperty("--c",t.c);
  x.innerHTML=`<i aria-hidden="true"></i>${l}<small>≈ ${fmt(r1(binKg(b)*f))} kg</small>`;x.setAttribute("aria-label",(f===1?"Lleno":l+" lleno")+", unos "+fmt(r1(binKg(b)*f))+" kilos");
  x.onclick=()=>{QF=f;QK=false;$("#qkw").hidden=true;$$("#qf button").forEach(y=>{y.classList.toggle("sel",y===x);y.setAttribute("aria-checked",String(y===x))});vib(8);qcalc()};qf.appendChild(x)});
 const g=$("#qg"),last=CLASES.length===1?CLASES[0]:S.get("ep_rc","");$("#qgl").textContent=GL;
 g.innerHTML=(CLASES.includes(last)?"":`<option value="">Elige…</option>`)+CLASES.map(c=>`<option${c===last?" selected":""}>${esc(c)}</option>`).join("");
 $("#qre").hidden=b.t!=="electronica";if(b.t==="electronica")seg("#qres",[[false,"Reciclado"],[true,"Reutilizado o reparado"]],false,v=>qre=v);
 $("#qkw").hidden=true;$("#qk").value="";$("#qerr").textContent="";qcalc();qlSoloUI();$("#ql").hidden=false;$("#ql").scrollTop=0;setTimeout(()=>qf.firstChild.focus({preventScroll:true}),60)}
function qkg(){if(QK){const raw=$("#qk").value.trim().replace(",",".");return /^\d+(\.\d+)?$/.test(raw)?parseFloat(raw):NaN}return QF?r1(binKg(QB)*QF*QN):NaN}
function qcalc(){const k=qkg();$("#qn").textContent=QN;
 if(QK){$("#qest").textContent=k>0?fmt(k)+" kg":"–";$("#qhow").textContent="Peso exacto de báscula"}
 else{$("#qest").textContent=k>0?"≈ "+fmt(k)+" kg":"–";$("#qhow").textContent=QF?`${QN} × ${frName(QF)} de ${QB.l} L · peso estimado`:"Toca cómo estaba de lleno"}}
$("#qnm").onclick=()=>{QN=Math.max(1,QN-1);qcalc()};$("#qnp").onclick=()=>{QN=Math.min(50,QN+1);qcalc()};
$("#qkb").onclick=()=>{QK=!QK;$("#qkw").hidden=!QK;$("#qkb").textContent=QK?"Mejor calcularlo por lo lleno que estaba":"Prefiero escribir los kilos exactos";if(QK)$("#qk").focus();qcalc()};
$("#qk").addEventListener("input",qcalc);$("#qg").addEventListener("change",()=>{$("#qerr").textContent=""});
function closeQL(){$("#ql").hidden=true;QB=null;try{(qlRet&&qlRet.isConnected?qlRet:$("#main")).focus({preventScroll:true})}catch(e){}}
$("#qlx").onclick=closeQL;
$("#qok").onclick=()=>{const solo=qlSolo(),k=qkg(),g=solo?"Sin "+GL.toLowerCase():$("#qg").value,er=$("#qerr");
 if(!(k>0)||k>10000){er.textContent=QK?"Escribe los kilos con un número mayor que 0, por ejemplo 2,5.":"Toca primero cómo estaba de lleno.";return}
 if(!g){er.textContent="Elige "+GL.toLowerCase()+".";$("#qg").focus();return}
 /* El QR es de una organización, pero este móvil aún no ha conectado con ella: guardar aquí lo perdería */
 if(QB.o&&!cloud()){er.textContent="Aún no he conectado con tu organización. Espera un momento y pulsa otra vez; si no tienes internet, vuelve a escanear luego.";if(sb)connect(QB.o,true);return}
 er.textContent="";if(!solo)S.set("ep_rc",g);const t=QB.t,rec={id:rid(),ts:Date.now(),clase:g,zona:QB.z||zonasV()[0],tipo:t,kg:k,reuse:t==="electronica"&&qre,est:!QK,via:"qr"};
 if(!QK)rec.m={f:QF,n:QN,l:QB.l};addRec(rec);fx($("#qok"));closeQL();toast((solo?"Guardado solo en este móvil (tu empresa no lo ve): ":"✓ Guardado: ")+(rec.est?"≈ ":"")+fmt(k)+" kg de "+T[t].n.toLowerCase());
 if(curTab===0)home();if(curTab===1)rsum();if(curTab===3)panel()};

/* ---------- Escáner QR dentro de la app ---------- */
let scS=null,scT=0;
const loadJS=src=>new Promise((ok,ko)=>{if(window.jsQR)return ok();const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
let scMode="qr";
async function openScan(mode){closeSheetQ();scMode=mode==="all"?"all":"qr";const v=$("#scv"),m=$("#scm"),bar=scMode==="all",msg=bar?"Apunta al código de barras del producto o al QR del contenedor. Que se vea entero y sin brillos.":"Apunta la cámara a la etiqueta QR del contenedor.";
 $("#scan").classList.toggle("bcmode",bar);$("#sct").textContent=bar?"Escanear código":"Escanear QR";$("#scan").hidden=false;$("#scx").focus();m.textContent=msg;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){m.textContent=bar?"Aquí no se puede usar la cámara. Haz una foto al código de barras o escribe su número en el buscador.":"Aquí no se puede usar la cámara. Abre la app desde su dirección https:// o escanea con la cámara del móvil.";return}
 try{scS=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment",width:{ideal:1280},height:{ideal:720}},audio:false});v.srcObject=scS;await v.play()}catch(e){scS=null;m.textContent="No se pudo abrir la cámara. Revisa el permiso de cámara del navegador.";return}
 let det=await bdet(),z=null;
 if(!det&&"BarcodeDetector" in window&&!bar){try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes("qr_code"))det=new BarcodeDetector({formats:["qr_code"]})}catch(e){}}
 if(!det){if(bar){try{z=await zx()}catch(e){m.textContent="No se pudo cargar el lector de códigos. Haz una foto al código o escribe su número.";return}loadJS("vendor/jsQR.js").catch(()=>{})}
  else{try{await loadJS("vendor/jsQR.js")}catch(e){m.textContent="No se pudo cargar el lector de QR.";return}}}
 const cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});let n=0;
 const tick=async()=>{if(!scS)return;let txt=null;n++;
  try{if(v.readyState>=2){if(det){const r=await det.detect(v);if(r[0])txt=r[0].rawValue}
   else{const w=v.videoWidth,h=v.videoHeight;
    if(z){/* una vez la banda central (códigos de barras), otra la imagen entera (QR) */const s=Math.min(1,960/w),band=n%2,bw=Math.round(w*s),bh=Math.round(h*s*(band?.5:1));cv.width=bw;cv.height=bh;if(band)cx.drawImage(v,0,h*.25,w,h*.5,0,0,bw,bh);else cx.drawImage(v,0,0,bw,bh);txt=zxRead(z,cx,bw,bh);
     /* ZXing falla con algunos QR reescalados: en la imagen entera probamos también jsQR */
     if(!txt&&!band&&window.jsQR){const r=jsQR(cx.getImageData(0,0,bw,bh).data,bw,bh,{inversionAttempts:"dontInvert"});if(r)txt=r.data}}
    else{const s=Math.min(1,640/Math.max(w,h));cv.width=w*s;cv.height=h*s;cx.drawImage(v,0,0,cv.width,cv.height);const r=jsQR(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height,{inversionAttempts:"dontInvert"});if(r)txt=r.data}}}}catch(e){}
  if(txt&&handleScan(txt))return;if(bar&&n===60)m.textContent="¿No lo lee? Acércalo o aléjalo un poco, o pulsa × y haz una foto al código.";scT=setTimeout(tick,z?120:200)};tick()}
function stopScan(){clearTimeout(scT);if(scS){scS.getTracks().forEach(t=>t.stop());scS=null}$("#scv").srcObject=null;$("#scan").hidden=true}
function handleScan(txt){txt=String(txt).trim();
 if(isCode(txt)){vib([20,30,20]);stopScan();showProduct(txt);return true}
 let u=null;try{u=new URL(txt)}catch(e){}
 const P=u&&u.searchParams;
 if(P&&P.has("t")&&T[P.get("t")]){vib([20,30,20]);stopScan();const qb=parseBin(P);openQL(qb);if(qb.o&&sb&&!ORG&&!S.get("ep_cfg",null))connect(qb.o,true);return true}
 if(P&&P.has("cfg")){const c=decCfg(P.get("cfg"));if(c){stopScan();openCfg(c,true);return true}}
 $("#scm").textContent=scMode==="all"?"Ese código no es de un producto ni de un contenedor de EcoPunto. Prueba otra vez.":"Ese QR no es una etiqueta de EcoPunto. Prueba con otro.";return false}
$("#scx").onclick=stopScan;$("#hsc").onclick=()=>openScan("qr");$("#qsc").onclick=()=>openScan("all");$("#rsc").onclick=()=>openScan("qr");

