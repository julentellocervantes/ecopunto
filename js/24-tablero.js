/* =====================================================================
   v10 · Todo son widgets
   Un tablero común para Inicio, Anotar, Equipos y Balance:
   - cada widget mide lo que ocupa su contenido (nada de texto cortado ni encogido);
   - se agarra por la luz de arriba a la derecha y se arrastra;
   - mientras se arrastra, unas líneas discontinuas marcan los huecos donde cabe;
   - en ordenador las secciones van por páginas (sin barras de desplazamiento);
     en el móvil, una columna que baja con normalidad.
   ===================================================================== */
const TBU=8,TBG=14;
let TBP=S.get("ep_tb",{});if(!TBP||typeof TBP!=="object"||Array.isArray(TBP))TBP={};
const TBM={};let TBBUSY=false,TBDRAG=null,TBT=0;
const tbSave=()=>S.set("ep_tb",TBP);
const tbShown=e=>!!e&&!e.hidden&&getComputedStyle(e).display!=="none";
/* Tableros: contenedor, widgets visibles, ancho preferido (en columnas) */
const TBD=[
 {id:"ini",tab:0,mw:250,el:()=>$("#wg"),its:g=>[...g.children].filter(e=>e.classList.contains("w")),key:e=>e.dataset.w,
  ord:()=>typeof wOrder==="function"?wOrder():[],
  w:e=>({quick:2,mapa:2,bins:2,app:2,mes:2}[e.dataset.w]||(e.dataset.w==="find"&&$("#out")&&$("#out").children.length?2:1))},
 {id:"ano",tab:1,nw:1,el:()=>$("#p3 .cols"),w:(e,C)=>e.querySelector("#rt")?(C>=4?3:2):1},
 {id:"eqd",tab:2,el:()=>$('#p2 [data-ev="dia"]>.cols'),w:(e,C)=>e.querySelector("#dtipo")?2:C>=4?2:1},
 {id:"eqi",tab:2,el:()=>$('#p2 [data-ev="inv"]>.cols'),w:(e,C)=>e.querySelector("#ilist")&&C>=4?2:e.querySelector("#iadd")?2:1},
 {id:"bal",tab:3,el:()=>$("#p4 .dash"),view:()=>$("#p4").dataset.v||"res",/* v50 · con tres columnas (tableta en horizontal), en «Para dirección» lo ancho ocupa las tres y lo pequeño acompaña al resumen */
  ord:C=>{const v=$("#p4").dataset.v;return v==="inf"?["ibox","pv","rl"]:v==="dir"&&C===3?["dirsum","diracc","dircost","dircal","dirtr","dirgr"]:[]},
  w:(e,C,n)=>n===1||e.querySelector("#gcuab")?C:/* el cuadre con el gestor es una tabla: a todo lo ancho, debajo de las entregas */C===3&&e.querySelector("#dirtr,#dirgr")?3:e.id==="pv"||e.id==="gform"||(C>=4&&e.querySelector("#retb"))||(C>=4&&e.querySelector("#diracc,#dircost")&&$$("#diracc li").length>1)?2:/* con dos cosas o más que hacer, en una columna estrecha se hacía una torre */e.classList.contains("wide")?2:e.classList.contains("stats")&&C>=4?2:1}
];
const tbDef=id=>TBD.find(d=>d.id===id);
function tbKey(e,i){if(e.dataset.tk)return e.dataset.tk;const k=e.dataset.w||e.id||((e.querySelector("[id]")||{}).id)||("n"+i);e.dataset.tk=k;return k}
function tbTitle(e){const h=e.querySelector(".wh h2,h3,h2");return h?h.textContent.trim().replace(/\s+/g," ").slice(0,40):"widget"}
/* Prepara cada sección: mete las piezas sueltas dentro de su tablero y pone la luz a cada widget */
function tbPrep(){
 const rsc=$("#rsc"),ac=$("#p3 .cols");if(rsc&&ac&&!rsc.closest(".tbwrap")){const w=document.createElement("div");w.className="tbwrap tbcta"+(rsc.classList.contains("org-only")?" org-only":"");w.dataset.tk="rsc";const f=ac.querySelector(":scope>.box");if(f)f.after(w);else ac.prepend(w);w.appendChild(rsc)}
 const iv=$('#p2 [data-ev="inv"]'),ic=iv&&iv.querySelector(":scope>.cols");if(ic)[...iv.children].filter(x=>x!==ic&&x.classList.contains("box")).forEach(x=>ic.appendChild(x));
 TBD.forEach(d=>{const g=d.el();if(!g)return;g.classList.add("tb");g.dataset.tb=d.id;
  (d.its?d.its(g):[...g.children]).forEach((e,i)=>{if(e.classList.contains("tbslot")||e.classList.contains("tbtgt"))return;tbKey(e,i);e.classList.add("tbw");
   if(!e.classList.contains("box")&&!e.classList.contains("w")&&!e.classList.contains("stats")){e.classList.add("tbwrap");if(d.id!=="bal"&&tbShown(e))e.classList.add("tbflex")}
   if(!e.querySelector(":scope>.tbh")){const b=document.createElement("button");b.type="button";b.className="tbh";b.innerHTML='<i aria-hidden="true"></i>';e.appendChild(b)}
   const b=e.querySelector(":scope>.tbh");const t=tbTitle(e);if(b._t!==t){b._t=t;b.setAttribute("aria-label","Arrastra la luz o usa las flechas para mover: "+t);b.title="Arrastra para mover"}})})}
