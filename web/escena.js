/* EcoPunto · web: la portada y el recorrido en 3D.
   Un edificio de maqueta (las mismas salas y contenedores de ejemplo que la maqueta de más abajo)
   que se monta al cargar y, al bajar, cuenta el camino del contenedor al informe:
   0 portada · 1 se anota al vaciar · 2 se ve en el mapa · 3 se mide solo · 4 y se demuestra.
   Usa el three.js de la app (vendor/three-ep.min.js) con m3Lib(), y MAP, T y zoneHue de maqueta.js.
   Sin WebGL (o con WebGL por software) se queda la captura y cada paso enseña su vídeo o imagen. */
(function(){
const sec=document.getElementById("recorrido");if(!sec||!sec.classList.contains("x3"))return;
const stick=sec.querySelector(".x3-stick"),host=sec.querySelector(".x3-gl"),chips=[...sec.querySelectorAll(".x3-chip")],rail=[...sec.querySelectorAll(".x3-rail i")];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const BG=["#F2C21F","#F2C21F","#1F5FAF","#2B8150","#16181A"],FG=["#16181A","#16181A","#fff","#fff","#fff"];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const back=t=>{if(t<=0)return 0;if(t>=1)return 1;const c=1.5;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixHex=(a,b,t)=>{const A=hex(a),B=hex(b);return"rgb("+A.map((v,i)=>Math.round(mix(v,B[i],t))).join(",")+")"};

let P=0,p=0,K=-1,scene=null,raf=0,vis=true,last=performance.now(),mx=0,my=0,MX=0,MY=0;
const unit=()=>stick.clientHeight||innerHeight;
/* Al volver a la portada desde más abajo, la entrada (plantas que caen, contenedores y titular) se repite */
let away=false;
const heroIn=[...sec.querySelectorAll(".x3-hero h1,.x3-hero .lead,.x3-hero .btns,.x3-hero .ticks")];
const replay=()=>{if(RM)return;heroIn.forEach(el=>{el.style.animation="none";void el.offsetWidth;el.style.animation=""});scene&&scene.replay()};
const readScroll=()=>{p=cl(-sec.getBoundingClientRect().top/unit(),0,4);if(p>.9)away=true;else if(away&&p<.3){away=false;replay()}};

/* Lo que no es 3D: paso activo, raíl de progreso y color de fondo de respaldo */
function ui(){const k=Math.round(P);if(k!==K){K=k;sec.dataset.k=k}
 const i=Math.min(3,Math.floor(P)),t=ss(.3,.7,P-i);
 stick.style.setProperty("--x3bg",mixHex(BG[i],BG[i+1],t));stick.style.setProperty("--x3fg",t<.5?FG[i]:FG[i+1]);
 stick.style.setProperty("--ro",ss(.35,.8,P).toFixed(3));rail.forEach((r,j)=>r.style.setProperty("--f",cl(P-j).toFixed(3)))}

function loop(now){raf=0;const dt=cl((now-last)/1000,0,.05);last=now;readScroll();
 P=RM?p:P+(p-P)*(1-Math.exp(-dt*6));if(Math.abs(p-P)<2e-4)P=p;
 MX+=(mx-MX)*(1-Math.exp(-dt*4));MY+=(my-MY)*(1-Math.exp(-dt*4));
 ui();if(scene)scene.draw(now/1000,dt,P);
 if(vis&&!document.hidden&&(!RM||P!==p))raf=requestAnimationFrame(loop)}
const kick=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
addEventListener("scroll",()=>{readScroll();kick()},{passive:true});
addEventListener("resize",()=>{readScroll();scene&&scene.resize();kick()});
document.addEventListener("visibilitychange",kick);
/* Si el navegador recupera la posición al recargar o volver atrás, la escena salta directamente a ese paso */
["load","pageshow"].forEach(t=>addEventListener(t,()=>{readScroll();P=p;kick()}));
if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)kick()}).observe(sec);
if(!RM&&matchMedia("(hover:hover) and (pointer:fine)").matches)addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(vis)kick()},{passive:true});
readScroll();P=p;kick();
/* La maqueta va debajo del texto en el móvil y a su derecha en el escritorio: el sitio que le queda cambia con el idioma,
   la letra y la pantalla, así que se mide. Si en el móvil no cabe algo que se entienda, la portada va sin ella antes que tapar el texto. */
