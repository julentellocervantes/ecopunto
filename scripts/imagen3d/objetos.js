/* Los objetos en 3D de la app y de la web, uno a uno y con el fondo transparente. Los dibuja scripts/objetos3d.js.
   Corre dentro del navegador, después de escenas.js (usa su taller y sus colores). Cada objeto mide unas 2 unidades y se
   encuadra solo, así que da igual dónde esté apoyado. Las claves de OBJ son las de los iconos de js/02-iconos.js. */
/* Qué residuo asoma en cada contenedor: tipo de js/01-base.js → [color, objeto]. Se saca de la app: ver scripts/objetos3d.js */

/* Los contenedores del menú: el dibujo que llevaba cada uno en plano, ahora pintado en el frente */
const GLIFO={inicio:[V,"M-9 1L0 -8L9 1M-6 -1V9H6V-1"],anotar:[Z,"M0 -9V9M-9 0H9"],carpeta:[A,"M-9 8V-7H-3L0 -4H9V8Z"],balance:[M,"M-8 8V0M0 8V-8M8 8V-3"],equipos:[O2,"M-9 -7H9V4H-9ZM-11 9H11"],mas:["#6E716C","M-8 0H-7.9M0 0H.1M8 0H8.1"],mapa:["#6B4FA0","M-9 -8H9V8H-9ZM2 -8V8M2 0H9"]};
function cuboMenu(t,k,ab){const{L,K,pon}=t,[c,d]=GLIFO[k],g=new L.Group(),b=K.contenedor(c);b.children.filter(o=>o.material&&o.material.map).forEach(o=>b.remove(o));b.abre(ab);g.add(b);
 const q=K.lamina(.62,.62,K.lienzo(200,200,(x,w)=>{x.translate(100,100);x.scale(7.4,7.4);x.strokeStyle=c===A?TI:BL;x.lineWidth=k==="mas"?6:4;x.lineCap=k==="mas"?"round":"butt";x.lineJoin="miter";x.stroke(new Path2D(d))}),{transparent:true});g.add(pon(q,0,.46,.345,{rx:.07}));return g}