function tbItems(d,g){return (d.its?d.its(g):[...g.children]).filter(e=>e.classList.contains("tbw")&&!e.classList.contains("tbslot"))}
function tbCols(g,paged,mw){const w=g.clientWidth||g.getBoundingClientRect().width;if(!paged&&w<560)return 1;return Math.max(paged?2:1,Math.min(5,Math.floor((w+TBG)/((mw||220)+TBG))))}
/* Coloca widgets en una cuadrícula: primero el que se acaba de mover, luego los que tienen sitio guardado y por último el resto en el primer hueco */
function tbPlace(L,C,RW,P,pri){const pages=[],res=new Map();const pg=p=>pages[p]||(pages[p]=[]);
 const free=(p,x,y,w,h)=>{if(x<0||y<0||x+w>C||(RW&&y+h>RW))return false;const o=pg(p);for(let a=0;a<h;a++){const r=o[y+a];if(r)for(let b=0;b<w;b++)if(r[x+b])return false}return true};
 const mark=(it,p,x,y)=>{const o=pg(p);for(let a=0;a<it.h;a++){const r=o[y+a]||(o[y+a]=[]);for(let b=0;b<it.w;b++)r[x+b]=it.k}res.set(it.k,[p,x,y])};
 const at=(it,q)=>q&&!res.has(it.k)&&free(q[0],q[1],q[2],it.w,it.h)?(mark(it,q[0],q[1],q[2]),true):false;
 const first=(it,p0)=>{for(let p=p0||0;;p++){const lim=RW?RW-it.h:pg(p).length;for(let y=0;y<=lim;y++)for(let x=0;x<=C-it.w;x++)if(free(p,x,y,it.w,it.h)){mark(it,p,x,y);return}if(!RW)return}};
 if(pri&&RW){const it=L.find(i=>i.k===pri.k);if(it)at(it,pri.q)}
 if(!RW){/* en una sola columna (móvil) el sitio guardado es el orden: se apilan sin huecos */
  const ord=L.map((it,i)=>({it,i,q:P[it.k]}));ord.sort((a,b)=>a.q&&b.q?(a.q[2]-b.q[2]||a.q[1]-b.q[1]):a.q?-1:b.q?1:a.i-b.i);
  if(pri){const j=ord.findIndex(o=>o.it.k===pri.k);if(j>=0){const [o]=ord.splice(j,1);let at=ord.findIndex(x=>x.q&&(x.q[2]>pri.q[2]-.5||x.q[2]===pri.q[2]&&x.q[1]>=pri.q[1]));if(at<0)at=ord.length;ord.splice(at,0,o)}}
  ord.forEach(o=>first(o.it,0));return{res,n:1}}
 L.filter(i=>P[i.k]).sort((a,b)=>{const A=P[a.k],B=P[b.k];return A[0]-B[0]||A[2]-B[2]||A[1]-B[1]}).forEach(it=>{if(!RW&&P[it.k][0]>0)return;at(it,P[it.k])});
 L.forEach(it=>{if(!res.has(it.k))first(it,0)});return{res,n:Math.max(1,pages.length)}}
