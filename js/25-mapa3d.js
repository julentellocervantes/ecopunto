/* =====================================================================
   v11 · El mapa del edificio en 3D
   Cuando el mapa está listo (al pulsar «Listo» en el editor) se levanta
   como una maqueta: plantas apiladas, paredes, contenedores con su estado
   (los que toca vaciar llevan un haz de luz para verlos desde lejos).
   Se gira arrastrando, se acerca con la rueda o pellizcando, y al tocar
   un contenedor se abre su ficha. Usa three.js (MIT), que solo se descarga
   la primera vez que hace falta (vendor/three-ep.min.js).
   ===================================================================== */
const M3={lib:null,p:null,ok:null,snap:{},sr:null,tv:null,view:null};
function m3Lib(){if(M3.lib)return Promise.resolve(M3.lib);if(!M3.p)M3.p=import(new URL("vendor/three-ep.min.js",document.baseURI).href).then(m=>(M3.lib=m)).catch(e=>{M3.p=null;throw e});return M3.p}
/* Sin tarjeta gráfica (WebGL por software) la maqueta iría a trompicones: entonces se queda en 2D */
function m3Ok(){if(M3.ok!==null)return M3.ok;try{const c=document.createElement("canvas"),g=window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl"));M3.ok=!!g;
 if(g){const d=g.getExtension("WEBGL_debug_renderer_info"),n=String(d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)||"");if(/swiftshader|llvmpipe|softpipe|software/i.test(n)&&!S.get("ep_m3soft",false))M3.ok=false;const l=g.getExtension("WEBGL_lose_context");l&&l.loseContext()}}catch(e){M3.ok=false}return M3.ok}
