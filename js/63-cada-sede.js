/* =====================================================================
   v50 · Cada sede, lo suyo
   Con tres restaurantes había que escribir en Ajustes las doce zonas, una a una, y repartirlas después con casillas. Todo el
   equipo veía las doce al anotar, y la carpeta de auditoría mezclaba los tres: una inspección va a un local, no al grupo.
   1. Crear sedes es escribir su nombre (18-empresa.js): las zonas se copian de la primera.
   2. Cada sede tiene su enlace, su QR y su cartel. El móvil que entra por él se queda en esa sede: anota en sus zonas y ve
      sus cifras. Con el enlace general, la app pregunta una vez en qué sede está.
   3. Balance se mira entero o por sede: indicadores, informes, entregas y carpeta de auditoría, también al descargarlos.
   4. En Sedes, cómo va la carpeta de cada una. Los retos pueden ser entre sedes.
   Todo se apoya en las zonas de cada sede (XS.sedes[].z) y en la sede de cada entrega (GES[].s): el servidor no cambia.
   ===================================================================== */
["ep_sede","ep_sedl","ep_gsd"].forEach(k=>SPK.add(k));
let SDX=null, /* lo de toda la organización, mientras se pinta una sola sede */
 SDV=null; /* la sede que se mira en Balance: "" = todas, null = la de este dispositivo */
const sdL=()=>{xsLoad();return(SDX?SDX.XS:XS).sedes},sdMas=()=>sdL().length>1,sdId=id=>sdL().find(s=>s.id===id)||null,sdOf=z=>sdL().find(s=>s.z.includes(z))||null;
sdNom=id=>(sdId(id)||{n:""}).n;
/* «Cocina · Centro» es «Cocina» dentro de su sede. La primera sede conserva sus zonas sin apellido: fuera de ella se le añade */
zonaC=z=>{const i=String(z).lastIndexOf(" · ");return i>0&&sdOf(z)?z.slice(0,i):z};
zonaL=z=>{if(SDX)return zonaC(z);const s=sdMas()&&sdOf(z);return s&&String(z).indexOf(" · ")<0?z+" · "+s.n:z};
/* La sede de este dispositivo: la de su enlace o la que se eligió. «*» = está en varias */
const sdFija=()=>{const id=S.get("ep_sede","");return id&&id!=="*"&&sdMas()?sdId(id):null};
const sdAnota=()=>sdMas()?sdFija()||sdId(S.get("ep_sedl",""))||sdL()[0]:null;
const sdVista=()=>sdMas()?SDV===null?sdFija():sdId(SDV):null;
zonasV=()=>{const s=sdAnota();if(!s)return ZONAS;const Z=ZONAS.filter(z=>s.z.includes(z));return Z.length?Z:ZONAS};

/* ---------- 1. Pintar solo una sede ----------
   Mientras dura f, los datos son los de esa sede: recogidas, entregas, equipos, personas, meta y nombre. Solo para pintar o
   descargar: lo que guarda datos no pasa por aquí. */
const sdFoto=()=>({recs,GES,INV,BIZ,goal,XS,Z:ZONAS,on:cloud()?ORG.name:null,cn:CFG.nombre,mc:meta.centro});
function sdPonFoto(x){recs=x.recs;GES=x.GES;INV=x.INV;BIZ=x.BIZ;goal=x.goal;XS=x.XS;ZONAS=x.Z;if(x.on!==null&&ORG)ORG.name=x.on;CFG.nombre=x.cn;meta.centro=x.mc}
function conSede(s,f,t,a){if(!s||SDX)return f.apply(t,a||[]);
 const L=XS.sedes,n=L.length||1,z=new Set(s.z),k=L.every(x=>x.p>0)?s.p/L.reduce((q,x)=>q+x.p,0):1/n,B=dirBiz(),o=sdFoto(),nom=x=>(x?x+" · ":"")+s.n;
 SDX=o;recs=recs.filter(r=>z.has(r.zona));GES=GES.filter(g=>g.s===s.id);INV=INV.filter(i=>z.has(i.zona));ZONAS=ZONAS.filter(x=>z.has(x));
 BIZ=Object.assign({},BIZ,{pers:+s.p||0,cuota:B.cuota/n,gest:B.gest*k});goal=Math.max(1,Math.round(goal*k));XS=Object.assign({},XS,{sedes:[]});
 if(o.on!==null)ORG.name=nom(o.on);CFG.nombre=nom(o.cn);meta.centro=nom(o.mc||o.cn);
 try{return f.apply(t,a||[])}finally{SDX=null;sdPonFoto(o)}}
