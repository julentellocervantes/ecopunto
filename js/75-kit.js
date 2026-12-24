/* =====================================================================
   v55 · Kit de puesta en marcha: lo que se le entrega al cliente
   Tras el alta no había ningún contenedor creado: había que darlos de alta uno a uno en Ajustes para poder imprimir un QR.
   1. La app propone los contenedores de cada zona según cómo se llama y qué se separa. El cliente quita, pone y cambia el tamaño.
   2. Con eso sale un PDF listo para imprimir: qué hay y qué pegar, el cartel del equipo, una hoja para quien vacía, otra para
      quien lo gestiona, otra para quien decide, y las etiquetas QR (cuatro por hoja, como las de Ajustes).
   Se abre al crear la organización, en «Primeros pasos» y en Ajustes. Solo quien es responsable.
   ===================================================================== */
const KIT_MAX=60;/* el tope de contenedores que guarda la organización (fixCfg) */

/* ---------- 1. Qué contenedores hacen falta ---------- */
/* Por el nombre de la zona. Manda la primera que encaje; lo que la organización no separa se salta */
const KIT_Z=[
 [/office|sala de (reuniones|profesores|espera)|reunion/,[["papel",30],["envases",30],["organico",30],["resto",30]]],
 [/cocina|obrador|frescos/,[["organico",240],["envases",100],["vidrio",100],["papel",100],["resto",100],["aceite",60],["animal",60]]],
 [/lavander|lavado/,[["textil",100],["envases",100],["resto",30]]],
 [/bar\b|barra|comedor|cafeteria|terraza|restaurante/,[["vidrio",100],["envases",100],["organico",100],["resto",100]]],
 [/almacen|trastienda|muelle|camara/,[["papel",240],["envases",240],["madera",1000]]],
 [/taller|nave|obra|produccion/,[["metal",240],["madera",1000],["escombros",1000],["papel",240],["envases",100],["resto",240]]],
 [/aseo|vestuario|bano/,[["resto",30]]],
 [/consulta|cabina|laboratorio|enfermeria/,[["sanitario",30],["papel",30],["resto",30]]],
 [/^(local|tienda)$/,[["papel",100],["envases",100],["organico",100],["vidrio",100],["resto",100]]]];
const KIT_DEF=[["papel",30],["envases",30],["resto",30]];
/* Lo que se junta en un solo sitio: el tamaño de su recipiente */
const KIT_UNO={vidrio:100,organico:100,pilas:20,electronica:60,toner:20,bombillas:20,quimicos:60,aceite:60,textil:100,metal:240,madera:1000,voluminosos:1000,neumaticos:1000,escombros:1000,animal:60,sanitario:30};
function kitPropone(zonas,tipos){const L=[],hay=new Set(),mete=(t,z,l)=>{if(L.length<KIT_MAX&&tipos.includes(t)){L.push({n:"",z,t,l,k:0});hay.add(t)}};
 const guarda=zonas.find(z=>/almacen|trastienda/.test(norm(z)))||zonas.find(z=>/taller|nave|mantenimiento/.test(norm(z)))||zonas[zonas.length-1]||"";
 /* primero se reserva sitio para lo que solo va en un contenedor: con muchas zonas no se puede quedar fuera */
 const P=zonas.map(z=>[z,(KIT_Z.find(([re])=>re.test(norm(z)))||[0,KIT_DEF])[1].filter(x=>tipos.includes(x[0]))]),
  sueltos=tipos.filter(t=>!P.some(([,X])=>X.some(x=>x[0]===t))),tope=KIT_MAX-sueltos.length;
 P.forEach(([z,X])=>X.forEach(([t,l])=>{if(L.length<tope)mete(t,z,l)}));
 tipos.forEach(t=>{if(!hay.has(t))mete(t,guarda,KIT_UNO[t]||(LERD[t]?60:30))});return L}
