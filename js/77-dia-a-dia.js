/* =====================================================================
   v54.5 · El día a día de quien anota
   1. Varios contenedores seguidos: al guardar desde un QR, la barra de «Guardado» ofrece escanear el siguiente.
   2. El departamento, propuesto: en un móvil que aún no ha anotado, sale el que suele vaciar en esa zona.
   3. Anotar: los residuos en el mismo orden que en Inicio (lo que más usáis, delante) y los kilos habituales de un toque.
   4. La barra de «Guardado» se va al abrir otra ventana: tapaba sus botones.
   5. Últimas recogidas: tantas como quepan en la tarjeta, sin dejar media en blanco.
   ===================================================================== */

/* ---------- 1. Escanear otro ---------- */
{const e0=enfShow;enfShow=function(rec){const r=e0.apply(this,arguments),b=ENF.bar;if(!b)return r;
 const otro=rec.via==="qr"&&enfRaro(rec)===null;b.classList.toggle("conotro",otro);if(!otro)return r;
 const x=document.createElement("button");x.type="button";x.dataset.u="2";x.className="euu";x.textContent="Escanear otro";b.querySelector(".eux").before(x);
 clearTimeout(ENF.h);ENF.h=setTimeout(enfHide,12000);return r}}

/* ---------- 2. El departamento de esa zona ---------- */
/* Solo si está claro: al menos tres recogidas en la zona y tres de cada cuatro del mismo */
function grupoDe(z){const N={};let n=0;for(const r of recs)if(r.zona===z&&CLASES.includes(r.clase)){N[r.clase]=(N[r.clase]||0)+1;if(++n>=40)break}
 const m=Object.entries(N).sort((a,b)=>b[1]-a[1])[0];return n>=3&&m[1]>=n*.75?m[0]:""}
function qlGrupo(){const g=$("#qg");if(!QB||$("#ql").hidden||g.value||!QB.z)return;const c=grupoDe(QB.z);if(c)g.value=c}
{const o0=openQL;openQL=function(){const r=o0.apply(this,arguments);qlGrupo();return r}}
/* En un móvil nuevo, las recogidas llegan del servidor un momento después de abrir el QR */
{const r0=refreshViews;refreshViews=function(){const r=r0.apply(this,arguments);qlGrupo();return r}}

/* ---------- 3. Anotar, como en Inicio ---------- */
function anTipos(){const O=iniTipos();const v=$("#rt [aria-checked=true]");if($$("#rt button").map(b=>b.dataset.sg).join()===O.join()&&v&&v.dataset.sg===R.t)return;
 seg("#rt",O.map(k=>[k,T[k].e+" "+T[k].n]),R.t,v=>{R.t=v;$("#rre").style.display=v==="electronica"?"block":"none";if(estOn)eCalc()})}
function anKilos(){const w=$("#rqp");if(!w)return;const E=qEsc(R.t),e=E.join();if(w.dataset.e===e)return;w.dataset.e=e;
 w.innerHTML=E.map(v=>`<button type="button" data-rq="${v}" aria-label="${fmt(v)} kg">${fmt(v)}</button>`).join("")}
{const f=$("#rk").closest(".field"),w=document.createElement("div");w.id="rqp";w.className="qps";w.setAttribute("role","group");w.setAttribute("aria-label","Kilos habituales");f.append(w);
 w.addEventListener("click",e=>{const b=e.target.closest("[data-rq]");if(!b)return;const k=$("#rk");k.value=b.dataset.rq.replace(".",",");k.classList.remove("bad");k.removeAttribute("aria-invalid");$("#rerr").textContent="";estOn=false;vib(6)});
 for(const ev of ["click","keydown"])$("#rt").addEventListener(ev,()=>setTimeout(anKilos,0))}
/* Sin nada elegido antes en este dispositivo, el que más se recoge */
if(!S.get("ep_rt","")&&recs.length>9)R.t=iniTipos()[0];
anTipos();anKilos();
{const p0=tonPinta;tonPinta=function(){const r=p0.apply(this,arguments);anTipos();anKilos();return r}}
{const s0=rsum;rsum=function(){const r=s0.apply(this,arguments);anKilos();return r}}

/* ---------- 4. La barra no tapa la ventana que se abre ---------- */
const hayVent=()=>!!(XD||MV.o||PAL||$(VENT+",.mpdlg,.tour"));
document.addEventListener("click",()=>{const b=ENF.bar;if(!b||!b.classList.contains("on")||hayVent())return;setTimeout(()=>{if(b.classList.contains("on")&&hayVent())enfHide()},80)},true);

/* ---------- 5. Últimas recogidas, hasta llenar la tarjeta ---------- */
/* Las cinco primeras deciden el alto; las demás se añaden al colocar el tablero y se quitan antes de volver a medir */
const ulFila=r=>{const t=T[r.tipo]||T.resto,d=dondeDe(r);return`<div class="rec"><span aria-hidden="true">${t.e}</span><span>${esc(t.n)}<small>${d?`<span>${esc(d)}</span>, `:""}<span class="hace">${ago(r.ts)}</span></small></span><b>${r.est?"≈ ":""}${fmt(r.kg)} kg</b></div>`};
wLast=(l0=>function(){l0.apply(this,arguments);tbSoon(60)})(wLast);
function ulLlena(){const b=$("#w-last"),w=b&&b.closest(".w"),L=b?b.querySelectorAll(".rec"):[];if(!w||!w.getClientRects().length||L.length<5||recs.length<6)return;
 const fin=w.getBoundingClientRect().bottom-parseFloat(getComputedStyle(w).paddingBottom);
 for(let i=5;i<Math.min(12,recs.length);i++){b.insertAdjacentHTML("beforeend",ulFila(recs[i]));const x=b.lastElementChild;x.dataset.mas=1;if(x.getBoundingClientRect().bottom>fin){x.remove();break}}}
{const t0=tbLayout;tbLayout=function(id){if(id==="ini")$$("#w-last [data-mas]").forEach(x=>x.remove());const r=t0.apply(this,arguments);if(id==="ini"){ulLlena();if(tbMO)tbMO.takeRecords()}return r}}
tbSoon(60);