orgNom=()=>{const x=SDX||sdFoto();return x.on===null?x.cn:x.on};
function conTodo(f,t,a){if(!SDX)return f.apply(t,a||[]);const o=SDX,v=sdFoto();SDX=null;sdPonFoto(o);try{return f.apply(t,a||[])}finally{sdPonFoto(v);SDX=o}}
{const envuelve=(L,con)=>L.forEach(n=>{const f0=window[n];if(typeof f0==="function")window[n]=function(){return con(f0,this,arguments)}});
 /* Balance y sus descargas: la sede elegida arriba */
 envuelve(["panel","rep","pvr","dirView","dirPdf","dirCsv12","dirCsvGrupos","anPDF","anXLSX","csrdPDF","csrdXLSX","v9EsgView","gesRender","gCuadre","dirCumView","cpArma","hisFiltra"],(f,t,a)=>conSede(sdVista(),f,t,a));
 /* Inicio, avisos y pantalla: la sede de este dispositivo */
 envuelve(["home","wRender","rsum","comoUltima","cuPinta","kioRender","avList"],(f,t,a)=>conSede(sdFija(),f,t,a));
 /* Lo que compara sedes, siempre con todas */
 envuelve(["sedView","sedRanking","sedAlertas","sedCsv","sedTexto","wSedes","wReto","retView","retScore","planUso"],conTodo);
 const boton=i=>{const b=$(i);if(!b||!b.onclick||b.onclick.sd)return;const h=b.onclick;b.onclick=function(){return conSede(sdVista(),h,this,arguments)};b.onclick.sd=1};
 ["#dpdf","#dcsv"].forEach(boton);
 {const g0=gesRender;gesRender=function(){const r=g0.apply(this,arguments);boton("#gcsv");boton("#gcucsv");return r}}
 {const g0=gCuadre;gCuadre=function(){const r=g0.apply(this,arguments);boton("#gcucsv");return r}}
 {const g0=v9EsgView;v9EsgView=function(){const r=g0.apply(this,arguments);boton("#v9ecsv");boton("#v9ecp");return r}}}

/* ---------- 2. Elegir qué sede se mira en Balance ---------- */
function sdBarra(){const st=$("#p4 .subtabs");if(!st)return;let b=$("#sdver");const v=$("#p4").dataset.v,on=sdMas()&&v!=="sed",s=sdVista();
 $("#p4").classList.toggle("sdsolo",on&&!!s);if(!on){if(b)b.hidden=true;return}
 if(!b){b=document.createElement("div");b.id="sdver";b.className="sdver";b.innerHTML=`<label for="sdvers">Ver</label><select id="sdvers"></select>`;st.after(b);
  $("#sdvers").onchange=e=>{SDV=e.target.value;setView($("#p4").dataset.v);$("#sdvers").focus({preventScroll:true})}}
 b.hidden=false;const h=`<option value="">Todas las sedes</option>`+sdL().map(x=>`<option value="${esc(x.id)}">${esc(x.n)}</option>`).join(""),q=$("#sdvers");if(q.dataset.h!==h){q.innerHTML=h;q.dataset.h=h}q.value=s?s.id:"";
 /* la meta y el nombre son de toda la organización: aquí se leen, no se cambian */
 if(s)["#goal","#mc"].forEach(i=>{const x=$(i);if(x)x.readOnly=true})}
{const p0=panel;panel=function(){const r=p0.apply(this,arguments);sdBarra();return r};const r0=rep;rep=function(){const r=r0.apply(this,arguments);sdBarra();return r}}

