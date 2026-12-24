/* =====================================================================
   v48 · Lo que falló al simular cinco empresas
   1. Tipos opcionales (metal, madera, aceite, textil y voluminosos): se activan
      en el alta, en Ajustes o solos al importar un listado del gestor. Con la
      organización compartida, viajan con los ajustes compartidos (XS.ex).
   2. Alta por sector: prepara tipos, grupos, zonas y objetivo.
   3. Objetivo del mes: tras dos semanas, si se ha quedado muy corto o muy largo,
      propone otro según el ritmo real.
   4. Avisos: si nadie anota desde hace días, un solo aviso en vez de uno por
      residuo y departamento; y nunca más de tres del mismo tipo sueltos.
   5. Inicio sin recogidas: solo lo que sirve para empezar.
   (El resto de v48 está en su sitio: ritmo de recogida en 11, periodo de «Para
   dirección» en 43, QR sin compartir en 13 y 14, buscador en 01 y 03.)
   ===================================================================== */

/* ---------- 1. Tipos opcionales ---------- */
/* Pone los tipos en pantalla sin recargar */
function tonAdd(ks){const N=ks.filter(k=>T[k]&&!TON.includes(k));if(!N.length)return[];
 const ord=Object.keys(T);TON.push(...N);buildKW();TON.sort((a,b)=>ord.indexOf(a)-ord.indexOf(b));tonPinta(N);return N}
/* Y los quita, si nadie los ha anotado nunca */
function tonQuita(ks){const Q=ks.filter(k=>TON.includes(k)&&!recs.some(r=>r.tipo===k));if(!Q.length)return;Q.forEach(k=>TON.splice(TON.indexOf(k),1));if(Q.includes(R.t))R.t=TON[0];if(Q.includes(WQK.t))WQK.t=TON[0];
 $$("#cats .bt").forEach(b=>{if(Q.some(k=>T[k].n===(b.querySelector("b")||{}).textContent))b.remove()});tonPinta([])}
function tonPinta(N){ejPinta();
 seg("#rt",TON.map(k=>[k,T[k].e+" "+T[k].n]),R.t,v=>{R.t=v;$("#rre").style.display=v==="electronica"?"block":"none";if(estOn)eCalc()});
 const tile=k=>`<button type="button" role="radio" data-k="${k}" style="--c:${T[k].c}" aria-label="${esc(T[k].n)}"><span class="qti" aria-hidden="true">${T[k].e}</span><small>${esc(T[k].n.split(/ y | \(| de cocina| usad/)[0])}</small></button>`;
 $$(".qform").forEach(b=>{const q=b.querySelector(".qt");if(q){q.innerHTML=TON.map(tile).join("");qSync(b)}});
 const gt=$("#gt");if(gt)gt.innerHTML=gtOpts(gt.value);
 const cs=$("#cats");if(cs){N.forEach(id=>{const b=document.createElement("button");b.type="button";b.className="bt";b.style.setProperty("--c",T[id].c);
  b.innerHTML=`<span class="bti" aria-hidden="true">${T[id].e}</span><span><b>${esc(T[id].n)}</b><small>${esc(T[id].cont)}</small></span>`;b.onclick=()=>{q.value=T[id].n;pick(id)};cs.appendChild(b)})}}
/* Activa tipos que la organización ha empezado a usar (listado del gestor, entregas) */
function extAdd(ks){const N=tonAdd([...new Set(ks)]);if(!N.length)return N;
 /* v50 · También los habituales que el tipo de negocio había escondido (las pilas en un taller) */
 const B=N.filter(k=>!EXTRA.includes(k));if(B.length){CFG.off=CFG.off.filter(k=>!B.includes(k));S.set("ep_cfg",CFG);if(cloud()&&ORG.is_admin&&XS.neg&&XS.neg.off){XS.neg.off=XS.neg.off.filter(k=>!B.includes(k));xsSave()}}
 S.set("ep_ext",[...new Set((S.get("ep_ext",[])||[]).concat(N.filter(k=>EXTRA.includes(k))))]);misGuarda(N);extSube();return N}
/* v50 · Los que no son de la lista de la app (importados por su código LER) hay que recordarlos con su nombre */
function misGuarda(ks){const N=ks.filter(k=>LERD[k]&&LERD[k].m&&!CFG.mis.some(m=>"ler"+m.c===k));if(!N.length)return;
 CFG.mis=misFix(CFG.mis.concat(N.map(k=>({c:k.slice(3),n:T[k].n,p:LERD[k].p,o:""}))));S.set("ep_cfg",CFG)}
/* La organización compartida manda; si aún no tiene lista y quien mira es responsable, la crea */
function extSube(){if(!cloud()||!ORG.is_admin)return;const on=TON.filter(k=>EXTRA.includes(k));if(!on.length||on.every(k=>(XS.ex||[]).includes(k)))return;
 XS.ex=[...new Set((XS.ex||[]).concat(on))];XS.mis=misFix((XS.mis||[]).concat(CFG.mis));xsSave()}
{const x0=xsSync;xsSync=async function(){const r=await x0.apply(this,arguments);try{if(xsCloud()){
  if(XS.ex)tonAdd(XS.ex);else extSube()}}catch(e){}return r}}
{const g0=gImpAnadir;gImpAnadir=function(){const ks=GIMP.filter(x=>x.sel&&gImpEstado(x)!=="falta").map(x=>x.t);const r=g0.apply(this,arguments);avisaExt(extAdd(ks));return r}}
{const b=$("#gadd");if(b){const o0=b.onclick;b.onclick=function(){const n=GES.length,t=$("#gt").value,r=o0.apply(this,arguments);if(GES.length>n)avisaExt(extAdd([t]));return r}}}
function avisaExt(N){if(N.length)setTimeout(()=>toast((N.length===1?"Tipo activado para anotar: ":"Tipos activados para anotar: ")+N.map(k=>T[k].n).join(", ")),1800)}

