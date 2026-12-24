/* ---------- 1. Clasificar ---------- */
const q=$("#q");
function ejPinta(){ejSet();$("#ex").replaceChildren(...EJ.map(x=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=x;b.onclick=()=>{q.value=x;show();toRes()};return b}))}
ejPinta();
let FORCE=null;const toRes=()=>$("#out").scrollIntoView({behavior:calm?"auto":"smooth",block:"start"});
let PHOTO=null;/* {url,obj,conf,via,alt} si el resultado viene de una foto */
/* Un contenedor con su color de verdad y su dibujo: en la respuesta y en el alta. Los medicamentos y el cristal de ventana se
   buscan, pero no se anotan: están en CAT y no en T */
const cubo=k=>{const t=CAT[k]||T[k];return`<span class="alb${tc(t.c)==="#fff"?"":" albc"}${O3.has("c-"+k)?` a3 o3-c-${k}`:""}" style="--b:${t.c}"><svg class="bin" viewBox="0 0 30 36" aria-hidden="true"><rect class="tr" x="11" y="3" width="8" height="8" rx="1"/><path class="bd" d="M5 14h20l-2 19.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 7 33.5z"/><rect class="lid" x="3" y="8" width="24" height="5" rx="1.5"/></svg><span aria-hidden="true">${t.e}</span></span>`};
/* El destino solo se repite cuando dice algo más que el nombre del contenedor */
function card(id,extra){const t=CAT[id];return `<div class="box res" style="--c:${t.c};--tc:${tc(t.c)}">${extra||""}<div class="rcab">${cubo(id)}<div><span class="tag">${esc(t.cont)}</span><h2>${esc(t.n)}</h2></div></div><dl class="kv">${norm(t.d).startsWith(norm(t.cont))?"":`<dt>Destino</dt><dd>${esc(t.d)}</dd>`}<dt>Vaciado</dt><dd>${esc(t.f)}</dd>${sinGrupos()?"":`<dt>Responsable</dt><dd>${esc(t.r)}</dd>`}</dl><div class="tip" id="tp"></div></div>`}
function pick(id){FORCE=id;show();FORCE=null;toRes()}
function noRec(o){o.innerHTML='<div class="box res warn"><span class="tag">Sin coincidencia</span><h2>No lo reconozco</h2><div class="tip" id="tp"></div></div>';type($("#tp"),"Prueba con otra palabra (por ejemplo «cable» o «lata») o haz una foto. Ante la duda, no lo tires al contenedor gris: pregunta a la persona responsable o llévalo al punto limpio. Hemos anotado la búsqueda para ampliar el catálogo.")}
let SFIN=false;/* la búsqueda está terminada: Intro o fuera del campo */
function show(){const v=q.value.trim(),o=$("#out");if(!v&&!FORCE){o.innerHTML=idleHTML();fillIdle();return}
 if(!FORCE&&/^\d[\d ]{6,}$/.test(v)){o.innerHTML='<p class="empty">Parece un código de barras. Pulsa Intro para buscar el producto.</p>';return}
 let r=FORCE?{id:FORCE}:classify(v);
 if(r&&r.amb){const a=AMB[r.amb];o.innerHTML=`<div class="box res amb"><span class="tag">Depende</span><h2>${esc(a.p)}</h2><div class="chips">${a.o.map(([id,l])=>`<button type="button" class="chip" data-id="${id}">${esc(l)}</button>`).join("")}</div></div>`;o.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>pick(b.dataset.id));return}
 /* A medio escribir y con sugerencias, no se dice que no se reconoce: se espera a que se termine */
 if(!r){if(!SFIN&&document.activeElement===q&&$("#sug").firstChild){o.innerHTML="";return}noRec(o);return}
 if(!fzClaro(r,v)){o.innerHTML=`<div class="box res amb"><span class="tag">NO ESTOY SEGURO</span><h2>¿Querías decir «${esc(r.k)}»?</h2><div class="chips"><button type="button" class="chip" data-fz="1">Sí, eso es</button><button type="button" class="chip" data-fz="0">No, es otra cosa</button></div></div>`;
  o.querySelector('[data-fz="1"]').onclick=()=>{q.value=r.k;show();toRes()};o.querySelector('[data-fz="0"]').onclick=()=>{logUnk(v,"texto");noRec(o)};return}
 const fz=r.fz?`<p class="conf">¿Querías decir <b>«${esc(r.k)}»</b>?</p>`:"";
 o.innerHTML=card(r.id,fz);type($("#tp"),CAT[r.id].t)}
function showPhoto(){const o=$("#out"),p=PHOTO;if(!p)return;
 const head=`<div class="phprev"><img src="${p.url}" alt="Foto del residuo"><div><b>${esc(p.obj||"Objeto de la foto")}</b><div class="conf">${p.via}${p.conf!=null?` · confianza ${Math.round(p.conf*100)} %`:""}</div></div></div>`;
 const alt=p.alt&&p.alt.length?`<p class="lb" style="margin:12px 0 6px">¿No es eso? Puede ser:</p><div class="chips">${p.alt.map(id=>`<button type="button" class="chip" data-id="${id}">${CAT[id].e} ${esc(CAT[id].n)}</button>`).join("")}</div>`:"";
 if(!p.id){o.innerHTML=`<div class="box res warn">${head}<span class="tag">NO ESTOY SEGURO</span><h2>No reconozco el objeto</h2><p>Escribe qué es en el buscador o elige una categoría.</p>${alt}</div>`}
 else{o.innerHTML=card(p.id,head).replace(/<\/div>$/,alt+"</div>");type($("#tp"),CAT[p.id].t)}
 o.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>pick(b.dataset.id));toRes()}