/* ---------- 3. En qué sede se anota ---------- */
function sdCambia(id){S.set("ep_sedl",id);R.z="";buildRegSegs();$$(".qform").forEach(qSync)}
function sdAnotar(){const f=$("#rt")&&$("#rt").closest(".field");if(!f)return;let w=$("#rsdw");if(!sdMas()){if(w)w.remove();return}
 if(!w){w=document.createElement("div");w.id="rsdw";w.className="field org-only";f.before(w)}const s=sdFija(),L=sdL();
 if(s){w.innerHTML=`<p class="sdme"><span>Sede:</span> <b data-noi18n>${esc(s.n)}</b> <button type="button" class="lnk" id="rsdc">Cambiar</button></p>`;$("#rsdc").onclick=()=>sdElige();return}
 if(L.length>8){w.innerHTML=`<label for="rsds">Sede</label><select id="rsds">${L.map(x=>`<option value="${esc(x.id)}"${x===sdAnota()?" selected":""}>${esc(x.n)}</option>`).join("")}</select>`;$("#rsds").onchange=e=>sdCambia(e.target.value);return}
 w.innerHTML=`<span class="lb">Sede</span><div class="seg" id="rsd"></div>`;seg("#rsd",L.map(x=>[x.id,x.n]),sdAnota().id,sdCambia)}
/* En el recuadro de Inicio, un desplegable más */
{const q0=qSync;qSync=function(b){const r=q0.apply(this,arguments),qs=b.querySelector(".qsel");if(!qs)return r;let w=qs.querySelector(".qsdw");const on=sdMas()&&!sdFija();qs.classList.toggle("con3",on);
 if(!on){if(w)w.remove();return r}
 if(!w){w=document.createElement("label");w.className="qsdw";w.innerHTML=`<span class="lb">Sede</span><select class="qsd"></select>`;qs.append(w);w.querySelector("select").onchange=e=>{e.stopPropagation();sdCambia(e.target.value);sdAnotar()}}
 qs.hidden=false;w.querySelector("select").innerHTML=sdL().map(x=>`<option value="${esc(x.id)}"${x===sdAnota()?" selected":""}>${esc(x.n)}</option>`).join("");return r}}
/* «Como la última» de quien está en varias sedes: primero, su sede */
{const c0=cuAplica;cuAplica=function(){const r=comoUltima(),s=r&&sdMas()&&!sdFija()&&sdOf(r.zona);if(s&&s!==sdAnota()){sdCambia(s.id);sdAnotar()}return c0.apply(this,arguments)}}
/* Anotar desde el QR de un contenedor dice en qué sede está este móvil */
{const b=$("#qok"),o0=b.onclick;b.onclick=function(){const z=QB&&QB.z,r=o0.apply(this,arguments);if(!QB&&z&&esEquipo()&&sdMas()&&!S.get("ep_sede","")){const s=sdOf(z);if(s)sdPon(s.id,true)}return r}}

/* ---------- 4. La sede de este dispositivo ---------- */
function sdPon(id,callado){S.set("ep_sede",id);SDV=null;R.z="";sdUI();refreshViews();if(!callado)toast(id==="*"?"✓ Al anotar elegirás la sede cada vez":"✓ Estás en "+sdNom(id))}
function sdElige(){const a=S.get("ep_sede",""),d=xDlg("¿En qué sede estás?",`<p class="wsub">Anotarás en sus zonas y verás sus cifras. Se guarda en este dispositivo.</p><div class="cul">${sdL().map(s=>`<button type="button" class="btn ghost" data-sd="${esc(s.id)}"${s.id===a?' aria-current="true"':""} data-noi18n>${esc(s.n)}${s.c?` <small>${esc(s.c)}</small>`:""}</button>`).join("")}<button type="button" class="lnk" data-sd="*">Estoy en varias</button></div>`);
 d.querySelectorAll("[data-sd]").forEach(b=>b.onclick=()=>{xDlgClose();sdPon(b.dataset.sd)})}