const m3Has=()=>MAP.pl.some(p=>p.rs.length);
const M3WH=2.5,M3FH=4.4,M3T=.24;
const m3Ease=k=>1-Math.pow(1-k,3),m3Back=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function m3Col(fd){const cs=getComputedStyle(document.documentElement),g=n=>(cs.getPropertyValue(n)||"").trim(),paper=g("--paper")||"#ffffff",ink=g("--ink")||"#111412";
 const L=(()=>{const m=/^#?([0-9a-f]{6})$/i.exec(paper);if(!m)return 1;const v=parseInt(m[1],16);return(((v>>16)&255)*.299+((v>>8)&255)*.587+(v&255)*.114)/255})();
 const dark=fd||L<.5;return{dark,paper,ink,slab:dark?"#222724":"#F1F3EF",wall:dark?"#2C322E":"#FFFFFF",edge:dark?"#C9D2CB":"#111412",room:dark?"#1A1E1B":"#F7F8F5",lab:dark?"#EEF2EE":"#111412",labBg:dark?"rgba(23,26,24,.92)":"rgba(255,255,255,.94)",
  st:{ok:dark?"#34D27A":"#16A34A",soon:dark?"#F5B83A":"#E5A00A",due:dark?"#F26060":"#DC2626",none:"#8C938E"}}}
function m3ZoneCol(L,z,C){const h=zoneHue(z);if(h===null)return new L.Color(C.room);const c=new L.Color().setHSL(h/360,C.dark?.3:.62,C.dark?.2:.86);return c}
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
/* La maqueta de todas las plantas */
function m3Model(L,C){const root=new L.Group(),floors=[],bins=[],labels=[];const pls=MAP.pl.map((p,i)=>({p,i})).filter(x=>x.p.rs.length||x.p.it.length);
 let W=8,Hh=8;pls.forEach(({p})=>{W=Math.max(W,p.W);Hh=Math.max(Hh,p.H)});
 const edgeM=new L.LineBasicMaterial({color:C.edge,transparent:true,opacity:C.dark?.55:.85});
 pls.forEach(({p,i},k)=>{const g=new L.Group();g.userData={fi:i,k,base:k*M3FH,fade:1,lift:0,mats:[]};g.position.y=k*M3FH;root.add(g);const mats=g.userData.mats;
  const mk=o=>{const m=new L.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0,transparent:true},o));mats.push(m);return m};
  const ox=-p.W/2,oz=-p.H/2;g.userData.ox=ox;g.userData.oz=oz;
  /* forjado */
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;p.rs.forEach(r=>{x0=Math.min(x0,r.x);z0=Math.min(z0,r.y);x1=Math.max(x1,r.x+r.w);z1=Math.max(z1,r.y+r.h)});if(!p.rs.length){x0=0;z0=0;x1=p.W;z1=p.H}
  const sl=new L.Mesh(new L.BoxGeometry(x1-x0+1.2,.36,z1-z0+1.2),mk({color:C.slab}));sl.position.set(ox+(x0+x1)/2,-.18,oz+(z0+z1)/2);sl.receiveShadow=true;g.add(sl);
  const se=new L.LineSegments(new L.EdgesGeometry(sl.geometry),edgeM.clone());se.position.copy(sl.position);mats.push(se.material);g.add(se);
  /* suelo de cada sala, del color de su zona */
  p.rs.forEach(r=>{const m=new L.Mesh(new L.PlaneGeometry(Math.max(.1,r.w-.06),Math.max(.1,r.h-.06)),mk({color:m3ZoneCol(L,r.z,C)}));m.rotation.x=-Math.PI/2;m.position.set(ox+r.x+r.w/2,.012,oz+r.y+r.h/2);m.receiveShadow=true;g.add(m)});
  /* paredes */
  const wm=mk({color:C.wall}),walls=[];
  m3Walls(p).forEach(([o,k2,a,b])=>{const len=b-a+M3T,geo=new L.BoxGeometry(o==="h"?len:M3T,M3WH,o==="h"?M3T:len);geo.translate(0,M3WH/2,0);const w=new L.Mesh(geo,wm);
   w.position.set(o==="h"?ox+(a+b)/2:ox+k2,0,o==="h"?oz+k2:oz+(a+b)/2);w.castShadow=true;w.receiveShadow=true;g.add(w);const e=new L.LineSegments(new L.EdgesGeometry(geo),edgeM.clone());mats.push(e.material);w.add(e);walls.push(w)});
  g.userData.walls=walls;
  /* nombres de las salas (una vez por sala, también en las salas en L) */
  const seen=new Set();p.rs.forEach(r=>{const key=r.g||r.id;if(seen.has(key)||!r.n)return;seen.add(key);const pcs=r.g?p.rs.filter(q=>q.g===r.g):[r],big=pcs.reduce((a,b)=>b.w*b.h>a.w*a.h?b:a);
   const sp=m3Text(L,r.n.length>26?r.n.slice(0,25)+"…":r.n,C);const hgt=Math.max(.9,Math.max(W,Hh)*.03);sp.scale.set(hgt*sp.userData.ar,hgt,1);sp.position.set(ox+big.x+big.w/2,M3WH+.9,oz+big.y+big.h/2);sp.userData.fi=i;mats.push(sp.material);g.add(sp);labels.push(sp)});
  /* contenedores */
  p.it.forEach(b=>{const s=binSt(b),t=T[b.t]||T.resto,bg=new L.Group();bg.position.set(ox+b.x,0,oz+b.y);bg.userData={b,fi:i,s:s.s,pick:true};
   const col=new L.Color(t.c),body=new L.Mesh(new L.CylinderGeometry(.52,.42,1.25,28),mk({color:col,roughness:.55}));body.position.y=.64;body.castShadow=true;bg.add(body);
   const lid=new L.Mesh(new L.CylinderGeometry(.6,.6,.14,28),mk({color:col.clone().multiplyScalar(.72),roughness:.5}));lid.position.y=1.33;lid.castShadow=true;bg.add(lid);
   const be=new L.LineSegments(new L.EdgesGeometry(body.geometry,30),edgeM.clone());be.position.copy(body.position);mats.push(be.material);bg.add(be);
   const rm=new L.MeshBasicMaterial({color:C.st[s.s],transparent:true});mats.push(rm);const ring=new L.Mesh(new L.TorusGeometry(.92,.1,10,40),rm);ring.rotation.x=-Math.PI/2;ring.position.y=.06;bg.add(ring);bg.userData.ring=ring;
   if(s.s==="due"){const bm=new L.MeshBasicMaterial({color:C.st.due,transparent:true,opacity:.28,depthWrite:false});mats.push(bm);const beam=new L.Mesh(new L.CylinderGeometry(.16,.34,6,16,1,true),bm);beam.position.y=4.4;bg.add(beam);bg.userData.beam=beam}
   /* zona de toque más grande que el contenedor */
   const hit=new L.Mesh(new L.CylinderGeometry(1,1,2.2,10),new L.MeshBasicMaterial({visible:false}));hit.position.y=1;hit.userData.hit=bg;bg.add(hit);
   g.add(bg);bins.push(bg)});
  floors.push(g)});
 return{root,floors,bins,labels,W,H:Hh,n:pls.length}}