TON.forEach(id=>{const b=document.createElement("button");b.type="button";b.className="bt";b.style.setProperty("--c",T[id].c);b.innerHTML=`<span class="bti" aria-hidden="true">${T[id].e}</span><span><b>${esc(T[id].n)}</b><small>${esc(T[id].cont)}</small></span>`;b.onclick=()=>{q.value=T[id].n;FORCE=id;show();FORCE=null;toRes()};$("#cats").appendChild(b)});

/* Las palabras del catálogo van sin tildes para buscar: al enseñarlas se ponen */
const TILDES=Object.fromEntries("ácido aguarrás albarán algodón alimentación antígenos báscula batería biberón bidón bisturí bolígrafo bollería botón botellín café cámara camión cápsula cartón cáscara casquería catálogo catéter cáustica celofán champán champú charcutería cinturón códigos colchón datáfono edredón eléctrica eléctrico electrodoméstico electrónica electrónico envío escáner estantería estática fotográfico frigorífica frigorífico gráfica guía halógeno hidráulico higiénico impresión imprimación inalámbrico infusión isopropílico jabón jamón lámpara lápiz latón látex lejía librería líquido listón maniquí máquina mármol menú metálica micrófono módem móvil neumático pañuelo pantalón peluquería periódico plástico plátano poliespán porexpán portátil proteínas químico ratón sábana sábanas serrín sofá sillón sílice tablón tampón tapón telefónica teléfono televisión térmica térmico termómetro tóner tornillería transmisión uñas vacía vacío vísceras freír palé pañal té".split(" ").map(w=>[norm(w),w]));
const conTilde=k=>k.replace(/[a-z]+/g,w=>TILDES[w]||w);
function sugg(){const v=norm(q.value),el=$("#sug");el.innerHTML="";el.scrollLeft=0;if(v.length<2)return;const c=(classify(v)||{}).id;
 /* Primero, las que empiezan así; «plátano» solo sale al escribir «lata» si no hay nada mejor. «pila botón» y «pila de botón» son la misma */
 const seen=new Set(),r=[],em=k=>(" "+k).includes(" "+v),raiz=k=>k.replace(/ (de|la|el|los|las|con) /g," ").replace(/ (de|la|el|los|las|con) /g," ");
 KWX.forEach(([k,id])=>{const z=raiz(k);if(k.includes(v)&&k!==v&&!seen.has(z)&&!AMB[k]){seen.add(z);r.push([k,id])}});
 (r.some(x=>em(x[0]))?r.filter(x=>em(x[0])):r).sort((a,b)=>(b[1]===c)-(a[1]===c)||tipoOn(CFG,b[1])-tipoOn(CFG,a[1])||b[0].startsWith(v)-a[0].startsWith(v)).slice(0,6).forEach(([k,id])=>{const b=document.createElement("button");b.type="button";b.className="chip sg";b.textContent=CAT[id].e+" "+conTilde(k);b.onclick=()=>{q.value=conTilde(k);el.innerHTML="";show();toRes()};el.appendChild(b)})}
q.addEventListener("input",sugg);
let phi=0;setInterval(()=>{if(!q.value&&!calm&&document.activeElement!==q)q.placeholder="Ejemplo: "+EJ[++phi%EJ.length]},2800);
q.addEventListener("input",()=>{PHOTO=null;clearTimeout(q.h);q.h=setTimeout(show,200)});
/* sólo se anota como "no reconocida" la búsqueda terminada (Intro o salir del campo), no cada letra */
q.addEventListener("change",()=>{const v=q.value.trim();SFIN=true;clearTimeout(q.h);try{show()}finally{SFIN=false}
 if(v&&!/^\d[\d ]*$/.test(v)&&!classify(v))logUnk(v,"texto")});

/* ---------- 1b. Clasificar con foto ---------- */
/* Vía 1: si la app se abre como artefacto de Claude, usa Claude con visión.
   Vía 2: si se abre como archivo o web normal, usa un modelo CLIP que corre en el propio navegador (sin clave ni servidor). */