let SDP=0,SDPYA=false;
/* A quien entra con el enlace general se le pregunta una vez, cuando no hay otra cosa abierta */
function sdPregunta(){clearTimeout(SDP);if(SDPYA||!esEquipo()||!sdMas()||S.get("ep_sede",""))return;
 if($("#app").inert||document.querySelector(".xdlg,.tour,.mvov,#ql:not([hidden]),#scan:not([hidden]),#onb:not([hidden])")){SDP=setTimeout(sdPregunta,1500);return}SDPYA=true;sdElige()}
let SDZ="",SDF="";
function sdUI(){let q="";try{q=sessionStorage.getItem("ep_sdin")||""}catch(e){}
 if(q&&cloud()&&sdId(q)){try{sessionStorage.removeItem("ep_sdin")}catch(e){}S.set("ep_sede",q);SDV=null;R.z=""}
 /* las sedes han llegado antes que sus zonas (la app llevaba rato abierta): se piden */
 const f=sdL().flatMap(s=>s.z).filter(z=>!ZONAS.includes(z)).join("|");if(f&&f!==SDZ&&cloud()&&!syncOff){SDZ=f;conecta(ORG.code,true)}
 buildRegSegs();sdAnotar();$$(".qform").forEach(qSync);if($("#p4").dataset.v)sdBarra();
 /* entre sedes, lo que anima a un equipo es comparar sedes: la liga de departamentos se queda para quien la lleva */
 const l=$('#wg>.w[data-w="liga"]');if(l)l.toggleAttribute("data-sin",esEquipo()&&sdMas());
 /* la sede de este móvil se sabe cuando llegan las sedes: lo que ya estaba pintado era de todas */
 const s=sdFija(),k=s?s.id+"|"+s.z.join():"";if(k!==SDF){SDF=k;refreshViews()}sdPregunta()}
{const x0=xsRefresh;xsRefresh=function(){const r=x0.apply(this,arguments);try{sdUI()}catch(e){}return r}}
{const e0=equipoUI;equipoUI=function(){const r=e0.apply(this,arguments);try{sdUI()}catch(e){}return r}}
QA_W.push("sedes");

/* ---------- 5. Enlace, QR y cartel de cada sede ---------- */
const sdUrl=s=>invUrl()+(s?"&sede="+encodeURIComponent(s.id):""),sdQr=u=>{try{return qrSVG(u,"M")}catch(e){return""}};
function sdEnlaces(id){const L=id?[sdId(id)].filter(Boolean):sdL();if(!cloud()||!L.length)return;
 const d=xDlg(id?"Enlace de la sede":"Un enlace para cada sede",`<p class="wsub">Quien entra con el enlace de su sede anota solo en ella, desde su móvil y sin cuenta.</p>
 <ul class="sden">${L.map((s,i)=>`<li><div class="cuqr" aria-hidden="true">${sdQr(sdUrl(s))}</div><div><b data-noi18n>${esc(s.n)}</b><div class="sdenb"><button type="button" class="wmini" data-sdcp="${i}">Copiar el enlace</button><button type="button" class="wmini" data-sdim="${i}">Imprimir el cartel</button></div></div></li>`).join("")}</ul>
 ${L.length>1?`<button type="button" class="btn" id="sdimp">Imprimir los carteles de todas</button>`:""}`,{wide:L.length>1});
 d.querySelectorAll("[data-sdcp]").forEach(b=>b.onclick=async()=>{const s=L[+b.dataset.sdcp],u=sdUrl(s);try{await navigator.clipboard.writeText(u);toast("✓ Enlace copiado: "+s.n)}catch(e){prompt("Copia este enlace:",u)}});
 d.querySelectorAll("[data-sdim]").forEach(b=>b.onclick=()=>cartel([L[+b.dataset.sdim]]));const t=$("#sdimp");if(t)t.onclick=()=>cartel(L)}
