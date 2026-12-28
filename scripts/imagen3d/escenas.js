/* Las escenas de scripts/imagen3d.js. Corre dentro del navegador, con las piezas y los objetos de js/piezas3d.js y js/objetos3d.js.
   Cada escena dice cuánto mundo se ve (W de ancho, H de alto) y qué hay encima del suelo. Un contenedor mide 1 de alto.
   El fondo es plano y de los colores exactos de la app, para que la imagen siga sin corte en la cabecera de un PDF. */
const {taller,objetos}=OBJ3,{V,A,Z,R,M,G,O,KR,PA,TI,ME,PL,O2,BL,CR,HM}=OBJ3.C;
const EL=17*Math.PI/180,PARED=-1.75;

/* f(t): añade cosas. t es el taller */
const correo=(hero,extra)=>({W:8.6,H:3.7,suelo:.25,px:1200,f(t,p){
  p(t.camion(0,G),3.5,0,-1.0,{ry:Math.PI+.16,s:.74});
  p(t.cubo(Z,.8,"papel"),-3.72,0,.15,{ry:.3,s:1.12});p(t.cubo(A,.85,"envases"),-2.62,0,.62,{ry:.12,s:1.18});p(t.cubo(M,.85,"organico"),2.5,0,.66,{ry:-.14,s:1.18});
  extra&&extra(t,p);hero(t,p)}});
