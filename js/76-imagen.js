/* =====================================================================
   v54.1 · La imagen de cada archivo
   Cada documento que se descarga lleva su propio dibujo sobre una cabecera de contenedor verde, como la web y los carteles.
   El dibujo se define una sola vez (ILU, en una cuadrícula de 48) y sale igual en el PDF (iluPdf), en el Excel (iluPng) y en
   el botón que lo descarga (iluSvg). Los CSV, los calendarios y la copia son texto: no admiten imágenes.
   ===================================================================== */
/* r: rectángulo x,y,ancho,alto,radio,color · c: círculo x,y,radio,color · p: polígono, color · l: línea, color, grosor.
   Un 0 al final quita el contorno */
const ILU=(()=>{const V="#2B8150",A="#F2C21F",Z="#1F5FAF",R="#C23A2C",M="#7B4A26",K="#D5BD94",B="#FFFFFF",G="#5E6366",T="#1F1A14",H="#D9CEBB",
 cubo=(x,c)=>[["p",[[x+1,19],[x+12,19],[x+11,40],[x+2,40]],c],["r",x,14,13,5,1.2,c]],
 hoja=(x=11,y=5,w=26,h=38)=>[["r",x,y,w,h,2,B]],
 cal=()=>[["r",7,9,34,33,3,B],["r",7,9,34,10,3,R],["l",[[15,5],[15,12]],T,2.6],["l",[[33,5],[33,12]],T,2.6]],
 vb=(p,g=3.6)=>["l",p,V,g];
 return{
  residuos:[...cubo(3,Z),...cubo(17.5,A),...cubo(32,V)],
  anual:[["r",5,5,38,38,3,B],["r",10,28,6,10,.6,A],["r",21,20,6,18,.6,Z],["r",32,11,6,27,.6,V]],
  direccion:[["r",5,6,38,28,2.5,B],["l",[[24,34],[24,39]],T,2.6],["l",[[15,43],[24,37],[33,43]],T,2.6],["l",[[11,27],[19,20],[26,23],[36,12]],V,3.4],["c",36,12,2.6,A]],
  csrd:[["r",9,7,30,37,3,K],["r",13,13,22,27,1,B],["r",17,4,14,7,2,A],vb([[16,20],[18,22],[21.5,17.5]],2.2),vb([[16,28],[18,30],[21.5,25.5]],2.2),["l",[[25,20],[32,20]],T,2],["l",[[25,28],[32,28]],T,2],["l",[[17,35.5],[32,35.5]],H,2]],
  borrado:[["r",7,9,34,23,2.5,B],["p",[[3,36],[45,36],[42,41],[6,41]],K],["p",[[24,12],[32,15],[31,23],[24,29],[17,23],[16,15]],V],["l",[[20.5,20],[23.2,22.8],[28,17]],B,2.6]],
  carpeta:[["p",[[4,12],[18,12],[21,16],[38,16],[38,41],[4,41]],K],["r",9,9,24,28,1,B],["l",[[13,16],[29,16]],H,2],["l",[[13,21],[29,21]],H,2],["p",[[4,24],[38,24],[38,41],[4,41]],K],["r",38,18,6,5.5,1,V],["r",38,25.5,6,5.5,1,Z],["r",38,33,6,5.5,1,A]],
  comida:[["c",18,29,11.5,R],["c",29.5,29,11.5,R],["r",15,20,18,19,8,R,0],["l",[[24,20],[25,11]],T,2.6],["p",[[25.5,13],[31,6],[38,6],[35,12.5]],V],["l",[[13.5,26],[13.5,31]],B,2.4]],
  piloto:[...cal(),vb([[15,31],[21.5,37],[33.5,24.5]],4.4)],
  renovar:[...hoja(8,4,28,38),["l",[[13,12],[30,12]],H,2.2],["l",[[13,18],[30,18]],H,2.2],["l",[[13,24],[22,24]],H,2.2],["p",[[29,37],[37,37],[39,46],[33,42.5],[27,46]],V],["c",33,32,8,A],["l",[[29.5,32],[32,34.5],[36.5,29.5]],T,2.4]],
  tabla:[["r",5,7,38,34,2.5,B],["r",5,7,38,9,2.5,V],["l",[[5,24.5],[43,24.5]],T,1.6],["l",[[5,33],[43,33]],T,1.6],["l",[[18,16],[18,41]],T,1.6],["l",[[31,16],[31,41]],T,1.6]],
  calendario:[...cal(),...[[12,24],[21.5,24],[31,24],[12,32],[21.5,32]].map(([x,y],i)=>["r",x,y,5,5,.8,[V,A,Z,M,G][i],0])]}})();