/* Un A4 para pegar donde están los cubos: qué se hace y el QR. Sirve también sin sedes (cartel([null])).
   v54.1 · Es un contenedor verde con una etiqueta pegada; abajo, los contenedores que usa la organización, con su color */
const CART_I={
 qr:'<path d="M15 5h18a3 3 0 0 1 3 3v32a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" fill="#1F1A14"/><path d="M15 10h18v26H15z" fill="#FFFDF8"/><path d="M18 14h5v5h-5zM25 14h5v5h-5zM18 21h5v5h-5zM26 22h3v3h-3zM18 29h12v3H18z" fill="#2B8150"/><circle cx="24" cy="39.5" r="1.6" fill="#FFFDF8"/>',
 kg:'<path d="M9 16h30l-3 25a3 3 0 0 1-3 2.6H15a3 3 0 0 1-3-2.6z" fill="#F2C21F" stroke="#1F1A14" stroke-width="2.6"/><path d="M6 9.5h36V16H6z" fill="#F2C21F" stroke="#1F1A14" stroke-width="2.6" stroke-linejoin="round"/><path d="M19 9.5V5h10v4.5" fill="none" stroke="#1F1A14" stroke-width="2.6"/><rect x="15" y="22" width="18" height="13" rx="2" fill="#FFFDF8" stroke="#1F1A14" stroke-width="2"/><text x="24" y="32" text-anchor="middle" font-family="EP Texto,sans-serif" font-size="9.5" font-weight="800" fill="#1F1A14">kg</text>',
 ok:'<circle cx="24" cy="24" r="19" fill="#2B8150" stroke="#1F1A14" stroke-width="2.6"/><path d="M14.5 24.5l6.5 6.5 13-14" fill="none" stroke="#FFFDF8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'};
const cartI=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${CART_I[k]}</svg>`;
const cartCubo=c=>`<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M8 19h44l-4 43a3 3 0 0 1-3 2.7H15A3 3 0 0 1 12 62z" fill="${c}" stroke="#1F1A14" stroke-width="2.6"/><path d="M22 27l1.5 30M38 27l-1.5 30" stroke="#1F1A14" stroke-opacity=".3" stroke-width="2.6" stroke-linecap="round"/><path d="M4 10.5h52a1.5 1.5 0 0 1 1.5 1.5v7h-55v-7A1.5 1.5 0 0 1 4 10.5z" fill="${c}" stroke="#1F1A14" stroke-width="2.6"/><path d="M23 10.5V6h14v4.5" fill="none" stroke="#1F1A14" stroke-width="2.6"/><circle cx="17" cy="64.5" r="4" fill="#1F1A14"/><circle cx="43" cy="64.5" r="4" fill="#1F1A14"/></svg>`;
/* Quien entra con el código no siempre puede anotar sin cuenta: lo decide la organización */
/* v54.3 · las escenas en 3D del cartel. Si no llegan (sin conexión), sale con los dibujos planos */
const cart3=n=>new Promise(r=>{const i=new Image(),t=setTimeout(()=>r(""),6000);i.onload=()=>{clearTimeout(t);r(`<img src="${i.src}" alt="" class="cart3${n==="cartel"?" g":""}">`)};i.onerror=()=>{clearTimeout(t);r("")};i.src=`icons/3d/${n}.jpg`});
const cartLibre=()=>{const p=ORG&&(ORG.acc&&ORG.acc.perms||ORG.perms);return!(p&&p.anotar&&p.anotar!=="todos")};
async function cartel(L){const[pie,...pas]=await Promise.all(["cartel","paso-1","paso-2","paso-3"].map(cart3)),v=$("#printv"),org=cloud()?ORG.name:CFG.nombre,C=TON.slice(0,6);v.classList.add("carteles");
 v.innerHTML=L.map(s=>{const n=s?s.n:org;return`<section class="cart"><header>${CFG.logo?`<img src="${CFG.logo}" alt="">`:""}<b data-noi18n class="${n.length>34?"xl":n.length>20?"l":""}">${esc(n)}${s?`<small>${esc(org)}</small>`:""}</b></header><h1>Anota aquí cada cubo que vacíes</h1>
 <div class="cartq">${sdQr(sdUrl(s))}</div><ol>${[["qr","Escanea el código con la cámara del móvil."],["kg","Elige el residuo y escribe los kilos."],["ok",cartLibre()?"Guarda. No hace falta cuenta ni contraseña.":"Guarda. La primera vez, entra con tu cuenta."]].map(([k,t],i)=>`<li><i aria-hidden="true">${i+1}</i>${pas[i]||cartI(k)}<span>${t}</span></li>`).join("")}</ol>
 <div class="cartc${pie?" g":""}" aria-hidden="true">${pie||C.map(k=>cartCubo(T[k].c)).join("")}</div>
 <footer><div><span>Si no puedes escanearlo, abre EcoPunto y entra con el código</span> <b data-noi18n>${esc(ORG.code)}</b></div><div class="cartm" data-noi18n>${EP_MARK}<span>EcoPunto</span></div></footer></section>`}).join("");
 const fin=()=>{v.classList.remove("carteles");v.innerHTML=""};addEventListener("afterprint",fin,{once:true});setTimeout(()=>window.print(),120)}
