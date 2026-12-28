/* =====================================================================
   v11 · Maqueta 3D: el modelo y la vista (sin nada de la ventana del mapa).
   Lo usan el mapa de la app (js/25-mapa3d.js) y la web de presentación (web/maqueta.js).
   Necesita en la página: MAP, T, binSt(b), zoneHue(z) y calm.
   ===================================================================== */
const M3SRC=(document.currentScript&&document.currentScript.src)||new URL("js/25a-maqueta3d.js",document.baseURI).href;
const M3={lib:null,p:null,ok:null,snap:{},sr:null,tv:null,view:null};
function m3Lib(){if(M3.lib)return Promise.resolve(M3.lib);if(!M3.p)M3.p=import(new URL("../vendor/three-ep.min.js",M3SRC).href).then(m=>(M3.lib=m)).catch(e=>{M3.p=null;throw e});return M3.p}
/* v58 · three.js y, si se pueden traer, los contenedores de verdad (js/contenedores3d.js); m3Mas la ponen la app y la web */
/* v58.2 · si se pide antes de que acabe de cargar la página, m3Mas puede no estar todavía: se espera, para no dibujar los contenedores sencillos */
const m3Lista=()=>typeof m3Mas==="function"||document.readyState==="complete"?Promise.resolve():new Promise(r=>addEventListener("load",()=>r(),{once:true}));
const m3Con=()=>Promise.all([m3Lib(),m3Lista()]).then(([L])=>(typeof m3Mas==="function"?m3Mas():Promise.resolve()).then(()=>L,()=>L));
/* Sin tarjeta gráfica (WebGL por software) la maqueta iría a trompicones: entonces se queda en 2D */
function m3Ok(){if(M3.ok!==null)return M3.ok;try{const c=document.createElement("canvas"),g=window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl"));M3.ok=!!g;
 if(g){const d=g.getExtension("WEBGL_debug_renderer_info"),n=String(d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)||"");if(/swiftshader|llvmpipe|softpipe|software/i.test(n)&&!S.get("ep_m3soft",false))M3.ok=false;const l=g.getExtension("WEBGL_lose_context");l&&l.loseContext()}}catch(e){M3.ok=false}return M3.ok}