function m3Sig(){return JSON.stringify(MAP.pl.map(p=>[p.id,p.W,p.H,p.rs.map(r=>[r.x,r.y,r.w,r.h,r.n,r.z,r.g]),p.it.map(b=>[b.id,b.x,b.y,b.t,binSt(b).s])]))}

/* ---------- Una vista 3D (mapa, modo pantalla o captura) ---------- */
function m3View(L,host,o){o=o||{};const C=m3Col(o.dark),V={L,host,o,C,tw:[],sel:null,fi:0,all:!!o.all,dead:false,t0:performance.now(),last:performance.now(),idle:performance.now()};
 const r=new L.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!o.snap,powerPreference:o.snap?"low-power":"default"});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;r.outputColorSpace=L.SRGBColorSpace;r.toneMapping=L.NeutralToneMapping;
 V.r=r;r.domElement.className="m3c";if(host)host.appendChild(r.domElement);
 const sc=new L.Scene();V.sc=sc;const cam=new L.PerspectiveCamera(34,1,.5,600);V.cam=cam;
 sc.add(new L.HemisphereLight(C.dark?"#9fb3a7":"#ffffff",C.dark?"#0b0d0c":"#c9cfc8",C.dark?1.4:1.9));
 const sun=new L.DirectionalLight("#ffffff",C.dark?1.5:2.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sc.add(sun);sc.add(sun.target);V.sun=sun;
 V.build=()=>{if(V.m){sc.remove(V.m.root);V.m.root.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material&&x.material.map)x.material.map.dispose()});V.m.floors.forEach(f=>f.userData.mats.forEach(m=>m.dispose()))}
  V.m=m3Model(L,V.C);sc.add(V.m.root);V.sig=m3Sig();
  const S=Math.max(V.m.W,V.m.H),sh=sun.shadow.camera;sh.left=-S*.8;sh.right=S*.8;sh.top=S*.8;sh.bottom=-S*.8;sh.near=1;sh.far=S*4+40;sh.updateProjectionMatrix();
  const gr=new L.Mesh(new L.PlaneGeometry(S*6,S*6),new L.ShadowMaterial({opacity:V.C.dark?.35:.13}));gr.rotation.x=-Math.PI/2;gr.position.y=-.37;gr.receiveShadow=true;V.m.root.add(gr);
  V.floor(V.fi,true);V.pick(V.sel)};
 V.size=()=>{const el=host||r.domElement.parentElement;if(!el)return;const w=Math.max(10,el.clientWidth),h=Math.max(10,el.clientHeight);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 /* cámara: punto de mira, distancia y ángulos */
 V.goal={tx:0,ty:0,tz:0,d:40,az:.62,po:.92};V.cur=Object.assign({},V.goal);
 V.frame=(instant)=>{const m=V.m;if(!m)return;const k=V.all?0:V.m.floors.findIndex(f=>f.userData.fi===V.fi),S=Math.max(m.W,m.H),ht=V.all?(m.n-1)*M3FH*1.5/2:Math.max(0,k)*M3FH;
  V.goal.tx=0;V.goal.tz=0;V.goal.ty=ht+.8;V.goal.d=S*(cam.aspect<1?2.6:cam.aspect<1.5?1.95:1.7)+(V.all?m.n*M3FH*1.6:0);if(!V.o.interactive)V.goal.d*=.82;if(instant)Object.assign(V.cur,V.goal)};
 V.floor=(fi,instant)=>{V.fi=fi;const m=V.m;if(!m)return;let k=m.floors.findIndex(f=>f.userData.fi===fi);if(k<0)k=0;
  m.floors.forEach((f,j)=>{const u=f.userData;u.tf=V.all||j<=k?1:0;u.tl=V.all?j*M3FH*.5:j>k?M3FH*1.4:0;u.ts=V.all||j===k?1:.0;if(instant){u.fade=u.tf;u.lift=u.tl;m3Apply(f)}});
  m.labels.forEach(s=>s.visible=V.all||s.userData.fi===fi);V.frame(instant)};
 V.pick=id=>{V.sel=id;if(!V.m)return;V.m.bins.forEach(b=>{const on=b.userData.b.id===id;b.userData.on=on;b.userData.ring.material.color.set(on?(V.C.dark?"#ffffff":"#1F5FAF"):V.C.st[b.userData.s])})};
 V.anim=()=>{/* la maqueta se levanta: plantas que suben, paredes que crecen, contenedores que caen */
  const m=V.m;if(!m)return;const now=performance.now();V.cur.po=.04;V.cur.d=V.goal.d*1.15;V.cur.az=V.goal.az-.5;
  m.floors.forEach((f,k)=>{f.userData.walls.forEach((w,i)=>{w.scale.y=.001;V.tw.push({t0:now+260+k*380+Math.min(500,i*18),d:620,f:e=>w.scale.y=Math.max(.001,m3Back(e))})});
   f.children.filter(x=>x.userData&&x.userData.pick).forEach((b,i)=>{const y0=b.position.y;b.position.y=y0+7;b.visible=false;V.tw.push({t0:now+900+k*380+i*60,d:700,f:e=>{b.visible=true;b.position.y=y0+7*(1-m3Bounce(e))}})})})};
 V.loop=()=>{if(V.dead)return;V.raf=requestAnimationFrame(V.loop);if(document.hidden)return;const now=performance.now(),dt=Math.min(.05,(now-V.last)/1000);V.last=now;
  V.tw=V.tw.filter(t=>{const e=Math.max(0,Math.min(1,(now-t.t0)/t.d));if(now>=t.t0)t.f(m3Ease(e)>1?1:e);return e<1});
  if(V.m){V.m.floors.forEach(f=>{const u=f.userData,a=1-Math.pow(.0015,dt);u.fade+=(u.tf-u.fade)*a;u.lift+=(u.tl-u.lift)*a;m3Apply(f)});
   const tt=now/1000;V.m.bins.forEach(b=>{const u=b.userData;if(u.beam){u.beam.material.opacity=(calm?.25:.18+.14*Math.sin(tt*3.2));u.ring.scale.setScalar(calm?1:1+.12*Math.sin(tt*3.2))}const s=u.on?1.22:1;b.scale.x+=(s-b.scale.x)*.2;b.scale.z=b.scale.x;b.scale.y+=(s-b.scale.y)*.2})}
  if(V.o.auto&&!calm&&now-V.idle>(V.o.interactive?6000:0))V.goal.az+=dt*.11;
  const c=V.cur,g=V.goal,a=1-Math.pow(V.drag?.000001:.004,dt);["tx","ty","tz","d","az","po"].forEach(k=>c[k]+=(g[k]-c[k])*a);
  const sp=Math.sin(c.po),x=c.tx+c.d*sp*Math.sin(c.az),y=c.ty+c.d*Math.cos(c.po),z=c.tz+c.d*sp*Math.cos(c.az);cam.position.set(x,y,z);cam.lookAt(c.tx,c.ty,c.tz);
  const S=V.m?Math.max(V.m.W,V.m.H):30;V.sun.position.set(c.tx+S*.55,c.ty+S*1.3,c.tz+S*.35);V.sun.target.position.set(c.tx,c.ty-2,c.tz);
  r.render(sc,cam)};
 /* gestos propios: arrastrar gira, rueda y pellizco acercan, dos dedos desplazan */
 if(o.interactive){const el=r.domElement,P=new Map();let st=null;el.style.touchAction="none";
  const down=e=>{el.setPointerCapture&&el.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});V.idle=performance.now();V.drag=true;
   if(P.size===1)st={x:e.clientX,y:e.clientY,az:V.goal.az,po:V.goal.po,mv:0};else if(P.size===2){const [a,b]=[...P.values()];st={pinch:Math.hypot(a.x-b.x,a.y-b.y),d:V.goal.d,mv:99}}};
  const move=e=>{if(!P.has(e.pointerId)){V.hover(e);return}P.set(e.pointerId,{x:e.clientX,y:e.clientY});V.idle=performance.now();if(!st)return;
   if(P.size===1&&!st.pinch){const dx=e.clientX-st.x,dy=e.clientY-st.y;st.mv=Math.max(st.mv,Math.hypot(dx,dy));V.goal.az=st.az-dx*.008;V.goal.po=Math.max(.05,Math.min(1.36,st.po-dy*.006))}
   else if(P.size===2&&st.pinch){const [a,b]=[...P.values()],dd=Math.hypot(a.x-b.x,a.y-b.y);V.goal.d=Math.max(8,Math.min(260,st.d*st.pinch/Math.max(20,dd)))}};
  const up=e=>{const was=st;P.delete(e.pointerId);if(!P.size){V.drag=false;if(was&&was.mv<6&&!was.pinch)V.click(e);st=null}else if(P.size===1){const [a]=[...P.values()];st={x:a.x,y:a.y,az:V.goal.az,po:V.goal.po,mv:99}}};
  el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("pointerleave",e=>{if(!P.size)el.style.cursor=""});
  el.addEventListener("wheel",e=>{e.preventDefault();V.idle=performance.now();V.goal.d=Math.max(8,Math.min(260,V.goal.d*Math.exp(e.deltaY*.0012)))},{passive:false});
  const ray=new L.Raycaster(),v2=new L.Vector2();
  V.hit=e=>{if(!V.m)return null;const b=el.getBoundingClientRect();v2.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(v2,cam);
   const hs=ray.intersectObjects(V.m.bins.filter(x=>x.visible&&(V.all||x.userData.fi===V.fi)),true).find(h=>h.object.userData.hit||h.object.parent&&h.object.parent.userData.pick);if(!hs)return null;return hs.object.userData.hit||hs.object.parent};
  V.hover=e=>{if(e.pointerType!=="mouse")return;el.style.cursor=V.hit(e)?"pointer":"grab"};
  V.click=e=>{const g=V.hit(e);if(o.onPick)o.onPick(g?g.userData.b:null,g?g.userData.fi:null)}}
 V.dispose=()=>{V.dead=true;cancelAnimationFrame(V.raf);if(V.ro)V.ro.disconnect();try{V.m&&V.m.root.traverse(x=>{if(x.geometry)x.geometry.dispose()});r.dispose();r.forceContextLoss&&r.forceContextLoss()}catch(e){}r.domElement.remove()};
 if(host&&window.ResizeObserver){V.ro=new ResizeObserver(()=>{V.size();V.frame()});V.ro.observe(host)}
 V.size();V.build();if(!o.snap)V.loop();return V}