const ILU_T="#1F1A14",ILU_G=2;
function iluSvg(k){const P=a=>a.map(p=>p.join()).join(" ");
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${ILU[k].map(e=>{const[t]=e;
  if(t==="l")return`<polyline points="${P(e[1])}" fill="none" stroke="${e[2]}" stroke-width="${e[3]}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const s=e[e.length-1]===0?"":` stroke="${ILU_T}" stroke-width="${ILU_G}" stroke-linejoin="round"`;
  return t==="r"?`<rect x="${e[1]}" y="${e[2]}" width="${e[3]}" height="${e[4]}" rx="${e[5]}" fill="${e[6]}"${s}/>`:t==="c"?`<circle cx="${e[1]}" cy="${e[2]}" r="${e[3]}" fill="${e[4]}"${s}/>`:`<polygon points="${P(e[1])}" fill="${e[2]}"${s}/>`}).join("")}</svg>`}
function iluPdf(d,k,X,Y,S){const q=S/48;d.setLineCap("round");d.setLineJoin("round");
 ILU[k].forEach(e=>{const[t]=e,L=(p,m,c)=>d.lines(p.slice(1).map((a,i)=>[(a[0]-p[i][0])*q,(a[1]-p[i][1])*q]),X+p[0][0]*q,Y+p[0][1]*q,[1,1],m,c);
  if(t==="l"){d.setDrawColor(...h2(e[2]));d.setLineWidth(e[3]*q);L(e[1],"S",false);return}
  const m=e[e.length-1]===0?"F":"FD";d.setDrawColor(...h2(ILU_T));d.setLineWidth(ILU_G*q);
  if(t==="r"){d.setFillColor(...h2(e[6]));d.roundedRect(X+e[1]*q,Y+e[2]*q,e[3]*q,e[4]*q,e[5]*q,e[5]*q,m)}
  else if(t==="c"){d.setFillColor(...h2(e[4]));d.circle(X+e[1]*q,Y+e[2]*q,e[3]*q,m)}
  else{d.setFillColor(...h2(e[2]));L(e[1],m,true)}});
 d.setLineCap("butt");d.setLineJoin("miter");d.setLineWidth(.2)}
/* Para el Excel: bytes de un PNG, sin esperar a que cargue ninguna imagen */
function iluPng(k,px){const c=document.createElement("canvas"),x=c.getContext("2d");c.width=c.height=px;x.scale(px/48,px/48);x.lineCap=x.lineJoin="round";
 ILU[k].forEach(e=>{const[t]=e;x.beginPath();
  if(t==="l"){e[1].forEach(p=>x.lineTo(...p));x.strokeStyle=e[2];x.lineWidth=e[3];x.stroke();return}
  if(t==="r")x.roundRect?x.roundRect(e[1],e[2],e[3],e[4],e[5]):x.rect(e[1],e[2],e[3],e[4]);else if(t==="c")x.arc(e[1],e[2],e[3],0,7);else{e[1].forEach(p=>x.lineTo(...p));x.closePath()}
  x.fillStyle=t==="r"?e[6]:t==="c"?e[4]:e[2];x.fill();if(e[e.length-1]!==0){x.strokeStyle=ILU_T;x.lineWidth=ILU_G;x.stroke()}});
 return Uint8Array.from(atob(c.toDataURL("image/png").split(",")[1]),a=>a.charCodeAt(0))}

/* v54.3 · Los dibujos en 3D (icons/3d, hechos con las piezas de la web: scripts/imagen3d.js). Se cargan con el generador de PDF.
   Si falta alguno (sin conexión la primera vez), el documento sale con el dibujo plano de siempre */
const ILU3={};let ilu3P=null;
function ilu3(){if(!ilu3P){let falta=0;const todo=Promise.all(["residuos","anual","direccion","csrd","borrado","carpeta","comida","piloto","renovar","tabla"].map(async k=>{try{const r=await fetch(`icons/3d/${k}.jpg`);if(!r.ok)throw 0;const b=await r.blob();
  ILU3[k]=await new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=ko;f.readAsDataURL(b)})}catch(e){falta++}})).then(()=>{if(falta)ilu3P=null});ilu3P=Promise.race([todo,new Promise(r=>setTimeout(r,6000))])}return ilu3P}
/* Imagen para el Excel: bytes, tipo y proporción */
function iluXls(k){if(!ILU3[k])return{b:iluPng(k,288),x:"png",r:1};return{b:Uint8Array.from(atob(ILU3[k].split(",")[1]),a=>a.charCodeAt(0)),x:"jpeg",r:ILU3_R}}
const ILU3_R=1.45,ILU3_S=.23; /* ancho entre alto, y qué parte de abajo es suelo: como en scripts/imagen3d/escenas.js */

/* La cabecera de todos los PDF. k: qué dibujo · cab: qué documento es · tit: de quién · sub: de cuándo · h: alto.
   gr: la cifra grande de una portada (el año). La pared y el suelo siguen a la izquierda del dibujo sin que se note el corte */
function docCab(d,o){const W=210,M=o.m||16,h=o.h||46,gr=o.gr,fo=typeof fotDe==="function"?fotDe(o.k):null,im=ILU3[o.k]||(fo&&fo.im),ih=gr?66:h,iw=ih*ILU3_R,s=gr?52:h-14,sx=fo?fo.z:im?W-iw:W-M-s,sy=(h-s)/2,sue=im?h-ih*ILU3_S:h,B=[255,255,255],t=(x,X,Y,z,b,c)=>{d.setFont("helvetica",b?"bold":"normal");d.setFontSize(z);d.setTextColor(...c);d.text(x,X,Y)};
 d.setFillColor(43,129,80);d.rect(0,0,W,h,"F");d.setFillColor(35,107,66);
 if(fo)d.addImage(fo.im,"JPEG",0,0,W,h,"foto-"+o.k);/* v58 · vuestra calle, de lado a lado (js/83-portada.js) */
 else if(im){const q=iw/5,g=iw/150;for(let x=sx-Math.floor(sx/q)*q;x<W;x+=q)d.rect(x-g/2,0,g,h,"F");d.setFillColor(213,189,148);d.rect(0,sue,W,h-sue,"F");d.setFillColor(31,26,20);d.rect(0,sue-iw*.8/300,sx,iw*1.6/300,"F");d.addImage(im,"JPEG",sx,h-ih,iw,ih,"ilu3-"+o.k)}
 else for(let x=35;x<W;x+=35)d.rect(x,0,.8,h,"F");
 d.setFillColor(31,26,20);d.rect(0,h,W,1.8,"F");
 if(!im){d.setFillColor(255,253,248);d.setDrawColor(31,26,20);d.setLineWidth(.8);d.roundedRect(sx,sy,s,s,3,3,"FD");iluPdf(d,o.k,sx+s*.1,sy+s*.1,s*.8)}
 let lx=M;if(CFG.logo)try{const lh=fo?9:gr?16:im?Math.min(18,sue-12):18,lw=Math.min(40,lh*(CFG.logoR||1)),caja=(x,y)=>{d.setFillColor(...B);d.roundedRect(x,y,lw+4,lh+4,2,2,"F");d.addImage(CFG.logo,"PNG",x+2,y+2,lw,lh)};
  if(fo)caja(W-M-lw-4,3.5);else if(gr)im?caja(W-M-lw-4,6):caja(sx-lw-10,sy);else{caja(M,(sue-lh-4)/2);lx=M+lw+10}}catch(e){}
 const w=sx-lx-5,cabe=(x,z,b)=>{x=String(typeof cpTr==="function"?cpTr(String(x)):x);d.setFont("helvetica",b?"bold":"normal");d.setFontSize(z);while(z>(b&&z>9?11:7)&&d.getTextWidth(x)>w)d.setFontSize(z-=.5);while(d.getTextWidth(x)>w&&x.length>4)x=x.slice(0,-2).trimEnd()+"…";return[x,z]};
 const pon=(x,Y,z,b,c)=>{const[a,q]=cabe(x,z,b);t(a,lx,Y,q,b,c)},ce=[214,236,222];
 if(gr){const y=fo?[18,38,54,62.5]:im?[sue-57,sue-37,sue-20.5,sue-10]:[22,52,68,80];pon(o.cab,y[0],9,1,ce);t(gr,lx,y[1],o.gz||46,1,B);pon(o.tit,y[2],20,1,B);pon(o.sub,y[3],10,0,ce)}
 else{const c=sue/2;let dos=null;
  /* v58 · al lado de vuestra calle hay menos sitio: un nombre largo va en dos líneas antes que en letra pequeña */
  if(fo){d.setFont("helvetica","bold");d.setFontSize(15);if(d.getTextWidth(String(o.tit))>w)dos=d.splitTextToSize(String(o.tit),w);if(dos&&dos.length!==2)dos=null}
  pon(o.cab,c-(dos?10:8),9,1,ce);if(dos){pon(dos[0],c-.5,15,1,B);pon(dos[1],c+6,15,1,B)}else pon(o.tit,c+3.5,19,1,B);pon(o.sub,c+(dos?13.5:12),9.5,0,ce)}
 if(o.demo)docDemo(d,h,M)}
/* Bajo la cabecera, para que no tape nada */
function docDemo(d,h,M){const x="Incluye datos de ejemplo";d.setFont("helvetica","bold");d.setFontSize(8);const a=d.getTextWidth(typeof cpTr==="function"?cpTr(x):x);d.setFillColor(242,194,31);d.rect(210-M-a-6,h+1.8,a+6,5.2,"F");d.setTextColor(31,26,20);d.text(x,210-M-a-3,h+5.5)}

/* El mismo dibujo, en el botón que lo descarga. En ::before: varios botones cambian de texto.
   v54.5 · En una caja flexible: con el texto en dos líneas, el dibujo se queda a su lado y no encima */
{const D={residuos:"#dpdf",anual:"#anpdf",direccion:"#dirpdf",csrd:"#csrdpdf",carpeta:"#cpzip",piloto:"#pilfininf,#plinf",renovar:"#plren",tabla:"#dcsv,#anxls,#csrdxls,#dircsv,#dircsvg,#v9ecsv,#gcsv,#sedcsv",calendario:"#cpics"},s=document.createElement("style");
 s.textContent=Object.entries(D).map(([k,q])=>`:is(${q})::before{content:"";flex:none;display:inline-block;vertical-align:middle;width:30px;height:30px;margin:-6px 9px -6px 0;border-radius:6px;background:#FFFDF8 url("data:image/svg+xml,${encodeURIComponent(iluSvg(k))}") center/26px no-repeat}`).join("\n")+`\n:is(${Object.values(D).join()}):not([hidden]){display:inline-flex;align-items:center;justify-content:center}`;document.head.append(s)}