let SAMPLE=null;try{if(window.claude&&claude.use)claude.use("sample").then(s=>s&&s.limits&&s.limits().then(l=>{if(l&&l.images)SAMPLE=s})).catch(()=>{})}catch(e){}
const CLIPL=[["a plastic bottle","envases"],["an aluminium drink can","envases"],["a juice or milk carton","envases"],["a plastic bag","envases"],["a yogurt cup","envases"],["plastic food packaging","envases"],["aluminium foil","envases"],
 ["a glass bottle","vidrio"],["a glass jar","vidrio"],
 ["sheets of paper","papel"],["a cardboard box","papel"],["a newspaper or magazine","papel"],["a notebook","papel"],["an envelope","papel"],
 ["a banana peel","organico"],["an apple core","organico"],["food leftovers","organico"],["fruit","organico"],["a sandwich","organico"],["coffee grounds","organico"],
 ["AA batteries","pilas"],["a power bank","pilas"],["a lithium battery","pilas"],
 ["a computer mouse","electronica"],["a computer keyboard","electronica"],["a smartphone","electronica"],["a laptop","electronica"],["an electric cable or charger","electronica"],["a computer monitor","electronica"],["headphones","electronica"],["a circuit board","electronica"],["a USB flash drive","electronica"],["a hard drive","electronica"],["a printer","electronica"],
 ["an ink cartridge","toner"],["a toner cartridge","toner"],
 ["a light bulb","bombillas"],["a fluorescent tube","bombillas"],
 ["a spray can","quimicos"],["a bottle of cleaning product","quimicos"],["a paint can","quimicos"],
 ["a used paper napkin","resto"],["a used tissue","resto"],["a cigarette butt","resto"],["chewing gum","resto"],
 ["a mirror","cristal_plano"],["a drinking glass","cristal_plano"],["a ceramic mug or plate","cristal_plano"],["a broken window glass","cristal_plano"]];
let clipP=null;
function loadClip(){if(!clipP)clipP=import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2").then(m=>m.pipeline("zero-shot-image-classification","Xenova/clip-vit-base-patch32",{dtype:"q8",progress_callback:p=>{if(p&&p.status==="progress"&&p.progress!=null)$("#phm").textContent="Descargando el modelo de visión (sólo la primera vez): "+Math.round(p.progress)+" %"}})).catch(e=>{clipP=null;throw e});return clipP}
function shrink(file){return new Promise((ok,ko)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,768/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok({blob:b,url:c.toDataURL("image/jpeg",.8)}):ko(new Error("img")),"image/jpeg",.85)};img.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("img"))};img.src=u})}
async function viaClaude(blob){const cats=Object.keys(CAT).map(id=>`- ${id}: ${CAT[id].n} (ej.: ${CAT[id].k.slice(0,6).join(", ")})`).join("\n");
 const r=await SAMPLE.json(`Eres el clasificador de residuos de una app de reciclaje para centros educativos y oficinas en España. Mira la foto e identifica el objeto principal que alguien quiere tirar. Elige UNA categoría de esta lista (usa el id exacto):\n${cats}\nReglas: el vidrio de envase (botellas, tarros) va a "vidrio"; vasos, copas, espejos, ventanas, platos y cerámica van a "cristal_plano". Los bricks y latas van a "envases". Cualquier aparato eléctrico o electrónico va a "electronica" salvo pilas/baterías ("pilas"), bombillas ("bombillas") o cartuchos ("toner"). Si no se ve un residuo claro, usa "desconocido".\nResponde sólo JSON: {"objeto":"nombre corto en español","categoria":"id","confianza":0-1,"alternativas":["id",...máx 2]}`,{images:[blob],modelTier:"quick"});
 const id=r&&CAT[r.categoria]?r.categoria:null,alt=(r&&Array.isArray(r.alternativas)?r.alternativas:[]).filter(a=>CAT[a]&&a!==id).slice(0,2);
 return{id,obj:r&&typeof r.objeto==="string"?r.objeto.slice(0,60):"",conf:r&&typeof r.confianza==="number"?Math.max(0,Math.min(1,r.confianza)):null,alt,via:"Analizado con Claude"}}
async function viaClip(url){const clf=await loadClip();$("#phm").textContent="Analizando la foto…";
 const out=await clf(url,CLIPL.map(x=>x[0]),{hypothesis_template:"a photo of {}"});
 const sc={},lab={};out.forEach(o=>{const id=(CLIPL.find(x=>x[0]===o.label)||[])[1];if(!id)return;sc[id]=(sc[id]||0)+o.score;if(!lab[id])lab[id]=o.label});
 const rk=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]),top=rk[0],conf=sc[top]||0;
 return{id:conf>=.35?top:null,obj:"",conf,alt:rk.filter(i=>i!==(conf>=.35?top:"")).slice(0,conf>=.35?2:3),via:"Analizado en tu dispositivo",raw:lab[top]}}
$("#ph").addEventListener("change",async e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;const m=$("#phm");
 m.textContent="Preparando la foto…";$("#out").innerHTML='<p class="empty">Analizando la foto…</p>';
 try{m.textContent="Buscando un código de barras…";let bc=null;try{bc=await photoCode(f)}catch(err){}
  if(bc){m.textContent="";showProduct(bc);return}
  m.textContent="Preparando la foto…";
  const {blob,url}=await shrink(f);let r=null;
  if(SAMPLE){try{m.textContent="Preguntando a Claude…";r=await viaClaude(blob)}catch(err){if(err&&err.code==="not_granted")SAMPLE=null;r=null}}
  if(!r)r=await viaClip(url);
  PHOTO=Object.assign({url},r);q.value="";m.textContent="";showPhoto();
  if(!r.id)logUnk("[foto] "+(r.obj||r.raw||"objeto sin identificar"),"foto")}
 catch(err){m.textContent="";$("#out").innerHTML='<div class="box res warn"><span class="tag">SIN CONEXIÓN</span><h2>No he podido analizar la foto</h2><p>La primera vez hace falta internet para descargar el modelo de visión. Escribe el nombre del residuo en el buscador mientras tanto.</p></div>'}});