function m3Bounce(k){const n=7.5625,d=2.75;if(k<1/d)return n*k*k;if(k<2/d)return n*(k-=1.5/d)*k+.75;if(k<2.5/d)return n*(k-=2.25/d)*k+.9375;return n*(k-=2.625/d)*k+.984375}
function m3Apply(f){const u=f.userData,op=Math.max(0,Math.min(1,u.fade));f.position.y=u.base+u.lift;f.visible=op>.02;
 u.mats.forEach(m=>{if(m.userData.o0===undefined)m.userData.o0=m.opacity;m.opacity=m.userData.o0*op;m.depthWrite=op>.98&&m.userData.o0>.9})}

/* ---------- En la ventana del mapa ---------- */
function m3Btns(){if(!MPO)return;const a=MPO.el.querySelector(".mpa");if(!a)return;let s=$("#mp3s");
 if(!s){s=document.createElement("div");s.id="mp3s";s.className="mp3s";s.setAttribute("role","radiogroup");s.setAttribute("aria-label","Vista del mapa");
  s.innerHTML=`<button type="button" role="radio" data-v="2">2D</button><button type="button" role="radio" data-v="3">3D</button><i aria-hidden="true"></i>`;a.prepend(s);
  s.addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(!b)return;const on=b.dataset.v==="3";if(on===!!MPO.v3)return;MPO.v3=on;S.set("ep_map3d",on);MPO.m3new=on;vib(8);mpDraw()})}
 const show=m3Ok()&&!MPO.edit&&!!mpCur()&&m3Has();s.style.display=show?"":"none";s.dataset.v=MPO.v3?"3":"2";s.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-checked",String((b.dataset.v==="3")===!!MPO.v3)))}
