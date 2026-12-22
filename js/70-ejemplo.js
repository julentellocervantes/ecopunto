/* =====================================================================
   v51 · Miradlo con un negocio como el vuestro
   La demo era una oficina con 42 recogidas al azar: ni quien lleva un bar ni quien dirige un hotel se veían en ella. Ahora
   son cuatro negocios inventados, cada uno con sus residuos, su horario y lo que le falta en la carpeta. Se eligen en la
   bienvenida, con el cubo de cada uno.
   Los datos se generan aquí, siempre iguales, y sus ids empiezan por «s»: así sabe la app que son de ejemplo. No salen del
   dispositivo y se borran al empezar con la organización de verdad.
   ===================================================================== */
SPK.add("ep_ej");
/* Cada regla es lo que se tira: residuo, kilos de un día normal, qué días se anota (de 0 a 1), hora, grupo y zona */
const NEJ={
 tienda:{t:"Tienda",d:"Una frutería con 3 personas",n:"Frutería",sec:"tienda",neg:"fruteria",g:["Equipo"],z:["Local"],meta:340,biz:{pers:3},q:"ayto",cierra:[0],falta:3,est:1,
  r:[["papel",6,.8,20,0,0],["organico",9,.9,20,0,0],["resto",3,.7,20,0,0],["envases",1.5,.45,20,0,0],["madera",24,.1,9,0,0],["vidrio",2,.06,20,0,0]]},
 bar:{t:"Bar",d:"Un bar con 9 personas",n:"Bar",sec:"hosteleria",neg:"restaurante",g:["Cocina","Sala","Barra"],z:["Cocina","Comedor","Barra","Almacén"],meta:720,biz:{pers:9},q:"ayto",cierra:[1],falta:4,
  r:[["organico",11,.97,17,0,0],["vidrio",9,.8,23,2,2],["resto",5,.85,23,1,1],["envases",2.5,.8,23,2,2],["papel",4,.6,10,0,3],["aceite",8,.1,17,0,0]]},
 hotel:{t:"Hotel",d:"Un hotel con 45 personas",n:"Hotel",sec:"hosteleria",neg:"hotel",g:["Cocina","Sala y bar","Pisos","Mantenimiento"],z:["Cocina","Comedor y bar","Plantas","Mantenimiento"],meta:2300,biz:{pers:45},q:"gestor",cierra:[],
  ges:[["organico",210],["vidrio",82]],
  r:[["organico",31,1,17,0,0],["resto",14,1,12,2,2],["vidrio",12,.8,22,1,1],["envases",7,.9,22,1,1],["papel",9,.6,11,2,2],["aceite",12,.12,17,0,0],["textil",6,.08,13,2,2],["electronica",4,.04,10,3,3]]},
 oficina:{t:"Oficina",d:"Una asesoría con 28 personas",n:"Asesoría",sec:"oficina",neg:"",g:["Dirección","Fiscal","Laboral","Informática"],z:["Planta 1","Planta 2","Cocina"],meta:170,biz:{pers:28},q:"ayto",cierra:[0,6],
  inv:[["portatil","Portátil de recepción",2.1,46,1],["portatil","Portátil de dirección",1.8,12,0],["monitor","Monitor de 24 pulgadas",4.2,12,0]],
  r:[["papel",5,.6,17,1,0],["papel",4,.5,17,2,1],["envases",1.6,.75,17,0,2],["organico",2.2,.75,17,2,2],["resto",2,.65,17,1,0],["vidrio",3,.05,12,0,2],["toner",1.4,.08,12,1,0],["electronica",5,.05,12,3,1,1]]}};

/* Setenta y cinco días de recogidas. El azar sale de una semilla fija: la demo es la misma para todos */
function ejRecs(e){let s=7,n=0,hueco=0;const R0=()=>(s=s*16807%2147483647)/2147483647,h=new Date();h.setHours(0,0,0,0);const L=[],now=Date.now();
 /* un día sin anotar, para que se vea cómo se recupera desde el cierre */
 if(e.falta)for(let i=e.falta;i<e.falta+7&&!hueco;i++){const d=new Date(h);d.setDate(d.getDate()-i);if(!e.cierra.includes(d.getDay()))hueco=i}
 for(let i=75;i>=0;i--){const d=new Date(h);d.setDate(d.getDate()-i);const cer=e.cierra.includes(d.getDay())||hueco&&i===hueco;
  for(const [t,kg,p,hr,g,z,re] of e.r){const a=R0(),b=R0(),m=R0();if(cer||a>p)continue;const f=new Date(d);f.setHours(hr,Math.floor(m*50));if(+f>now)continue;
   L.push({id:"s"+(++n),ts:+f,clase:e.g[g],zona:e.z[z],tipo:t,kg:Math.max(.1,Math.round(kg*(.75+b*.5)*10)/10),reuse:!!re&&b>.4,est:!!e.est})}}
 return L.sort((a,b)=>b.ts-a.ts)}