/* ---------- 2. Alta por sector ---------- */
/* kg = kilos por persona y mes para proponer el objetivo. SUPOSICIÓN orientativa: se corrige con los datos reales (punto 3). */
const SECT={
 oficina:{n:"Oficina",ex:[],kg:3,g:null,z:null},
 hosteleria:{n:"Hotel o restaurante",ex:["aceite","textil"],kg:50,g:["Cocina","Sala y bar","Pisos","Recepción","Mantenimiento"],z:["Cocina","Comedor y bar","Plantas","Lavandería","Almacén"]},
 taller:{n:"Taller o industria",ex:["metal","madera","ler130208","ler150202","ler150110"],kg:15,g:["Producción","Mantenimiento","Almacén","Oficina"],z:["Nave","Taller","Almacén","Oficinas"]},
 tienda:{n:"Tienda o comercio",ex:["textil"],kg:15,g:["Ventas","Almacén","Administración"],z:["Tienda","Almacén","Trastienda"]},
 otro:{n:"Otra actividad",ex:[],kg:10,g:null,z:null}};
{const o0=openOnb;openOnb=function(){const r=o0.apply(this,arguments);
 OB.sec=CFG.sec;OB.sec0=CFG.sec;
 seg("#obsec",Object.keys(SECT).map(k=>[k,SECT[k].n]),OB.sec,v=>{OB.sec=v;obSector()});const f=$("#obsec button");if(f&&!OB.sec)f.tabIndex=0;return r}}
function obSector(){const s=obNeg(),E0=PRE.emp;if(!s)return;
 /* Solo se cambian las listas que nadie ha tocado */
 const fab=k=>[E0[k==="g"?"grupos":"zonas"]].concat(obListas(k).filter(Boolean)).map(a=>a.join("\n"));
 [["#obgr","g",E0.grupos],["#obz","z",E0.zonas]].forEach(([id,k,d])=>{const i=$(id);if(fab(k).includes(lines(i.value).join("\n")))i.value=(obMini()?[k==="g"?MINI.g:MINI.z]:s[k]||(obPoco()?POCO[k]:d)).join("\n")});
 const x=$("#obsech");x.textContent=s.ex.length?"También podréis anotar: "+s.ex.map(k=>T[k].n).join(", "):"Con los tipos de residuo habituales. Podéis añadir más en Ajustes."}
{const c0=obCfg;obCfg=function(){const c=c0.apply(this,arguments);if(OB.sec&&(OB.sec!==OB.sec0||(OB.neg||"")!==(CFG.neg||""))){const s=obNeg();c.sec=OB.sec;c.neg=OB.neg||"";if(s.off)c.off=[...new Set(c.off.concat(s.off))];c.ex=[...new Set((c.ex||[]).concat(s.ex))]}return c}}

/* ---------- 4. Avisos agrupados ---------- */
const PARADO=7;
function parado(){if(!recs.length)return 0;const d=Math.floor((Date.now()-recs.reduce((a,r)=>Math.max(a,r.ts),0))/DAY);return d>=PARADO?d:0}
{const a0=avList;avList=function(){let L=a0.apply(this,arguments);const d=parado(),c=avCfg();
 if(d&&(c.full||c.idle)){L=L.filter(x=>x.k!=="full"&&x.k!=="idle"&&!/^(ped|obj|an):/.test(x.id));
  L.unshift({id:"par:"+Math.floor(d/7),k:"parado",ic:xic("warn"),t:`Lleváis ${d} días sin anotar`,d:"Anotad la última recogida para retomarlo",a:{au:"anota",lb:"Anotar"}})}
 else{const dobla=(f,mk)=>{const g=L.filter(f);if(g.length>3){const i=L.indexOf(g[0]);L=L.filter(x=>!f(x));L.splice(i,0,mk(g))}};
  dobla(x=>x.k==="full"&&x.a.tipo,g=>({id:"ts:"+g.map(x=>x.id).join(),k:"full",ic:g[0].ic,t:`${g.length} recogidas atrasadas`,d:g.map(x=>x.t).join(", "),a:{au:"reco",lb:"Ver"}}));
  dobla(x=>x.k==="idle",g=>({id:"gs:"+g.map(x=>x.id).join(),k:"idle",ic:g[0].ic,t:`${g.length} ${GP.toLowerCase()} sin anotar`,d:g.map(x=>x.t).join(", "),a:{au:"res",lb:"Ver"}}))}
 return L}}
{const u0=auAct;auAct=function(a){if(a.au==="anota")return tab(1);
 if(a.au==="reco"){tab(0);const w=$('#wg>.w[data-w="reco"]');if(w)w.scrollIntoView({block:"center"});return}return u0.apply(this,arguments)}}

/* ---------- 5. Inicio sin recogidas ---------- */
ORD_WV.push("mapa","reco","reto","sedes","auto","inv","aten","meta","bins","team");
try{ordTodo();tbSoon(60)}catch(e){}
