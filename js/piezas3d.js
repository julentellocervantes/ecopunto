/* EcoPunto · las piezas de las maquetas en 3D, para la web y para la app.
   P3(L) devuelve lo que comparten la portada (web/escena.js), las vitrinas (web/vitrinas.js), los contenedores
   (contenedores3d.js), los negocios (negocios3d.js) y la acera (acera3d.js). Todo se modela aquí con
   prismas: un Molde junta muchas piezas en una sola malla con el color en cada vértice, así que una maqueta entera
   se pinta de una vez y va suave también en un móvil. El contorno grueso en tinta es el mismo de las tarjetas.
   L es el three.js recortado de la app (vendor/three-ep.min.js). No hace falta ninguna imagen ni modelo externo. */

/* Lo demás del 3D (objetos, contenedores, negocios, acera) se pide cuando hace falta: trae3("objetos3d","acera3d"). Llegan a la vez y se
   ejecutan en orden, con la misma versión que este archivo */
const trae3=(()=>{const M={},yo=(document.currentScript&&document.currentScript.src)||new URL("js/piezas3d.js",document.baseURI).href;
 return(...F)=>Promise.all(F.map(f=>M[f]||(M[f]=new Promise((ok,no)=>{const s=document.createElement("script");s.async=false;s.src=yo.replace("piezas3d.js",f+".js");s.onload=()=>ok();s.onerror=()=>{delete M[f];s.remove();no(new Error("No se pudo cargar "+f))};document.head.appendChild(s)}))))})();

/* ¿Hay tarjeta gráfica de verdad? Con WebGL por software la maqueta iría a trompicones: mejor sin ella */
const gl3=(()=>{let r=null;return()=>{if(r!==null)return r;try{const c=document.createElement("canvas"),g=c.getContext("webgl2");r=!!g;
 if(g){const d=g.getExtension("WEBGL_debug_renderer_info"),n=String(d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):"");if(/swiftshader|llvmpipe|softpipe|software/i.test(n))r=false;
  const l=g.getExtension("WEBGL_lose_context");l&&l.loseContext()}}catch(e){r=false}return r}})();