/* «Invitar», con varias sedes, es elegir cuál */
{const o0=orInvite;orInvite=function(){if(cloud()&&sdMas()){const s=sdFija();sdEnlaces(s?s.id:"");return}return o0.apply(this,arguments)}}
{const c0=cuLista;cuLista=function(){const r=c0.apply(this,arguments),b=$("#culi");if(!b)return r;const k=document.createElement("button");k.type="button";k.className="btn ghost";k.id="culc";
 if(sdMas()){k.textContent="Enlaces y QR de cada sede";k.onclick=()=>sdEnlaces()}else{k.textContent="Imprimir un cartel con el QR";k.onclick=()=>cartel([null])}b.after(k);return r}}

/* ---------- 6. Balance › Sedes: la carpeta de cada una y su enlace ---------- */
{const s0=sedView;sedView=function(){const r=s0.apply(this,arguments),box=$("#sedb");if(!box||!sdMas())return r;
 box.querySelectorAll(".sdrow").forEach(d=>{const s=XS.sedes.find(x=>x.id===d.dataset.sd);if(!s||d.querySelector(".sdacc"))return;const c=conSede(s,()=>{const C=cpData();return[C.ok,C.tot]}),w=document.createElement("div");w.className="sdacc";
  w.innerHTML=`<button type="button" class="wmini" data-sdc>Carpeta de auditoría: ${c[0]} de ${c[1]}</button>`+(cloud()&&xsCanEdit()?`<button type="button" class="wmini" data-sdq>Enlace y QR</button>`:"");d.append(w);
  const a=w.querySelector("[data-sdc]"),b=w.querySelector("[data-sdq]");a.onclick=()=>{SDV=s.id;cpIr()};if(b)b.onclick=()=>sdEnlaces(s.id)});return r}}