const m3Has=()=>MAP.pl.some(p=>p.rs.length);
/* M3PA: lo que sobresale la parcela alrededor del edificio */
const M3WH=2,M3FH=4.4,M3T=.24,M3PA=3.4;
const m3Ease=k=>1-Math.pow(1-k,3),m3Back=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function m3Col(fd){const cs=getComputedStyle(document.documentElement),g=n=>(cs.getPropertyValue(n)||"").trim(),paper=g("--paper")||"#ffffff",ink=g("--ink")||"#111412";
 const L=(()=>{const m=/^#?([0-9a-f]{6})$/i.exec(paper);if(!m)return 1;const v=parseInt(m[1],16);return(((v>>16)&255)*.299+((v>>8)&255)*.587+(v&255)*.114)/255})();
 const dark=fd||L<.5;return{dark,paper,ink,slab:dark?"#222724":"#F1F3EF",wall:dark?"#2C322E":"#FFFFFF",cap:dark?"#5B665E":"#1F1A14",cesped:dark?"#1F3A2B":"#BFDDB4",acera:dark?"#30363A":"#DDE2DA",edge:dark?"#C9D2CB":"#111412",room:dark?"#1A1E1B":"#F7F8F5",lab:dark?"#EEF2EE":"#111412",labBg:dark?"rgba(23,26,24,.92)":"rgba(255,255,255,.94)",
  st:{ok:dark?"#34D27A":"#16A34A",soon:dark?"#F5B83A":"#E5A00A",due:dark?"#F26060":"#DC2626",none:"#8C938E"}}}
function m3ZoneCol(L,z,C){const h=zoneHue(z);if(h===null)return new L.Color(C.room);const c=new L.Color().setHSL(h/360,C.dark?.34:.66,C.dark?.24:.8);return c}
/* Paredes: los lados de todas las salas, unidos en tramos sin repetir */
function m3Walls(p){const H=new Map(),V=new Map(),add=(M,k,a,b)=>{if(b-a<.01)return;(M.get(k)||M.set(k,[]).get(k)).push([a,b])};
 p.rs.forEach(r=>{add(H,r.y,r.x,r.x+r.w);add(H,r.y+r.h,r.x,r.x+r.w);add(V,r.x,r.y,r.y+r.h);add(V,r.x+r.w,r.y,r.y+r.h)});
 /* las piezas de una misma sala en L no llevan pared entre ellas */
 const inner=[];const grp={};p.rs.forEach(r=>{if(r.g)(grp[r.g]=grp[r.g]||[]).push(r)});
 Object.values(grp).forEach(L=>L.forEach(a=>L.forEach(b=>{if(a===b)return;if(a.x+a.w===b.x){const y0=Math.max(a.y,b.y),y1=Math.min(a.y+a.h,b.y+b.h);if(y1>y0)inner.push(["v",b.x,y0,y1])}if(a.y+a.h===b.y){const x0=Math.max(a.x,b.x),x1=Math.min(a.x+a.w,b.x+b.w);if(x1>x0)inner.push(["h",b.y,x0,x1])}})));
 const covered=(o,k,a,b)=>p.rs.filter(r=>o==="h"?(r.y===k||r.y+r.h===k):(r.x===k||r.x+r.w===k)).length&&inner.some(i=>i[0]===o&&i[1]===k&&i[2]<=a+.01&&i[3]>=b-.01);
 const out=[];const merge=(M,o)=>M.forEach((L,k)=>{L.sort((a,b)=>a[0]-b[0]);let cur=null;L.forEach(s=>{if(cur&&s[0]<=cur[1]+.01)cur[1]=Math.max(cur[1],s[1]);else{if(cur)out.push([o,k,cur[0],cur[1]]);cur=s.slice()}});if(cur)out.push([o,k,cur[0],cur[1]])});
 merge(H,"h");merge(V,"v");
 /* quitar los tramos interiores de una sala en L (solo si ninguna otra sala usa esa línea) */
 return out.flatMap(w=>{const cut=inner.filter(i=>i[0]===w[0]&&i[1]===w[1]&&i[3]>w[2]&&i[2]<w[3]);if(!cut.length)return[w];
  const other=p.rs.some(r=>!r.g&&(w[0]==="h"?((r.y===w[1]||r.y+r.h===w[1])&&r.x<w[3]&&r.x+r.w>w[2]):((r.x===w[1]||r.x+r.w===w[1])&&r.y<w[3]&&r.y+r.h>w[2])));if(other)return[w];
  let segs=[[w[2],w[3]]];cut.forEach(c=>{segs=segs.flatMap(([a,b])=>c[3]<=a||c[2]>=b?[[a,b]]:[[a,c[2]],[c[3],b]].filter(([x,y])=>y-x>.05))});return segs.map(([a,b])=>[w[0],w[1],a,b])})}
function m3Text(L,t,C,big){const s=big?2:1,c=document.createElement("canvas"),x=c.getContext("2d"),f=`800 ${28*s}px "Atkinson Hyperlegible Next",system-ui,sans-serif`;x.font=f;
 const w=Math.ceil(x.measureText(t).width)+28*s,h=46*s;c.width=w;c.height=h;x.font=f;x.fillStyle=C.labBg;x.strokeStyle=C.edge;x.lineWidth=2.5*s;
 const r=h/2-2;x.beginPath();x.roundRect?x.roundRect(2,2,w-4,h-4,r):x.rect(2,2,w-4,h-4);x.fill();x.stroke();x.fillStyle=C.lab;x.textBaseline="middle";x.fillText(t,14*s,h/2+1);
 const tx=new L.CanvasTexture(c);tx.colorSpace=L.SRGBColorSpace;tx.anisotropy=4;const m=new L.SpriteMaterial({map:tx,depthTest:false,transparent:true}),sp=new L.Sprite(m);sp.renderOrder=20;sp.userData.ar=w/h;return sp}
/* La chincheta de «toca vaciar» */
function m3Pin(L,c){const v=document.createElement("canvas"),x=v.getContext("2d");v.width=96;v.height=128;x.fillStyle=c;x.strokeStyle="#1F1A14";x.lineWidth=6;x.lineJoin="round";
 x.beginPath();x.moveTo(48,122);x.quadraticCurveTo(8,78,8,46);x.arc(48,46,40,Math.PI,0);x.quadraticCurveTo(88,78,48,122);x.closePath();x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.roundRect?x.roundRect(42,20,12,34,5):x.rect(42,20,12,34);x.fill();x.beginPath();x.arc(48,68,7,0,7);x.fill();
 const t=new L.CanvasTexture(v);t.colorSpace=L.SRGBColorSpace;const s=new L.Sprite(new L.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(1.35,1.8,1);s.renderOrder=19;return s}
/* La maqueta de todas las plantas */
function m3Model(L,C){const root=new L.Group(),floors=[],bins=[],labels=[];const pls=MAP.pl.map((p,i)=>({p,i})).filter(x=>x.p.rs.length||x.p.it.length);
 let W=8,Hh=8;pls.forEach(({p})=>{W=Math.max(W,p.W);Hh=Math.max(Hh,p.H)});
 const edgeM=new L.LineBasicMaterial({color:C.edge,transparent:true,opacity:C.dark?.55:.85});
 pls.forEach(({p,i},k)=>{const g=new L.Group();g.userData={fi:i,k,base:k*M3FH,fade:1,lift:0,mats:[]};g.position.y=k*M3FH;root.add(g);const mats=g.userData.mats;
  const mk=o=>{const m=new L.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0,transparent:true},o));mats.push(m);return m};
  const ox=-p.W/2,oz=-p.H/2;g.userData.ox=ox;g.userData.oz=oz;
  /* forjado */
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;p.rs.forEach(r=>{x0=Math.min(x0,r.x);z0=Math.min(z0,r.y);x1=Math.max(x1,r.x+r.w);z1=Math.max(z1,r.y+r.h)});if(!p.rs.length){x0=0;z0=0;x1=p.W;z1=p.H}
  const sl=new L.Mesh(new L.BoxGeometry(x1-x0+1.2,.36,z1-z0+1.2),mk({color:C.slab}));sl.position.set(ox+(x0+x1)/2,-.18,oz+(z0+z1)/2);sl.castShadow=sl.receiveShadow=true;g.add(sl);g.userData.pie=[ox+x0-.6,ox+x1+.6,oz+z0-.6,oz+z1+.6];
  const se=new L.LineSegments(new L.EdgesGeometry(sl.geometry),edgeM.clone());se.position.copy(sl.position);mats.push(se.material);g.add(se);
  /* v58.2 · la planta de abajo se apoya en su parcela: césped, acera alrededor y un árbol en cada esquina */
  if(!k){const pw=x1-x0,pd=z1-z0,mx=ox+(x0+x1)/2,mz=oz+(z0+z1)/2,losa=(w,h,d,y,c)=>{const q=new L.Mesh(new L.BoxGeometry(w,h,d),mk({color:c}));q.position.set(mx,y,mz);q.receiveShadow=true;g.add(q);return q};
   losa(pw+M3PA*2,.3,pd+M3PA*2,-.52,C.cesped).castShadow=true;losa(pw+2.6,.06,pd+2.6,-.35,C.acera);
   for(const a of[-1,1])for(const b of[-1,1]){const t=new L.Group(),q=(ge,y,c)=>{const e=new L.Mesh(ge,mk({color:c}));e.position.y=y;e.castShadow=true;t.add(e)};q(new L.CylinderGeometry(.16,.2,.9,8),.1,"#7B4A26");q(new L.CylinderGeometry(.25,1.05,1.3,14),1.15,C.dark?"#2B6B45":"#3A9A63");q(new L.CylinderGeometry(0,.8,1.25,14),2,C.dark?"#337A50":"#4DA56F");t.position.set(mx+a*(pw/2+M3PA-1.1),-.35,mz+b*(pd/2+M3PA-1.1));t.scale.setScalar(1+.18*((a+b*2+3)%3)/2);g.add(t)}}
  /* suelo de cada sala, del color de su zona */
  p.rs.forEach(r=>{const m=new L.Mesh(new L.PlaneGeometry(Math.max(.1,r.w-.06),Math.max(.1,r.h-.06)),mk({color:m3ZoneCol(L,r.z,C)}));m.rotation.x=-Math.PI/2;m.position.set(ox+r.x+r.w/2,.012,oz+r.y+r.h/2);m.receiveShadow=true;g.add(m)});
  /* paredes */
  const wm=mk({color:C.wall}),cm=mk({color:C.cap}),walls=[];
  m3Walls(p).forEach(([o,k2,a,b])=>{const len=b-a+M3T,geo=new L.BoxGeometry(o==="h"?len:M3T,M3WH,o==="h"?M3T:len);geo.translate(0,M3WH/2,0);const w=new L.Mesh(geo,wm);
   w.position.set(o==="h"?ox+(a+b)/2:ox+k2,0,o==="h"?oz+k2:oz+(a+b)/2);w.castShadow=true;w.receiveShadow=true;g.add(w);const e=new L.LineSegments(new L.EdgesGeometry(geo),edgeM.clone());mats.push(e.material);w.add(e);
   /* el canto de arriba, en tinta: el plano se lee de un vistazo, también desde lejos */
   const ca=new L.Mesh(new L.BoxGeometry(o==="h"?len+.02:M3T+.06,.12,o==="h"?M3T+.06:len+.02),cm);ca.position.y=M3WH;w.add(ca);walls.push(w)});
  g.userData.walls=walls;
  /* nombres de las salas (una vez por sala, también en las salas en L) */
  const seen=new Set();p.rs.forEach(r=>{const key=r.g||r.id;if(seen.has(key)||!r.n)return;seen.add(key);const pcs=r.g?p.rs.filter(q=>q.g===r.g):[r],big=pcs.reduce((a,b)=>b.w*b.h>a.w*a.h?b:a);
   const sp=m3Text(L,r.n.length>26?r.n.slice(0,25)+"…":r.n,C);const hgt=Math.max(.9,Math.max(W,Hh)*.03)*(C.rot||1);sp.scale.set(hgt*sp.userData.ar,hgt,1);
   /* v58.2 · el nombre, en el hueco de la sala que menos tape a los contenedores */
   const D=p.it.filter(b=>pcs.some(q=>b.x>=q.x&&b.x<=q.x+q.w&&b.y>=q.y&&b.y<=q.y+q.h)),lw=Math.min(big.w/2,sp.scale.x/2+.3);let px=big.x+big.w/2,py=big.y+big.h/2;
   if(D.length){let m=-1;for(const u of[.5,.25,.75,.1,.9])for(const w of[.5,.25,.75]){const x=big.x+lw+(big.w-2*lw)*u,y=big.y+big.h*w,d=Math.min(5,...D.map(b=>Math.hypot(Math.max(0,Math.abs(b.x-x)-lw),b.y-y)))-(Math.abs(u-.5)+Math.abs(w-.5))*.6;if(d>m){m=d;px=x;py=y}}}
   sp.position.set(ox+px,M3WH+.9,oz+py);sp.userData.fi=i;mats.push(sp.material);g.add(sp);labels.push(sp)});
  /* contenedores */
  p.it.forEach(b=>{const s=binSt(b),t=T[b.t]||T.resto,bg=new L.Group();bg.position.set(ox+b.x,0,oz+b.y);bg.userData={b,fi:i,s:s.s,pick:true};
   if(typeof copia3==="function"){const cu=copia3(L,b.t,t.c);cu.scale.setScalar(2);cu.rotation.y=.35;bg.add(cu);(g.userData.cus=g.userData.cus||[]).push(cu)}else{
   const col=new L.Color(t.c),body=new L.Mesh(new L.CylinderGeometry(.52,.42,1.25,28),mk({color:col,roughness:.55}));body.position.y=.64;body.castShadow=true;bg.add(body);
   const lid=new L.Mesh(new L.CylinderGeometry(.6,.6,.14,28),mk({color:col.clone().multiplyScalar(.72),roughness:.5}));lid.position.y=1.33;lid.castShadow=true;bg.add(lid);
   const be=new L.LineSegments(new L.EdgesGeometry(body.geometry,30),edgeM.clone());be.position.copy(body.position);mats.push(be.material);bg.add(be)}
   const rm=new L.MeshBasicMaterial({color:C.st[s.s],transparent:true});mats.push(rm);const ring=new L.Mesh(new L.TorusGeometry(.92,.1,10,40),rm);ring.rotation.x=-Math.PI/2;ring.position.y=.06;bg.add(ring);bg.userData.ring=ring;
   /* v58.2 · lo que toca vaciar lleva una chincheta, que se ve desde el otro lado de la sala */
   if(s.s==="due"){const pin=m3Pin(L,C.st.due);mats.push(pin.material);pin.position.set(ox+b.x,3.6,oz+b.y);pin.userData.fi=i;g.add(pin);labels.push(pin);bg.userData.pin=pin}
   /* zona de toque más grande que el contenedor */
   const hit=new L.Mesh(new L.CylinderGeometry(1,1,2.2,10),new L.MeshBasicMaterial({visible:false}));hit.position.y=1;hit.userData.hit=bg;bg.add(hit);
   g.add(bg);bins.push(bg)});
  floors.push(g)});
 return{root,floors,bins,labels,W,H:Hh,n:pls.length}}