/* three.js y la letra de la web (los rótulos se dibujan en un lienzo y tienen que salir con ella) */
const listo3=()=>Promise.all([m3Lib(),document.fonts&&document.fonts.load?Promise.race([document.fonts.load('900 40px "EP Stencil",Stencil'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):null]).then(([L])=>L);

const cl3=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss3=(a,b,v)=>{const t=cl3((v-a)/(b-a));return t*t*(3-2*t)},mix3=(a,b,t)=>a+(b-a)*t;
/* llega pasándose un poco y vuelve, como algo que cae y se asienta */
const back3=(t,c=1.5)=>t<=0?0:t>=1?1:1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);

/* Si no llega a unos 40 cuadros por segundo, baja la resolución. Si con menos resolución va igual de lento, es el navegador
   ahorrando batería (el iPhone se queda en 30): entonces la recupera */
function ritmo3(R,talla){const p0=R.getPixelRatio();let n=0,s=0,f=0,antes=0;
 return ms=>{if(f>3||ms>250)return;s+=ms;if(++n<50)return;const m=s/n;n=s=0;
  if(f===0||f===2){if(m<25)return;antes=m;f++;R.setPixelRatio(p0*(f===1?.72:.5));talla()}
  else if(m>antes*.86){R.setPixelRatio(p0*(f===1?1:.72));talla();f=9}else f=f===1?2:4}}

const P3=(()=>{let K=null;return L=>K||(K=piezas(L));
function piezas(L){
 const TINTA="#16181A",BLANCO="#FFFFFF",HORMIGON="#E9ECE6",VIDRIO="#33475C",KRAFT="#DDB67E",KRAFT2="#B98B53";
 const Geo=Object.getPrototypeOf(L.BoxGeometry),Att=new L.BoxGeometry(1,1,1).attributes.position.constructor;
 const cols=new Map(),C=h=>{let c=cols.get(h);if(!c)cols.set(h,c=new L.Color(h));return c};
 const osc=(h,k)=>"#"+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,"0")).join("");
 const V=new L.Vector3(),N=new L.Vector3(),A=new L.Vector3(),B=new L.Vector3();

 /* Los materiales son los mismos para todo: menos programas que compilar y nada que esperar al bajar */
 const MT={cuerpo:new L.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),
  raya:new L.LineBasicMaterial({color:TINTA,transparent:true,opacity:.55}),borde:new L.MeshBasicMaterial({color:TINTA,side:1})};

 /* Contornos vistos desde arriba: [x,z] en orden, siempre convexos */
 const rect=(w,d,r=0,n=4)=>{if(!r)return[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];const P=[];
  [[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]].forEach(([a,b,g])=>{for(let i=0;i<=n;i++){const t=(g+90*i/n)*Math.PI/180;P.push([a*(w/2-r)+Math.cos(t)*r,b*(d/2-r)+Math.sin(t)*r])}});return P};
 const circ=(r,n=20)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*Math.PI*2)*r,Math.sin(i/n*Math.PI*2)*r]);

 class Molde{
  constructor(borde=.035){this.t=borde;this.p=[];this.n=[];this.c=[];this.q=[];this.l=[];this.h=[];this.hq=[];this.o=new L.Group()}
  /* lo que se añade dentro de fn va colocado y girado así */
  en(o,fn){const g=new L.Group(),pa=this.o;g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.set(o.rx||0,o.ry||0,o.rz||0);if(o.s)g.scale.setScalar(o.s);pa.add(g);g.updateWorldMatrix(true,false);this.o=g;fn(this);this.o=pa;return this}
  _p(a,x,y,z){V.set(x,y,z).applyMatrix4(this.o.matrixWorld);a.push(V.x,V.y,V.z)}
  /* Prisma: base convexa, altura, color y sitio de la base. k: cuánto se abre o se cierra arriba; dx, dz: cuánto se desplaza arriba.
     raya:false sin líneas finas; borde:false sin contorno grueso; t: grosor del contorno */
  prisma(pts,h,color,x=0,y=0,z=0,o={}){
   let a=0;const n=pts.length;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1]}if(a<0)pts=[...pts].reverse();
   const kx=o.kx??o.k??1,kz=o.kz??o.k??1,dx=o.dx||0,dz=o.dz||0,T=pts.map(p=>[p[0]*kx+dx,p[1]*kz+dz]),c=C(color),ct=o.arriba?C(o.arriba):c;
   const F=pts.map((p,i)=>{const q=pts[(i+1)%n],t=T[i],u=T[(i+1)%n];A.set(t[0]-p[0],h,t[1]-p[1]);B.set(u[0]-p[0],h,u[1]-p[1]);N.crossVectors(A,B);
    if(N.lengthSq()<1e-9){A.set(u[0]-p[0],h,u[1]-p[1]);B.set(q[0]-p[0],0,q[1]-p[1]);N.crossVectors(A,B)}N.normalize();return[N.x,N.y,N.z]});
   const suave=F.map((f,i)=>{const g=F[(i+n-1)%n];return f[0]*g[0]+f[1]*g[1]+f[2]*g[2]>.78});
   const media=(f,g)=>{N.set(f[0]+g[0],f[1]+g[1],f[2]+g[2]).normalize();return[N.x,N.y,N.z]};
   const v=(px,py,pz,nn,cc)=>{this._p(this.p,x+px,y+py,z+pz);N.set(nn[0],nn[1],nn[2]).transformDirection(this.o.matrixWorld);this.n.push(N.x,N.y,N.z);this.c.push(cc.r,cc.g,cc.b)};
   for(let i=0;i<n;i++){const j=(i+1)%n,b=this.p.length/3,na=suave[i]?media(F[i],F[(i+n-1)%n]):F[i],nb=suave[j]?media(F[i],F[j]):F[i];
    v(pts[i][0],0,pts[i][1],na,c);v(pts[j][0],0,pts[j][1],nb,c);v(T[j][0],h,T[j][1],nb,c);v(T[i][0],h,T[i][1],na,c);this.q.push(b,b+3,b+2,b,b+2,b+1)}
   [[T,h,[0,1,0],1],[pts,0,[0,-1,0],0]].forEach(([Q,yy,nn,up])=>{const b=this.p.length/3;Q.forEach(p=>v(p[0],yy,p[1],nn,up?ct:c));for(let i=1;i<n-1;i++)up?this.q.push(b,b+i+1,b+i):this.q.push(b,b+i,b+i+1)});
   if(o.raya!==false)for(let i=0;i<n;i++){const j=(i+1)%n;this._p(this.l,x+T[i][0],y+h,z+T[i][1]);this._p(this.l,x+T[j][0],y+h,z+T[j][1]);
    this._p(this.l,x+pts[i][0],y,z+pts[i][1]);this._p(this.l,x+pts[j][0],y,z+pts[j][1]);
    if(!suave[i]){this._p(this.l,x+pts[i][0],y,z+pts[i][1]);this._p(this.l,x+T[i][0],y+h,z+T[i][1])}}
   if(o.borde!==false&&this.t){const t=o.t??this.t,m=pts.map((p,i)=>{const e=(q,r)=>{const X=r[1]-q[1],Z=q[0]-r[0],l=Math.hypot(X,Z)||1;return[X/l,Z/l]},e1=e(pts[(i+n-1)%n],p),e2=e(p,pts[(i+1)%n]),k=t/Math.max(.35,1+e1[0]*e2[0]+e1[1]*e2[1]);return[(e1[0]+e2[0])*k,(e1[1]+e2[1])*k]}),b=this.h.length/3;
    pts.forEach((p,i)=>this._p(this.h,x+p[0]+m[i][0],y-t,z+p[1]+m[i][1]));T.forEach((p,i)=>this._p(this.h,x+p[0]+m[i][0],y+h+t,z+p[1]+m[i][1]));
    for(let i=0;i<n;i++){const j=(i+1)%n;this.hq.push(b+i,b+n+i,b+n+j,b+i,b+n+j,b+j)}
    for(let i=1;i<n-1;i++)this.hq.push(b+n,b+n+i+1,b+n+i,b,b+i,b+i+1)}
   return this}
  caja(w,h,d,color,x,y,z,o={}){return this.prisma(rect(w,d,o.r||0,o.n),h,color,x,y,z,o)}
  cil(r,h,color,x,y,z,o={}){return this.prisma(circ(r,o.n||20),h,color,x,y,z,o)}
  /* Perfil [x,y] visto de frente, con fondo f hacia los dos lados de z */
  perfil(pts,f,color,x=0,y=0,z=0,o={}){return this.en({x,y,z:z+f/2,rx:-Math.PI/2},m=>m.prisma(pts,f,color,0,0,0,o))}
  malla({sombra=true,recibe=true}={}){const G=new L.Group(),geo=(p,q,n,c)=>{const g=new Geo();g.setAttribute("position",new Att(p,3));if(n)g.setAttribute("normal",new Att(n,3));if(c)g.setAttribute("color",new Att(c,3));if(q)g.setIndex(q);return g};
   const M=new L.Mesh(geo(this.p,this.q,this.n,this.c),MT.cuerpo);M.castShadow=sombra;M.receiveShadow=recibe;G.add(M);G.cuerpo=M;
   if(this.l.length)G.add(new L.LineSegments(geo(this.l),MT.raya));if(this.h.length)G.add(new L.Mesh(geo(this.h,this.hq),MT.borde));return G}
 }
 /* Bolas y aros con su contorno */
 const mat=c=>new L.MeshLambertMaterial({color:c,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),tinta=()=>MT.borde,junta=(...o)=>{const g=new L.Group();g.add(...o);return g};
 const som=o=>{o.traverse(q=>{if(q.isMesh&&!q.material.isMeshBasicMaterial){q.castShadow=q.receiveShadow=true}});return o};
 const bola=(r,c,t=.03,N=18,M=12)=>{const g=(r,a=N,b=M)=>{const p=[],q=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const u=i/a*Math.PI*2,v=j/b*Math.PI;p.push(r*Math.sin(v)*Math.cos(u),r*Math.cos(v),r*Math.sin(v)*Math.sin(u))}
   for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;q.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}const e=new Geo();e.setAttribute("position",new Att(p,3));e.setAttribute("normal",new Att(p.map(v=>v/r),3));e.setIndex(q);return e};
  return som(junta(new L.Mesh(g(r),mat(c)),new L.Mesh(g(r+t),tinta())))};
 const aro=(r,g,c,esq=.055,arco=Math.PI*2)=>junta(new L.Mesh(new L.TorusGeometry(r,g,14,36,arco),new L.MeshLambertMaterial({color:c})),new L.Mesh(new L.TorusGeometry(r,g+esq,14,36,arco),tinta()));
 /* Dibujo en un lienzo para una pegatina, un rótulo o una pantalla */
 const lienzo=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new L.CanvasTexture(c);t.colorSpace=L.SRGBColorSpace;t.anisotropy=4;return t};
 const lamina=(w,h,mapa,o={})=>new L.Mesh(new L.PlaneGeometry(w,h),new L.MeshBasicMaterial(Object.assign({map:mapa,toneMapped:false},o)));

 const qr=(x,o,u,papel="#fff",tinta=TINTA)=>{x.fillStyle=papel;x.fillRect(o-2*u,o-2*u,25*u,25*u);x.fillStyle=tinta;let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
  const fin=(a,b)=>{x.fillStyle=tinta;x.fillRect(o+a*u,o+b*u,7*u,7*u);x.fillStyle=papel;x.fillRect(o+(a+1)*u,o+(b+1)*u,5*u,5*u);x.fillStyle=tinta;x.fillRect(o+(a+2)*u,o+(b+2)*u,3*u,3*u)};
  for(let i=0;i<21;i++)for(let j=0;j<21;j++){if((i<8&&j<8)||(i>12&&j<8)||(i<8&&j>12))continue;if(r()<.5)x.fillRect(o+i*u,o+j*u,u,u)}fin(0,0);fin(14,0);fin(0,14)};
 let QR=null;const qrMat=()=>QR||(QR=new L.MeshBasicMaterial({map:lienzo(125,125,x=>qr(x,10,5)),toneMapped:false}));
 /* la pegatina con el QR que lleva cada contenedor, de l de lado */
 const pegatina=(l=.34)=>Object.assign(new L.Mesh(new L.PlaneGeometry(l,l),qrMat()),{name:"qr"});

 /* Contenedor de ruedas con su QR. La tapa va aparte, con la bisagra detrás, para que se abra. Mide .84 de ancho y 1 de alto */
 const geoCont=new Map();
 function contenedor(color){let M=geoCont.get(color);
  if(!M){const a=new Molde(.03),b=new Molde(.03);
   a.prisma(rect(.6,.58,.07,3),.86,color,0,.05,0,{k:1.2,raya:false});a.caja(.79,.08,.77,osc(color,.8),0,.86,0,{r:.08,n:3});
   [-.27,.27].forEach(x=>a.en({x,y:.1,z:-.33,rz:Math.PI/2},m=>m.cil(.1,.09,"#2B2F33",0,-.045,0,{n:12})));
   b.caja(.86,.07,.84,osc(color,.72),0,0,.39,{r:.09,n:3});b.caja(.56,.05,.5,osc(color,.82),0,.07,.39,{r:.06,n:3,raya:false});b.caja(.3,.05,.07,TINTA,0,.0,.84,{borde:false});
   M=[a,b];geoCont.set(color,M)}
  const g=new L.Group(),tapa=new L.Group();g.add(M[0].malla(),tapa);tapa.position.set(0,.94,-.39);tapa.add(M[1].malla());
  const q=pegatina();q.position.set(0,.5,.336);q.rotation.x=.07;g.add(q);g.tapa=tapa;
  /* 0 cerrada, 1 abierta del todo */
  g.abre=v=>{tapa.rotation.x=-1.85*v};return g}

 /* El camión del gestor: mira hacia +x. g.ruedas giran con ir(metros); g.brazo levanta el contenedor (0 en el suelo, 1 volcado) */
 function camion(){const g=new L.Group(),m=new Molde(.045),VE="#2B8150",MET="#3A4046",CR="#26323D";
  m.caja(5.9,.24,1.5,MET,-.1,.5,0,{raya:false});
  /* cabina con el parabrisas inclinado */
  m.perfil([[1.72,.42],[3.02,.42],[3.1,1.32],[2.74,2.38],[1.72,2.38]],2.06,BLANCO);
  m.caja(1.12,.1,1.9,"#D5DAD2",2.2,2.38,0,{r:.08,n:3,raya:false});
  m.en({x:2.915,y:1.86,rz:1.899},q=>q.caja(.88,.05,1.76,CR,0,-.03,0,{borde:false}));
  [-1,1].forEach(s=>{m.perfil([[1.98,1.38],[2.86,1.38],[2.62,2.14],[1.98,2.14]],.05,CR,0,0,s*1.03,{borde:false});
   m.caja(.16,.05,.05,TINTA,2.12,1.2,s*1.05,{borde:false});m.caja(.08,.2,.36,"#FFF3B0",3.03,.74,s*.72,{borde:false});m.caja(.12,.42,.2,TINTA,3.02,1.5,s*1.22,{borde:false})});
  m.caja(.2,.26,2.1,MET,3.05,.36,0,{raya:false});m.caja(.05,.3,.95,"#C9CFC7",3.07,.98,0,{borde:false});
  /* caja compactadora, con sus costillas, y la tolva de atrás */
  m.caja(3.75,1.98,2.14,VE,-.27,.74,0,{r:.1,n:3});
  [-1.72,-.98,.46,1.18].forEach(x=>[-1,1].forEach(s=>m.caja(.1,1.76,.07,osc(VE,.78),x,.84,s*1.09,{borde:false})));
  m.caja(3.5,.1,1.7,osc(VE,.8),-.27,2.72,0,{r:.08,n:3,raya:false});
  m.perfil([[-2.14,.62],[-2.14,2.72],[-2.62,2.72],[-3.16,1.62],[-3.16,1.02],[-2.78,.62]],1.98,osc(VE,.86));
  m.en({x:-2.89,y:2.17,rz:1.115},q=>q.caja(.98,.05,1.66,"#1B1F22",0,-.02,0,{borde:false}));
  for(let i=0;i<8;i++)m.caja(.05,.2,.235,i%2?"#C23A2C":BLANCO,-3.17,.98-.32,-.82+i*.235,{borde:false,raya:false});
  g.add(m.malla());
  /* el dibujo del costado: las tres flechas del reciclaje */
  const mapa=lienzo(256,256,(x,w)=>{x.clearRect(0,0,w,w);x.lineWidth=26;x.lineCap="round";[["#F2C21F",-78],["#FFFFFF",42],["#8FD3FF",162]].forEach(([c,a])=>{x.strokeStyle=c;x.fillStyle=c;const r=78,a0=a*Math.PI/180,a1=(a+76)*Math.PI/180;x.beginPath();x.arc(w/2,w/2,r,a0,a1);x.stroke();
    x.save();x.translate(w/2+Math.cos(a1)*r,w/2+Math.sin(a1)*r);x.rotate(a1+Math.PI/2);x.beginPath();x.moveTo(44,0);x.lineTo(-4,-34);x.lineTo(-4,34);x.fill();x.restore()})});
  [-1,1].forEach(s=>{const d=lamina(1.36,1.36,mapa,{transparent:true});d.position.set(-.26,1.74,s*1.085);d.rotation.y=s<0?Math.PI:0;g.add(d)});
  /* luz ámbar */
  const luz=new L.Mesh(new L.BoxGeometry(.24,.16,.24),new L.MeshBasicMaterial({color:"#FF9F1A",toneMapped:false}));luz.position.set(2.1,2.57,.5);g.add(luz);g.luz=luz;
  /* ruedas */
  const r=new Molde(.045);r.en({rx:Math.PI/2},q=>{q.cil(.46,.34,"#22262A",0,-.17,0,{n:18});q.cil(.24,.38,"#C9CFC7",0,-.19,0,{n:10,borde:false});q.caja(.34,.4,.09,"#8A918B",0,-.2,0,{borde:false});q.caja(.09,.4,.34,"#8A918B",0,-.2,0,{borde:false})});
  g.ruedas=[];[2.32,-1.02,-1.98].forEach(x=>[-1,1].forEach(s=>{const w=r.malla();w.position.set(x,.46,s*.86);g.add(w);g.ruedas.push(w)}));
  g.ir=d=>g.ruedas.forEach(w=>w.rotation.z=-d/.46);
  /* brazo elevador, con el contenedor cogido (hueco: g.gancho) */
  const b=new L.Group(),bm=new Molde(.035);b.position.set(-3.0,1.62,0);[-.62,.62].forEach(z=>bm.en({z},q=>{q.perfil([[-.1,.08],[.1,.02],[-.36,-.92],[-.52,-.86]],.12,MET)}));bm.caja(.1,.12,1.3,"#F2C21F",-.44,-.92,0,{raya:false});
  b.add(bm.malla());const ga=new L.Group();ga.position.set(-.98,-1.62,0);ga.rotation.y=Math.PI/2;b.add(ga);g.add(b);g.gancho=ga;g.brazo=v=>{b.rotation.z=-2.05*v};
  return g}

 /* Hoja con cabecera de color: tipo decide el dibujo. Mira hacia +z, mide 1.5 × 2.05. lengua [cuál, de cuántas]: el separador que asoma */
 const HOJA={
  indice:(x,w,h)=>{for(let i=0;i<6;i++){const y=226+i*96;x.fillStyle=i<5?"#2B8150":"#E3E7E1";x.beginPath();x.arc(92,y,24,0,7);x.fill();if(i<5){x.strokeStyle="#fff";x.lineWidth=8;x.beginPath();x.moveTo(80,y);x.lineTo(89,y+10);x.lineTo(105,y-10);x.stroke()}x.fillStyle="#C9CFC7";x.fillRect(140,y-10,[330,290,350,240,310,270][i],20)}},
  tabla:(x,w,h)=>{const T=["#1F5FAF","#F2C21F","#2B8150","#7B4A26","#1F5FAF","#5E6366","#2B8150"];T.forEach((c,i)=>{const y=212+i*84;x.fillStyle=i%2?"#F4F6F2":"#fff";x.fillRect(44,y-36,w-88,84);x.fillStyle=c;x.fillRect(62,y-16,34,34);x.fillStyle="#AEB6AD";x.fillRect(122,y-9,150,18);x.fillRect(306,y-9,90,18);x.fillStyle=TINTA;x.fillRect(440,y-9,[70,48,62,84,52,40,66,58][i],18)})},
  barras:(x,w,h)=>{[["#1F5FAF",.92],["#7B4A26",.78],["#F2C21F",.68],["#2B8150",.52],["#5E6366",.34],["#D9711C",.2]].forEach(([c,k],i)=>{x.fillStyle=c;x.fillRect(66+i*82,640-k*400,58,k*400)});x.fillStyle=TINTA;x.fillRect(50,640,w-100,8);x.fillStyle="#C9CFC7";[700,740].forEach((y,i)=>x.fillRect(66,y,[430,300][i],18))},
  plan:(x,w,h)=>{x.lineWidth=46;x.strokeStyle="#E3E7E1";x.beginPath();x.arc(w/2,390,128,0,7);x.stroke();x.strokeStyle="#7B4A26";x.beginPath();x.arc(w/2,390,128,-Math.PI/2,Math.PI*.62);x.stroke();x.fillStyle="#C9CFC7";[600,644,688,732].forEach((y,i)=>x.fillRect(66,y,[430,360,410,250][i],18))},
  albaran:(x,w,h)=>{x.fillStyle="#C9CFC7";[232,276].forEach((y,i)=>x.fillRect(56,y,[300,220][i],20));x.strokeStyle=TINTA;x.lineWidth=6;x.strokeRect(56,340,w-112,190);x.fillStyle="#1F5FAF";x.fillRect(80,368,44,44);x.fillStyle=TINTA;x.font='900 62px "EP Stencil",Stencil,sans-serif';x.fillText("312 kg",150,412);x.font='700 38px Atkinson,sans-serif';x.fillText("LER 20 01 01",80,492);
   x.strokeStyle="#1F5FAF";x.lineWidth=9;x.lineCap="round";x.beginPath();x.moveTo(330,690);x.bezierCurveTo(360,590,390,720,410,660);x.bezierCurveTo(430,610,440,710,500,640);x.stroke();x.fillStyle="#AEB6AD";x.fillRect(310,730,220,8)},
  permiso:(x,w,h)=>{x.fillStyle="#C9CFC7";[236,284,332,380].forEach((y,i)=>x.fillRect(56,y,[430,470,390,300][i],20));x.strokeStyle="#C23A2C";x.lineWidth=14;x.beginPath();x.arc(410,610,92,0,7);x.stroke();x.lineWidth=16;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(366,612);x.lineTo(398,646);x.lineTo(456,576);x.stroke()}};
 const texHoja=new Map();
 function hoja(tipo,color,{lengua=null}={}){const g=new L.Group(),m=new Molde(.028),k=tipo+color;
  m.en({rx:Math.PI/2,z:-.02},q=>{q.caja(1.5,.03,2.05,"#FFFEFB",0,0,0,{raya:false});if(lengua)q.caja(.2,.03,1.7/lengua[1]-.03,color,.84,0,-.92+1.84*(lengua[0]+.5)/lengua[1],{r:.05,n:3,raya:false})});g.add(m.malla());
  let t=texHoja.get(k);if(!t){t=lienzo(588,804,(x,w,h)=>{x.fillStyle="#FFFEFB";x.fillRect(0,0,w,h);x.fillStyle=color;x.fillRect(0,0,w,132);x.fillStyle=color==="#F2C21F"?TINTA:"#fff";x.fillRect(48,50,250,34);HOJA[tipo](x,w,h)});texHoja.set(k,t)}
  const d=lamina(1.48,2.03,t);d.position.z=.014;g.add(d);g.cara=d;return g}

 /* La carpeta de cartón, de pie y de frente, con el lomo a la izquierda: abre(0) cerrada, abre(1) abierta. Las hojas van en g.dentro */
 function carpeta(){const g=new L.Group(),a=new Molde(.05),b=new Molde(.05),W=1.9,H=2.5;
  a.en({rx:Math.PI/2},q=>{q.caja(W,.07,H,KRAFT,0,0,0,{r:.07,n:3,raya:false});q.caja(.86,.07,.44,KRAFT,W/2-.62,0,-H/2-.07,{r:.08,n:3,raya:false})});
  a.en({x:-W/2-.02,y:0,z:.2,rx:Math.PI/2},q=>q.caja(.07,.44,H,KRAFT2,0,-.22,0,{raya:false}));
  g.add(a.malla());const t=new L.Group();t.position.set(-W/2-.02,0,.42);b.en({rx:Math.PI/2},q=>q.caja(W,.06,H,KRAFT,W/2,0,0,{r:.07,n:3,raya:false}));t.add(b.malla());
  const et=lamina(1.15,.86,lienzo(460,344,(x,w,h)=>{x.fillStyle="#FFFEFB";x.fillRect(0,0,w,h);x.strokeStyle=TINTA;x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);[["#F2C21F",-84],["#2B8150",36],["#1F5FAF",156]].forEach(([c,q])=>{x.strokeStyle=c;x.lineWidth=20;x.lineCap="round";x.beginPath();x.arc(w/2,140,62,q*Math.PI/180,(q+84)*Math.PI/180);x.stroke()});x.fillStyle=TINTA;x.fillRect(110,252,w-220,18);x.fillStyle="#AEB6AD";x.fillRect(150,288,w-300,14)}));
  et.position.set(W/2,.28,.072);t.add(et);g.add(t);const d=new L.Group();d.position.set(0,0,.09);g.add(d);g.dentro=d;g.tapa=t;g.abre=v=>{t.rotation.y=-2.62*v};return g}

 /* El móvil de quien vacía: pantalla de lectura y, al leer el QR, la recogida apuntada. Mira hacia +z, mide .92 × 1.9 */
 function movil(){const g=new L.Group(),m=new Molde(.035);m.en({rx:Math.PI/2,z:-.1},q=>q.caja(.92,.1,1.9,"#22262A",0,0,0,{r:.14,n:5,raya:false}));g.add(m.malla());
  const fondo=(x,w,h,c)=>{x.clearRect(0,0,w,h);x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(0,0,w,h,44):x.rect(0,0,w,h);x.fill()};
  const lee=lienzo(352,744,(x,w,h)=>{fondo(x,w,h,"#10212F");qr(x,86,8.6);x.strokeStyle="#F2C21F";x.lineWidth=16;x.lineCap="round";[[44,44,1,1],[308,44,-1,1],[44,308,1,-1],[308,308,-1,-1]].forEach(([a,b,s,t])=>{x.beginPath();x.moveTo(a+s*58,b);x.lineTo(a,b);x.lineTo(a,b+t*58);x.stroke()});x.fillStyle="#ffffff30";[430,474].forEach((y,i)=>x.fillRect(66,y,[220,150][i],20));x.fillStyle="#F2C21F";x.beginPath();x.roundRect?x.roundRect(56,606,240,78,24):x.rect(56,606,240,78);x.fill()});
  const ok=lienzo(352,744,(x,w,h)=>{fondo(x,w,h,"#2B8150");x.fillStyle="#fff";x.beginPath();x.arc(w/2,240,104,0,7);x.fill();x.strokeStyle="#2B8150";x.lineWidth=26;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(126,244);x.lineTo(164,284);x.lineTo(230,200);x.stroke();x.fillStyle="#fff";x.textAlign="center";x.font='900 108px "EP Stencil",Stencil,sans-serif';x.fillText("4,5 kg",w/2,490);x.fillStyle="#ffffffa0";[560,602].forEach((y,i)=>x.fillRect(w/2-[110,74][i],y,[220,148][i],20))});
  const p=lamina(.82,1.74,lee,{transparent:true});p.position.z=.006;g.add(p);let e=0;g.leido=v=>{const n=v?1:0;if(n===e)return;e=n;p.material.map=n?ok:lee};return g}

 return{L,Geo,Att,C,MT,Molde,rect,circ,osc,mat,tinta,som,bola,aro,lienzo,lamina,qr,pegatina,contenedor,camion,hoja,carpeta,movil,TINTA,BLANCO,HORMIGON,VIDRIO,KRAFT,KRAFT2}
}})();