/* ---------- 1d. Productos por código de barras (Open Food Facts y bases hermanas) ----------
   Lee el código con la cámara, desde una foto o escrito a mano, busca el producto en las bases
   abiertas de Open Food Facts (comida), Open Beauty Facts (cosmética) y Open Products Facts (resto)
   y explica a qué contenedor va cada parte del envase y qué se puede aprovechar. */
const PDB=[["Open Food Facts","https://world.openfoodfacts.org","food"],["Open Beauty Facts","https://world.openbeautyfacts.org","beauty"],["Open Products Facts","https://world.openproductsfacts.org","product"]];
const PFL="code,product_name,product_name_es,generic_name_es,generic_name,brands,quantity,image_front_small_url,image_small_url,packagings,packaging_tags,packaging_text_es,packaging_text,categories_tags,nutriscore_grade,ecoscore_grade,environmental_score_grade,labels_tags";
const isCode=t=>/^\d{8,14}$/.test(String(t));
const okEAN=c=>{if(!/^\d{8}$|^\d{12,14}$/.test(c))return false;const d=c.split("").map(Number),k=d.pop();let s=0;d.reverse().forEach((n,i)=>s+=n*(i%2?1:3));return (10-s%10)%10===k};
const fixU=t=>{try{return /[ÃÂ]/.test(t)?decodeURIComponent(escape(t)):t}catch(e){return t}};
const tg=t=>fixU(String(t||"")).replace(/^[a-z]{2}:/i,"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").trim().replace(/\s+/g,"-");
/* pista de reciclaje que da la propia base de datos */
const rcBin=r=>/paper|papel|azul|blue/.test(r)?"papel":/glass|vidrio|verde|green/.test(r)?"vidrio":/plastic|metal|brick|envase|yellow|amarill/.test(r)?"envases":/compost|organic|organico|marron|food-waste/.test(r)?"organico":/discard|general|resto|gris|grey/.test(r)?"resto":null;
const SHP={bottle:"Botella",cap:"Tapón",lid:"Tapa",jar:"Tarro",can:"Lata",box:"Caja",tray:"Bandeja",film:"Film",bag:"Bolsa",pot:"Tarrina",tub:"Tarrina",wrapper:"Envoltorio",wrap:"Envoltorio",sachet:"Sobre",label:"Etiqueta",seal:"Precinto",sleeve:"Faja",brick:"Brick",capsule:"Cápsula",pod:"Cápsula",pouch:"Bolsa",cup:"Vaso",packet:"Paquete",pack:"Paquete",blister:"Blíster",cork:"Corcho",straw:"Pajita",tube:"Tubo",spray:"Spray","aerosol-can":"Aerosol",aerosol:"Aerosol",container:"Envase",case:"Estuche",net:"Malla",dispenser:"Dosificador",envelope:"Sobre",carton:"Cartón",sheet:"Lámina",stick:"Palito",spoon:"Cucharilla",clip:"Clip",tag:"Etiqueta",band:"Faja",cover:"Tapa",basket:"Cesta",bucket:"Cubo",flask:"Frasco",vial:"Frasco",canister:"Bote",drum:"Bidón",crate:"Caja",bowl:"Cuenco",plate:"Plato",glass:"Vaso",pump:"Dosificador",capsules:"Cápsulas",ring:"Anilla",tin:"Lata",wrapping:"Envoltorio",casing:"Envoltorio"};
const MAT=[[/tetra|brick|brik|composite|compuesto|c-pap|8\d-c|multilayer|multicapa|beverage-carton|liquid-packaging/,"brick (multicapa)"],[/pet|polyethylene-terephthalate/,"plástico PET"],[/hdpe|high-density|pead/,"plástico PEAD"],[/ldpe|low-density|pebd/,"plástico PEBD"],[/polyprop|(^|-)pp($|-)|5-pp/,"plástico PP"],[/polystyr|poliestir|(^|-)e?ps($|-)|6-ps/,"plástico PS"],[/pvc/,"plástico PVC"],[/bioplast|(^|-)pla($|-)/,"bioplástico"],[/plastic|plastico/,"plástico"],[/alumin|(^|-)alu($|-)/,"aluminio"],[/steel|acero|hojalata|(^|-)fe($|-)|(^|-)tin($|-)/,"acero"],[/metal/,"metal"],[/glass|vidrio|cristal|(^|-)gl($|-)/,"vidrio"],[/cardboard|carton|fibreboard|paperboard|corrugated/,"cartón"],[/paper|papel|kraft|(^|-)pap($|-)/,"papel"],[/cork|corcho/,"corcho"],[/wood|madera/,"madera"],[/ceramic|ceramica|porcel/,"cerámica"],[/textil|fabric|cotton|algodon/,"tela"]];
const matName=m=>{if(!m)return"";const x=MAT.find(r=>r[0].test(m));return x?x[1]:m.replace(/-/g," ")};
const shpName=s=>{if(!s)return"";if(SHP[s])return SHP[s];const k=Object.keys(SHP).find(k=>new RegExp("(^|-)"+k+"s?($|-)").test(s));return k?SHP[k]:""};
function binOf(m,s){s=s||"";
 if(m){if(MAT[0][0].test(m))return"envases";
  if(/glass|vidrio|cristal|(^|-)gl($|-)|7\d-gl/.test(m))return/drinking|(^|-)glass$|vaso|copa|plate|bowl/.test(s)?"cristal_plano":"vidrio";
  if(/plastic|plastico|pet|hdpe|ldpe|pead|pebd|polyprop|polyeth|polystyr|polies|polipro|pvc|(^|-)pp($|-)|(^|-)e?ps($|-)|(^|-)pla($|-)|(^|-)[1-7]-|bioplast|alumin|(^|-)alu($|-)|steel|acero|hojalata|metal|(^|-)fe($|-)|(^|-)tin($|-)/.test(m))return"envases";
  if(/paper|papel|cardboard|carton|fibreboard|paperboard|kraft|corrugated|(^|-)pap($|-)|2\d-pap/.test(m))return"papel";
  if(/wood|madera|cork|corcho|ceramic|ceramica|porcel|textil|fabric|cotton|algodon/.test(m))return"resto";
  return null}
 if(/(^|-)(can|tin|brick|aerosol|spray|aerosol-can)($|-)/.test(s))return"envases";
 return null}