const txt=sec.querySelector(".x3-hero .x3-txt");let BT=0,DT=0;
const mide=()=>{const pie=()=>txt.offsetTop+txt.offsetHeight;sec.classList.remove("hay3");BT=pie();DT=txt.offsetLeft+txt.offsetWidth;const h=stick.clientHeight-BT-44,sin=innerWidth<900&&h<130;stick.style.setProperty("--hueco",Math.max(0,h)+"px");
 sec.classList.toggle("sinp",sin);if(sin&&h>40){sec.classList.add("hay3");BT=pie()}kick()};
mide();if("ResizeObserver" in window){const o=new ResizeObserver(mide);o.observe(txt);o.observe(stick)}

/* ¿Hay tarjeta gráfica de verdad? */
const gl=(()=>{try{const c=document.createElement("canvas"),g=c.getContext("webgl2")||c.getContext("webgl");if(!g)return false;
 const d=g.getExtension("WEBGL_debug_renderer_info"),n=String(d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):"");const l=g.getExtension("WEBGL_lose_context");l&&l.loseContext();
 return!/swiftshader|llvmpipe|softpipe|software/i.test(n)}catch(e){return false}})();
const no3d=()=>{sec.classList.remove("ld");sec.classList.add("no3d")};
if(!gl||typeof m3Lib!=="function"||typeof MAP==="undefined"){no3d();return}
sec.classList.add("ld");
m3Lib().then(L=>{scene=build(L);sec.classList.remove("ld");sec.classList.add("on");kick()}).catch(e=>{console.warn(e);no3d()});

function qrTex(L){const c=document.createElement("canvas"),u=5,o=10;c.width=c.height=125;const x=c.getContext("2d");
 x.fillStyle="#fff";x.fillRect(0,0,125,125);x.fillStyle="#16181A";let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
 const fin=(a,b)=>{x.fillStyle="#16181A";x.fillRect(o+a*u,o+b*u,7*u,7*u);x.fillStyle="#fff";x.fillRect(o+(a+1)*u,o+(b+1)*u,5*u,5*u);x.fillStyle="#16181A";x.fillRect(o+(a+2)*u,o+(b+2)*u,3*u,3*u)};
 for(let i=0;i<21;i++)for(let j=0;j<21;j++){if((i<8&&j<8)||(i>12&&j<8)||(i<8&&j>12))continue;if(r()<.5)x.fillRect(o+i*u,o+j*u,u,u)}
 fin(0,0);fin(14,0);fin(0,14);const t=new L.CanvasTexture(c);t.colorSpace=L.SRGBColorSpace;return t}