/* Dos iguales en la misma zona se distinguen con un número */
function kitNombra(L){return L.map((b,i)=>{if(b.n)return b;const I=L.filter(x=>x.z===b.z&&x.t===b.t);return Object.assign({},b,{n:T[b.t].n.slice(0,36)+(I.length>1?" "+(I.indexOf(b)+1):"")})})}
/* El recipiente en corto: en el móvil, «Contenedor con ruedas (~240 L)» no se leía entero */
const KIT_R={20:"Cubo 20 L",30:"Papelera 30 L",60:"Bidón 60 L",100:"Bolsa 100 L",200:"Bidón 200 L",240:"Ruedas 240 L",360:"Ruedas 360 L",1000:"Grande 1.000 L"},kitLit=l=>KIT_R[l]||fmt(l)+" L";
const kitPuede=()=>!cloud()||!!ORG.is_admin;

/* ---------- 2. Corregirlos ---------- */
let KIT=null;
function kitAbre(){if(!kitPuede())return;const nuevo=!(CFG.bins||[]).length;
 KIT={L:nuevo?kitPropone(ZONAS,TON):CFG.bins.map(b=>Object.assign({},b)),ab:new Set()};
 const d=xDlg("Vuestros contenedores",`<p class="wsub">${nuevo?"Los hemos puesto según vuestras zonas. Quitad los que no tengáis y añadid los que falten.":"Los que tenéis dados de alta. Si cambiáis alguno, imprimid su etiqueta otra vez."}</p>
 <div id="kitz"></div><p class="kitn" id="kitn" role="status"></p><p class="err" id="kiter" role="alert"></p>
 <button type="button" class="btn" id="kitok">Guardar y descargar el kit (PDF)</button><button type="button" class="btn ghost" id="kitsv">Solo guardar</button>
 <p class="hint">El kit lleva las etiquetas QR, el cartel para el equipo y una hoja para cada persona.</p>`,{wide:true,focus:"#kitok",onClose:()=>{KIT=null}});
 kitPinta();const z=d.querySelector("#kitz");
 z.addEventListener("change",e=>{const s=e.target.closest("[data-l]");if(s)KIT.L[+s.dataset.l].l=+s.value});
 z.addEventListener("toggle",e=>{const t=e.target;if(t.dataset&&t.dataset.z!==undefined&&KIT)KIT.ab[t.open?"add":"delete"](t.dataset.z)},true);
 z.addEventListener("click",e=>{const x=e.target.closest("[data-x]"),a=e.target.closest("[data-t]");
  if(x){const i=+x.dataset.x,zn=KIT.L[i].z;KIT.L.splice(i,1);vib(6);kitPinta();const s=kitSec(zn),f=s&&(s.querySelector("[data-x]")||s.querySelector("summary"));if(f)f.focus({preventScroll:true})}
  else if(a){if(KIT.L.length>=KIT_MAX){$("#kiter").textContent=`Máximo ${KIT_MAX} contenedores.`;return}
   const t=a.dataset.t,zn=a.closest("details").dataset.z;KIT.L.push({n:"",z:zn,t,l:KIT_UNO[t]||30,k:0});vib(8);kitPinta();const f=kitSec(zn).querySelector(`[data-t="${t}"]`);if(f)f.focus({preventScroll:true})}});
 d.querySelector("#kitok").onclick=()=>kitGuarda(true);d.querySelector("#kitsv").onclick=()=>kitGuarda(false)}
const kitSec=z=>[...document.querySelectorAll(".kitz")].find(s=>s.dataset.zn===z);
function kitPinta(){const Z=[...new Set(ZONAS.concat(KIT.L.map(b=>b.z)))],op=l=>[...new Set(Object.keys(KIT_R).map(Number).concat(l))].sort((a,b)=>a-b).map(x=>`<option value="${x}"${x===l?" selected":""}>${esc(kitLit(x))}</option>`).join("");
 $("#kitz").innerHTML=Z.map(z=>{const B=KIT.L.map((b,i)=>[b,i]).filter(([b])=>b.z===z);
  return`<section class="kitz" data-zn="${esc(z)}"><h4>${esc(zonaL(z))}</h4>${B.length?`<ul>${B.map(([b,i])=>`<li>${cubo(b.t)}<b>${esc(b.n||T[b.t].n)}</b><select data-l="${i}" aria-label="Recipiente: ${esc(T[b.t].n)}">${op(b.l)}</select><button type="button" class="kitx" data-x="${i}" aria-label="Quitar ${esc(b.n||T[b.t].n)}">×</button></li>`).join("")}</ul>`:""}
  <details data-z="${esc(z)}"${KIT.ab.has(z)?" open":""}><summary>Añadir contenedor</summary><div class="kitmas">${TON.map(t=>`<button type="button" data-t="${t}">+ <span>${esc(T[t].n)}</span></button>`).join("")}</div></details></section>`}).join("");
 const n=KIT.L.length;$("#kitn").innerHTML=n?`<b>${n===1?"1 contenedor":n+" contenedores"}</b> · <span>${Math.ceil(n/4)===1?"1 hoja de etiquetas":Math.ceil(n/4)+" hojas de etiquetas"}</span>`:"<span>Sin contenedores no hay etiquetas: el kit lleva solo el cartel y las guías.</span>";
 $("#kiter").textContent=""}