function pkParts(p){let L=[];const seen=new Set();
 const add=o=>{const k=(o.s||"")+"|"+(o.m||"")+"|"+(o.txt||"");if(seen.has(k))return;seen.add(k);L.push(o)};
 (Array.isArray(p.packagings)?p.packagings:[]).forEach(k=>{const s=tg(k&&k.shape),m=tg(k&&k.material);if(!s&&!m)return;const rc=tg(k.recycling);add({s,m,bin:binOf(m,s)||rcBin(rc),rc,n:k.number_of_units})});
 if(!L.length){const tags=(p.packaging_tags||[]).map(tg),mats=tags.filter(t=>binOf(t,"")),shp=tags.filter(t=>!binOf(t,"")&&shpName(t));
  if(mats.length===1&&shp.length)shp.forEach(s=>add({s,m:mats[0],bin:binOf(mats[0],s)}));
  else{mats.forEach(m=>add({s:"",m,bin:binOf(m,"")}));if(!mats.length)shp.forEach(s=>add({s,m:"",bin:binOf("",s)}))}}
 if(!L.length){const tx=String(p.packaging_text_es||p.packaging_text||"");tx.split(/[,;\n+]+/).map(x=>x.trim()).filter(x=>x.length>2).slice(0,6).forEach(seg=>{const r=classify(seg);add({s:"",m:"",txt:seg,bin:r&&r.id&&!r.amb?r.id:null})})}
 /* la etiqueta va con su envase: no la contamos como pieza aparte si hay otras */
 const nl=L.filter(x=>!/label|tag|sleeve|band/.test(x.s));return nl.length?nl:L}
const IDEA=[
 [x=>/jar|pot/.test(x.s)&&x.bin==="vidrio","El tarro de vidrio sirve para guardar legumbres, clips o tornillos, o como maceta o portavelas."],
 [x=>/bottle/.test(x.s)&&x.bin==="vidrio","Una botella de vidrio limpia es una jarra de agua o un florero."],
 [x=>/bottle/.test(x.s)&&x.bin==="envases","Puedes rellenar la botella de agua alguna vez o convertirla en regadera o semillero."],
 [x=>/cap|lid/.test(x.s)&&/plast|pet|pp|pe/.test(x.m),"Junta los tapones de plástico: muchas campañas solidarias los recogen."],
 [x=>/box|case|crate/.test(x.s)&&x.bin==="papel","La caja vale para guardar material, ordenar cajones o reenviar un paquete."],
 [x=>/(^|-)(can|tin)($|-)/.test(x.s),"Una lata limpia y sin bordes cortantes es un buen portalápices."],
 [x=>/tray/.test(x.s),"La bandeja sirve de semillero o para ordenar piezas pequeñas."],
 [x=>/bag|pouch/.test(x.s)&&x.bin!=="papel","Reutiliza la bolsa para la compra o como bolsa de basura."],
 [x=>/bag/.test(x.s)&&x.bin==="papel","La bolsa de papel aguanta varios usos más o sirve para el orgánico."],
 [x=>/brick/.test(x.s)||/composite|tetra|brick/.test(x.m),"Cortado por la mitad, un brick es un semillero o un macetero."],
 [x=>/(^|-)(tub|cup)($|-)/.test(x.s)&&x.bin==="envases","La tarrina limpia sirve de semillero o para guardar sobras."],
 [x=>/cork/.test(x.s)||/cork/.test(x.m),"Los corchos se pueden juntar para tablones de anuncios o llevar a puntos de recogida de corcho."]];
function prodIdeas(p,L){const o=[];L.forEach(x=>IDEA.forEach(([f,t])=>{try{if(f(x)&&!o.includes(t))o.push(t)}catch(e){}}));
 const c=(p.categories_tags||[]).join(" ");
 if(p.kind==="food"){o.push("Los restos de comida que queden van al orgánico (marrón).");if(!/beverages|waters|drinks/.test(c)||/juices|milks/.test(c))o.push("Si está sin abrir y no ha caducado, dónalo a un banco de alimentos o a una nevera solidaria.")}
 if(p.kind==="beauty")o.push("Aprovecha hasta el final: corta los tubos para sacar lo que queda. Si es un aerosol con producto, llévalo al punto limpio.");
 return o.slice(0,4)}