function m3Sync(){if(!MPO)return;m3Btns();const w=$("#mpwrap");if(!w)return;const on=MPO.v3&&!MPO.edit&&m3Ok()&&!!mpCur()&&m3Has()&&!w.classList.contains("none");
 MPO.el.classList.toggle("m3on",!!on);
 if(!on){if(M3.view){M3.view.dispose();M3.view=null}const h=$("#mp3h");if(h)h.remove();return}
 let h=$("#mp3h");if(!h){h=document.createElement("div");h.id="mp3h";h.className="mp3h";h.innerHTML=`<div class="mp3l" aria-hidden="true"><span class="mpspin"></span><b>Levantando la maqueta…</b></div>
  <div class="mp3k"><button type="button" data-k="all" aria-pressed="false">${mico("layers")}<span>Todas las plantas</span></button><button type="button" data-k="top" title="Vista desde arriba" aria-label="Vista desde arriba">${mico("grid")}</button><button type="button" data-k="ctr" title="Recentrar" aria-label="Recentrar">${mico("eye")}</button></div>
  <p class="mp3t">Arrastra para girar · rueda o pellizco para acercar · toca un contenedor</p>`;w.appendChild(h);
  h.querySelector(".mp3k").addEventListener("click",e=>{const b=e.target.closest("[data-k]"),V=M3.view;if(!b||!V)return;vib(6);V.idle=performance.now();
   if(b.dataset.k==="all"){V.all=!V.all;b.setAttribute("aria-pressed",String(V.all));V.floor(MPO.f)}
   else if(b.dataset.k==="top"){V.goal.po=V.goal.po<.2?.92:.06}
   else{V.goal.po=.92;V.goal.az=.62;V.frame()}});
  setTimeout(()=>{const t=h.querySelector(".mp3t");t&&t.classList.add("off")},6000)}
 const anim=!!MPO.m3new;MPO.m3new=false;
 if(M3.view&&!M3.view.dead){const V=M3.view;if(V.r.domElement.parentElement!==h)h.prepend(V.r.domElement);if(V.sig!==m3Sig()||V.C.dark!==m3Col().dark){V.C=m3Col();V.build()}if(V.fi!==MPO.f)V.floor(MPO.f);V.pick(MPO.sel&&MPO.sel.k==="b"?MPO.sel.id:null);if(anim){V.build();V.anim()}m3Focus();return}
 h.classList.add("load");m3Lib().then(L=>{if(!MPO||!$("#mp3h")||M3.view)return;const hh=$("#mp3h");
  M3.view=m3View(L,hh,{interactive:true,auto:true,onPick:(b,fi)=>{if(!MPO)return;if(b){if(fi!==MPO.f)MPO.f=fi;MPO.sel={k:"b",id:b.id};vib(6)}else MPO.sel=null;mpDraw();if(b)mpFocusSide()}});
  const V=M3.view;V.r.domElement.setAttribute("role","img");V.r.domElement.setAttribute("aria-label","Maqueta en 3D del edificio");hh.prepend(V.r.domElement);
  V.floor(MPO.f,true);V.pick(MPO.sel&&MPO.sel.k==="b"?MPO.sel.id:null);if(anim||!M3.seen){V.anim();M3.seen=1}hh.classList.remove("load")}).catch(()=>{toast("No se ha podido cargar la vista 3D");MPO.v3=false;mpDraw()})}