function build(L){
 const mobile=()=>host.clientWidth<900,lowGPU=matchMedia("(pointer:coarse)").matches;
 const R=new L.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
 R.setPixelRatio(Math.min(devicePixelRatio,lowGPU?1.5:1.75));R.outputColorSpace=L.SRGBColorSpace;R.toneMapping=L.NeutralToneMapping;
 R.shadowMap.enabled=true;host.appendChild(R.domElement);
 const S=new L.Scene(),cols=BG.map(c=>new L.Color(c)),bg=cols[0].clone();S.background=bg;S.fog=new L.Fog(bg,44,95);
 const cam=new L.PerspectiveCamera(30,1,.1,300);
 S.add(new L.HemisphereLight(0xffffff,0x9a8f70,1.25));
 const sun=new L.DirectionalLight(0xffffff,2.1);sun.position.set(9,24,13);sun.castShadow=true;const sz=lowGPU?1024:2048;sun.shadow.mapSize.set(sz,sz);
 Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:70});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;S.add(sun);
 const ground=new L.Mesh(new L.PlaneGeometry(300,300),new L.ShadowMaterial({opacity:.2}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;S.add(ground);

 const MT={white:new L.MeshStandardMaterial({color:0xffffff,roughness:.8}),slab:new L.MeshStandardMaterial({color:0xF4F6F2,roughness:.9}),
  edge:new L.LineBasicMaterial({color:0x16181A,transparent:true,opacity:.78})};
 const box=(w,h,d,mat,x,y,z,par,edges=true)=>{const g=new L.BoxGeometry(w,h,d),m=new L.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);
  if(edges)m.add(new L.LineSegments(new L.EdgesGeometry(g),MT.edge));return m};
 const typeMat={},lidMat={};Object.keys(T).forEach(k=>{typeMat[k]=new L.MeshStandardMaterial({color:T[k].c,roughness:.5});lidMat[k]=new L.MeshStandardMaterial({color:new L.Color(T[k].c).multiplyScalar(.62),roughness:.5})});
 const ST={ok:"#16A34A",soon:"#E5A00A",due:"#DC2626"},zoneMat={};
 const qrMat=new L.MeshBasicMaterial({map:qrTex(L)}),ringGeo=new L.RingGeometry(.3,.4,40),beamGeo=new L.CylinderGeometry(.05,.05,2.6,12,1,true);

 /* El edificio: tres plantas (la baja es la planta de ejemplo en espejo, para que no se repita) */
 const s=.25,FA=1.22,FE=3.5,WH=1;
 const mirror=pl=>({...pl,rs:pl.rs.map(r=>({...r,x:pl.W-r.x-r.w})),it:pl.it.map(b=>({...b,x:pl.W-b.x}))});
 const PL=[mirror(MAP.pl[0]),MAP.pl[1],MAP.pl[0]];
 const bld=new L.Group();S.add(bld);const floors=[],bins=[];
 PL.forEach((pl,fi)=>{const g=new L.Group();bld.add(g);floors.push(g);
  const X=x=>(x-pl.W/2)*s,Z=y=>(y-pl.H/2)*s;
  box(pl.W*s+.34,.22,pl.H*s+.34,MT.slab,0,-.11,0,g);
  pl.rs.forEach(r=>{const h=zoneHue(r.z);if(h==null)return;const mat=zoneMat[h]||(zoneMat[h]=new L.MeshStandardMaterial({color:new L.Color().setHSL(h/360,.5,.84),roughness:.95}));
   const m=new L.Mesh(new L.PlaneGeometry(r.w*s-.1,r.h*s-.1),mat);m.rotation.x=-Math.PI/2;m.position.set(X(r.x+r.w/2),.004,Z(r.y+r.h/2));m.receiveShadow=true;g.add(m)});
  /* Paredes: los lados de las salas unidos en tramos, con puertas en las interiores.
     Las dos fachadas que miran a la cámara se quedan bajas, como en una maqueta de arquitecto. */
  const HL=new Map(),VL=new Map(),add=(M,k,a,b)=>(M.get(k)||M.set(k,[]).get(k)).push([a,b]);
  pl.rs.forEach(r=>{add(HL,r.y,r.x,r.x+r.w);add(HL,r.y+r.h,r.x,r.x+r.w);add(VL,r.x,r.y,r.y+r.h);add(VL,r.x+r.w,r.y,r.y+r.h)});
  const emit=(M,hor)=>M.forEach((iv,k)=>{const lim=hor?pl.H:pl.W,outer=k===0||k===lim,h=k===lim?.24:WH;
   iv.sort((a,b)=>a[0]-b[0]);const mg=[];iv.forEach(([a,b])=>{const l=mg[mg.length-1];if(l&&a<=l[1]+.01)l[1]=Math.max(l[1],b);else mg.push([a,b])});
   const gaps=[];if(!outer)iv.forEach(([a,b])=>{if(b-a>=6&&b-a<=20){const c=(a+b)/2;if(!gaps.some(q=>Math.abs(q-c)<3))gaps.push(c)}});
   mg.forEach(([a,b])=>{let cur=[[a,b]];gaps.forEach(c=>{cur=cur.flatMap(([u,v])=>c-1.4>u&&c+1.4<v?[[u,c-1.4],[c+1.4,v]]:[[u,v]])});
    cur.forEach(([u,v])=>{const len=(v-u)*s,m=(u+v)/2;if(len<.05)return;
     if(hor)box(len+.09,h,.09,MT.white,X(m),h/2,Z(k),g);else box(.09,h,len+.09,MT.white,X(k),h/2,Z(m),g)})})});
  emit(HL,true);emit(VL,false);
  pl.it.forEach(b=>{const G=new L.Group();G.position.set(X(b.x),0,Z(b.y));g.add(G);
   box(.36,.48,.36,typeMat[b.t],0,.24,0,G);const lid=box(.42,.07,.42,lidMat[b.t],0,.515,0,G);
   const q=new L.Mesh(new L.PlaneGeometry(.2,.2),qrMat);q.position.set(0,.27,.181);G.add(q);
   const ring=new L.Mesh(ringGeo,new L.MeshBasicMaterial({color:ST[b.st],transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.02;G.add(ring);
   let beam=null;if(b.st==="due"){beam=new L.Mesh(beamGeo,new L.MeshBasicMaterial({color:ST.due,transparent:true,opacity:0,depthWrite:false}));beam.position.y=1.9;G.add(beam)}
   bins.push({b,G,lid,ring,beam,fi,bump:0,k:bins.length})})});
 const top=bins.filter(x=>x.fi===2),focus=top.find(x=>x.b.n==="C1")||top[0],alert=top.find(x=>x.b.n==="C7")||top[1];

 /* Kilos por tipo: el gráfico de barras que sale del edificio */
 const KG=[["papel",3.4],["organico",2.9],["envases",2.5],["vidrio",2],["resto",1.4],["electronica",.9],["pilas",.4]];
 const chart=new L.Group();chart.position.set(2.3,0,1.4);S.add(chart);
 const plinth=box(9.4,.14,2,MT.slab,0,.07,0,chart);
 const bars=KG.map(([t,h],i)=>{const G=new L.Group();G.position.set((i-3)*1.25,.14,0);chart.add(G);box(.86,1,.86,typeMat[t],0,.5,0,G);return{G,h}});

 /* La carpeta de auditoría: un anillo que se llena hasta 6 de 7 */
 const goal=new L.Group();goal.position.set(2.5,6.3,-2.6);S.add(goal);
 goal.add(new L.Mesh(new L.TorusGeometry(2.05,.09,12,160),new L.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.2})));
 const arcMat=new L.MeshStandardMaterial({color:"#F2C21F",emissive:"#F2C21F",emissiveIntensity:.35,roughness:.4});
 const arc=new L.Mesh(new L.TorusGeometry(2.05,.2,16,160,.001),arcMat);arc.rotation.z=Math.PI/2;arc.scale.x=-1;goal.add(arc);let arcV=0;
 const setArc=v=>{if(Math.abs(v-arcV)<.004)return;arcV=v;arc.geometry.dispose();arc.geometry=new L.TorusGeometry(2.05,.2,16,160,Math.max(.001,v*Math.PI*2))};

 /* Residuos que caen en los contenedores de la planta de arriba */
 const pg=new L.BoxGeometry(.15,.15,.05),parts=[],V=new L.Vector3(),fw={v:0};
 const spawn=(o,first)=>{o.tg=Math.random()<fw.v?focus:top[Math.random()*top.length|0];o.m.material=typeMat[o.tg.b.t];o.v=0;
  o.ox=(Math.random()-.5)*1.2;o.oz=(Math.random()-.5)*1.2;o.h=first?3+Math.random()*7:3+Math.random()*2.5;o.y=null;o.delay=first?Math.random()*2.2:Math.random()*.8};
 for(let i=0;i<(lowGPU?26:40);i++){const m=new L.Mesh(pg,typeMat.papel);m.castShadow=true;m.visible=false;S.add(m);
  const o={m,sp:[Math.random()*6-3,Math.random()*6-3,Math.random()*6-3]};spawn(o,true);parts.push(o)}

 /* Cámara: una toma por paso; entre pasos se interpola (y se queda quieta cerca de cada uno) */
 const fpos=()=>{const g=focus.G.position;return[g.x,2*FA,g.z]},[fx,fy,fz]=fpos();
 const KF=[[[14,10.5,17.5],[0,1.7,0]],[[fx+2.6,fy+5.6,fz+5.2],[fx+.4,fy+.3,fz]],[[17,15.5,21],[0,4.4,0]],[[5,8.2,22.5],[3.4,2.2,-1]],[[0,6.2,24],[3.2,3.9,-1.6]]];
 const cp=new L.Vector3(),ct=new L.Vector3(),a0=new L.Vector3(),a1=new L.Vector3(),b0=new L.Vector3(),b1=new L.Vector3();
 let W=1,H=1,t0=performance.now()/1000;
 function resize(){W=host.clientWidth||innerWidth;H=host.clientHeight||innerHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=W/H<.8?40:30;cam.updateProjectionMatrix()}
 resize();
 const anchor={c1:new L.Vector3(),c7:new L.Vector3(),bars:new L.Vector3(),ring:new L.Vector3()};

 function draw(t,dt,P){
  const ti=RM?99:t-t0,e=ss(1.25,2,P),k3=ss(2.15,3,P),k4=ss(3.2,4,P);
  /* Fondo */
  const i=Math.min(3,Math.floor(P));bg.copy(cols[i]).lerp(cols[i+1],ss(.3,.7,P-i));S.fog.color.copy(bg);ground.material.opacity=mix(.2,.1,k4);
  /* Edificio: se monta al cargar, se abre por plantas y se hace pequeño para dejar sitio al gráfico */
  floors.forEach((g,j)=>{g.position.y=j*mix(FA,FE,e)+(RM?0:(1-back(cl((ti-.15-j*.22)/.95)))*10);g.rotation.y=e*(j-1)*.07*(1-k3)});
  bld.scale.setScalar(mix(1,.4,k3));bld.position.set(mix(0,8.6,k3),0,mix(0,-8.5,k3));bld.rotation.y=-k3*.25;
  const ro=ss(1.35,2,P);
  bins.forEach(o=>{const sc=RM?1:back(cl((ti-1-o.k*.025)/.5));o.G.scale.setScalar(Math.max(.001,sc));
   o.bump=Math.max(0,o.bump-dt*5);o.lid.position.y=.515+o.bump*.07;
   const pulse=o.b.st==="due"?1+.18*Math.sin(t*5):1;o.ring.scale.setScalar(pulse);o.ring.material.opacity=ro*.9;
   if(o.beam){o.beam.material.opacity=ro*(1-k3)*(.32+.18*Math.sin(t*5));o.beam.visible=o.beam.material.opacity>.01}});
  /* Gráfico y anillo */
  chart.visible=k3>.001;plinth.scale.x=Math.max(.001,k3);
  bars.forEach((b,j)=>b.G.scale.set(1,Math.max(.001,b.h*ss(2.3+j*.08,2.9+j*.08,P)),1));
  goal.visible=k4>.001;goal.scale.setScalar(Math.max(.001,back(k4)));setArc(6/7*ss(3.4,4,P));goal.rotation.y=-.18+Math.sin(t*.6)*.08*(RM?0:1);
  /* Residuos */
  S.updateMatrixWorld();fw.v=1-cl(Math.abs(P-1)*1.6);const pv=RM?0:1-ss(2,2.6,P),started=ti>1.6;
  parts.forEach(o=>{if(!started||pv<.01){o.m.visible=false;return}if(o.delay>0){o.delay-=dt;o.m.visible=false;return}
   o.tg.G.getWorldPosition(V);const ty=V.y+.55;if(o.y===null)o.y=ty+o.h;
   o.v+=8*dt;o.y-=o.v*dt;if(o.y<=ty){o.tg.bump=1;spawn(o,false);o.m.visible=false;return}
   const f=cl((o.y-ty)/3);o.m.position.set(V.x+o.ox*f*f,o.y,V.z+o.oz*f*f);o.m.rotation.x+=o.sp[0]*dt;o.m.rotation.y+=o.sp[1]*dt;o.m.rotation.z+=o.sp[2]*dt;
   o.m.scale.setScalar(pv);o.m.visible=true});
  /* Cámara */
  const k=Math.min(3,Math.floor(P)),tt=ss(.12,.88,P-k);
  a0.fromArray(KF[k][0]);a1.fromArray(KF[k+1][0]);b0.fromArray(KF[k][1]);b1.fromArray(KF[k+1][1]);
  cp.lerpVectors(a0,a1,tt);ct.lerpVectors(b0,b1,tt);
  const sway=RM?0:Math.sin(t*.13)*.24*(1-ss(0,.6,P))+Math.sin(t*.09)*.06;
  cp.sub(ct);if(W/H<.8)cp.multiplyScalar(mix(mix(2.2*cl(.38*H/Math.max(1,H-BT),.95,1.9),1.3,ss(.5,1,P)),1.8,ss(2.3,3,P)));else if(!mobile())cp.multiplyScalar(mix(cl(1.12*H/Math.max(1,W-DT-16),1,1.7),1,ss(.5,1,P)));cp.applyAxisAngle(new L.Vector3(0,1,0),sway+MX*.22);cp.y+=MY*1.2;cp.add(ct);
  cam.position.copy(cp);cam.lookAt(ct);
  if(!mobile())cam.setViewOffset(W,H,-mix(DT/2,W*.2,ss(.5,1,P)),0,W,H);else cam.setViewOffset(W,H,0,H*mix(-cl(BT/H/2,.2,.42),.16,ss(.3,.9,P)),W,H);
  cam.updateMatrixWorld();R.render(S,cam);
  /* Fichas HTML pegadas a la maqueta */
  focus.G.getWorldPosition(anchor.c1).y+=.75;alert.G.getWorldPosition(anchor.c7).y+=.75;
  bars[0].G.getWorldPosition(anchor.bars);anchor.bars.y+=bars[0].G.scale.y+.35;goal.getWorldPosition(anchor.ring);
  chips.forEach(c=>{const a=+c.dataset.a,op=1-cl((Math.abs(P-a)-.12)/.33);c.style.opacity=op.toFixed(3);if(op<=0)return;
   V.copy(anchor[c.dataset.at]).project(cam);const hw=(c.offsetWidth||200)/2+10,x=cl((V.x*.5+.5)*W,hw,W-hw),y=(-V.y*.5+.5)*H,ring=c.dataset.at==="ring";
   c.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,${ring?-50:-100}%) scale(${(.9+.1*op).toFixed(3)})`})}
 return{draw,resize,replay:()=>{t0=performance.now()/1000}}}
})();
