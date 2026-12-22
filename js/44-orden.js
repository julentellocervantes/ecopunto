/* =====================================================================
   v38.1 · Cada widget en su sitio
   1. Colocación sin huecos: si nadie ha movido a mano los widgets de una pestaña, se prueba
      a reordenarlos (sin alejar mucho cada uno de su sitio lógico) y se elige la colocación
      con menos huecos. Después, cada widget se alarga hasta el que tiene debajo, así no
      quedan huecos sueltos ni widgets colgando al final.
   2. Sin recogidas, cada pestaña solo enseña lo que sirve para empezar: nada de tarjetas a cero.
   3. Las cifras de la empresa viven en «Para dirección» (antes, repetidas en Gestores).
   ===================================================================== */

/* ---------- 1. Colocación sin huecos ---------- */
/* v50 · data-fijo="1": no se mueve de su puesto. v51 · ="2": puede cambiarlo con el de al lado */
const ordMargen=it=>{const f=it.e&&it.e.dataset&&it.e.dataset.fijo;return f==="1"?0:f==="2"?1:99};
/* v51 · Con pocas tarjetas que mover se prueban todos los órdenes; probar solo cambios de dos en dos dejaba, por ejemplo, el tique
   de Inicio con un palmo en blanco. Se guarda lo encontrado: la misma pantalla se coloca varias veces seguidas */
const ORDM=new Map();
function ordTodos(L,prueba){const n=L.length,usa=new Set(),t=[];
 const pon=i=>{if(i===n){prueba(t.slice());return}for(let j=0;j<n;j++){if(usa.has(j)||Math.abs(i-j)>ordMargen(L[j]))continue;usa.add(j);t[i]=L[j];pon(i+1);usa.delete(j)}};pon(0)}
function ordScore(L,r,C,RW,orig){let area=0,bot=0;const pb={};
 L.forEach(it=>{const q=r.res.get(it.k);if(!q)return;area+=it.w*it.h;const b=q[2]+it.h;pb[q[0]]=Math.max(pb[q[0]]||0,b);bot=Math.max(bot,b)});
 const tot=Object.keys(pb).reduce((s,p)=>s+pb[p]*C,0),holes=tot-area;
 /* cada puesto que se aleja de su orden lógico cuesta un poco: lo importante sigue arriba */
 const mv=L.reduce((s,it,i)=>{const d=Math.abs(i-orig.get(it.k));return s+d*(d>ordMargen(it)?1e4:3)},0);
 return (RW?r.n*1e5:0)+holes+mv}
{const tp0=tbPlace;tbPlace=function(L,C,RW,P,pri){
 const mine=L.some(it=>P&&P[it.k]);
 if(!pri&&!mine&&!RW&&C>1&&L.length===2){L.forEach(it=>it.h0=it.h);const r2=ordFill(L,tp0(L,C,0,{},null),C,0);return ordAncho(L,r2,C,tp0)||r2}
 if(pri||mine||C<2||L.length<3||L.length>14)return ordFill(L,tp0(L,C,RW,P,pri),C,RW);
 const orig=new Map(L.map((it,i)=>[it.k,i]));let best=L.slice(),bR=tp0(best,C,RW,{},null),bS=ordScore(best,bR,C,RW,orig);
 const cla=C+"|"+RW+"|"+L.map(it=>it.k+"."+it.w+"."+it.h+"."+ordMargen(it)).join(),ya=ORDM.get(cla);
 if(ya){best=ya.map(k=>L.find(it=>it.k===k));bR=tp0(best,C,RW,{},null)}
 else if(L.filter(it=>ordMargen(it)>1).length<6)ordTodos(L,t=>{const r=tp0(t,C,RW,{},null),s=ordScore(t,r,C,RW,orig);if(s<bS-.5){best=t;bR=r;bS=s}});
 else
 /* búsqueda local: intercambios de dos en dos mientras mejore */
 for(let pass=0;pass<4;pass++){let imp=false;
  for(let i=0;i<best.length;i++)for(let j=i+1;j<best.length&&j<=i+4;j++){const t=best.slice();[t[i],t[j]]=[t[j],t[i]];const r=tp0(t,C,RW,{},null),s=ordScore(t,r,C,RW,orig);if(s<bS-.5){best=t;bR=r;bS=s;imp=true}}
  if(!imp)break}
 if(!ya){if(ORDM.size>40)ORDM.clear();ORDM.set(cla,best.map(it=>it.k))}
 L.splice(0,L.length,...best);L.forEach(it=>it.h0=it.h);const r1=ordFill(L,bR,C,RW);return(!RW&&ordAncho(L,r1,C,tp0))||r1}}