/* Escenas de cabecera y giratorias: todo cabe junto y se encuadra solo */
const CAB={
 inicio:(t,o,p)=>[["papel",Z,-1.75,.15],["envases",A,-.6,.05],["vidrio","#2B8150",.6,-.05],["organico",M,1.72,-.15]].forEach(([k,c,x,ry])=>p(K3cubo(t,k,c),x,0,0,{ry})),
 camion:(t,o,p)=>p(t.camion(.35,A,"envases"),0,0,0),
 anotar:(t,o,p)=>{p(t.bascula("4,5",A,"envases"),0,0,0,{ry:.12,s:.82});p(t.movil(true),-1.75,.78,.5,{ry:.35,rz:.06,s:.86})},
 carpeta:(t,o,p)=>{const c=t.carpeta(.6);["indice","tabla","albaran","permiso"].forEach((h,i)=>{const q=t.hoja(h,[V,Z,A,R][i],{lengua:[i,4]});c.dentro.add(t.pon(q,.02+i*.05,.14-i*.03,.02+(3-i)*.09))});p(c,0,1.3,0,{ry:-.2});p(t.sello(true,.5),1.25,.5,.9,{ry:-.15})},
 balance:(t,o,p)=>{p(t.trofeo(),-.1,0,0,{ry:-.3,s:1.05});p(o.recycle(),1.75,.05,.5,{ry:-.3,s:.62})},
 equipos:(t,o,p)=>{p(o.desktop(),-1.3,0,-.3,{ry:.25,s:.95});p(t.portatil(),.85,0,.35,{ry:-.22,s:.72});p(o.phone(),2.05,0,.75,{ry:-.35,s:.55})}
};
/* ---------- Dibujar uno: se mide lo que ocupa en pantalla y la cámara se ajusta a eso ---------- */
let PIN=null;
async function pinta(tipo,k,w,h,{yaw=-.5,el=.36,ab=0,marco=null,base=false,c=null,q=null,z=1,v=null}={}){const L=window.L3||(window.L3=await m3Lib()),t=window.T3||(window.T3=taller(L)),o=window.OB3||(window.OB3=objetos(t));
 await Promise.all(['900 40px Stencil','700 40px Atkinson'].map(f=>document.fonts.load(f)));
 if(!PIN){const cv=document.createElement("canvas"),Q=new L.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});Q.setPixelRatio(1);Q.outputColorSpace=L.SRGBColorSpace;Q.toneMapping=L.NeutralToneMapping;Q.shadowMap.enabled=true;Q.shadowMap.type=L.PCFSoftShadowMap;Q.setClearColor(0,0);
  const S=new L.Scene();S.add(new L.HemisphereLight(0xffffff,0xb9b09a,2.15));const s=new L.DirectionalLight(0xffffff,2.35);s.position.set(-7,15,11);s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.normalBias=.03;s.shadow.bias=-.0004;Object.assign(s.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:60});S.add(s,s.target);PIN={cv,Q,S}}
 const{cv,Q,S}=PIN,G0=new L.Group(),p=(ob,x,y,zz,qq)=>G0.add(t.pon(ob,x,y,zz,qq));
 if(tipo==="obj")G0.add(v===null?o[k]():vive(t,k,o[k](),v));else if(tipo==="menu")G0.add(cuboMenu(t,k,ab));else if(tipo==="cab")CAB[k](t,o,p);
 else if(tipo==="cubo"){const g=K3cubo(t,k,c);G0.add(g);if(v!==null)vaCubo(t,g,k,q,v)}
 G0.rotation.y=yaw;if(tipo==="giro")GIROV[k](t,o,p,v,G0);S.add(G0);G0.updateWorldMatrix(true,true);
 const cam=new L.OrthographicCamera(-1,1,1,-1,.1,80);cam.position.set(0,Math.sin(el)*30,Math.cos(el)*30);cam.rotation.x=-el;cam.updateMatrixWorld();
 const m=marco||medida(L,G0,cam);PIN.marco=m;let W=(m.x1-m.x0),H=(m.y1-m.y0);/* los contenedores guardan la proporción entre ellos: los pequeños no se agrandan más de la cuenta */
 const e0=Math.max(W/w,H/h,tipo==="cubo"?1.32/h:0)*1.07,e=e0/z,cx=(m.x0+m.x1)/2,W2=e*w/2,H2=e*h/2,cy=base?m.y0+e0*h/2-e0*2:(m.y0+m.y1)/2;
 Object.assign(cam,{left:cx-W2,right:cx+W2,top:cy+H2,bottom:cy-H2});cam.updateProjectionMatrix();
 const ss=3;Q.setSize(w*ss,h*ss,false);Q.render(S,cam);S.remove(G0);
 const a=document.createElement("canvas");a.width=w;a.height=h;const x=a.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(cv,0,0,w,h);return a.toDataURL("image/png")}
/* La tira de un objeto en movimiento: 24 dibujos en 6 × 4. Empieza y acaba igual que el dibujo quieto, y cada casilla es z veces la
   suya, para que quepa lo que salta o sale volando */
async function tira(tipo,k,lado,z,o={}){await pinta(tipo,k,lado,lado,o);const marco=PIN.marco,a=document.createElement("canvas");a.width=lado*6;a.height=lado*4;const x=a.getContext("2d");
 for(let i=0;i<24;i++){const im=new Image();im.src=await pinta(tipo,k,lado,lado,{...o,marco,z:1/z,v:i/23});await im.decode();x.drawImage(im,i%6*lado,(i/6|0)*lado)}
 return a.toDataURL("image/png")}