function prodExtra(p){const c=(p.categories_tags||[]).join(" ");
 if(/batter|pilas/.test(c))return"pilas";if(/light-bulb|bombilla|lamps/.test(c))return"bombillas";
 if(/electronic|smartphone|computer|laptop|headphone|charger|cable|electrodom|appliance|telephon/.test(c))return"electronica";
 if(/cartridge|toner/.test(c))return"toner";return null}
let PCACHE=S.get("ep_prod",{});if(!PCACHE||typeof PCACHE!=="object"||Array.isArray(PCACHE))PCACHE={};
function pcSave(code,p){PCACHE[code]={t:Date.now(),p};const ks=Object.keys(PCACHE).sort((a,b)=>PCACHE[b].t-PCACHE[a].t);ks.slice(60).forEach(k=>delete PCACHE[k]);S.set("ep_prod",PCACHE)}
const slim=p=>{const o={};PFL.split(",").concat(["src","url","kind"]).forEach(k=>{if(p[k]!=null&&p[k]!=="")o[k]=p[k]});if(Array.isArray(o.packagings))o.packagings=o.packagings.map(x=>({shape:x.shape,material:x.material,recycling:x.recycling,number_of_units:x.number_of_units}));return o};
async function prodGet(code){const c=PCACHE[code];if(c&&(c.p?Date.now()-c.t<30*864e5:Date.now()-c.t<864e5))return c.p;
 let net=false;
 const one=([n,u,k])=>fetch(`${u}/api/v2/product/${code}.json?fields=${PFL}`,{signal:AbortSignal.timeout?AbortSignal.timeout(12000):undefined}).then(r=>{net=true;return r.ok?r.json():null}).then(j=>j&&j.status===1&&j.product?slim(Object.assign({src:n,url:u,kind:k},j.product)):null).catch(()=>null);
 const R=await Promise.all(PDB.map(one)),p=R.find(Boolean)||null;
 if(!net){if(c)return c.p;throw new Error("offline")}
 pcSave(code,p);return p}
const GC={a:"#1E8F4E",b:"#60AC0E",c:"#EEAE0E",d:"#FF6F1E",e:"#DF1F1F"};
const grade=(t,g)=>{g=String(g||"").replace("-plus","+").toLowerCase();const k=g[0];return GC[k]?`<span class="pgr"><small>${t}</small><i style="--g:${GC[k]}">${esc(g.toUpperCase())}</i></span>`:""};
const LAB=[[/organic|ecologic|bio($|-)/,"Ecológico"],[/fair-trade|comercio-justo/,"Comercio justo"],[/green-dot|punto-verde/,"Punto Verde"],[/fsc/,"Papel o cartón FSC"],[/pefc/,"Papel o cartón PEFC"],[/vegan/,"Vegano"],[/recycl/,"Envase reciclado"]];
let PROD=null;
function prodCard(code,p){const o=$("#out");PROD={code,p};
 if(!p){o.innerHTML=`<div class="box res warn"><span class="tag">CÓDIGO ${esc(code)}</span><h2>No encuentro este producto</h2><p>Todavía no está en las bases abiertas de productos. Dime de qué es el envase y te digo dónde va:</p><div class="chips"><button type="button" class="chip" data-id="envases">🥤 Plástico, lata o brick</button><button type="button" class="chip" data-id="vidrio">🍾 Vidrio</button><button type="button" class="chip" data-id="papel">📄 Papel o cartón</button><button type="button" class="chip" data-id="electronica">🔌 Aparato eléctrico</button></div><p class="psrc">¿Lo tienes a mano? <a href="https://world.openfoodfacts.org/cgi/product.pl?type=search_or_add&action=process&code=${encodeURIComponent(code)}" target="_blank" rel="noopener">Añádelo a Open Food Facts</a> y la próxima vez aparecerá para todo el mundo.</p></div>`;
  o.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>pick(b.dataset.id));toRes();return}
 const L=pkParts(p),ex=prodExtra(p),bins=[...new Set(L.map(x=>x.bin).filter(Boolean))],main=ex||bins[0]||null,t=main?CAT[main]:null;
 const nm=p.product_name_es||p.product_name||p.generic_name_es||p.generic_name||"Producto sin nombre",img=p.image_front_small_url||p.image_small_url;
 const head=`<div class="phprev">${img?`<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="pnoimg">${ICO.html("barcode")}</span>`}<div><b>${esc(nm)}</b><div class="conf">${esc([p.brands&&String(p.brands).split(",")[0],p.quantity].filter(Boolean).join(" · "))}</div><div class="conf">Código ${esc(code)}</div></div></div>`;
 const parts=L.length?`<p class="lb pl">${L.length>1?"Separa cada parte":"El envase"}</p><ul class="pparts">${L.map(x=>{const b=x.bin&&CAT[x.bin];const what=x.txt?cap(x.txt):cap([shpName(x.s)||x.s.replace(/-/g," "),matName(x.m)].filter(Boolean).join(" de "));return `<li style="--c:${b?b.c:"#8C8F8A"};--tc:${tc(b?b.c:"#8C8F8A")}"><span class="pdot">${b?b.e:"⚠️"}</span><span><b>${esc(what||"Envase")}${x.n>1?` ×${x.n}`:""}</b><small>${b?esc(b.cont):"Mira el símbolo del envase o pregunta en el punto limpio"}${x.rc==="return-to-store"?" · o devuélvelo en la tienda":""}</small></span></li>`}).join("")}</ul>`:"";
 const exl=ex?`<p class="lb pl">El producto en sí</p><ul class="pparts"><li style="--c:${CAT[ex].c};--tc:${tc(CAT[ex].c)}"><span class="pdot">${CAT[ex].e}</span><span><b>${esc(CAT[ex].n)}</b><small>${esc(CAT[ex].d)}</small></span></li></ul>`:"";
 const ask=!L.length&&!ex?`<p>El fabricante no ha indicado de qué es el envase. ¿De qué es?</p><div class="chips"><button type="button" class="chip" data-id="envases">🥤 Plástico, lata o brick</button><button type="button" class="chip" data-id="vidrio">🍾 Vidrio</button><button type="button" class="chip" data-id="papel">📄 Papel o cartón</button></div>`:"";
 const id=prodIdeas(p,L),ideas=id.length?`<p class="lb pl">Qué puedes aprovechar</p><ul class="pideas">${id.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
 const lab=[...new Set((p.labels_tags||[]).map(tg).map(l=>(LAB.find(r=>r[0].test(l))||[])[1]).filter(Boolean))];
 const bad=grade("Nutri-Score",p.kind==="food"&&p.nutriscore_grade)+grade("Impacto ambiental",p.environmental_score_grade||p.ecoscore_grade)+lab.map(l=>`<span class="plab">${esc(l)}</span>`).join("");
 const tag=bins.length>1&&!ex?"Varios contenedores":t?t.cont:"Mirad el envase";
 const h2=ex?`${t.e} ${esc(t.n)}`:bins.length>1?`♻️ Sepáralo en ${bins.length} contenedores`:t?`${t.e} ${esc(t.n)}`:"¿De qué es el envase?";
 o.innerHTML=`<div class="box res prod${t?"":" warn"}" style="--c:${t?t.c:"#8C8F8A"};--tc:${tc(t?t.c:"#8C8F8A")}">${head}<span class="tag">${esc(tag)}</span><h2>${h2}</h2>${exl}${parts}${ask}${ideas}${bad?`<div class="pbad">${bad}</div>`:""}${t?'<div class="tip" id="tp"></div>':""}<p class="psrc">Datos de <a href="${esc(p.url)}/product/${esc(code)}" target="_blank" rel="noopener">${esc(p.src)}</a>, base de datos abierta y colaborativa (ODbL). Si algo no cuadra, puedes corregirlo allí.</p></div>`;
 o.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>pick(b.dataset.id));
 if(t)type($("#tp"),t.t);toRes()}
