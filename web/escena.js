/* EcoPunto · web: la portada y el recorrido en 3D.
   Un edificio de maqueta que se monta al cargar y, al bajar, cuenta el camino del contenedor a la carpeta:
   0 portada · 1 se anota al vaciar (el móvil lee el QR) · 2 se ve en el mapa · 3 se lo lleva el gestor (el camión y su
   albarán) · 4 se mide solo (los kilos, en fardos) · 5 y se demuestra (las hojas entran en la carpeta).
   Las piezas salen de js/piezas3d.js; MAP, T y zoneHue, de maqueta.js. Sin WebGL (o con WebGL por software) se queda
   la imagen y cada paso enseña su vídeo. */
(function(){
const sec=document.getElementById("recorrido");if(!sec||!sec.classList.contains("x3"))return;
const stick=sec.querySelector(".x3-stick"),host=sec.querySelector(".x3-gl"),chips=[...sec.querySelectorAll(".x3-chip")],rail=[...sec.querySelectorAll(".x3-rail i")],actos=[...sec.querySelectorAll(".x3-act")];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const TI="#16181A",BG=["#F2C21F","#F2C21F","#1F5FAF","#7B4A26","#2B8150",TI],FG=[TI,TI,"#fff","#fff","#fff","#fff"],N=BG.length-1;
const cl=cl3,ss=ss3,mix=mix3,back=back3;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixHex=(a,b,t)=>{const A=hex(a),B=hex(b);return"rgb("+A.map((v,i)=>Math.round(mix(v,B[i],t))).join(",")+")"};

let P=0,p=0,K=-1,scene=null,raf=0,vis=true,last=performance.now(),mx=0,my=0,MX=0,MY=0;
/* Dónde descansa cada paso: cuando su texto llega abajo del todo. Los pasos pueden medir más que la pantalla (en el móvil miden
   más, para que entre texto y texto se vea la maqueta entera), así que se mide en vez de contar pantallas */
let PASO=[0];
const mideP=()=>{const H=stick.clientHeight||innerHeight,b=sec.getBoundingClientRect().top;PASO=actos.map((a,k)=>k?a.getBoundingClientRect().bottom-b-H:0)};
/* Al volver a la portada desde más abajo, la entrada (plantas que caen, contenedores y titular) se repite */
let away=false;
const heroIn=[...sec.querySelectorAll(".x3-hero h1,.x3-hero .lead,.x3-hero .btns,.x3-hero .ticks")];
const replay=()=>{if(RM)return;heroIn.forEach(el=>{el.style.animation="none";void el.offsetWidth;el.style.animation=""});scene&&scene.replay()};
const readScroll=()=>{const y=-sec.getBoundingClientRect().top;let k=0;while(k<N-1&&y>PASO[k+1])k++;p=cl(k+(y-PASO[k])/Math.max(1,PASO[k+1]-PASO[k]),0,N);if(p>.9)away=true;else if(away&&p<.3){away=false;replay()}};

/* Lo que no es 3D: paso activo, raíl de progreso y color de fondo de respaldo */
function ui(){const k=Math.round(P);if(k!==K){K=k;sec.dataset.k=k}
 const i=Math.min(N-1,Math.floor(P)),t=ss(.3,.7,P-i);
 stick.style.setProperty("--x3bg",mixHex(BG[i],BG[i+1],t));stick.style.setProperty("--x3fg",t<.5?FG[i]:FG[i+1]);
 stick.style.setProperty("--ro",ss(.35,.8,P).toFixed(3));rail.forEach((r,j)=>r.style.setProperty("--f",cl(P-j).toFixed(3)))}

function loop(now){raf=0;const ms=now-last,dt=cl(ms/1000,0,.05);last=now;readScroll();
 P=RM?p:P+(p-P)*(1-Math.exp(-dt*6));if(Math.abs(p-P)<2e-4)P=p;
 MX+=(mx-MX)*(1-Math.exp(-dt*4));MY+=(my-MY)*(1-Math.exp(-dt*4));
 ui();if(scene)scene.draw(now/1000,dt,P,ms);
 if(vis&&!document.hidden&&(!RM||P!==p))raf=requestAnimationFrame(loop)}
const kick=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
addEventListener("scroll",()=>{readScroll();kick()},{passive:true});
document.addEventListener("visibilitychange",kick);
/* Si el navegador recupera la posición al recargar o volver atrás, la escena salta directamente a ese paso */
["load","pageshow"].forEach(t=>addEventListener(t,()=>{mide();readScroll();P=p;kick()}));
if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;if(vis)kick()}).observe(sec);
if(!RM&&matchMedia("(hover:hover) and (pointer:fine)").matches)addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(vis)kick()},{passive:true});
/* El sitio que le queda a la maqueta en cada paso: a la derecha del texto en el escritorio, encima (o, en la portada, debajo)
   en el móvil. Cambia con el idioma, la letra y la pantalla, así que se mide: [izquierda, arriba, derecha, abajo] */
