/* distancia de Damerau-Levenshtein (transposiciones incluidas) */
function dl(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;const d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=0;j<=n;j++)d[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]}
const sing=w=>w.length>4&&/es$/.test(w)&&!/[aeiou]es$/.test(w.slice(-4))?w.slice(0,-2):w.length>3&&/s$/.test(w)?w.slice(0,-1):w;
const tol=L=>L<=3?0:L<=5?1:2;
/* Devuelve {id,k,fz} | {amb} | null */
const ZONAS0=ZONAS.slice(),CLASES0=CLASES.slice();let GL=CFG.gL,GP=cap(CFG.gP);
/* Conexión por defecto: rellena estas dos líneas para que nadie tenga que escribirla en Ajustes. */
const SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
const MATER=[[/\b(metalic[oa]s?|hierro|acero|inox|inoxidable|chapa|cobre|laton)\b/,"metal"],[/\bmadera\b/,"madera"],[/\b(tela|algodon|lana)\b/,"textil"]];
/* v48 · Un parecido solo se da por bueno si es una errata clara; si no, se pregunta antes de enseñar un destino */
const fzClaro=(r,txt)=>!r.fz||(r.d<=1&&r.k.length>=6&&norm(txt).split(" ").length<=r.k.split(" ").length);
function classify(txt){const n=norm(txt);if(!n)return null;let best=null,bl=0;
 /* v49 · También con cada palabra en singular: «cajas de zapatos» = «caja de zapatos» */
 const ns=n.split(" ").map(sing).join(" ");
 for(const [k,id] of KWX){if(k.length>bl&&(new RegExp("(^| )"+reEsc(k)+"(s|es)?( |$)").test(n)||new RegExp("(^| )"+reEsc(k.split(" ").map(sing).join(" "))+"( |$)").test(ns))){best={id,k};bl=k.length}}
 const mt=MATER.find(([re])=>re.test(n));if(best&&best.k==="caja"&&mt)best={id:mt[1],k:n};
 if(best){if(AMB[best.k])return{amb:best.k};return best}
 if(AMB[n]||AMB[sing(n)])return{amb:AMB[n]?n:sing(n)};
 /* búsqueda tolerante: compara cada palabra clave con trozos de la frase del mismo número de palabras */
 const qt=n.split(" ").map(sing);let fb=null;
 /* v48 · «tubo de hierro», «caja de madera»…: si no se conoce el objeto, cuenta el material */
 if(mt)return{id:mt[1],k:n};
 for(const [k,id] of KWX){const kt=k.split(" "),L=kt.length;if(L>qt.length)continue;const kj=kt.map(sing).join(" "),kc=kj.replace(/ /g,"");
  for(let i=0;i+L<=qt.length;i++){const w=qt.slice(i,i+L).join(" "),dd=Math.min(dl(w,kj),dl(w.replace(/ /g,""),kc)),t=tol(kc.length);
   if(dd<=t&&(!fb||dd<fb.d||(dd===fb.d&&k.length>fb.k.length)))fb={id,k,d:dd,fz:true}}}
 /* palabras unidas o separadas: "tetrabrik" ~ "tetra brik" */
 if(!fb){const qc=n.replace(/ /g,"");for(const [k,id] of KWX){const kc=k.replace(/ /g,"");if(kc.length>=5&&qc.length>=5){const dd=dl(qc,kc);if(dd<=tol(kc.length)&&(!fb||dd<fb.d))fb={id,k,d:dd,fz:true}}}}
 if(fb&&AMB[fb.k])return{amb:fb.k};return fb}

/* Registro de búsquedas no reconocidas */
let UNK=S.get("ep_unk",{});if(!UNK||typeof UNK!=="object"||Array.isArray(UNK))UNK={};
function logUnk(raw,src){const t=norm(raw);if(t.length<3||t.length>60)return;
 Object.keys(UNK).forEach(k=>{if(k!==t&&t.startsWith(k)&&Date.now()-UNK[k].last<60000&&UNK[k].n===1)delete UNK[k]});
 const e=UNK[t]||{n:0,first:Date.now(),src:src||"texto"};e.n++;e.last=Date.now();UNK[t]=e;S.set("ep_unk",UNK);if(typeof admRender==="function")admRender()}

function diagnose(d){
 const dv=DEV.find(x=>x[0]==d.tipo)||DEV[0],data=dv[2]==2;
 let dec,dest,acc,col;
 if(!d.on&&d.dano==2){dec="Reciclar";dest="Despiece y punto limpio";acc="Rescata las piezas útiles (RAM, fuente, discos) antes de entregarlo.";col="#C23A2C"}
 else if(!d.on||d.dano>0){dec="Reparar";dest="Taller de hardware";acc="Diagnostica fuente de alimentación, RAM y cables.";col="#F2C21F"}
 else if(d.edad>8){dec="Reutilizar (uso ligero o repuestos)";dest="Taller de hardware";acc="Instala un sistema ligero o despiézalo para repuestos.";col="#1F5FAF"}
 else{dec="Reutilizar o donar";dest="Aula o donación";acc="Reinstala y actualiza el sistema.";col="#2B8150"}
 const st=["Dalo de alta en el inventario (botón de abajo): queda su ficha con tipo, procedencia y fecha."];
 if(data)st.push("Borrado seguro de datos antes de cualquier otra acción (ref. NIST SP 800-88) y anótalo en la ficha.");
 else if(dv[2]==1)st.push(dv[3]);
 st.push(acc,"Salida: "+AD(dest)+(dec=="Reciclar"?" (gestor autorizado)":"")+".");
 return{dec,dest:AD(dest),st:st.map(AD),data,col}}