async function showProduct(code){code=String(code).replace(/\D/g,"");if(code.length===12)code="0"+code;
 if(curTab!==0)tab(0);PHOTO=null;clearTimeout(q.h);q.value="";$("#sug").innerHTML="";const o=$("#out");
 o.innerHTML=`<div class="box res"><span class="tag">CÓDIGO ${esc(code)}</span><h2>${ICO.html("barcode")} Buscando el producto…</h2><p class="conf">Consultando Open Food Facts y sus bases hermanas.</p></div>`;toRes();
 try{prodCard(code,await prodGet(code))}
 catch(e){o.innerHTML=`<div class="box res warn"><span class="tag">SIN CONEXIÓN</span><h2>No puedo consultar el producto</h2><p>Para buscar un código de barras hace falta internet. Mientras tanto, escribe qué es en el buscador.</p></div>`}}
/* --- lectura de códigos: BarcodeDetector del navegador o ZXing (iPhone, Firefox) --- */
const BCF=["ean_13","ean_8","upc_a","upc_e"];
let BDet=undefined;
async function bdet(){if(BDet!==undefined)return BDet;BDet=null;if("BarcodeDetector" in window){try{const f=await BarcodeDetector.getSupportedFormats(),w=BCF.concat("qr_code").filter(x=>f.includes(x));if(w.includes("ean_13"))BDet=new BarcodeDetector({formats:w})}catch(e){}}return BDet}
let ZXP=null;
function zx(){if(!ZXP)ZXP=new Promise((ok,ko)=>{if(window.ZXing)return ok();const s=document.createElement("script");s.src="vendor/zxing.min.js";s.onload=ok;s.onerror=()=>{ZXP=null;ko(new Error("zxing"))};document.head.appendChild(s)}).then(()=>{const Z=ZXing,h=new Map(),r=new Z.MultiFormatReader();h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E,Z.BarcodeFormat.QR_CODE]);h.set(Z.DecodeHintType.TRY_HARDER,true);r.setHints(h);return{Z,r}});return ZXP}
function zxRead(z,cx,w,h){const d=cx.getImageData(0,0,w,h).data,l=new Uint8ClampedArray(w*h);for(let i=0,j=0;i<l.length;i++,j+=4)l[i]=(d[j]*77+d[j+1]*150+d[j+2]*29)>>8;
 try{return z.r.decodeWithState(new z.Z.BinaryBitmap(new z.Z.HybridBinarizer(new z.Z.RGBLuminanceSource(l,w,h)))).getText()}catch(e){return null}}