function m3Sig(){return JSON.stringify(MAP.pl.map(p=>[p.id,p.W,p.H,p.rs.map(r=>[r.x,r.y,r.w,r.h,r.n,r.z,r.g]),p.it.map(b=>[b.id,b.x,b.y,b.t,binSt(b).s])]))}

/* ---------- Una vista 3D (mapa, modo pantalla o captura) ---------- */
function m3View(L,host,o){o=o||{};const C=m3Col(o.dark);if(o.rot)C.rot=o.rot;const V={L,host,o,C,tw:[],sel:null,fi:0,all:!!o.all,dead:false,t0:performance.now(),last:performance.now(),idle:performance.now()};
 const r=new L.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!o.snap,powerPreference:o.snap?"low-power":"default"});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;r.outputColorSpace=L.SRGBColorSpace;r.toneMapping=L.NeutralToneMapping;
 /* v58.4 · las sombras se rehacen solo cuando algo se mueve de sitio (V.somb): con el edificio girando y nada más, en un móvil era lo que más costaba */
 if(!o.snap)r.shadowMap.autoUpdate=false;V.somb=0;const mueve=(ms=1500)=>{V.somb=Math.max(V.somb,performance.now()+ms)};
 V.r=r;r.domElement.className="m3c";if(host)host.appendChild(r.domElement);
 const sc=new L.Scene();V.sc=sc;const cam=new L.PerspectiveCamera(34,1,.5,600);V.cam=cam;
 sc.add(new L.HemisphereLight(C.dark?"#9fb3a7":"#ffffff",C.dark?"#0b0d0c":"#c9cfc8",C.dark?1.4:1.9));
 const sun=new L.DirectionalLight("#ffffff",C.dark?1.5:2.1);sun.castShadow=true;{const z=o.snap||innerWidth>900?2048:1024;sun.shadow.mapSize.set(z,z)};sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sc.add(sun);sc.add(sun.target);V.sun=sun;
 V.build=()=>{if(V.m){sc.remove(V.m.root);V.m.root.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material&&x.material.map)x.material.map.dispose()});V.m.floors.forEach(f=>f.userData.mats.forEach(m=>m.dispose()))}
  V.m=m3Model(L,V.C);sc.add(V.m.root);V.sig=m3Sig();
  const S=Math.max(V.m.W,V.m.H),sh=sun.shadow.camera;sh.left=-S*.8;sh.right=S*.8;sh.top=S*.8;sh.bottom=-S*.8;sh.near=1;sh.far=S*4+40;sh.updateProjectionMatrix();
  const gr=new L.Mesh(new L.PlaneGeometry(S*6,S*6),new L.ShadowMaterial({opacity:V.C.dark?.35:.13}));gr.rotation.x=-Math.PI/2;gr.position.y=-.68;gr.receiveShadow=true;V.m.root.add(gr);
  V.floor(V.fi,true);V.pick(V.sel);mueve()};
 V.size=()=>{const el=(V.host&&V.host.isConnected?V.host:host)||r.domElement.parentElement;if(!el)return;const w=Math.max(10,el.clientWidth),h=Math.max(10,el.clientHeight);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 /* cámara: punto de mira, distancia y ángulos */
 V.goal={tx:0,ty:0,tz:0,d:40,az:.62,po:.92};V.cur=Object.assign({},V.goal);
 V.frame=(instant)=>{const m=V.m;if(!m)return;const k=V.all?0:V.m.floors.findIndex(f=>f.userData.fi===V.fi),S=Math.max(m.W,m.H),ht=V.all?(m.n-1)*M3FH*1.5/2:Math.max(0,k)*M3FH;
  V.goal.tx=0;V.goal.tz=0;V.goal.ty=ht+.8;V.goal.d=S*(cam.aspect<1?2.6:cam.aspect<1.5?1.95:1.7)+(V.all?m.n*M3FH*1.6:0);if(!V.o.interactive)V.goal.d*=.82;if(V.o.auto)V.cabe(V.all?(m.n-1)*M3FH*1.5:Math.max(0,k)*M3FH);if(instant)Object.assign(V.cur,V.goal)};
 /* v51 · la que gira sola: la distancia justa para que ninguna esquina se salga en toda la vuelta, y centrada (V.cen da la altura a la
    que hay que mirar según lo inclinada que esté, para que siga en medio al moverla con el dedo) */
 V.cabe=(alto)=>{const m=V.m,G=V.goal,t=Math.tan(cam.fov*Math.PI/360),X=m.W/2+M3PA*.8,Z=m.H/2+M3PA*.8,Y=[-.4,alto+M3WH+.8],P=[];
  for(const x of[-X,X])for(const z of[-Z,Z])for(const y of Y)P.push([Math.hypot(x,z),Math.atan2(x,z),y]);
  const mide=(d,po=G.po,ty=G.ty)=>{const sp=Math.sin(po),cp=Math.cos(po);let mx=0,a=9,b=-9;for(let i=0;i<36;i++)for(const [r,an,y] of P){const u=an+i*Math.PI/18,h=r*Math.cos(u),v=y-ty,f=d-h*sp-v*cp,nx=Math.abs(r*Math.sin(u))/(f*t*cam.aspect),ny=(v*sp-h*cp)/(f*t);if(f<1)return[9,-9,9];mx=Math.max(mx,nx);a=Math.min(a,ny);b=Math.max(b,ny)}return[mx,a,b]};
  for(let n=0;n<4;n++){let lo=5,hi=400,q;for(let i=0;i<20;i++){const d=(lo+hi)/2;q=mide(d);if(q[0]<=.96&&(q[2]-q[1])/2<=.96)hi=d;else lo=d}G.d=hi;q=mide(hi);G.ty+=(q[1]+q[2])/2*hi*t/Math.sin(G.po)}
  const d0=G.d,y0=G.ty;V.cen=po=>{let ty=y0;for(let n=0;n<4;n++){const q=mide(d0,po,ty);ty+=(q[1]+q[2])/2*d0*t/Math.max(.3,Math.sin(po))}return ty}};
 V.incl=po=>{const p0=V.goal.po;V.goal.po=po;if(V.cen&&po!==p0)V.goal.ty+=V.cen(po)-V.cen(p0)};
 V.floor=(fi,instant)=>{V.fi=fi;mueve(3000);const m=V.m;if(!m)return;let k=m.floors.findIndex(f=>f.userData.fi===fi);if(k<0)k=0;
  m.floors.forEach((f,j)=>{const u=f.userData;u.tf=V.all||j<=k?1:0;u.tl=V.all?j*M3FH*.5:j>k?M3FH*1.4:0;u.ts=V.all||j===k?1:.0;if(instant){u.fade=u.tf;u.lift=u.tl;m3Apply(f)}});
  m.labels.forEach(s=>s.visible=V.all||s.userData.fi===fi);V.frame(instant)};
 V.pick=id=>{V.sel=id;mueve();if(!V.m)return;V.m.bins.forEach(b=>{const on=b.userData.b.id===id;b.userData.on=on;b.userData.ring.material.color.set(on?(V.C.dark?"#ffffff":"#1F5FAF"):V.C.st[b.userData.s])})};
 /* v58 · con todas las plantas a la vez, el nombre de una sala no se lee a través de la planta que tiene encima */
 V.tapa=a=>{const q=cam.position;V.m.labels.forEach(s=>{const f=s.parent,p=s.position,y0=f.position.y+p.y,u=s.userData;let v=1;
  if(V.all)for(const g of V.m.floors){const R=g.userData.pie;if(g.userData.k<=f.userData.k)continue;
   for(const h of[-.36,M3WH*.5,M3WH]){const y=g.position.y+h,t=(y-y0)/(q.y-y0);if(t<=0||t>=1)continue;const x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;if(x>R[0]&&x<R[1]&&z>R[2]&&z<R[3]){v=0;break}}if(!v)break}
  u.ve=u.ve===undefined?v:u.ve+(v-u.ve)*a;s.material.opacity*=u.ve})};
 V.anim=()=>{/* la maqueta se levanta: plantas que suben, paredes que crecen, contenedores que caen */
  const m=V.m;if(!m)return;const now=performance.now();V.cur.po=.04;V.cur.d=V.goal.d*1.15;V.cur.az=V.goal.az-.5;
  m.floors.forEach((f,k)=>{f.userData.walls.forEach((w,i)=>{w.scale.y=.001;V.tw.push({t0:now+260+k*380+Math.min(500,i*18),d:620,f:e=>w.scale.y=Math.max(.001,m3Back(e))})});
   f.children.filter(x=>x.userData&&x.userData.pick).forEach((b,i)=>{const y0=b.position.y;b.position.y=y0+7;b.visible=false;V.tw.push({t0:now+900+k*380+i*60,d:700,f:e=>{b.visible=true;b.position.y=y0+7*(1-m3Bounce(e))}})})})};
 V.loop=()=>{if(V.dead)return;V.raf=requestAnimationFrame(V.loop);if(document.hidden||V.pausa||V.lejos||V.cae)return;const now=performance.now();if(o.fps&&now-V.last<1000/o.fps-3)return;const dt=Math.min(o.fps?.1:.05,(now-V.last)/1000);V.last=now;
  V.tw=V.tw.filter(t=>{const e=Math.max(0,Math.min(1,(now-t.t0)/t.d));if(now>=t.t0)t.f(m3Ease(e)>1?1:e);return e<1});
  if(V.m){V.m.floors.forEach(f=>{const u=f.userData,a=1-Math.pow(.0015,dt);u.fade+=(u.tf-u.fade)*a;u.lift+=(u.tl-u.lift)*a;m3Apply(f)});
   const tt=now/1000;V.m.bins.forEach(b=>{const u=b.userData;if(u.pin){const o=calm?0:Math.sin(tt*3.2);u.ring.scale.setScalar(1+.12*o);u.pin.position.y=3.6+.3*Math.abs(o)}const s=u.on?1.22:1;b.scale.x+=(s-b.scale.x)*.2;b.scale.z=b.scale.x;b.scale.y+=(s-b.scale.y)*.2})}
  if(V.o.auto&&!calm&&now-V.idle>(V.o.interactive?6000:0))V.goal.az+=dt*(o.vel||.11);
  const c=V.cur,g=V.goal,a=1-Math.pow(V.drag?.000001:.004,dt);["tx","ty","tz","d","az","po"].forEach(k=>c[k]+=(g[k]-c[k])*a);
  const sp=Math.sin(c.po),x=c.tx+c.d*sp*Math.sin(c.az),y=c.ty+c.d*Math.cos(c.po),z=c.tz+c.d*sp*Math.cos(c.az);cam.position.set(x,y,z);cam.lookAt(c.tx,c.ty,c.tz);if(V.m)V.tapa(1-Math.pow(.004,dt));
  const S=V.m?Math.max(V.m.W,V.m.H):30;V.sun.position.set(c.tx+S*.55,c.ty+S*1.3,c.tz+S*.35);V.sun.target.position.set(c.tx,c.ty-2,c.tz);
  if(V.tw.length||Math.abs(g.tx-c.tx)+Math.abs(g.ty-c.ty)+Math.abs(g.tz-c.tz)>.01)mueve(300);if(now<V.somb)r.shadowMap.needsUpdate=true;
  r.render(sc,cam)};
 /* gestos propios: arrastrar gira, rueda y pellizco acercan, dos dedos desplazan */
 if(o.interactive){const el=r.domElement,P=new Map();let st=null;el.style.touchAction="none";
  const down=e=>{el.setPointerCapture&&el.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});V.idle=performance.now();V.drag=true;
   if(P.size===1)st={x:e.clientX,y:e.clientY,az:V.goal.az,po:V.goal.po,mv:0};else if(P.size===2){const [a,b]=[...P.values()];st={pinch:Math.hypot(a.x-b.x,a.y-b.y),d:V.goal.d,mv:99}}};
  const move=e=>{if(!P.has(e.pointerId)){V.hover(e);return}P.set(e.pointerId,{x:e.clientX,y:e.clientY});V.idle=performance.now();if(!st)return;
   if(P.size===1&&!st.pinch){const dx=e.clientX-st.x,dy=e.clientY-st.y;st.mv=Math.max(st.mv,Math.hypot(dx,dy));V.goal.az=st.az-dx*.008;V.incl(Math.max(.05,Math.min(1.36,st.po-dy*.006)))}
   else if(P.size===2&&st.pinch){const [a,b]=[...P.values()],dd=Math.hypot(a.x-b.x,a.y-b.y);V.goal.d=Math.max(8,Math.min(260,st.d*st.pinch/Math.max(20,dd)))}};
  const up=e=>{const was=st;P.delete(e.pointerId);if(!P.size){V.drag=false;if(was&&was.mv<6&&!was.pinch)V.click(e);st=null}else if(P.size===1){const [a]=[...P.values()];st={x:a.x,y:a.y,az:V.goal.az,po:V.goal.po,mv:99}}};
  el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("pointerleave",e=>{if(!P.size)el.style.cursor=""});
  el.addEventListener("wheel",e=>{e.preventDefault();V.idle=performance.now();V.goal.d=Math.max(8,Math.min(260,V.goal.d*Math.exp(e.deltaY*.0012)))},{passive:false});
  const ray=new L.Raycaster(),v2=new L.Vector2();
  V.hit=e=>{if(!V.m)return null;const b=el.getBoundingClientRect();v2.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(v2,cam);
   const hs=ray.intersectObjects(V.m.bins.filter(x=>x.visible&&(V.all||x.userData.fi===V.fi)),true).find(h=>h.object.userData.hit||h.object.parent&&h.object.parent.userData.pick);if(!hs)return null;return hs.object.userData.hit||hs.object.parent};
  V.hover=e=>{if(e.pointerType!=="mouse")return;el.style.cursor=V.hit(e)?"pointer":"grab"};
  V.click=e=>{const g=V.hit(e);if(o.onPick)o.onPick(g?g.userData.b:null,g?g.userData.fi:null)}}
 V.dispose=()=>{V.dead=true;clearTimeout(V.cae);cancelAnimationFrame(V.raf);if(V.ro)V.ro.disconnect();if(V.vo)V.vo.disconnect();try{V.m&&V.m.root.traverse(x=>{if(x.geometry)x.geometry.dispose()});r.dispose();r.forceContextLoss&&r.forceContextLoss()}catch(e){}r.domElement.remove()};
 /* v58.2 · fuera de la pantalla no se dibuja: frenaba el resto de la página */
 if(host&&window.IntersectionObserver&&!o.snap){V.vo=new IntersectionObserver(es=>{V.lejos=!es[es.length-1].isIntersecting});V.vo.observe(host)}
 if(host&&window.ResizeObserver){V.ro=new ResizeObserver(()=>{V.size();V.frame()});V.ro.observe(host)}
 /* v58.4 · pasa la maqueta a otro sitio de la página. Hay que dejar de vigilar el de antes: al quitarlo cuenta como «fuera de la
    pantalla», y la maqueta se quedaba parada y en blanco para siempre */
 V.mira=el=>{if(r.domElement.parentElement!==el)el.appendChild(r.domElement);if(V.host===el)return;V.host=el;V.lejos=false;[V.ro,V.vo].forEach(x=>{if(x){x.disconnect();x.observe(el)}});V.size()};
 /* Al bloquear el móvil o cambiar de app, el navegador puede quitarle el lienzo. Suele devolverlo y three.js lo rehace; si no llega en
    unos segundos con la página a la vista, se avisa a quien lo puso (o.pierde) */
 if(!o.snap){const cv=r.domElement,rinde=()=>{clearTimeout(V.cae);V.cae=setTimeout(()=>{if(V.dead)return;if(document.hidden)return rinde();o.pierde&&o.pierde(V)},3000)};
  cv.addEventListener("webglcontextlost",e=>{if(V.dead)return;e.preventDefault();rinde()});cv.addEventListener("webglcontextrestored",()=>{clearTimeout(V.cae);V.cae=0;mueve()})}
 V.size();V.build();if(!o.snap)V.loop();return V}
function m3Bounce(k){const n=7.5625,d=2.75;if(k<1/d)return n*k*k;if(k<2/d)return n*(k-=1.5/d)*k+.75;if(k<2.5/d)return n*(k-=2.25/d)*k+.9375;return n*(k-=2.625/d)*k+.984375}
function m3Apply(f){const u=f.userData,op=Math.max(0,Math.min(1,u.fade));f.position.y=u.base+u.lift;f.visible=op>.02;u.cus&&u.cus.forEach(c=>c.visible=op>.5);
 u.mats.forEach(m=>{if(m.userData.o0===undefined)m.userData.o0=m.opacity;m.opacity=m.userData.o0*op;m.depthWrite=op>.98&&m.userData.o0>.9})}