const doc=(f,W=5.2)=>({W,H:W/1.45,suelo:.23,px:800,f});
const ESCENAS={
 "correo-confirmar":correo((t,p)=>{p(t.sobre(),-.15,.06,.1,{ry:.16,s:1.06});p(t.sello(true,.54),.98,.62,.95,{ry:-.1})}),
 "correo-contrasena":correo((t,p)=>{p(t.candado(),-.1,.02,.1,{ry:.34,s:1.12});p(t.llave(),.5,.34,1.0,{ry:-.25,rz:.0,s:.95})}),
 "correo-cambiada":correo((t,p)=>p(t.escudo(),-.05,.02,.2,{ry:.24,s:1.12})),
 "correo-peticion":correo((t,p)=>{p(t.bocadillo(PA,2.2,1.2,[[V,1.7],[Z,1.5],[A,1.0]]),-.4,1.85,-.1,{ry:.16});p(t.bocadillo(A,1.5,.78,[[TI,1.05],[TI,.7]],true),.72,.86,.75,{ry:-.12})}),
 "correo-pago":correo((t,p)=>{p(t.datafono(true),-.35,.02,.1,{ry:.2,s:1.14});p(t.monton(5),-1.3,0,.95);p(t.monton(3),1.35,0,1.1)}),
 "correo-avisos":correo((t,p)=>{p(t.cubo(V,.95,"vidrio"),-.75,0,.05,{ry:.22,s:1.75});p(t.sobre(),.88,.06,.75,{ry:-.16,s:.86})}),
 "correo-resumen":correo((t,p)=>{p(t.hoja("barras",V),-.75,1.28,-.35,{ry:.2,rz:.05,s:1.16});p(t.calendario(),.75,.02,.2,{ry:-.2,s:1.08})}),
 "correo-fallido":correo((t,p)=>p(t.datafono(false),-.35,.02,.1,{ry:.2,s:1.14})),

 "doc-residuos":doc((t,p)=>{p(t.hoja("barras",V),-1.5,1.2,-.95,{ry:.2,rz:.05,s:1.15});p(t.bascula("312 kg",Z,"papel"),.2,0,-.2,{ry:.2,s:1.08});p(t.cubo(A,.8,"envases"),-1.7,0,.75,{ry:.25});p(t.cubo(M,.8,"organico"),2.0,0,.7,{ry:-.2})}),
 "doc-anual":doc((t,p)=>{p(t.hoja("tabla",V),-1.6,1.2,-.9,{ry:.24,rz:.05,s:1.15});p(t.trofeo(),.65,0,-.05,{ry:-.24,s:1.22});p(t.cubo(V,.85,"vidrio"),-1.0,0,.85,{ry:.22,s:.95})}),
 "doc-direccion":doc((t,p)=>{p(t.monitor(),-.05,0,-.35,{ry:.14,s:1.1});p(t.taza(),1.6,0,.55,{s:1.1});p(t.monton(4),-1.75,0,.45);p(t.monton(2),-1.2,0,.7)}),
 "doc-csrd":doc((t,p)=>{p(t.hoja("plan",M),1.25,1.22,-.9,{ry:-.2,rz:-.09,s:1.12});p(t.hoja("indice",V),.55,1.25,-.6,{ry:-.06,rz:-.02,s:1.12});p(t.carpeta(0),-.75,1.38,.0,{ry:.32,s:1.02});p(t.planta(),1.4,0,.5,{ry:.3,s:1.08});p(t.sello(true,.4),.2,.44,1.0,{ry:-.1})}),
 "doc-borrado":doc((t,p)=>{p(t.portatil(),-.35,0,-.4,{ry:.2,s:1.3});p(t.escudo(),1.4,0,.55,{ry:-.2,s:.82})}),
 "doc-carpeta":doc((t,p)=>{const c=t.carpeta(.62);["indice","tabla","albaran","permiso"].forEach((h,i)=>{const o=t.hoja(h,[V,Z,A,R][i],{lengua:[i,4]});c.dentro.add(t.pon(o,.02+i*.04,.12-i*.03,.02+(3-i)*.07))});p(c,.35,1.36,-.3,{ry:-.12,s:1.04});p(t.cubo(Z,.8,"papel"),1.98,0,.8,{ry:-.25});p(t.cubo(V,0,"vidrio"),-1.9,0,.85,{ry:.3})}),
 "doc-comida":doc((t,p)=>{p(t.caja(),-.5,0,.0,{ry:.18,s:1.35});p(t.cubo(M,.9,"organico"),1.45,0,-.1,{ry:-.2,s:1.45});p(t.botella(V),-1.95,0,-.5,{s:2.4});p(t.manzana(),1.0,.17,.95,{s:1.15});p(t.lata(R),-1.35,0,-.8,{s:2.2})}),
 "doc-piloto":doc((t,p)=>{p(t.calendario(),-.55,.02,-.2,{ry:.2,s:1.15});p(t.movil(true),1.4,1.0,.4,{ry:-.26,rz:-.05});p(t.cubo(A,.8,"envases"),-1.95,0,.85,{ry:.25,s:.95})}),
 "doc-renovar":doc((t,p)=>{p(t.hoja("albaran",A),-1.25,1.2,-.8,{ry:.22,rz:.06,s:1.12});p(t.hoja("permiso",Z),0,1.24,-.2,{ry:.06,s:1.16});p(t.reloj(),1.4,.72,.5,{ry:-.22,s:1.12});p(t.cubo(V,.8,"vidrio"),-1.75,0,.8,{ry:.25,s:.95})}),
 "doc-tabla":doc((t,p)=>{p(t.hojaCalculo(),.05,0,-.35,{ry:.3,s:1.2});}),

 "cartel":{W:13.6,H:3.95,suelo:.25,px:2240,f(t,p){
  p(t.camion(.62,Z,"papel"),-3.95,0,-.55,{ry:Math.PI+.1,s:.9});
  [[V,"vidrio"],[A,"envases"],[Z,"papel"],[M,"organico"],[G,"resto"]].forEach(([c,q],i)=>p(t.cubo(c,.85,q),-.5+i*1.18,0,.42+(i%2)*.28,{ry:.2-i*.09,s:1.22}));
  p(t.movil(false),5.72,1.3,.4,{ry:-.3,rz:-.06,s:1.3})}},
 "paso-1":{W:3.7,H:2.2,papel:1,px:640,f(t,p){p(t.cubo(Z,0,"papel"),-.7,0,-.1,{ry:.3,s:1.45});p(t.movil(false),.95,.93,.6,{ry:-.32,rz:-.07,s:.98})}},
 "paso-2":{W:3.7,H:2.2,papel:1,px:640,f(t,p){p(t.bascula("4,5 kg",A,"envases"),-.05,0,.1,{ry:.16,s:.76})}},
 "paso-3":{W:3.7,H:2.2,papel:1,px:640,f(t,p){p(t.movil(true),-.3,.86,.2,{ry:.24,s:.9});p(t.sello(true,.46),.72,.52,.75,{ry:-.12});p(t.cubo(V,0,"vidrio"),1.35,0,-.8,{ry:-.2,s:.9});p(t.cubo(M,0,"organico"),-1.35,0,-.7,{ry:.2,s:.9})}}
};