/* Junta en pocas mallas todo lo que no se mueve por separado: con muchos modelos a la vez es lo que más se nota en un móvil.
   posturas: funciones que ponen el modelo en cada una de sus posturas; lo que no cambia en ninguna se funde con el grupo del que cuelga.
   Los colores lisos pasan a los vértices, así que el cuerpo entero es una sola malla, y el contorno, otra */
function funde3(L,g,posturas){const K=P3(L),{Geo,Att,MT}=K,M4=g.matrix.constructor,M3N=g.normalMatrix.constructor,v=new L.Vector3(),TODO=[];g.traverse(o=>TODO.push(o));
 const foto=()=>TODO.map(o=>{if(o.matrixAutoUpdate)o.updateMatrix();return o.matrix.elements.map(e=>Math.round(e*1e4)).join()+(o.visible?"":"x")});
 const F=posturas.map(p=>{p();return foto()}),vivo=new Set(TODO.filter((o,i)=>o===g||F.some(f=>f[i]!==F[0][i])));posturas[0]();foto();
 const une=l=>{const con=k=>l.every(([o])=>o.geometry.attributes[k]),liso=l[0][2]==="cuerpo",nor=con("normal"),uv=!liso&&con("uv"),P=[],N=[],C=[],U=[],I=[],n3=new M3N();
  l.forEach(([o,m])=>{const a=o.geometry.attributes,b=P.length/3,x=o.geometry.index,n=a.position.count,c=o.material.color,cv=o.material.vertexColors&&a.color,gira=m.determinant()<0;n3.getNormalMatrix(m);
   for(let i=0;i<n;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m);P.push(v.x,v.y,v.z);if(nor){v.fromBufferAttribute(a.normal,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z)}
    if(liso)cv?C.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i)):C.push(c.r,c.g,c.b);if(uv)U.push(a.uv.getX(i),a.uv.getY(i))}
   const q=x?i=>x.getX(i):i=>i,t=x?x.count:n;if(o.isLineSegments||!gira)for(let i=0;i<t;i++)I.push(b+q(i));else for(let i=0;i<t;i+=3)I.push(b+q(i),b+q(i+2),b+q(i+1))});
  const e=new Geo();e.setAttribute("position",new Att(P,3));if(nor)e.setAttribute("normal",new Att(N,3));if(liso)e.setAttribute("color",new Att(C,3));if(uv)e.setAttribute("uv",new Att(U,2));e.setIndex(I);return e};
 const clase=o=>{const m=o.material;return m.isMeshLambertMaterial&&!m.map&&!m.transparent?"cuerpo":m===MT.borde?"borde":m.uuid};
 const arma=A=>{const G=new Map(),H=[],baja=(o,M)=>o.children.forEach(c=>{if(vivo.has(c)||!(c.isGroup||c.isMesh||c.isLineSegments)){H.push([c,M]);return}if(!c.visible)return;const Q=new M4().multiplyMatrices(M,c.matrix);
   if(c.geometry){const cl=clase(c),k=[cl,c.isMesh?1:0,c.castShadow,c.receiveShadow,c.renderOrder,c.name].join();(G.get(k)||G.set(k,[]).get(k)).push([c,Q,cl])}baja(c,Q)});
  baja(A,new M4());while(A.children.length)A.remove(A.children[0]);
  G.forEach(l=>{const o=l[0][0],m=new (o.isMesh?L.Mesh:L.LineSegments)(une(l),l[0][2]==="cuerpo"?MT.cuerpo:o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.name=o.name;A.add(m)});
  H.forEach(([c,M])=>{if(M.elements.every((e,i)=>Math.abs(e-(i%5?0:1))<1e-9))A.add(c);else{const w=new L.Group();w.matrixAutoUpdate=false;w.matrix.copy(M);w.add(c);A.add(w)}if(vivo.has(c))arma(c)})};
 arma(g);return g}