const ejDia=n=>isoD(new Date(Date.now()-n*DAY));
/* Entregas a un gestor inventado: una sin su documento, para que la carpeta tenga algo que completar */
const ejGes=e=>(e.ges||[]).flatMap(([t,kg],j)=>[4,11,18,25,32,46,60].map((a,i)=>({id:"s-g"+j+i,f:ejDia(a),t,kg:kg+i*7,g:"Gestor de ejemplo",n:j===0&&i===1?"":"DI-"+(120+j*30+i),o:""})));
const ejInv=e=>(e.inv||[]).map(([tipo,mod,kg,a,fin],i)=>({id:"s-i"+i,cod:"EQ-"+new Date(Date.now()-a*DAY).getFullYear()+"-"+String(i+1).padStart(3,"0"),ts:Date.now()-a*DAY,tipo,mod,ser:"",grupo:e.g[3]||e.g[0],zona:e.z[1]||e.z[0],kg,dec:DECS[1],
 bor:fin?{met:"purge",herr:"",resp:e.g[3]||"",ver:"",fecha:ejDia(a-3)}:null,sal:fin?{dest:"dona",fecha:ejDia(a-9),ent:""}:null}));

startDemo=function(k){const e=NEJ[k]||NEJ.oficina,c=defCfg("emp"),n=NEG[e.neg]||SECT[e.sec],nm=(typeof cpTr==="function"?cpTr(e.n):e.n)+" (demo)";
 SP.del("demo");SP.add({id:"demo",k:"org",n:"Demo"});SP.go("demo");
 Object.assign(c,{nombre:nm,sec:e.sec,neg:e.neg,ex:(n.ex||[]).slice(),off:(n.off||[]).slice(),grupos:e.g.slice(),zonas:e.z.slice(),dias:7-e.cierra.length});
 const aud={q:e.q};if(e.q==="ayto")aud.tasa=new Date().getFullYear();if(e.ges)aud.gs={[norm("Gestor de ejemplo")]:{a:"EJEMPLO-001",v:""}};
 S.set("ep_ej",NEJ[k]?k:"oficina");S.set("ep_cfg",c);S.set("ep_recs",ejRecs(e));S.set("ep_goal",e.meta);S.set("ep_biz",Object.assign({},BIZ0,e.biz,{aud}));S.set("ep_ges",ejGes(e));S.set("ep_inv",ejInv(e));
 S.set("ep_meta",{centro:nm,autores:""});S.set("ep_seen",1);S.set("ep_tour",1);try{sessionStorage.setItem("ep_skip","demo");sessionStorage.setItem("ep_intro","1")}catch(x){}location.reload()};

/* ---------- Los cuatro cubos: en la bienvenida y al pedir otro ejemplo ---------- */
const EJ_IC={/* el dibujo de cada uno, en la caja del cubo (de 8 a 22 en horizontal, de 17 a 32 en vertical) */
 tienda:["var(--verde)",'<path class="gl" d="M9.6 21.4 10.8 18h8.4l1.2 3.4M9.6 21.4h10.8M10.8 21.4v8.4h8.4v-8.4M13.6 29.8v-4.4h2.8v4.4"/>'],
 bar:["var(--amar)",'<path class="gl" d="M10 19.4h7.6v5.4a3 3 0 0 1-3 3h-1.6a3 3 0 0 1-3-3zM17.6 21h1a1.7 1.7 0 0 1 0 3.9h-1M9.6 30.8h8.8"/>'],
 hotel:["var(--azul)",'<path class="gl" d="M9.4 19v11.4M9.4 27.6h11.4v2.8M20.8 27.6v-1.4a2.6 2.6 0 0 0-2.6-2.6h-4.6v4M11.6 23.4v.2"/>'],
 oficina:["var(--marron)",'<path class="gl" d="M9.4 19.6h11.2v7.4H9.4zM15 27v3.4M12.4 30.6h5.2"/>']};
const ejCubo=k=>`<svg class="bin" viewBox="0 0 30 36" style="--b:${EJ_IC[k][0]}" aria-hidden="true"><rect class="tr" x="11" y="3" width="8" height="8" rx="1"/><path class="bd" d="M5 14h20l-2 19.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 7 33.5z"/>${EJ_IC[k][1]}<rect class="lid" x="3" y="8" width="24" height="5" rx="1.5"/></svg>`;
const ejCubos=()=>`<div class="ejs">${Object.keys(NEJ).map(k=>`<button type="button" class="ej ej-${k}" data-ej="${k}">${ejCubo(k)}<span><b>${NEJ[k].t}</b> <small>${NEJ[k].d}</small></span></button>`).join("")}</div>`;
{const h=$("#wejs");if(h){h.innerHTML=ejCubos();h.addEventListener("click",e=>{const b=e.target.closest("[data-ej]");if(b)startDemo(b.dataset.ej)})}}
function ejElige(){const d=xDlg("Otro negocio de ejemplo",ejCubos());d.addEventListener("click",e=>{const b=e.target.closest("[data-ej]");if(b)startDemo(b.dataset.ej)})}

/* ---------- La barra de la demo dice qué se está viendo ---------- */
{const b=$("#demob"),e=NEJ[S.get("ep_ej","")];if(b&&e&&SP.id==="demo"){b.querySelector("span").innerHTML=`<b>Ejemplo.</b> <span>${e.d}. Los datos son inventados.</span>`;$("#demox").textContent="Empezar con el nuestro";
 const o=document.createElement("button");o.type="button";o.className="lnk";o.id="demoot";o.textContent="Ver otro";o.onclick=ejElige;$("#demox").before(o)}}