function m3Focus(){const V=M3.view;if(!V||!V.m)return;const id=MPO&&MPO.sel&&MPO.sel.k==="b"?MPO.sel.id:null;if(!id){V.goal.tx+=(0-V.goal.tx);V.goal.tz=0;return}
 const g=V.m.bins.find(b=>b.userData.b.id===id);if(!g)return;const f=g.parent,p=new V.L.Vector3();g.getWorldPosition(p);V.goal.tx=p.x*.5;V.goal.tz=p.z*.5;V.goal.ty=f.userData.base+f.userData.tl+.8}
{const d0=mpDraw;mpDraw=function(){d0.apply(this,arguments);try{m3Sync()}catch(e){console.warn(e)}}}
{const o0=mapOpen;mapOpen=function(){const was=!!MPO;o0.apply(this,arguments);if(!was&&MPO){MPO.v3=m3Ok()&&m3Has()&&S.get("ep_map3d",true)!==false;MPO.m3new=false;mpDraw()}}}
{const c0=mapClose;mapClose=function(){if(M3.view){M3.view.dispose();M3.view=null}c0.apply(this,arguments)}}
/* Al pulsar «Listo» en el editor, el plano se convierte en maqueta */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mped");if(!b||!MPO||!MPO.edit)return;if(m3Ok()&&m3Has()){MPO.v3=true;MPO.m3new=true;S.set("ep_map3d",true)}},true);