/* Busca un código de barras en una foto. Devuelve el número o null. */
async function photoCode(file){const img=await new Promise((ok,ko)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("img"))};i.src=u});
 const d=await bdet();if(d){try{const r=await d.detect(img),b=r.find(x=>isCode(x.rawValue));if(b)return String(b.rawValue)}catch(e){}}
 let z;try{z=await zx()}catch(e){return null}
 const cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});
 for(const M of[1400,900])for(const rot of[0,1]){const s=Math.min(1,M/Math.max(img.width,img.height)),w=Math.round(img.width*s),h=Math.round(img.height*s);
  cv.width=rot?h:w;cv.height=rot?w:h;cx.save();if(rot){cx.translate(h,0);cx.rotate(Math.PI/2)}cx.drawImage(img,0,0,w,h);cx.restore();
  const t=zxRead(z,cx,cv.width,cv.height);if(t&&isCode(t))return t}
 return null}
$("#qsc").querySelector(".bci").outerHTML=ICO.html("barcode");
/* escribir el número del código en el buscador también vale */
q.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const v=q.value.replace(/\s/g,"");if(/^\d{8,14}$/.test(v)){e.preventDefault();if(okEAN(v)||okEAN("0"+v))showProduct(v);else toast("Ese número de código no es válido. Revísalo.")}});

/* ---------- 1c. Gestionar catálogo (palabras propias + búsquedas no reconocidas) ---------- */
const catOpts=sel=>Object.keys(CAT).map(id=>`<option value="${id}"${id===sel?" selected":""}>${CAT[id].e} ${esc(CAT[id].n)}</option>`).join("");
function addKw(k,id){const n=norm(k);if(!n||!CAT[id])return false;CUS=CUS.filter(x=>norm(x[0])!==n);CUS.push([n,id]);S.set("ep_kw_custom",CUS);buildKW();return true}
function admRender(){const ks=Object.keys(UNK).sort((a,b)=>UNK[b].n-UNK[a].n||UNK[b].last-UNK[a].last),pl=$("#unkn");
 pl.hidden=!ks.length;pl.textContent=ks.length+" sin reconocer";
 $("#unkl").innerHTML=ks.length?ks.map(k=>`<div class="urow"><b>${esc(k)}</b><small>${UNK[k].n}× · ${new Date(UNK[k].last).toLocaleDateString("es-ES")}</small><select aria-label="Contenedor para ${esc(k)}"><option value="">Asignar a…</option>${catOpts()}</select><button type="button" class="chip mini" data-a="ok" data-k="${esc(k)}">Añadir</button><button type="button" class="chip mini" data-a="del" data-k="${esc(k)}" aria-label="Descartar ${esc(k)}">✕</button></div>`).join(""):'<p class="empty">Nada pendiente. ¡El catálogo lo reconoce todo!</p>';
 $("#unkl").querySelectorAll("button").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(b.dataset.a==="ok"){const id=b.parentNode.querySelector("select").value;if(!id){toast("Elige un contenedor");return}if(k.startsWith("[foto]")){toast("Escribe el nombre del objeto en «Nueva palabra»");return}addKw(k,id);toast("✓ «"+k+"» añadida a "+CAT[id].n)}delete UNK[k];S.set("ep_unk",UNK);admRender()});
 $("#cusl").innerHTML=CUS.length?CUS.map(([k,id],i)=>`<div class="urow"><b>${esc(k)}</b><small>${CAT[id].e} ${esc(CAT[id].n)}</small><button type="button" class="chip mini" data-i="${i}" aria-label="Quitar ${esc(k)}">✕</button></div>`).join(""):'<p class="hint">Todavía no has añadido palabras.</p>';
 $("#cusl").querySelectorAll("button").forEach(b=>b.onclick=()=>{CUS.splice(+b.dataset.i,1);S.set("ep_kw_custom",CUS);buildKW();admRender()})}
$("#ncat").innerHTML=catOpts("resto");
$("#nadd").onclick=()=>{const k=$("#nkw").value.trim(),id=$("#ncat").value;if(!k){$("#nkw").focus();return}if(addKw(k,id)){delete UNK[norm(k)];S.set("ep_unk",UNK);$("#nkw").value="";admRender();toast("✓ Añadida al catálogo")}};
$("#nkw").addEventListener("keydown",e=>{if(e.key==="Enter")$("#nadd").click()});
$("#xunk").onclick=()=>saveFile("busquedas_sin_reconocer.csv",["busqueda,veces,origen,ultima_vez"].concat(Object.keys(UNK).map(k=>[csvQ(k),UNK[k].n,UNK[k].src||"",isoD(UNK[k].last)].join(","))).join("\n"));
$("#xcat").onclick=()=>saveFile("catalogo_ecopunto.json",JSON.stringify({app:"EcoPunto",version:1,palabras:CUS},null,1));
$("#icat").addEventListener("change",e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;f.text().then(t=>{const d=JSON.parse(t),L=Array.isArray(d)?d:d&&d.palabras;if(!Array.isArray(L))throw 0;let n=0;L.forEach(x=>{if(Array.isArray(x)&&typeof x[0]==="string"&&addKw(x[0],x[1]))n++});admRender();toast("✓ "+n+" palabras importadas")}).catch(()=>toast("Ese archivo no es un catálogo válido"))});
admRender();