/* Cada widget se alarga hasta el siguiente que tiene debajo (o hasta el fondo): ningún hueco suelto */
function ordFill(L,r,C,RW){try{const occ={};const key=(p,x,y)=>p+":"+x+":"+y;
 L.forEach(it=>{const q=r.res.get(it.k);if(!q)return;for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)occ[key(q[0],q[1]+b,q[2]+a)]=1});
 const bot={};L.forEach(it=>{const q=r.res.get(it.k);if(q)bot[q[0]]=Math.max(bot[q[0]]||0,q[2]+it.h)});
 L.forEach(it=>{const q=r.res.get(it.k);if(!q||it.tall)return;const e=it.e;if(!e||!(e.classList.contains("box")||e.classList.contains("w")||e.classList.contains("tbflex")))return;
  const lim=bot[q[0]];let y=q[2]+it.h;
  while(y<lim){let free=true;for(let b=0;b<it.w;b++)if(occ[key(q[0],q[1]+b,y)]){free=false;break}if(!free)break;y++}
  const add=y-(q[2]+it.h);if(add>0){for(let a=q[2]+it.h;a<y;a++)for(let b=0;b<it.w;b++)occ[key(q[0],q[1]+b,a)]=1;it.h+=add}});}catch(e){}return r}
/* v50 · Si al lado de un widget queda una columna libre de arriba abajo, se ensancha hasta ocuparla. Como al
   ensancharse ocupa menos alto, se vuelve a medir y a colocar. Devuelve null si no había nada que ensanchar */
function ordAncho(L,r,C,tp0){try{const occ={},key=(x,y)=>x+":"+y;let n=0;
 L.forEach(it=>{const q=r.res.get(it.k);if(q)for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)occ[key(q[1]+b,q[2]+a)]=1});
 L.forEach(it=>{const q=r.res.get(it.k),e=it.e;if(!q||!e||!(e.classList.contains("box")||e.classList.contains("stats")))return;
  const libre=x=>{if(x<0||x>=C)return false;for(let a=0;a<it.h;a++)if(occ[key(x,q[2]+a)])return false;return true},
   toma=x=>{for(let a=0;a<it.h;a++)occ[key(x,q[2]+a)]=1;it.w++;it.anc=1;n++};
  while(libre(q[1]+it.w))toma(q[1]+it.w);while(libre(q[1]-1)){toma(q[1]-1);q[1]--}});
 if(!n)return null;const g=L[0].e.parentElement;L.forEach(it=>{it.h=it.h0;it.e.style.setProperty("--tw",it.w)});g.classList.add("tbm");
 L.forEach(it=>{if(it.anc)it.h=it.h0=Math.max(2,Math.ceil((Math.max(it.e.offsetHeight,it.e.scrollHeight)+TBG)/(TBU+TBG)))});g.classList.remove("tbm");
 return ordFill(L,tp0(L,C,0,{},null),C,0)}catch(e){return null}}

/* ---------- 2. Sin recogidas, solo lo que sirve para empezar ---------- */
/* Balance: cajas que sin datos solo enseñarían ceros o «Sin datos todavía» */
const ORD_VACIO=["#s1","#co2b","#bt","#bz","#bm","#lg","#v9dip","#dirsum","#dirtr","#diracc","#dirgr","#dircal","#v9esg","#pv"];
function ordMarca(){ORD_VACIO.forEach(s=>{const el=$(s);if(!el)return;const b=el.closest("#p4 .dash>*");if(b)b.dataset.vacio="1"});
 const p=$("#p4");if(p)p.classList.toggle("vacio",!recs.length)}