async function escena(k,tipo){const E=ESCENAS[k],L=window.L3||(window.L3=await m3Lib()),t=window.T3||(window.T3=taller(L));
 await Promise.all(['900 40px Stencil','700 40px Atkinson'].map(f=>document.fonts.load(f)));
 const w=E.px,h=Math.round(w*E.H/E.W),ss=2,cv=document.createElement("canvas"),S=new L.Scene();
 const Q=new L.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});Q.setPixelRatio(1);Q.setSize(w*ss,h*ss,false);Q.outputColorSpace=L.SRGBColorSpace;Q.toneMapping=L.NeutralToneMapping;Q.shadowMap.enabled=true;Q.shadowMap.type=L.PCFSoftShadowMap;Q.setClearColor(0,0);
 S.add(new L.HemisphereLight(0xffffff,0xb9b09a,2.15));const s=new L.DirectionalLight(0xffffff,2.35);s.position.set(-7,15,11);s.castShadow=true;s.shadow.mapSize.set(4096,4096);s.shadow.normalBias=.03;s.shadow.bias=-.0004;const r=E.W*.62;Object.assign(s.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:60});S.add(s,s.target);
 const som=o=>new L.ShadowMaterial({color:TI,opacity:o}),su=new L.Mesh(new L.PlaneGeometry(60,20),som(.34));su.rotation.x=-Math.PI/2;su.position.z=E.papel?0:10+PARED;su.receiveShadow=true;S.add(su);
 if(!E.papel){const pa=new L.Mesh(new L.PlaneGeometry(60,20),som(.26));pa.position.set(0,10,PARED);pa.receiveShadow=true;S.add(pa)}
 E.f(t,(o,x,y,z,q)=>S.add(t.pon(o,x,y,z,q)));
 /* la línea donde el suelo toca la pared cae justo en la franja que dibuja la app */
 const linea=-PARED*Math.sin(EL),abajo=E.papel?-.42:linea-E.suelo*E.H,cam=new L.OrthographicCamera(-E.W/2,E.W/2,abajo+E.H,abajo,.1,80);cam.position.set(0,Math.sin(EL)*30,Math.cos(EL)*30);cam.rotation.x=-EL;cam.updateProjectionMatrix();
 Q.render(S,cam);
 const c=document.createElement("canvas"),x=c.getContext("2d");c.width=w;c.height=h;x.imageSmoothingQuality="high";
 if(E.papel){x.fillStyle=PA;x.fillRect(0,0,w,h)}else{const y=h*(1-E.suelo),n=k==="cartel"?w*.4/187.6:w/600*2;x.fillStyle=V;x.fillRect(0,0,w,h);x.fillStyle="#236B42";const paso=k==="cartel"?w*38.4/187.6:k.startsWith("doc")?w/5:w/12;for(let i=k.startsWith("doc")?0:k==="cartel"?w*38/187.6:paso;i<w-2;i+=paso)x.fillRect(i-n,0,n*2,y);x.fillStyle=KR;x.fillRect(0,y,w,h-y);x.fillStyle=TI;x.fillRect(0,y-w*.8/300,w,w*1.6/300)}
 x.drawImage(cv,0,0,w,h);Q.dispose();Q.forceContextLoss();window.T3=null;return c.toDataURL("image/"+tipo,.86)}