async function kitGuarda(pdf){if(!KIT)return;const B=[$("#kitok"),$("#kitsv")],er=$("#kiter");B.forEach(b=>b.disabled=true);er.textContent="";
 const antes=CFG.bins;CFG.bins=kitNombra(KIT.L);S.set("ep_cfg",CFG);
 try{if(cloud())await cfSube(CFG,null,["bins"])}catch(e){CFG.bins=antes;S.set("ep_cfg",CFG);B.forEach(b=>b.disabled=false);er.textContent="No se ha podido guardar. Comprueba la conexión y prueba otra vez.";return}
 try{refreshViews();arrRender()}catch(e){}
 /* Sin organización compartida, el QR no dice de quién es: lo que anoten otros móviles no llega (v48) */
 if(pdf&&!cloud()){xDlgClose();toast("✓ Contenedores guardados. Para el kit, compartid antes la organización");openOnb();obGo(2);return}
 if(pdf)try{await kitPdf()}catch(e){B.forEach(b=>b.disabled=false);er.textContent="Los contenedores están guardados, pero no se ha podido preparar el PDF. Prueba otra vez.";return}
 xDlgClose();if(!pdf)toast("✓ Contenedores guardados")}

/* ---------- 3. El PDF ---------- */
const kitLibre=()=>{const p=ORG&&ORG.acc&&ORG.acc.perms;return!(p&&p.anotar&&p.anotar!=="todos")};
/* Un dibujo SVG como imagen: jsPDF no los entiende */
function kitPng(svg,px){return new Promise((ok,ko)=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=c.height=px;c.getContext("2d").drawImage(i,0,0,px,px);ok(c.toDataURL("image/png"))};i.onerror=ko;
 i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg.replace("<svg ",`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" `))})}