const txts=actos.map(a=>a.querySelector(".x3-txt"));let LIBRE=[];
function mide(){const H=stick.clientHeight||innerHeight,W=stick.clientWidth||innerWidth,chico=W<900;mideP();
 LIBRE=txts.map((t,k)=>{const d=t.offsetLeft+t.offsetWidth,b=t.offsetTop+t.offsetHeight;
  if(!chico)return[d+(k?26:10),92,W-(k?62:14),H-(k?34:26)];
  /* en la portada del móvil la maqueta empieza donde acaba el texto y puede seguir por debajo de la pantalla: al bajar sube entera */
  return k?[10,80,W-10,Math.max(H-t.offsetHeight-34,80+Math.min(230,H*.34))]:[8,b+4,W-8,Math.max(H-6,b+4+W*.58)]});
 stick.style.setProperty("--hueco",Math.max(0,H-(txts[0].offsetTop+txts[0].offsetHeight)-44)+"px");
 sec.classList.toggle("sinp",chico&&H-(txts[0].offsetTop+txts[0].offsetHeight)-44<130);scene&&scene.resize();kick()}
if("ResizeObserver" in window){const o=new ResizeObserver(()=>{mide();readScroll()});txts.forEach(t=>o.observe(t));o.observe(stick)}else addEventListener("resize",()=>{mide();readScroll()});
mide();readScroll();P=p;kick();

const no3d=()=>{sec.classList.remove("ld");sec.classList.add("no3d");mide()};
if(typeof gl3!=="function"||!gl3()||typeof m3Lib!=="function"||typeof MAP==="undefined"){no3d();return}
sec.classList.add("ld","con3");mide();const tarda=setTimeout(()=>sec.classList.add("tarda"),1800);
Promise.all([listo3(),trae3("objetos3d","contenedores3d")]).then(([L])=>{scene=build(L,P3(L));return scene.lista()}).then(()=>{clearTimeout(tarda);sec.classList.remove("ld");sec.classList.add("on");scene.replay();kick()}).catch(e=>{console.warn(e);clearTimeout(tarda);scene=null;sec.classList.remove("con3");no3d()});