/* ---------- Captura 3D para el widget de Inicio ---------- */
async function m3Snap(fi){const key=m3Sig()+"|"+fi;if(M3.snap[key])return M3.snap[key];const L=await m3Lib();
 const host=document.createElement("div");host.style.cssText="position:fixed;left:-9999px;top:0;width:760px;height:470px;pointer-events:none";document.body.appendChild(host);
 let V;try{V=m3View(L,host,{snap:true});V.floor(fi,true);V.goal.az=.62;V.goal.po=.9;V.frame(true);V.cur.d*=.8;
  /* un solo fotograma */const c=V.cur,cam=V.cam,sp=Math.sin(c.po);cam.position.set(c.tx+c.d*sp*Math.sin(c.az),c.ty+c.d*Math.cos(c.po),c.tz+c.d*sp*Math.cos(c.az));cam.lookAt(c.tx,c.ty,c.tz);
  const S=Math.max(V.m.W,V.m.H);V.sun.position.set(S*.55,c.ty+S*1.3,S*.35);V.sun.target.position.set(0,c.ty-2,0);V.r.render(V.sc,cam);
  const u=V.r.domElement.toDataURL("image/png");M3.snap={};M3.snap[key]=u;return u}finally{try{V&&V.dispose()}catch(e){}host.remove()}}
{const w0=wMapa;wMapa=function(){w0.apply(this,arguments);try{const b=$("#w-mapa");if(!b||!m3Ok()||!m3Has())return;const fi=typeof WMF==="number"?WMF:0,p=MAP.pl[fi];if(!p||!p.rs.length)return;
 const btn=b.querySelector(".mpwm");if(!btn)return;btn.classList.add("m3w");if(!btn.querySelector(".m3b"))btn.insertAdjacentHTML("beforeend",`<span class="m3b" aria-hidden="true">3D</span>`);
 const go=()=>m3Snap(fi).then(u=>{const bb=$("#w-mapa .mpwm");if(!bb||WMF!==fi)return;let im=bb.querySelector("img.m3i");if(!im){im=new Image();im.className="m3i";im.alt="";im.onload=()=>im.classList.add("on");bb.appendChild(im)}if(im.src!==u)im.src=u}).catch(()=>{});
 const k=m3Sig()+"|"+fi;if(M3.snap[k])go();else if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2500});else setTimeout(go,1200)}catch(e){}}}

/* ---------- Modo pantalla: la maqueta girando sola ---------- */
{const kr1=kioRender;kioRender=function(){kr1.apply(this,arguments);try{if(!KIO||!m3Ok()||!m3Has())return;const v=KIO.querySelector(".kmpv");if(!v)return;
 const L=MAP.pl.filter(p=>p.rs.length||p.it.length),p=L[TIPI%L.length],fi=MAP.pl.indexOf(p);v.classList.add("m3k");
 const put=()=>{const V=M3.tv;if(!V||!KIO)return;const vv=KIO.querySelector(".kmpv");if(!vv)return;const sv=vv.querySelector("svg");if(sv)sv.remove();if(V.r.domElement.parentElement!==vv){vv.appendChild(V.r.domElement);if(V.ro){V.ro.disconnect();V.ro.observe(vv)}V.host=vv;V.size()}
  if(V.sig!==m3Sig())V.build();if(V.fi!==fi)V.floor(fi);V.frame()};
 if(M3.tv&&!M3.tv.dead){put();return}
 m3Lib().then(L3=>{if(!KIO||M3.tv)return;const vv=KIO.querySelector(".kmpv");if(!vv)return;M3.tv=m3View(L3,vv,{auto:true,dark:true});M3.tv.floor(fi,true);M3.tv.anim();put()}).catch(()=>{})}catch(e){}}}
{const kc0=kioClose;kioClose=function(){if(M3.tv){M3.tv.dispose();M3.tv=null}kc0.apply(this,arguments)}}