function tbLayout(id,flow){const d=tbDef(id),g=d&&d.el();if(!g||!g.getClientRects().length)return;
 TBBUSY=true;try{
 const big=boardOn(),paged=big&&!flow,bk=d.id+(d.view?"-"+d.view():""),M=TBM[bk]||(TBM[bk]={p:0,n:1});
 g.classList.toggle("tbp",paged);if(d.id==="ini")g.classList.toggle("board",paged);
 g.classList.remove("tbscroll");const all=tbItems(d,g);all.forEach(e=>e.classList.remove("off"));
 /* listas a la vista completas para medir */
 if(typeof FITL!=="undefined")FITL.forEach(s=>g.querySelectorAll(s).forEach(L=>{[...L.children].forEach(x=>{if(!x.classList.contains("lpg"))x.style.display=""});const pg=L.nextElementSibling;if(pg&&pg.classList.contains("lpg"))pg.hidden=true}));
 const vis=all.filter(tbShown),C=tbCols(g,big,d.mw),n=vis.length;g.style.setProperty("--tc",C);
 const RW=paged?Math.max(4,Math.floor((g.clientHeight+TBG)/(TBU+TBG))):0;
 /* medir la altura natural de cada widget a su ancho. v51 · mientras se mide van todos a la primera fila y la página se queda en nada:
    sin guardar el hueco, el navegador subía arriba del todo a quien estaba leyendo más abajo (en el iPhone, siempre) */
 if(!paged)g.style.minHeight=g.offsetHeight+"px";
 g.classList.add("tbm");const L=vis.map((e,i)=>{const w=Math.max(1,Math.min(C,d.w?d.w(e,C,n):1));e.style.setProperty("--tw",w);return{e,k:tbKey(e,i),w}});
 const meas=()=>L.forEach(it=>{it.px=Math.max(it.e.offsetHeight,it.e.scrollHeight);it.h=Math.max(2,Math.ceil((it.px+TBG)/(TBU+TBG)))});meas();
 /* si no cabe en la página, primero se ensancha */
 if(L.some(it=>!it.px)){g.classList.remove("tbm");TBBUSY=false;tbSoon(120);return}
 L.forEach(it=>it.w0=it.w);for(let k=0;k<4&&RW&&!d.nw;k++){const wide=L.filter(it=>it.h>RW&&it.w<C);if(!wide.length)break;wide.forEach(it=>{it.w++;it.e.style.setProperty("--tw",it.w)});meas()}
 const back=L.filter(it=>RW&&it.h>RW&&it.w!==it.w0);if(back.length){back.forEach(it=>{it.w=it.w0;it.e.style.setProperty("--tw",it.w)});meas()}
 g.classList.remove("tbm");L.forEach(it=>{it.tall=RW&&it.h>RW;if(it.tall)it.h=RW});
 /* orden por defecto */
 const sk=bk+"@"+C,P=TBP[sk]||{};let ord=d.ord?d.ord(C):[];
 if(!TBP[sk]){const alt=Object.keys(TBP).find(x=>x.indexOf(bk+"@")===0);if(alt){const A=TBP[alt];ord=L.map(i=>i.k).sort((a,b)=>{const x=A[a],y=A[b];if(!x||!y)return x?-1:y?1:0;return x[0]-y[0]||x[2]-y[2]||x[1]-y[1]})}}
 if(ord.length)L.sort((a,b)=>{const i=ord.indexOf(a.k),j=ord.indexOf(b.k);return(i<0?999:i)-(j<0?999:j)});
 const r=tbPlace(L,C,RW,P,M.pri);M.pri=null;M.n=r.n;if(M.p>=M.n)M.p=M.n-1;M.C=C;M.RW=RW;M.L=L;M.res=r.res;M.bk=bk;M.sk=sk;M.paged=paged;
 L.forEach(it=>{const [p,x,y]=r.res.get(it.k);it.p=p;it.x=x;it.y=y;const e=it.e;e.dataset.tp=p;e.style.setProperty("--gc",(x+1)+" / span "+it.w);e.style.setProperty("--gr",(y+1)+" / span "+it.h);e.classList.toggle("tall",!!it.tall);if(d.id==="ini")e.dataset.pg=p});
 tbShow(bk,0);tbPager(d,g,M);
 /* un widget más alto que la página: sus listas pasan a ir por páginas */
 if(typeof fitList==="function")L.filter(it=>it.tall).forEach(it=>FITL.forEach(s=>it.e.querySelectorAll(s).forEach(fitList)));
 /* y si aun así no cabe, la página se puede bajar (nunca se corta el texto) */
 let sc=false;L.filter(it=>it.tall).forEach(it=>{const b=it.e.classList.contains("tbflex")?it.e.querySelector(":scope>.box")||it.e:it.e;if(it.e.scrollHeight>it.e.clientHeight+2||b.scrollHeight>b.clientHeight+2)sc=true});
 /* si aun así no cabe, esa sección se coloca seguida y se baja con normalidad (nunca se corta el texto) */
 if(sc&&!flow){tbLayout(id,true);return}
 g.classList.toggle("tbscroll",!!flow&&big);
 }finally{g.style.minHeight="";TBBUSY=false;tbMO&&tbMO.takeRecords();typeof fitMO!=="undefined"&&fitMO&&fitMO.takeRecords()}}