async function kitPdf(){await pdfLoad();if(!(window.jspdf&&window.jspdf.jsPDF))throw new Error("pdf");
 const d=new window.jspdf.jsPDF({unit:"mm",format:"a4",compress:true}),mk=await kitPng(EP_MARK,256),org=orgName(),base=CFG.base||defBase()||location.href.split(/[?#]/)[0],TI=[31,26,20],GR=[91,77,59],VE=[43,129,80],
  tit=()=>d.setFont(d.getFontList().titulos?"titulos":"helvetica",d.getFontList().titulos?"normal":"bold"),nor=b=>d.setFont("helvetica",b?"bold":"normal"),col=c=>d.setTextColor(...c),
  /* Un título en una línea: encoge hasta que cabe */
  T1=(t,x,y,w,z,c,al)=>{t=cpTr(String(t));tit();d.setFontSize(z);const a=d.getTextWidth(t);if(a>w){z=Math.max(9,z*w/a);d.setFontSize(z)}while(d.getTextWidth(t)>w&&t.length>4)t=t.slice(0,-2).trimEnd()+"…";col(c||TI);d.text(t,x,y,al?{align:al}:undefined);return z},
  /* Un párrafo: devuelve dónde acaba */
  P=(t,x,y,w,z,b,c,al)=>{nor(b&&z<13);if(b)nor(1);d.setFontSize(z);const l=d.splitTextToSize(String(t),w);col(c||TI);d.text(l,x,y,Object.assign({lineHeightFactor:1.35},al?{align:al}:{}));return y+l.length*z*.3528*1.35},
  qr=(txt,x,y,s,ecl)=>{const q=qrcode(0,ecl);q.addData(txt);q.make();const n=q.getModuleCount(),m=s/n;d.setFillColor(0,0,0);for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c)){let f=c;while(f<n&&q.isDark(r,f))f++;d.rect(x+c*m,y+r*m,(f-c)*m+.02,m+.02,"F");c=f}},
  logo=(x,y,w,h)=>{const r=CFG.logoR||1,k=Math.min(w/r,h),lw=k*r;d.addImage(CFG.logo,"PNG",x+(w-lw)/2,y+(h-k)/2,lw,k,"logo")},
  marca=(x,y,z,al)=>{tit();d.setFontSize(z);const a=d.getTextWidth("ECO"),b=d.getTextWidth("PUNTO"),h=z*.3528,W=h*1.25+1.5+a+b;if(al==="c")x-=W/2;d.addImage(mk,"PNG",x,y-h*1.02,h*1.25,h*1.25,"mk");x+=h*1.25+1.5;col(VE);d.text("ECO",x,y);col(TI);d.text("PUNTO",x+a,y)};

 /* Hoja de texto: banda con el título, pasos numerados y, abajo, a quién preguntar */
 const M=18,CW=174;let hojas=0;
 const hoja=(sup,t)=>{if(hojas++)d.addPage();d.setFillColor(...TI);d.rect(0,0,210,46,"F");d.setFillColor(...VE);d.rect(0,46,210,2.4,"F");
  let w=CW;if(CFG.logo)try{d.setFillColor(255,255,255);d.roundedRect(162,12,30,22,2,2,"F");logo(164,14,26,18);w=136}catch(e){}
  nor(1);d.setFontSize(10.5);col([190,226,205]);d.text(cpTr(sup),M,18);T1(t,M,33,w,30,[255,255,255]);marca(M,283,13);nor();d.setFontSize(9);col(GR);d.text(org.slice(0,70),192,283,{align:"right"});return 64},
  pasos=(L,y)=>{L.forEach(([a,b],i)=>{d.setFillColor(...VE);d.circle(M+5,y+1.6,5,"F");T1(String(i+1),M+5,y+3.6,8,17,[255,255,255],"center");y=P(a,M+15,y+3,CW-15,12.5,1);if(b)y=P(b,M+15,y+.4,CW-15,11,0,GR);y+=6});return y},
  sub=(t,y)=>{T1(t,M,y,CW,18);d.setFillColor(...VE);d.rect(M,y+2.6,14,1.1,"F");return y+11},
  punto=(t,y)=>{d.setFillColor(...VE);d.circle(M+2,y-1.3,1.2,"F");return P(t,M+7,y,CW-7,11)+1.6};
 const B=CFG.bins||[],libre=kitLibre(),SD=sdMas()?sdL():[null];

 /* a) Qué hay y qué pegar */
 let y=hoja("Kit de puesta en marcha",org);
 y=pasos([["Imprimid este PDF en hojas A4",B.length?"Las etiquetas están al final, cuatro por hoja. Si podéis, en papel adhesivo o plastificadas.":"Trae el cartel y las guías."],
  B.length?["Pegad cada etiqueta en su contenedor","Marcad la casilla de la lista cuando esté puesta."]:["Dad de alta los contenedores en Ajustes","Al volver a descargar el kit saldrán sus etiquetas."],
  ["Colgad el cartel y repartid las guías","Hay una para quien vacía, otra para quien lo gestiona y otra para quien decide."]],y);
 /* En dos columnas: con sesenta contenedores pasa a otra hoja; con los de un hotel, no */
 if(B.length){y=sub("Dónde va cada etiqueta",y+5);const lin=5.8,cw=82;let ar=y,k=0;const Z=[...new Set(B.map(b=>b.z))],
  total=Z.length*8.6+B.length*lin,alto=()=>Math.min(272,ar+Math.max(total/2+12,40)),baja=n=>{if(y+n<=(k||total/2+12>272-ar?272:alto()))return;if(k){d.addPage();ar=24;k=0}else k=1;y=ar};
  Z.forEach(z=>{const X=B.filter(b=>b.z===z);baja(6+Math.min(X.length,2)*lin);const x0=()=>M+k*(cw+10);
   nor(1);d.setFontSize(11.5);col(TI);d.text(d.splitTextToSize(zonaL(z)||"Sin zona",cw)[0],x0(),y);y+=6;
   X.forEach(b=>{baja(lin-3);const x=x0(),li=kitLit(b.l),n=cpTr(b.n),t=n===cpTr(T[b.t].n)||b.n.startsWith(T[b.t].n+" ")?n:n+" · "+cpTr(T[b.t].n);d.setDrawColor(...TI);d.setLineWidth(.35);d.rect(x+.3,y-3.2,3.8,3.8);d.setFillColor(...h2(T[b.t].c));d.rect(x+6.5,y-3.2,3.8,3.8,"F");
    nor();d.setFontSize(9);col(GR);d.text(li,x+cw,y,{align:"right"});const w=cw-15-d.getTextWidth(cpTr(li));d.setFontSize(10.5);col(TI);const l=d.splitTextToSize(t,w);d.text(l[0]+(l.length>1?"…":""),x+13,y);y+=lin});y+=2.6});
  if(B.some(b=>LERD[b.t]&&LERD[b.t].p)){nor();P("Los residuos peligrosos llevan además su etiqueta obligatoria. Se prepara en Ajustes, en el apartado de contenedores.",M,Math.min(ar+Math.max(total/2+20,40),266),CW,10,0,GR)}}

 /* b) El cartel del equipo: uno por sede */
 SD.forEach(s=>{d.addPage();d.setDrawColor(...TI);d.setLineWidth(1.2);d.roundedRect(10,10,190,277,6,6,"S");let y=26;
  if(CFG.logo)try{logo(75,18,60,20);y=48}catch(e){}
  T1(s?s.n:org,105,y,166,26,TI,"center");if(s){nor();d.setFontSize(13);col(GR);d.text(org.slice(0,70),105,y+8,{align:"center"});y+=8}
  T1("Anota aquí cada cubo que vacíes",105,y+22,172,42,TI,"center");{const q=Math.min(136,206-y-32);qr(sdUrl(s),105-q/2,y+32,q,"M");y+=q+48}
  [["1","Escanea el código con la cámara del móvil."],["2","Elige el residuo y escribe los kilos."],["3",libre?"Guarda. No hace falta cuenta ni contraseña.":"Guarda. La primera vez, entra con tu cuenta."]].forEach(([n,t])=>{T1(n,38,y,8,25,VE);y=P(t,49,y-.6,130,16)+4});
  P("Si no puedes escanearlo, abre EcoPunto y entra con el código",105,262,160,11,0,GR,"center");d.setFont("helvetica","bold");d.setFontSize(12.9);d.setCharSpace&&d.setCharSpace(.8);col(TI);d.text(ORG.code,105,269,{align:"center"});d.setCharSpace&&d.setCharSpace(0);marca(105,280,13,"c")});

 /* c) Quien vacía */
 y=hoja("Guía para quien vacía los contenedores","Escanear, tocar y guardar");
 y=pasos([["Escanea la etiqueta del contenedor","Con la cámara normal del móvil. Se abre EcoPunto con ese contenedor ya puesto."],
  ["Toca cómo estaba de lleno","Un cuarto, la mitad, tres cuartos o lleno. Los kilos se calculan solos; si lo has pesado, escribe los kilos exactos."],
  sinGrupos()?["Pulsa «Guardar»",libre?"No hace falta cuenta ni contraseña.":"La primera vez te pide entrar con tu cuenta."]:["Elige tu equipo o departamento y pulsa «Guardar»",libre?"No hace falta cuenta ni contraseña.":"La primera vez te pide entrar con tu cuenta."]],y);
 y=sub("Si algo no va bien",y+5);
 ["El contenedor está lleno, roto o mal separado: escanea la etiqueta y toca el aviso que toque. Le llega a quien lo gestiona.","No hay cobertura: si ya habías abierto EcoPunto en ese móvil, anota igual. Se envía solo al volver la conexión.","No sabes dónde va algo: abre EcoPunto y escríbelo en «¿Dónde va?».","Te has equivocado: avisa a quien lo gestiona para que lo corrija."].forEach(t=>y=punto(t,y));
 y=sub("Dónde va cada residuo",y+7);
 /* Si no caben dos líneas por residuo, se queda el nombre con su color */
 {const w=CW/2,h=Math.min(11,(276-y)/Math.ceil(TON.length/2)),dos=h>=9;TON.forEach((k,i)=>{const x=M+(i%2)*w,yy=y+Math.floor(i/2)*h;d.setFillColor(...h2(T[k].c));d.roundedRect(x,yy-3.8,5,5,1,1,"F");
  nor(1);d.setFontSize(Math.min(10.5,h*1.9));col(TI);d.text(d.splitTextToSize(T[k].n,w-11)[0],x+8,yy);if(dos){nor();d.setFontSize(9.5);col(GR);d.text(d.splitTextToSize(T[k].cont,w-11)[0],x+8,yy+4.3)}})}

 /* d) Quien lo gestiona */
 y=hoja("Guía para quien lo gestiona","Qué hacer y cuándo");
 y=pasos([["El primer día: que el equipo entre","Colgad el cartel o enviad el enlace. Quien tenga el código del equipo puede anotar, así que no lo publiquéis."],
  ["Cada semana: mirad los avisos","La campana dice qué contenedores toca vaciar, qué problemas se han avisado y qué papeles faltan."],
  ["Cuando venga el gestor: registrad la entrega","En Carpeta › Gestores. Con una foto del albarán se rellena sola; revisad los kilos antes de guardar."],
  ["A fin de mes: descargad el informe","En Carpeta › Informe. Es un PDF con los kilos de cada residuo."],
  ["Cuando os lo pidan: abrid la carpeta",plnFalta(9)?"Dice qué tenéis, qué falta y qué está a punto de caducar. Descargarla entera entra en el plan Empresa.":"Dice qué tenéis, qué falta y qué está a punto de caducar. Se descarga entera, en un ZIP."]],y);
 y=sub("Para tener a mano",y+4);
 [cpTr("Código del equipo")+": "+ORG.code,cpTr("Entrad con vuestro correo y contraseña de responsable en")+" "+base.replace(/^https?:\/\//,"").replace(/index\.html$/,""),"Si cambiáis un contenedor de sitio, corregidlo en Ajustes e imprimid su etiqueta otra vez.",cpTr("Dudas")+": "+DEC_CORREO].forEach(t=>y=punto(t,y));

 /* e) Quien decide */
 y=hoja("Guía para quien decide","Qué os da EcoPunto");
 y=pasos([["Sabéis qué residuos generáis","Kilos por tipo, zona y mes, y qué parte se separa del resto."],
  ["Podéis enseñarlo","Cada recogida y cada entrega al gestor queda con su fecha, sus kilos y su código LER."],
  ["Veis lo que falta antes de que os lo pidan","La carpeta de auditoría repasa entregas, gestores, documentos y plazos."]],y);
 y=sub("Las primeras cuatro semanas",y+4);
 [["Semana 1","Etiquetas puestas y equipo dentro. Lo que importa es que se anote cada día."],["Semanas 2 y 3","Se ve qué zona separa peor. Ajustad los contenedores donde haga falta."],["Semana 4","Descargad el informe y decidid con vuestros números."]].forEach(([a,b])=>{y=P(a,M,y,CW,12,1);y=P(b,M,y+.2,CW,11,0,GR)+3});
 if(planGet().id==="piloto"){y=sub("Al acabar el mes gratis",y+5);["Tenéis un informe del piloto en PDF con vuestros resultados.","Todo lo anotado se puede ver y descargar.","Para seguir anotando, elegís plan. Si no, no pagáis nada: no hay tarjeta ni renovación automática."].forEach(t=>y=punto(t,y))}
 y=sub("De qué responde cada uno",y+7);
 P("EcoPunto ayuda a demostrar lo que hacéis con los residuos. La responsabilidad legal sigue siendo vuestra y de vuestro gestor autorizado.",M,y,CW,11,0,GR);

 /* f) Etiquetas, cuatro por hoja: como las de Ajustes, con el logo de la empresa debajo del QR */
 const EW=95,EH=136;
 B.forEach((b,i)=>{if(i%4===0)d.addPage();const t=T[b.t],X=8+(i%2)*(EW+4),Y=10.5+Math.floor(i%4/2)*(EH+4),cx=X+EW/2,c=h2(t.c),f=h2(tc(t.c)==="#fff"?"#ffffff":"#07131E"),L=LERD[b.t],ch=L?17:12.5;
  d.setFillColor(...c);d.roundedRect(X,Y,EW,ch+5,4,4,"F");d.setFillColor(255,255,255);d.rect(X,Y+ch,EW,6,"F");
  T1(cpTr(t.n).toUpperCase(),cx,Y+8.8,EW-8,24,f,"center");if(L){nor(1);d.setFontSize(9.5);col(f);d.text("LER "+L.c+(L.p?" · "+cpTr("Residuo peligroso"):""),cx,Y+14.2,{align:"center"})}
  d.setDrawColor(...TI);d.setLineWidth(.6);d.roundedRect(X,Y,EW,EH,4,4,"S");
  const Q=L?74:77,qx=cx-Q/2,qy=Y+ch+6;/* el blanco de alrededor es parte del QR: cuatro módulos */qr(binURL(b,base),qx,qy,Q,"H");
  /* El logo de la empresa va debajo, no dentro: tapando el centro, algunos lectores no leen el QR */
  let lg=false;if(CFG.logo)try{logo(cx-25,qy+Q+2,50,11);lg=true}catch(e){}
  if(!CFG.logo)try{d.setFillColor(255,255,255);d.roundedRect(cx-8,qy+Q/2-8,16,16,2,2,"F");d.addImage(mk,"PNG",cx-7,qy+Q/2-7,14,14,"mk")}catch(e){}
  if(!lg)T1(org.toUpperCase(),cx,qy+Q+11.5,EW-10,24,TI,"center");marca(cx,qy+Q+(lg?20:18.5),14,"c");
  nor(1);d.setFontSize(12);col(TI);const pie=d.splitTextToSize(b.n+(b.z?" · "+zonaL(b.z):""),EW-8);d.text(pie[0]+(pie.length>1?"…":""),cx,Y+EH-9.5,{align:"center"});
  nor();d.setFontSize(8.5);col(GR);d.text("Al vaciarlo, escanéalo con la cámara del móvil",cx,Y+EH-4.8,{align:"center"})});
 await saveFile(`EcoPunto_kit_${fslug()}.pdf`,d.output("blob"));S.set("ep_kit",1)}
SPK.add("ep_kit");

/* ---------- 4. Por dónde se llega ---------- */
/* Nada más crear la organización: el botón está en cuLista (js/61-cuenta.js) */
{const a0=arrPasos;arrPasos=function(){const P=a0.apply(this,arguments),i=P.findIndex(p=>p.k==="qr");if(!kitPuede())return P;
 if(i>=0)Object.assign(P[i],{t:"Preparad las etiquetas y las guías",d:"Os proponemos los contenedores: corregidlos y descargad el PDF.",go:kitAbre});return P}}
{const o0=openSheet;openSheet=function(){const r=o0.apply(this,arguments);if($("#skit"))return r;const a=$("#scfg");if(!a||!kitPuede())return r;const b=document.createElement("button");b.type="button";b.id="skit";b.className="srow";
 b.innerHTML=`<span class="sri">${sico("help")}</span><span class="srt"><b>Kit de puesta en marcha</b><small>Etiquetas QR, cartel y guías en un PDF</small></span><span class="srch" aria-hidden="true">›</span>`;b.onclick=()=>{closeSheet();setTimeout(kitAbre,250)};a.after(b);return r};stb.onclick=openSheet}
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);if(Array.isArray(A)&&kitPuede())A.push(["Kit de puesta en marcha","kit etiquetas qr cartel guia imprimir contenedores empezar",kitAbre]);return A}}
try{arrRender()}catch(e){}