function build(L,G3){
 const lowGPU=matchMedia("(pointer:coarse)").matches,{Molde,TINTA,BLANCO}=G3;
 const R=new L.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
 R.setPixelRatio(Math.min(devicePixelRatio,lowGPU?1.6:1.75));R.outputColorSpace=L.SRGBColorSpace;R.toneMapping=L.NeutralToneMapping;R.shadowMap.enabled=true;host.appendChild(R.domElement);
 const S=new L.Scene(),cols=BG.map(c=>new L.Color(c)),bg=cols[0].clone();S.background=bg;S.fog=new L.Fog(bg,60,150);
 const cam=new L.PerspectiveCamera(30,1,.5,400);
 S.add(new L.HemisphereLight(0xffffff,0xb9b09a,2.05));
 const sun=new L.DirectionalLight(0xffffff,2.3);sun.position.set(-8,26,15);sun.castShadow=true;const sz=lowGPU?1024:2048;sun.shadow.mapSize.set(sz,sz);
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:70});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;S.add(sun,sun.target);
 const ground=new L.Mesh(new L.PlaneGeometry(400,400),new L.ShadowMaterial({opacity:.2,depthWrite:false}));ground.rotation.x=-Math.PI/2;ground.position.y=-.24;ground.receiveShadow=true;S.add(ground);
  const ST={ok:"#16A34A",soon:"#E5A00A",due:"#DC2626"},ringGeo=new L.RingGeometry(.34,.45,36),beamGeo=new L.CylinderGeometry(.05,.05,2.6,10,1,true);

 /* ---------- El edificio: tres plantas (la baja es la de ejemplo en espejo, para que no se repita) ---------- */
 const s=.25,FA=1.22,FE=3.5,WH=1;
 const mirror=pl=>({...pl,rs:pl.rs.map(r=>({...r,x:pl.W-r.x-r.w})),it:pl.it.map(b=>({...b,x:pl.W-b.x}))});
 const PL=[mirror(MAP.pl[0]),MAP.pl[1],MAP.pl[0]],bld=new L.Group();S.add(bld);const floors=[],bins=[];
 const tono=h=>"#"+new L.Color().setHSL(h/360,.5,.86).getHexString();
 PL.forEach((pl,fi)=>{const g=new L.Group();bld.add(g);floors.push(g);const X=x=>(x-pl.W/2)*s,Z=y=>(y-pl.H/2)*s,m=new Molde(.045);
  m.caja(pl.W*s+.34,.22,pl.H*s+.34,"#F4F6F2",0,-.22,0);
  pl.rs.forEach(r=>{const h=zoneHue(r.z);if(h!=null)m.caja(r.w*s-.1,.012,r.h*s-.1,tono(h),X(r.x+r.w/2),0,Z(r.y+r.h/2),{borde:false,raya:false})});
  /* Paredes: los lados de las salas unidos en tramos, con puertas en las interiores.
     Las dos fachadas que miran a la cámara se quedan bajas, como en una maqueta de arquitecto. */
  const HL=new Map(),VL=new Map(),add=(M,k,a,b)=>(M.get(k)||M.set(k,[]).get(k)).push([a,b]);
  pl.rs.forEach(r=>{add(HL,r.y,r.x,r.x+r.w);add(HL,r.y+r.h,r.x,r.x+r.w);add(VL,r.x,r.y,r.y+r.h);add(VL,r.x+r.w,r.y,r.y+r.h)});
  const emit=(M,hor)=>M.forEach((iv,k)=>{const lim=hor?pl.H:pl.W,outer=k===0||k===lim,h=k===lim?.24:WH;
   iv.sort((a,b)=>a[0]-b[0]);const mg=[];iv.forEach(([a,b])=>{const l=mg[mg.length-1];if(l&&a<=l[1]+.01)l[1]=Math.max(l[1],b);else mg.push([a,b])});
   const gaps=[];if(!outer)iv.forEach(([a,b])=>{if(b-a>=6&&b-a<=20){const c=(a+b)/2;if(!gaps.some(q=>Math.abs(q-c)<3))gaps.push(c)}});
   mg.forEach(([a,b])=>{let cur=[[a,b]];gaps.forEach(c=>{cur=cur.flatMap(([u,v])=>c-1.4>u&&c+1.4<v?[[u,c-1.4],[c+1.4,v]]:[[u,v]])});
    cur.forEach(([u,v])=>{const len=(v-u)*s,c=(u+v)/2;if(len<.05)return;
     if(hor)m.caja(len+.09,h,.09,BLANCO,X(c),0,Z(k),{t:.022});else m.caja(.09,h,len+.09,BLANCO,X(k),0,Z(c),{t:.022})})})});
  emit(HL,true);emit(VL,false);g.add(m.malla());
  pl.it.forEach(b=>{const o=copia3(L,b.t,T[b.t].c);o.position.set(X(b.x),0,Z(b.y));o.rotation.y=.1;g.add(o);
   const ring=new L.Mesh(ringGeo,new L.MeshBasicMaterial({color:ST[b.st],transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(X(b.x),.03,Z(b.y));g.add(ring);
   let beam=null;if(b.st==="due"){beam=new L.Mesh(beamGeo,new L.MeshBasicMaterial({color:ST.due,transparent:true,opacity:0,depthWrite:false}));beam.position.set(X(b.x),1.95,Z(b.y));g.add(beam)}
   bins.push({b,G:o,ring,beam,fi,ab:0,va:0,k:bins.length})})});
 const top=bins.filter(x=>x.fi===2),focus=top.find(x=>x.b.n==="C1")||top[0],alert=top.find(x=>x.b.n==="C7")||top[1],TB=.54;

 /* El móvil que lee el QR, y la luz que lo recorre */
 const mov=G3.movil(),fp=focus.G.position;mov.scale.setScalar(.4);floors[2].add(mov);
 const luzQR=new L.Group(),haz=new L.Mesh(new L.PlaneGeometry(.21,.016),new L.MeshBasicMaterial({color:"#F2C21F",toneMapped:false})),marco=new L.Mesh(new L.PlaneGeometry(.21,.21),new L.MeshBasicMaterial({color:"#F2C21F",transparent:true,opacity:.28,toneMapped:false}));
 /* cada contenedor lleva su QR en un sitio: se busca en el modelo */
 const qr=[0,.5,.35,.3];focus.G.traverse(q=>{if(q.name!=="qr")return;q.geometry.computeBoundingBox();const b=q.geometry.boundingBox;qr[0]=(b.min.x+b.max.x)/2;qr[1]=(b.min.y+b.max.y)/2;qr[2]=b.max.z+.012;qr[3]=b.max.x-b.min.x});
 marco.position.z=-.002;luzQR.add(marco,haz);luzQR.scale.setScalar(qr[3]*TB*1.12/.21);luzQR.position.set(fp.x+(qr[0]*Math.cos(.1)+qr[2]*Math.sin(.1))*TB,qr[1]*TB,fp.z+(qr[2]*Math.cos(.1)-qr[0]*Math.sin(.1))*TB);luzQR.rotation.y=.1;floors[2].add(luzQR);

 /* ---------- El gestor: la calle, el camión y lo que espera en la acera ---------- */
 const gest=new L.Group();S.add(gest);const CS=.64,ZC=2.7;
 {const m=new Molde(.04);m.caja(90,.06,3.3,"#33373C",0,-.22,ZC,{raya:false});m.caja(90,.13,.22,"#D5DAD2",0,-.22,ZC-1.75,{raya:false});m.caja(90,.13,.22,"#D5DAD2",0,-.22,ZC+1.75,{raya:false});
  for(let i=-22;i<23;i++)m.caja(.95,.01,.09,"#F4F6F2",i*1.9,-.155,ZC+1.22,{borde:false,raya:false});gest.add(m.malla({sombra:false}));gest.calle=gest.children[0]}
 const cam3=G3.camion();cam3.scale.setScalar(CS);cam3.position.set(0,-.16,ZC);gest.add(cam3);
 const cub=copia3(L,"papel",T.papel.c);cub.scale.setScalar(1.32);cam3.gancho.add(cub);
 const espera=[["envases",-3.55,.62],["vidrio",-2.55,.62],["organico",-4.55,.62]].map(([t,x,z])=>{const c=copia3(L,t,T[t].c);c.scale.setScalar(.88);c.position.set(x,-.1,z);gest.add(c);return c});
 /* lo que cae son residuos de verdad (js/objetos3d.js), cada uno en su contenedor */
 const TZ={},trozo=(t,e)=>{const o=(TZ[t]||(TZ[t]=trozo3(B3(L),CO3[t])))();o.scale.setScalar(e);return o};
 const vuelca=Array.from({length:10},()=>{const o=trozo("papel",.24);o.visible=false;gest.add(o);return o});
 const alb=G3.hoja("albaran",T.papel.c);S.add(alb);

 /* ---------- Los kilos: cada tipo de residuo, en fardos que caen y se apilan ---------- */
 const KG=[["papel",8],["organico",7],["envases",6],["vidrio",5],["resto",3],["electronica",2],["pilas",1]],chart=new L.Group();S.add(chart);const fardos=[];
 {const m=new Molde(.05);m.caja(9.1,.18,1.7,"#F4F6F2",0,-.18,0);chart.add(m.malla());
  KG.forEach(([t,n],i)=>{const q=new Molde(.04),c=T[t].c;q.caja(.94,.36,.94,c,0,0,0);[-.24,.24].forEach(x=>q.caja(.07,.37,.95,G3.osc(c,.55),x,0,0,{borde:false,raya:false}));
   for(let j=0;j<n;j++){const o=q.malla();chart.add(o);fardos.push({o,i,j,x:(i-3)*1.24,y:j*.385,g:((i*7+j*5)%9-4)*.012})}})}

 /* ---------- La carpeta: seis hojas que entran y una que falta ---------- */
 const goal=new L.Group(),carp=G3.carpeta(),HO=[["permiso","#C23A2C"],["plan","#F2C21F"],["barras","#2B8150"],["tabla","#1F5FAF"],["albaran","#5E6366"],["indice","#7B4A26"]].map(([t,c],i)=>{const h=G3.hoja(t,c,{lengua:[5-i,7]});carp.dentro.add(h);return h});
 carp.position.set(.95,0,0);goal.add(carp);goal.scale.setScalar(1.5);S.add(goal);
 const falta=G3.lamina(1.5,2.05,G3.lienzo(450,615,(x,w,h)=>{x.strokeStyle="#FF8A7A";x.lineWidth=13;x.lineCap="round";x.setLineDash([34,30]);x.strokeRect(16,16,w-32,h-32);x.setLineDash([]);x.lineWidth=20;x.beginPath();x.moveTo(w/2,h/2-52);x.lineTo(w/2,h/2+52);x.moveTo(w/2-52,h/2);x.lineTo(w/2+52,h/2);x.stroke()}),{transparent:true,side:L.DoubleSide,depthWrite:false});goal.add(falta);

 /* Residuos que caen en los contenedores de la planta de arriba */
 const parts=[],V=new L.Vector3(),Q=new L.Vector3(),fw={v:0},bajo=innerWidth<900; /* con el texto encima del edificio, salen de más abajo para no pasar por delante de las letras */
 const spawn=(o,first)=>{o.tg=Math.random()<fw.v?focus:top[Math.random()*top.length|0];const k=o.tg.b.t;if(o.k!==k){if(o.k)o.ob[o.k].visible=false;o.k=k;if(!o.ob[k])o.m.add(o.ob[k]=trozo(k,.28));o.ob[k].visible=true}o.v=0;
  o.ox=(Math.random()-.5)*1.2;o.oz=(Math.random()-.5)*1.2;o.h=bajo?1.2+Math.random()*.9:first?3+Math.random()*7:3+Math.random()*2.5;o.y=null;o.delay=first?Math.random()*2.2:Math.random()*.8};
 for(let i=0;i<(lowGPU?18:30);i++){const m=new L.Group();m.visible=false;S.add(m);
  const o={m,ob:{},sp:[Math.random()*6-3,Math.random()*6-3,Math.random()*6-3]};spawn(o,true);parts.push(o)}

 /* ---------- Cámara: qué mira en cada paso y cuánto tiene que caber en el hueco libre (w × h; en vertical, mw × mh) ---------- */
 const ENC=[{c:[0,1.35,0],az:39,el:23,w:15.2,h:9.2,mw:14.4,mh:0},
  {c:[fp.x+.26,2*FA+.34,fp.z+.2],az:27,el:40,w:2.6,h:2.3,mw:1.9,mh:1.66},
  {c:[0,3.75,0],az:39,el:27,w:15.4,h:13.6,mw:14.8,mh:12.9},
  {c:[-.5,1.7,ZC-.6],az:-26,el:18,w:9.4,h:5.9,mw:7,mh:4.7},
  {c:[0,1.5,0],az:15,el:15,w:10,h:5,mw:9.6,mh:4.4},
  {c:[1.05,2.4,0],az:9,el:7,w:8.6,h:4.9,mw:8.6,mh:4.4}];
 const cuenta=sec.querySelector('[data-at="ring"] span');let W=1,H=1,TO=[],fov=30,nHo=6,t0=performance.now()/1000;
 const encuadra=()=>{fov=W/H<.8?38:30;const tn=2*Math.tan(fov*Math.PI/360),chico=W<900;TO=ENC.map((e,k)=>{const[x0,y0,x1,y1]=LIBRE[k]||[0,0,W,H],w=chico?e.mw:e.w,h=chico?e.mh:e.h,u=Math.min((x1-x0)/w,h?(y1-y0)/h:1e9),ay=h?(y0+y1)/2:y0+e.h*u/2;
  return{c:e.c,az:e.az*Math.PI/180,el:e.el*Math.PI/180,d:H/(u*tn),ox:W/2-(x0+x1)/2,oy:H/2-ay}})};
 function resize(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;if(w!==W||h!==H){W=w;H=h;R.setSize(W,H,false)}cam.aspect=W/H;encuadra();cam.fov=fov;cam.updateProjectionMatrix()}
 resize();const ritmo=ritmo3?ritmo3(R,()=>R.setSize(W,H,false)):null;
 const anchor={c1:new L.Vector3(),c7:new L.Vector3(),doc:new L.Vector3(),bars:new L.Vector3(),ring:new L.Vector3()};
 const cae=k=>k*k,sale=(a,b)=>1-ss(a,b,PP);let PP=0;

 function draw(t,dt,P,ms){PP=P;const ti=RM?99:t-t0,vivo=RM?0:1;
  const e=ss(1.25,2,P)*(1-ss(2.12,2.5,P)),k3=ss(2.15,2.8,P),k4=ss(3.2,3.8,P),k5=ss(4.05,4.4,P);
  /* Fondo */
  const i=Math.min(N-1,Math.floor(P));bg.copy(cols[i]).lerp(cols[i+1],ss(.3,.7,P-i));S.fog.color.copy(bg);ground.material.opacity=mix(.2,.12,ss(4,5,P));
  /* Edificio: se monta al cargar, se abre por plantas, se retira para que pase el camión y se queda al fondo */
  floors.forEach((g,j)=>{g.position.y=j*mix(FA,FE,e)+(RM?0:(1-back(cl((ti-.15-j*.22)/.95)))*10);g.rotation.y=e*(j-1)*.07});
  const be=mix(mix(1,.64,k3),.4,k4)*(1-k5);bld.visible=be>.01;bld.scale.setScalar(Math.max(.001,be));bld.position.set(mix(mix(0,2.9,k3),.1,k4),0,mix(mix(0,-5,k3),-9.5,k4));bld.rotation.y=-k4*.25;
  const ro=ss(1.35,2,P)*sale(2.1,2.4);
  bins.forEach(o=>{const sc=RM?1:back(cl((ti-1-o.k*.025)/.5)),pulse=o.b.st==="due"?1+.16*Math.sin(t*5)*vivo:1;o.G.scale.setScalar(Math.max(.001,sc*TB));
   o.ab+=((o.va>0?1:0)-o.ab)*(1-Math.exp(-dt*(o.va>0?16:6)));o.va-=dt;o.G.abre(o.ab*.8);
   o.ring.visible=ro>.01;o.ring.scale.setScalar(pulse);o.ring.material.opacity=ro*.9;
   if(o.beam){o.beam.material.opacity=ro*(.32+.18*Math.sin(t*5)*vivo);o.beam.visible=ro>.01}});
  /* Paso 1: el móvil llega, lee el QR y sale la recogida apuntada (una y otra vez mientras se lee el texto) */
  {const k=ss(.45,.85,P)*sale(1.12,1.45),u=RM?3:(t*.9)%4.6,lee=u<1.5&&P<1.4;mov.visible=k>.001;mov.position.set(fp.x+.56+(1-k)*2.4,.44+(1-k)*1.6+Math.sin(t*1.3)*.012*vivo,fp.z+.5+(1-k)*1.4);mov.rotation.set(-.3,.42+(1-k)*1.6,.05);mov.leido(!lee);
   luzQR.visible=k>.95&&lee;if(luzQR.visible)haz.position.y=.095*Math.cos(u*6.3)}
  /* Paso 3: entra el camión, vuelca el contenedor y se va dejando su albarán */
  gest.visible=P>2.18&&P<3.7;if(gest.visible){const a=cl((P-2.36)/.48),b=cl((P-3.1)/.62),x=-24*Math.pow(1-a,2.2)+25*Math.pow(b,1.9),gr=ss(2.72,2.86,P)*sale(3.06,3.14),u=(t*.19)%1,v=RM?.62:ss(.04,.34,u)*(1-ss(.58,.9,u)),z=v*gr;
   cam3.visible=a>.02;cam3.position.x=x;cam3.ir(x/CS);cam3.brazo(z);cam3.luz.visible=RM||Math.sin(t*9)>-.2;cub.position.z=-x/CS;cub.abre(ss(.5,.85,z)*.62);
   gest.calle.scale.x=Math.max(.001,ss(2.2,2.55,P)*sale(3.34,3.66));espera.forEach((c,j)=>c.scale.setScalar(Math.max(.001,.88*back(cl((P-2.4-j*.05)/.25))*sale(3.2,3.42))));cub.scale.setScalar(Math.max(.001,1.32*back(cl((P-2.4)/.25))*sale(3.2,3.42)));
   cam3.updateWorldMatrix(true,true);cub.getWorldPosition(V);
   vuelca.forEach((o,j)=>{const w=((u-.36-j*.016)/.13);o.visible=!RM&&gr>.9&&w>0&&w<1;if(o.visible){o.position.set(-2.02+(j%4)*.07-w*.02,1.72-cae(w)*.95,ZC+((j*5)%7-3)*.12);o.rotation.set(w*4+j,j,w*3)}})}
  {const k=back(cl((P-2.8)/.17),1.2),f=ss(3.12,3.5,P),a=TO[3].az;alb.visible=k>.001&&f<.999;if(alb.visible){alb.scale.setScalar(Math.max(.001,.95*k));alb.position.set(mix(1.1,1.75,k),mix(1.2,3.0,k)+f*7+Math.sin(t*1.4)*.05*vivo,ZC-.4);alb.rotation.set(0,a+(1-k)*4+Math.sin(t*.8)*.1*vivo+f*2,-.06)}}
  /* Paso 4: caen los fardos */
  {const v=ss(3.25,3.5,P)*(1-k5);chart.visible=v>.001;if(chart.visible){chart.scale.setScalar(Math.max(.001,v));fardos.forEach(o=>{const k=cl((P-3.42-o.i*.018-o.j*.045)/.17);o.o.visible=k>0;o.o.position.set(o.x,o.y+(1-cae(k))*6.5,0);o.o.rotation.set(0,o.g+(1-k)*1.4,(1-k)*.5);})}}
  /* Paso 5: la carpeta sube, se abre y las hojas entran una detrás de otra */
  {const k=back(cl((P-4.12)/.34),1.1);goal.visible=k>.001;if(goal.visible){goal.position.set(0,mix(-5,2.35,k)+Math.sin(t*.9)*.05*vivo,0);goal.rotation.y=(1-k)*-1.6+Math.sin(t*.5)*.05*vivo;carp.abre(ss(4.34,4.6,P));
   HO.forEach((h,j)=>{const q=ss(4.44+j*.062,4.62+j*.062,P),r=1-q,l=j%2?-1:1;h.visible=q>.001;h.position.set(l*r*4.6,r*3.4*(1+.3*Math.sin(q*Math.PI)),.045*j+r*3.2);h.rotation.set(r*1.3,l*r*2.2,l*r*.9)});
   const f=ss(4.84,4.98,P);falta.visible=f>.001;falta.scale.setScalar(Math.max(.001,.86*f));falta.position.set(2.82,.02+Math.sin(t*1.5+1)*.05*vivo,.35);falta.rotation.y=-.32+Math.sin(t*.7)*.12*vivo;
    const n=HO.reduce((s,_,j)=>s+(P>4.6+j*.062?1:0),0);if(cuenta&&n!==nHo){nHo=n;cuenta.textContent=n+"/7"}}}
  /* Residuos */
  S.updateMatrixWorld();fw.v=1-cl(Math.abs(P-1)*1.6);const pv=RM?0:1-ss(1.9,2.2,P),started=ti>1.6;
  parts.forEach(o=>{if(!started||pv<.01){o.m.visible=false;return}if(o.delay>0){o.delay-=dt;o.m.visible=false;return}
   o.tg.G.getWorldPosition(V);const ty=V.y+.36;if(o.y===null)o.y=ty+o.h;
   o.v+=8*dt;o.y-=o.v*dt;if(o.y-ty<1.5)o.tg.va=.28;if(o.y<=ty){spawn(o,false);o.m.visible=false;return}
   const f=cl((o.y-ty-.3)/3);o.m.position.set(V.x+o.ox*f*f,o.y,V.z+o.oz*f*f);o.m.rotation.x+=o.sp[0]*dt;o.m.rotation.y+=o.sp[1]*dt;o.m.rotation.z+=o.sp[2]*dt;
   o.m.scale.setScalar(pv);o.m.visible=true});
  /* Cámara: gira y se acerca de una toma a la siguiente, y se queda quieta cerca de cada una */
  const k=Math.min(N-1,Math.floor(P)),u=P-k,tt=ss(.12,.88,u),A=TO[k],B=TO[k+1],sway=RM?0:Math.sin(t*.13)*.24*(1-ss(0,.6,P))+Math.sin(t*.09)*.05;
  const az=mix(A.az,B.az,tt)+sway+MX*.22,el=mix(A.el,B.el,tt)+MY*.1,d=Math.exp(mix(Math.log(A.d),Math.log(B.d),tt)),ot=W<900&&k===0?ss(0,.62,u):tt;
  Q.set(mix(A.c[0],B.c[0],tt),mix(A.c[1],B.c[1],tt),mix(A.c[2],B.c[2],tt));cam.position.set(Q.x+Math.sin(az)*Math.cos(el)*d,Q.y+Math.sin(el)*d,Q.z+Math.cos(az)*Math.cos(el)*d);cam.lookAt(Q);
  S.fog.near=d+18;S.fog.far=d+95;cam.setViewOffset(W,H,mix(A.ox,B.ox,tt),mix(A.oy,B.oy,ot),W,H);cam.updateMatrixWorld();if(ritmo&&ms>0&&P===p)ritmo(ms);R.render(S,cam);
  /* Fichas HTML pegadas a la maqueta */
  focus.G.getWorldPosition(anchor.c1).y+=.8;alert.G.getWorldPosition(anchor.c7).y+=.8;anchor.doc.copy(alb.position);anchor.doc.y+=1.1;anchor.bars.set(-3.72,3.5,0);
  carp.tapa.updateWorldMatrix(true,false);anchor.ring.set(.95,.1,.05).applyMatrix4(carp.tapa.matrixWorld);
  chips.forEach(c=>{const a=+c.dataset.a,op=(1-cl((Math.abs(P-a)-.12)/.33))*(a===3?ss(2.88,2.97,P):1);c.style.opacity=op.toFixed(3);if(op<=0)return;
   V.copy(anchor[c.dataset.at]).project(cam);const hw=(c.offsetWidth||200)/2+10,x=cl((V.x*.5+.5)*W,hw,W-hw),ring=c.dataset.at==="ring",y=Math.max((-V.y*.5+.5)*H,ring?0:c.offsetHeight+(W<900?82:100));
   c.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,${ring?-50:-100}%) scale(${(.9+.1*op).toFixed(3)})`})}
 return{draw,resize,lista:()=>R.compileAsync(S,cam),replay:()=>{t0=performance.now()/1000}}}
})();