function tbShow(bk,dir){const M=TBM[bk];if(!M||!M.L)return;const d=tbDef(bk.split("-")[0]),g=d&&d.el();if(!g)return;
 M.L.forEach(it=>it.e.classList.toggle("off",M.paged&&it.p!==M.p));
 if(d.id==="ini"){BP=M.p;BPN=M.n}
 const pg=d.id==="ini"?$("#wpg"):g._pg;if(pg){pg.querySelectorAll(".dots button").forEach((b,i)=>{if(i===M.p)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")})}
 if(dir&&!calm){g.classList.remove("sl","sr");void g.offsetWidth;g.classList.add(dir>0?"sl":"sr")}}
function tbPager(d,g,M){let pg;
 if(d.id==="ini"){pg=$("#wpg");if(!pg)return}
 else{pg=g._pg;if(!pg){pg=document.createElement("div");pg.className="wpg tbpg";pg.innerHTML=`<button type="button" data-pd="-1" aria-label="Página anterior">‹</button><span class="dots"></span><button type="button" data-pd="1" aria-label="Página siguiente">›</button>`;g.after(pg);g._pg=pg;
  pg.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const M=TBM[tbBk(d)];if(!M)return;tbPage(d,b.dataset.pd?M.p+ +b.dataset.pd:+b.dataset.pi)})}}
 pg.hidden=!M.paged||M.n<2;const dots=pg.querySelector(".dots");if(dots.children.length!==M.n)dots.innerHTML=Array.from({length:M.n},(_,i)=>`<button type="button" data-pi="${i}" aria-label="Página ${i+1}"></button>`).join("");
 tbShow(M.bk,0)}
const tbBk=d=>d.id+(d.view?"-"+d.view():"");
function tbPage(d,i){const M=TBM[tbBk(d)];if(!M)return;i=Math.max(0,Math.min(M.n-1,i));if(i===M.p)return;const dir=i>M.p?1:-1;M.p=i;tbShow(M.bk,dir);vib(6)}
/* Inicio: los botones y la rueda de antes siguen funcionando */
/* v60 · Mientras se cargan los demás archivos, cada uno que cambiaba algo volvía a medirlo y colocarlo todo: en un móvil normal era la
   mitad de lo que tardaba en abrirse la app. Se coloca una vez, para que no se vea descolocado, y otra al terminar de cargar */
let TBCAR=0;const tbEspera=()=>document.readyState==="loading"&&TBCAR++>0;
document.addEventListener("DOMContentLoaded",()=>{clearTimeout(TBT);TBT=0;tbAll()},{once:true});
wPack=function(){if(tbEspera())return;tbPrep();tbLayout("ini")};
wShow=function(dir){const M=TBM.ini;if(!M)return;M.p=Math.max(0,Math.min(M.n-1,BP));tbShow("ini",dir)};
wDragStart=function(){};/* ya no se arrastra manteniendo pulsado: se agarra por la luz */
fitScale=function(card){[...card.children].forEach(c=>{if(c.style.zoom)c.style.zoom=""})};/* nunca se encoge el texto */
/* ---------- Relayout cuando cambia algo ---------- */
let TBN=[];
function tbAll(){if(TBDRAG||tbEspera())return;const n=Date.now();TBN=TBN.filter(t=>n-t<1500);if(TBN.length>14){tbSoon(300);return}TBN.push(n);window.TBCOUNT=(window.TBCOUNT||0)+1;tbPrep();TBD.forEach(d=>{const g=d.el();if(g&&g.getClientRects().length)tbLayout(d.id);else if(g)g.classList.remove("tbscroll")});tbObs()}
/* si algo cambia de tamaño dentro de un widget (un mapa, una imagen...), se vuelve a medir */
const tbRO=typeof ResizeObserver!=="undefined"?new ResizeObserver(()=>{if(!TBBUSY&&!TBDRAG)tbSoon(80)}):null;
function tbObs(){if(!tbRO)return;$$(".tb>.tbw>*:not(.tbh),.tb>.tbw>*:not(.tbh)>*").forEach(c=>{if(!c._tbo){c._tbo=1;tbRO.observe(c)}})}
let TBAT=0;const tbSoon=(ms)=>{ms=ms==null?60:ms;const at=Date.now()+ms;if(TBT&&TBAT<=at)return;clearTimeout(TBT);TBAT=at;TBT=setTimeout(()=>{TBT=0;tbAll()},ms)};
var tbMO=null;try{tbMO=new MutationObserver(ms=>{if(TBBUSY||TBDRAG)return;
 /* al cambiar de sección o de vista se coloca todo antes de pintar */
 if(ms.some(m=>m.type==="attributes"&&m.target.matches&&(m.target.matches(".pane")&&m.attributeName==="class"||m.target.id==="p4"&&m.attributeName==="data-v"||m.attributeName==="hidden"&&m.target.matches("[data-ev]")))){clearTimeout(TBT);TBT=0;tbAll();return}
 if(ms.some(m=>{const t=m.target;if(m.type==="attributes"){if(m.attributeName==="hidden")return t.matches&&t.matches("[data-ev],.tbw,.tbw *");return t.matches&&(t.matches(".pane")&&m.attributeName==="class"||t.id==="p4"&&m.attributeName==="data-v")}
  const el=t.nodeType===1?t:t.parentElement;return el&&el.closest&&el.closest(".tb")&&!el.closest(".lpg,.tbslot,.tbtgt,.tbh,.ic")}))tbSoon()});
 tbMO.observe($("#main"),{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","data-v","hidden"]})}catch(e){}
window.addEventListener("resize",()=>tbSoon(120));
$("#main").addEventListener("toggle",()=>tbSoon(30),true);
try{document.fonts.ready.then(()=>tbSoon(30))}catch(e){}
window.addEventListener("load",()=>tbSoon(50));[400,1600,3200].forEach(t=>setTimeout(()=>tbSoon(0),t));
/* rueda del ratón para pasar de página en las demás secciones */
let tbWh=0;document.addEventListener("wheel",e=>{if(TBDRAG||!boardOn()||!e.target.closest)return;const g=e.target.closest(".tb.tbp");if(!g||g.id==="wg")return;const d=tbDef(g.dataset.tb),M=d&&TBM[tbBk(d)];if(!M||M.n<2)return;
 const v=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(Math.abs(v)<12)return;const n=Date.now();if(n-tbWh<650)return;tbWh=n;tbPage(d,M.p+(v>0?1:-1))},{passive:true});
/* ---------- Arrastrar por la luz ---------- */
function tbGeo(g,M){const r=g.getBoundingClientRect(),cs=getComputedStyle(g),pl=parseFloat(cs.paddingLeft)||0,pt=parseFloat(cs.paddingTop)||0,pr=parseFloat(cs.paddingRight)||0;
 const W=g.clientWidth-pl-pr,cw=(W-(M.C-1)*TBG)/M.C;return{x0:r.left+pl-g.scrollLeft,y0:r.top+pt-g.scrollTop,cw,ch:TBU}}
function tbOcc(M,p,skip){const o=[];M.L.forEach(it=>{if(it.k===skip||it.p!==p)return;for(let a=0;a<it.h;a++){const r=o[it.y+a]||(o[it.y+a]=[]);for(let b=0;b<it.w;b++)r[it.x+b]=it.k}});return o}
function tbFits(o,M,x,y,w,h){if(x<0||y<0||x+w>M.C||(M.RW&&y+h>M.RW))return false;for(let a=0;a<h;a++){const r=o[y+a];if(r)for(let b=0;b<w;b++)if(r[x+b])return false}return true}
function tbRows(M,o,h){return M.RW||Math.max(o.length,0,...M.L.map(i=>i.y+i.h||0))+h+1}
function tbSlots(st){const {g,M,it}=st;g.querySelectorAll(".tbslot").forEach(s=>s.remove());const o=tbOcc(M,st.p,it.k),R=tbRows(M,o,it.h),taken=[];st.o=o;st.fit=[];
 for(let y=0;y+it.h<=R;y++)for(let x=0;x+it.w<=M.C;x++)if(tbFits(o,M,x,y,it.w,it.h)){st.fit.push([x,y]);if(!taken.some(t=>x<t[0]+it.w&&t[0]<x+it.w&&y<t[1]+it.h&&t[1]<y+it.h)){taken.push([x,y]);
  const s=document.createElement("div");s.className="tbslot";s.setAttribute("aria-hidden","true");s.style.setProperty("--gc",(x+1)+" / span "+it.w);s.style.setProperty("--gr",(y+1)+" / span "+it.h);s.innerHTML="<span>Cabe aquí</span>";g.appendChild(s)}}
 g.classList.toggle("tbfull",!st.fit.length)}
function tbTarget(st,cx,cy){const {g,M,it}=st,G=tbGeo(g,M),R=tbRows(M,st.o,it.h);
 let x=Math.round((cx-st.ox-G.x0)/(G.cw+TBG)),y=Math.round((cy-st.oy-G.y0)/(TBU+TBG));x=Math.max(0,Math.min(M.C-it.w,x));y=Math.max(0,Math.min(R-it.h,y));
 let ok=tbFits(st.o,M,x,y,it.w,it.h);
 if(!ok&&st.fit.length){let b=null,bd=1e9;st.fit.forEach(f=>{const dd=Math.abs(f[0]-x)*3+Math.abs(f[1]-y);if(dd<bd){bd=dd;b=f}});if(bd<=4){x=b[0];y=b[1];ok=true}}
 st.q=[st.p,x,y];st.ok=ok;let t=g.querySelector(".tbtgt");if(!t){t=document.createElement("div");t.className="tbtgt";t.setAttribute("aria-hidden","true");g.appendChild(t)}
 t.style.setProperty("--gc",(x+1)+" / span "+it.w);t.style.setProperty("--gr",(y+1)+" / span "+it.h);t.classList.toggle("ok",ok);t.innerHTML=ok?"<span>Soltar aquí</span>":M.paged?"<span>Cambiar de sitio con este</span>":"<span>Colocar aquí</span>";
 g.querySelectorAll(".tbw.drop").forEach(e=>e.classList.remove("drop"));if(!ok)M.L.forEach(o=>{if(o.k!==it.k&&o.p===st.p&&x<o.x+o.w&&o.x<x+it.w&&y<o.y+o.h&&o.y<y+it.h)o.e.classList.add("drop")})}
function tbStart(e,h){const w=h.closest(".tbw"),g=w&&w.closest(".tb");if(!g)return;const d=tbDef(g.dataset.tb),M=d&&TBM[tbBk(d)];if(!M||!M.L)return;const it=M.L.find(i=>i.e===w);if(!it)return;
 e.preventDefault();const r=w.getBoundingClientRect();
 const st={d,g,M,it,w,id:e.pointerId,ox:e.clientX-r.left,oy:e.clientY-r.top,p:it.p,r0:r,et:0};TBDRAG=st;try{h.setPointerCapture(e.pointerId)}catch(x){}
 w.style.setProperty("--dw",r.width+"px");w.style.setProperty("--dh",r.height+"px");w.style.setProperty("--dx",r.left+"px");w.style.setProperty("--dy",r.top+"px");
 w.classList.add("tblift");g.classList.add("tbdrag");document.body.classList.add("nosel");vib(12);tbSlots(st);tbTarget(st,e.clientX,e.clientY);
 const mv=ev=>{if(ev.pointerId!==st.id)return;ev.preventDefault();w.style.setProperty("--dx",(ev.clientX-st.ox)+"px");w.style.setProperty("--dy",(ev.clientY-st.oy)+"px");tbEdge(st,ev);tbTarget(st,ev.clientX,ev.clientY)};
 const up=ev=>{if(ev.pointerId!==st.id)return;fin();tbDrop(st,ev.type==="pointerup"&&tbInside(g,ev))};
 const fin=()=>{h.removeEventListener("pointermove",mv);h.removeEventListener("pointerup",up);h.removeEventListener("pointercancel",up);clearTimeout(st.et);clearInterval(st.sc)};
 h.addEventListener("pointermove",mv);h.addEventListener("pointerup",up);h.addEventListener("pointercancel",up)}
function tbInside(g,ev){const r=g.getBoundingClientRect();return ev.clientX>r.left-40&&ev.clientX<r.right+40&&ev.clientY>r.top-60&&ev.clientY<r.bottom+60}
function tbEdge(st,ev){const {g,M}=st;
 if(M.paged){const r=g.getBoundingClientRect(),edge=ev.clientX<r.left+30?-1:ev.clientX>r.right-30?1:0,mx=M.L.some(i=>i.p===M.n-1&&i.k!==st.it.k)?M.n:M.n-1;
  if(edge&&!st.et){st.et=setTimeout(()=>{st.et=0;const np=Math.max(0,Math.min(mx,st.p+edge));if(np===st.p)return;st.p=np;M.p=np;M.L.forEach(i=>i.e.classList.toggle("off",i.p!==np&&i.k!==st.it.k));tbSlots(st);tbTarget(st,ev.clientX,ev.clientY);vib(6)},520)}
  else if(!edge&&st.et){clearTimeout(st.et);st.et=0}}
 else{const m=$("#main"),r=m.getBoundingClientRect(),v=ev.clientY<r.top+70?-12:ev.clientY>r.bottom-90?12:0;clearInterval(st.sc);if(v)st.sc=setInterval(()=>{m.scrollTop+=v;tbTarget(st,ev.clientX,ev.clientY)},16)}}
function tbDrop(st,ok){const {g,M,it,w}=st;TBDRAG=null;document.body.classList.remove("nosel");g.classList.remove("tbdrag","tbfull");
 g.querySelectorAll(".tbslot,.tbtgt").forEach(s=>s.remove());g.querySelectorAll(".tbw.drop").forEach(e=>e.classList.remove("drop"));
 const from=w.getBoundingClientRect();w.classList.remove("tblift");
 if(ok&&st.q&&!(st.q[0]===it.p&&st.q[1]===it.x&&st.q[2]===it.y)){tbMove(st.d,M,it,st.q);toast("Widget movido")}else{M.p=it.p;tbShow(M.bk,0)}
 tbFlip(w,from)}
/* Guarda el sitio nuevo: si había otros widgets debajo, el primero pasa al hueco que deja este */
function tbMove(d,M,it,q){const P={};M.L.forEach(i=>P[i.k]=[i.p,i.x,i.y]);
 const hit=M.L.filter(o=>o.k!==it.k&&o.p===q[0]&&q[1]<o.x+o.w&&o.x<q[1]+it.w&&q[2]<o.y+o.h&&o.y<q[2]+it.h);
 if(M.paged)hit.forEach((o,i)=>{if(i===0)P[o.k]=[it.p,it.x,it.y];else delete P[o.k]});P[it.k]=q;
 const before=new Map(M.L.filter(i=>i!==it&&!i.e.classList.contains("off")).map(i=>[i.e,i.e.getBoundingClientRect()]));
 TBP[M.sk]=P;M.pri={k:it.k,q};M.p=q[0];tbLayout(d.id);
 /* se guarda tal cual quedó, para que no se mueva nada más por su cuenta */
 const Q={};M.L.forEach(i=>Q[i.k]=[i.p,i.x,i.y]);TBP[M.sk]=Q;tbSave();
 before.forEach((r,e)=>tbFlip(e,r))}
function tbFlip(e,r0){if(calm||!r0||e.classList.contains("off"))return;const r1=e.getBoundingClientRect(),dx=r0.left-r1.left,dy=r0.top-r1.top;if(!dx&&!dy)return;
 e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],{duration:420,easing:"cubic-bezier(.3,1.35,.5,1)"})}
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".tbh");if(!h||TBDRAG||(e.pointerType==="mouse"&&e.button!==0))return;tbStart(e,h)});
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".tbh"))e.preventDefault()},true);
/* Teclado: flechas sobre la luz */
document.addEventListener("keydown",e=>{const h=e.target.closest&&e.target.closest(".tbh");if(!h)return;const dv={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(!dv){if(e.key==="Enter"||e.key===" "){e.preventDefault();toast("Arrastra la luz para mover el widget, o usa las flechas")}return}
 e.preventDefault();const w=h.closest(".tbw"),g=w.closest(".tb"),d=tbDef(g.dataset.tb),M=TBM[tbBk(d)],it=M&&M.L.find(i=>i.e===w);if(!it)return;
 const x=it.x+dv[0],y=it.y+dv[1];if(x<0||y<0||x+it.w>M.C||(M.RW&&y+it.h>M.RW))return;
 const from=w.getBoundingClientRect();tbMove(d,M,it,[it.p,x,y]);tbFlip(w,from);const nh=w.querySelector(".tbh");nh&&nh.focus()});
/* Personalizar en Inicio: ‹ › cambian el widget de sitio con el de al lado */
(function(){const g=$("#wg");if(!g)return;g.addEventListener("click",e=>{const b=e.target.closest("[data-wm]");if(!b)return;e.stopPropagation();e.preventDefault();
 const M=TBM.ini,w=b.closest(".tbw");if(!M||!M.L)return;const L=M.L.slice().sort((a,c)=>a.p-c.p||a.y-c.y||a.x-c.x),i=L.findIndex(x=>x.e===w),j=i+ +b.dataset.wm;if(i<0||j<0||j>=L.length)return;
 const a=L[i],c=L[j];TBP[M.sk]=Object.fromEntries(M.L.map(x=>[x.k,[x.p,x.x,x.y]]));TBP[M.sk][a.k]=[c.p,c.x,c.y];TBP[M.sk][c.k]=[a.p,a.x,a.y];tbSave();tbLayout("ini");vib(6)},true);
 const tr=$("#wtray");if(tr&&!$("#wauto")){const b=document.createElement("button");b.type="button";b.className="btn ghost";b.id="wauto";b.textContent="Colocar automáticamente";b.onclick=()=>{Object.keys(TBP).filter(k=>k.indexOf("ini@")===0).forEach(k=>delete TBP[k]);tbSave();tbLayout("ini");toast("Widgets recolocados")};$("#wdone").before(b);
  const p=tr.querySelector("p");if(p)p.innerHTML="<b>Modo edición.</b> Agarra un widget por la luz de arriba a la derecha y arrástralo: las líneas discontinuas te enseñan dónde cabe. Ocúltalo con la ×; toca uno de abajo para volver a mostrarlo."}})();
tbSoon(0);
/* Lleva a la página donde está un widget (por ejemplo, al buscar una acción con Ctrl+K) */
function tbReveal(sel){const el=typeof sel==="string"?$(sel):sel,w=el&&el.closest(".tbw"),g=w&&w.closest(".tb");if(!g)return false;const d=tbDef(g.dataset.tb),M=d&&TBM[tbBk(d)];if(!M||!M.L)return false;const it=M.L.find(i=>i.e===w);if(!it||it.p===M.p)return true;const dir=it.p>M.p?1:-1;M.p=it.p;tbShow(M.bk,dir);return true}
document.addEventListener("focusin",e=>{const w=e.target.closest&&e.target.closest(".tbw.off");if(w)tbReveal(w)});