/* El contenedor de cada residuo (js/contenedores3d.js), abierto y con lo suyo dentro. Sin la pegatina del QR, que en pequeño es ruido */
const K3cubo=(t,k,c)=>{const g=contenedor3(t.L,k,c),Q=[];g.traverse(o=>{if(o.name==="qr")Q.push(o)});Q.forEach(o=>o.parent.remove(o));g.abre(1);g.nivel(1);return g};
/* a los que se ven por dentro no se les vacía nada a la vista */
const TAPADOS=new Set("vidrio envases organico resto toner metal animal sanitario ler150202 ler150110 ler160601 ler080312".split(" "));
/* En movimiento: se cierra a su manera, da un salto y, al abrirse, lo suyo sale por la boca y vuelve a caer dentro. Al final está como al principio */
function vaCubo(t,g,k,q,v){const b=B3(t.L),[x,y,z]=g.boca,u=paso(v,.02,.2),w=paso(v,.4,.56),s=Math.min(1,Math.max(0,(v-.19)/.23)),j=Math.min(1,Math.max(0,(v-.47)/.4)),f=Math.sin(PI2*2*s)*(1-s);
 g.abre(v<.3?1-u:w+.12*Math.sin(Math.PI*paso(v,.5,.7)));if(TAPADOS.has(k))g.nivel(v<.2?1:v<.87?.34:.34+.66*paso(v,.87,.96));g.position.y+=.17*Math.sin(Math.PI*s);g.rotation.z+=.09*f;g.scale.set(1+.05*f,1-.05*f,1+.05*f);
 if(j>0&&j<1){const o=trozo3(b,q||CO3[k]||"recycle")();o.scale.setScalar(.52*Math.min(1,j*5,(1-j)*7));o.position.set(x,y-.1+2.5*j*(1-j),z+.04);o.rotation.set(0,PI2*j,.5*Math.sin(PI2*j));g.add(o)}}
function puntos(G0,fn){G0.traverse(q=>{if(!q.isMesh||!q.geometry)return;const a=q.geometry.attributes.position;for(let i=0;i<a.count;i++)fn(a.getX(i),a.getY(i),a.getZ(i),q.matrixWorld)})}
function caja(L,g){const v=new L.Vector3(),b={x0:9,x1:-9,y0:9,y1:-9,z0:9,z1:-9};puntos(g,(x,y,z,m)=>{v.set(x,y,z).applyMatrix4(m);b.x0=Math.min(b.x0,v.x);b.x1=Math.max(b.x1,v.x);b.y0=Math.min(b.y0,v.y);b.y1=Math.max(b.y1,v.y);b.z0=Math.min(b.z0,v.z);b.z1=Math.max(b.z1,v.z)});return b}
function medida(L,g,cam){const v=new L.Vector3(),inv=cam.matrixWorld.clone().invert(),b={x0:99,x1:-99,y0:99,y1:-99};puntos(g,(x,y,z,m)=>{v.set(x,y,z).applyMatrix4(m).applyMatrix4(inv);b.x0=Math.min(b.x0,v.x);b.x1=Math.max(b.x1,v.x);b.y0=Math.min(b.y0,v.y);b.y1=Math.max(b.y1,v.y)});return b}
/* El marco común a todas las posturas, para que al girar o abrirse no baile */
async function marcoDe(tipo,k,posturas,el=.36){const L=window.L3||(window.L3=await m3Lib()),t=window.T3||(window.T3=taller(L)),o=window.OB3||(window.OB3=objetos(t)),B={x0:99,x1:-99,y0:99,y1:-99};
 const cam=new L.OrthographicCamera(-1,1,1,-1,.1,80);cam.position.set(0,Math.sin(el)*30,Math.cos(el)*30);cam.rotation.x=-el;cam.updateMatrixWorld();
 for(const {yaw=-.5,ab=0,v=0} of posturas){const g=new L.Group();if(tipo==="menu")g.add(cuboMenu(t,k,ab));else if(tipo==="obj")g.add(o[k]());g.rotation.y=yaw;if(tipo==="giro")GIROV[k](t,o,(ob,x,y,z,q)=>g.add(t.pon(ob,x,y,z,q)),v,g);g.updateWorldMatrix(true,true);const b=medida(L,g,cam);B.x0=Math.min(B.x0,b.x0);B.x1=Math.max(B.x1,b.x1);B.y0=Math.min(B.y0,b.y0);B.y1=Math.max(B.y1,b.y1)}
 return B}