/* ---------- 7. Las entregas al gestor, por sede ---------- */
const sdOpc=v=>`<option value="">Toda la organización</option>`+sdL().map(s=>`<option value="${esc(s.id)}"${s.id===v?" selected":""}>${esc(s.n)}</option>`).join("");
const sdGesDef=()=>{const s=sdVista()||sdFija();return s?s.id:sdId(S.get("ep_gsd",""))?S.get("ep_gsd",""):""};
function sdGes(){const f=$("#gform"),g=$("#gf");if(!f||!g)return;let w=$("#gsdw");if(!sdMas()){if(w)w.remove();const n=$("#gsin");if(n)n.remove();return}
 if(!w){w=document.createElement("div");w.id="gsdw";w.className="field";w.innerHTML=`<label for="gsd">Sede</label><select id="gsd"></select>`;const h=g.closest(".f2,.bf")||g.closest(".field");h.before(w);
  const b=$("#gadd"),o0=b.onclick;b.onclick=function(){const n=GES.length,v=$("#gsd").value,r=o0.apply(this,arguments);if(GES.length>n){S.set("ep_gsd",v);if(v&&sdId(v)){GES[0].s=v;S.set("ep_ges",GES);gesRender()}}return r}}
 $("#gsd").innerHTML=sdOpc(sdGesDef());
 /* las que se apuntaron antes de crear las sedes no salen en la carpeta de ninguna */
 const sin=GES.filter(x=>!sdId(x.s)).length;let n=$("#gsin");if(!sin){if(n)n.remove();return}
 if(!n){n=document.createElement("p");n.id="gsin";n.className="cpdw";$("#gl").before(n)}
 n.innerHTML=`<span>Entregas sin sede: ${sin}. No salen en la carpeta de ninguna.</span> <button type="button" class="lnk" id="gsinb">Ponerles su sede</button>`;$("#gsinb").onclick=sdGesDlg}
{const g0=gesRender;gesRender=function(){const r=g0.apply(this,arguments);try{sdGes()}catch(e){}return r}}
function sdGesDlg(){const L=GES.filter(x=>!sdId(x.s)).slice(0,60);xDlg("¿De qué sede es cada entrega?",`<div class="sdgl">${L.map((x,i)=>`<div class="field"><label for="sdg${i}"><span>${esc(T[x.t]?T[x.t].n:x.t)}</span> · ${fmt(x.kg)} kg · ${new Date(x.f).toLocaleDateString("es-ES")} · <span data-noi18n>${esc(x.g)}</span></label><select id="sdg${i}" data-g="${esc(x.id)}">${sdOpc("")}</select></div>`).join("")}</div><button type="button" class="btn" id="sdgok">Guardar</button>`);
 $("#sdgok").onclick=()=>{const v={};$$(".sdgl [data-g]").forEach(q=>{if(q.value)v[q.dataset.g]=q.value});const n=Object.keys(v).length;if(n){GES=GES.map(x=>v[x.id]?Object.assign({},x,{s:v[x.id]}):x);S.set("ep_ges",GES)}xDlgClose();gesRender();if(n)toast("✓ Entregas repartidas")}}
/* Lo que se importa del gestor también es de una sede */
let SDIMP="";
{const p0=gImpPinta;gImpPinta=function(){const r=p0.apply(this,arguments),b=$("#gimpb"),t=b&&b.querySelector(".gimpw");if(t&&sdMas()){const w=document.createElement("div");w.className="field";w.innerHTML=`<label for="gimsd">¿De qué sede son?</label><select id="gimsd">${sdOpc(SDIMP)}</select>`;t.before(w);$("#gimsd").onchange=e=>{SDIMP=e.target.value}}return r};
 const i0=gImpAbrir;gImpAbrir=function(){SDIMP=sdMas()?sdGesDef():"";return i0.apply(this,arguments)};
 const a0=gImpAnadir;gImpAnadir=function(){const ya=new Set(GES.map(x=>x.id)),r=a0.apply(this,arguments);if(SDIMP&&sdId(SDIMP)){let c=0;GES.forEach(x=>{if(!ya.has(x.id)){x.s=SDIMP;c=1}});if(c){S.set("ep_ges",GES);gesRender()}}return r}}
try{sdUI();if(curTab===0)wRender()}catch(e){}