/* Inicio: widgets que sin datos salen a cero; vuelven solos con la primera recogida */
const ORD_WV=["dir","valor","tend","cal","cumple","liga","part","last","inf","mes","ahorro"];
function ordInicio(){const g=$("#wg");if(!g)return;const v=!recs.length;g.classList.toggle("vacio",v);
 ORD_WV.forEach(k=>{const w=$(`#wg>.w[data-w="${k}"]`);if(w)w.toggleAttribute("data-vacio",true)})}
function ordTodo(){try{ordMarca();ordInicio()}catch(e){}}
{const p0=panel;panel=function(){const r=p0.apply(this,arguments);ordTodo();return r}}
{const h0=home;home=function(){const r=h0.apply(this,arguments);ordTodo();return r}}
{const r0=rsum;rsum=function(){const r=r0.apply(this,arguments);ordTodo();return r}}
ordTodo();

/* ---------- 3. Cifras de la empresa, en un solo sitio: «Para dirección» ---------- */
{const bz=$("#bizk"),box=bz&&bz.closest(".box");if(box){box.dataset.s="dir-old";box.hidden=true}
 const ges=$("#gform");if(ges&&!$("#gcifras")){const p=document.createElement("p");p.id="gcifras";p.className="hint";
  p.innerHTML='Las personas de la organización y los € por kilo se ponen en <button type="button" class="lnk" id="gcifrasb">Para dirección › Coste y retorno</button>.';
  const sum=$("#gsum");const arch=sum&&sum.closest(".box");if(arch)arch.appendChild(p);
  p.querySelector("button").onclick=()=>{setView("dir");setTimeout(()=>{const c=$("#dircost");if(c){const d=c.querySelector(".dircfg");if(d)d.open=true;c.scrollIntoView({block:"center"})}},300)}}}
/* Los € por kilo se añaden al formulario de «Coste y retorno» */
{const dv=dirCostView;dirCostView=function(d){dv.apply(this,arguments);const f=$("#dircost .dircfg");if(!f||f.querySelector("#dirtasa"))return;
 const w=document.createElement("div");w.className="f2";
 w.innerHTML=`<div class="field"><label for="dirtasa">€ por kg que no va al resto</label><input id="dirtasa" type="text" inputmode="decimal" value="${String(BIZ.tasa).replace(".",",")}" autocomplete="off"></div>
 <div class="field"><label for="dirreu">€ por kg de equipo reutilizado</label><input id="dirreu" type="text" inputmode="decimal" value="${String(BIZ.reu).replace(".",",")}" autocomplete="off"></div>`;
 const h=f.querySelector(".hint");f.insertBefore(w,h);if(h)h.textContent="Estimación: lo reciclado no paga la tasa de vertedero del resto (≈ 0,10 €/kg) y reutilizar un equipo evita comprar otro (≈ 60 €/kg). Cambiadlo con vuestras cifras.";
 [["dirtasa","tasa"],["dirreu","reu"]].forEach(([id,k])=>{const i=$("#"+id);i.onchange=()=>{const x=i.value.trim().replace(",","."),v=/^\d+(\.\d+)?$/.test(x)?parseFloat(x):NaN;
  if(!(v>=0&&v<1e5)){i.setAttribute("aria-invalid","true");toast("Revisa ese número");return}i.removeAttribute("aria-invalid");BIZ[k]=v;S.set("ep_biz",BIZ);
  const o=$(k==="tasa"?"#btasa":"#breu");if(o)o.value=v;try{bizRender()}catch(e){}dirView();try{wRender();home()}catch(e){}}})}}

/* Los widgets de cada pestaña a la vista vuelven a colocarse */
try{tbSoon(50)}catch(e){}
