/* =====================================================================
   v58.2 · El edificio, a la vista
   El mapa estaba al final de Inicio y dentro de «Más», y en el modo pantalla era el sexto dato: tardaba más de un minuto en salir,
   en pequeño, y sin contenedores colocados no salía nunca. Ahora:
   - Modo pantalla: el edificio a toda la tele, nada más abrirlo y cada dos datos (js/81-tele.js y js/16-mapa.js).
   - Inicio: una tarjeta de lado a lado, con la maqueta y lo que toca vaciar (wMapa, en js/16-mapa.js).
   - Menú: «Mapa», en la barra lateral y el primero en «Más».
   - Quien no lo tiene lo monta de un toque: una sala por zona, con sus contenedores dentro. Está aquí.
   ===================================================================== */

/* ---------- El mapa que sale de vuestras zonas ----------
   Las zonas que se llaman como una planta («Planta 1», «Sótano») son plantas; las demás, salas de la primera. No es el plano de verdad:
   es un punto de partida, y todo se mueve en Editar */
const EDP=/^(planta|piso|s[oó]tano|semis[oó]tano|entresuelo|[aá]tico|altillo|\d+\s*[ªa.º]?\s*planta)(\s|$)/i;
function mpZonas(){const Z=ZONAS.filter(Boolean).slice(0,60);if(!Z.length)return[];
 const W=40,H=24,pl=Z.filter(z=>EDP.test(z)).slice(0,MPMAXF),sa=Z.filter(z=>!pl.includes(z)),sala=(n,x,y,w,h,z)=>({id:mpId(),n,x,y,w,h,z:z||"",g:"",za:!!z});
 /* salas a los dos lados de un pasillo; hasta tres, una al lado de otra */
 const reparte=(L,x0,y0,w,h)=>{const n=L.length;if(n<4)return L.map((z,i)=>{const a=Math.round(w*i/n),b=Math.round(w*(i+1)/n);return sala(z,x0+a,y0,b-a,h,z)});
  const f=Math.ceil(n/2),pa=4,h1=Math.floor((h-pa)/2),fila=(M,y,k)=>M.map((z,i)=>{const a=Math.round(w*i/M.length),b=Math.round(w*(i+1)/M.length);return sala(z,x0+a,y,b-a,k,z)});
  return fila(L.slice(0,f),y0,h1).concat(sala("Pasillo",x0,y0+h1,w,pa),fila(L.slice(f),y0+h1+pa,h-pa-h1))};
 const P=(pl.length?pl:[""]).map((z,i)=>{const L=i?[]:sa;return{id:mpId(),n:z||"Planta baja",W,H,bg:"",bo:.35,it:[],rs:z&&!L.length?[sala(z,0,0,W,H,z)]:z?[sala(z,0,0,W,10,z),...reparte(L,0,10,W,14)]:reparte(L,0,0,W,H)}});
 /* cada contenedor, en su zona: en filas centradas, sin tocar las paredes */
 const B=new Map();CFG.bins.forEach(b=>{if(T[b.t])(B.get(b.z)||B.set(b.z,[]).get(b.z)).push(b)});
 P.forEach(p=>p.rs.forEach(r=>{const L=r.z&&B.get(r.z)||[],cab=Math.max(1,Math.floor((r.w-1)/3)),fil=Math.ceil(L.length/cab);
  L.forEach((b,i)=>{const f=Math.floor(i/cab),n=Math.min(cab,L.length-f*cab),px=r.x+r.w/2+(i%cab-(n-1)/2)*3,py=r.y+r.h/2+(f-(fil-1)/2)*Math.min(3,(r.h-2)/fil)+(fil===1?Math.min(1.5,r.h/8):0);
   p.it.push({id:mpId(),x:Math.round(px*2)/2,y:Math.round(py*2)/2,t:b.t,n:b.n,z:b.z,l:b.l||30,k:b.k||0,e:0})})}));
 return P}
function mpMonta(){if(!mpCan()||MAP.pl.length)return;MAP.pl=mpFix({v:1,pl:mpZonas()}).pl;mapSave();vib([10,30,10]);
 if(MPO){MPO.f=0;MPO.sel=null;MPO.edit=false;MPO.v3=m3Ok();MPO.m3new=true;mpDraw()}else mapOpen(0);
 toast("Mapa montado con vuestras zonas. Para cambiarlo, toca «Editar»")}

/* ---------- En el menú ---------- */
$$(".nv [data-mapa]").forEach(b=>b.onclick=()=>{vib(8);mapOpen(WMF)});
{const t0=mvTiles;mvTiles=function(){const L=t0.apply(this,arguments),i=L.findIndex(x=>x[0]==="map");if(i>0)L.unshift(L.splice(i,1)[0]);return L}}

/* Las zonas cambian en Ajustes: el mapa que se propone en Inicio, también */
{const c0=closeCfg;closeCfg=function(){const r=c0.apply(this,arguments);try{equipoUI();if(!MAP.pl.length)wMapa()}catch(e){}return r}}
try{equipoUI();wMapa()}catch(e){}
