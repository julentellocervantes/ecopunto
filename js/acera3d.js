/* EcoPunto · la acera: el negocio del cliente, con su nombre en el rótulo, y delante sus contenedores, cada uno el suyo.
   Se mueve lo que pasa de verdad: lo anotado cae en su contenedor y lo llena, y al entregarlo viene el camión y lo vacía.
   La usan la app (js/79-acera.js: Inicio y el alta) y la web (web/dia3d.js). Van antes js/piezas3d.js, js/objetos3d.js,
   js/contenedores3d.js y js/negocios3d.js.

   acera3d(L,host,{neg,nombre,logo,conts,modo,ex,quieto,ciudad,hora,cambia}) pinta en host, sin fondo, y devuelve:
     pon({neg,nombre,logo,conts})  cambia lo que haga falta: el edificio crece y los contenedores nuevos caen en su sitio
     cae(k,{v,ab,n}) n objetos de ese residuo caen dentro; queda con nivel v (0 a 1) y la tapa ab (0 cerrada, 1 abierta)
     camion([k…])    el gestor pasa, vuelca esos contenedores y se va
     hora(h)         de 0 a 24: mueve el sol y, de noche, enciende la farola y las ventanas
     viaja(h,s,fn)   llega a esa hora en s segundos, pasando por las de en medio; fn(hora) en cada cuadro
     toca(k)         ese contenedor da un salto; ola(), todos, uno detrás de otro
     mira(k,z)       acerca la cámara a un contenedor; sin nada, vuelve
     sale(o,k)       un objeto (x-campana, x-carpeta…) aparece encima de ese contenedor; visto(), un sello en cada uno; limpia(), se van
     barras({k:v})   los contenedores suben sobre columnas, como un gráfico; barras(), bajan
     pega()          las etiquetas QR se pegan una a una
     epoca(e)        el color de los árboles: inv, pri, ver, oto
     renace()        el edificio vuelve a crecer y los contenedores vuelven a caer
     espera(s)       pasa ese rato, contado con el reloj de la escena (fuera de la pantalla, se para)
     corta()         deja lo que estuviera pasando y pone todo en su sitio
     rects()         dónde queda cada contenedor en píxeles, para poner encima botones o etiquetas
     suelo()         a qué altura del lienzo, en píxeles, empieza la calle; por encima, el cielo
     dale(ms)        sigue moviéndose ese rato (luego se para y no gasta batería)
     talla(), fin()
   conts: [{k:tipo,c:color,v:nivel,ab:tapa,p:peligroso}] · modo: "frente" (delante del edificio), "lado" (a continuación)
   o "solo" (un contenedor, sin calle ni edificio; con bascula, encima de una, y pesa(texto) cambia lo que marca)
   calle:false: en «frente», sin calle ni edificio, para el gráfico de barras()
   ex: en «frente», dónde cae el centro del edificio, de 0 a 1 · margen: en «lado», píxeles libres a la izquierda, para un texto
   izq: en «frente», píxeles que los contenedores dejan libres a la izquierda, si caben, para un texto
   nubes: pasan por el cielo · pie: píxeles de acera libres debajo de los contenedores, para sus etiquetas · quieto: sin animaciones, una sola imagen
   caben: en «frente», cuántos se ven a la vez; si hay más, la cámara pasea por delante de todos · min: con menos de estos, no se
   agrandan · crece: cuánto puede crecer el edificio en un lienzo alto (1.5) · sinqr: sin las etiquetas QR hasta pega() */
/* El color del cielo a cada hora, de 0 a 24, para pintarlo detrás del lienzo */
const cielo3=h=>{const N=["#14203B","#33476F"],C=["#6F6C9E","#E9B3A2"],A=["#FAD3B4","#FFF1DE"],D=["#BFE0F2","#EAF4EE"],T=["#FFBE80","#FFE9CC"],P=[[0,N],[5.6,N],[6.5,C],[7.4,A],[8.8,D],[16.6,D],[17.6,A],[19,T],[20.1,C],[21.1,N],[24,N]],i=Math.max(1,P.findIndex(p=>p[0]>=h)),a=P[i-1],b=P[i],u=cl3((h-a[0])/(b[0]-a[0]||1));
 const m=(x,y)=>"rgb("+[1,3,5].map(j=>Math.round(mix3(parseInt(x.slice(j,j+2),16),parseInt(y.slice(j,j+2),16),u))).join()+")";return`linear-gradient(${m(a[1][0],b[1][0])},${m(a[1][1],b[1][1])} 78%)`};
function acera3d(L,host,o={}){
 const K=P3(L),b3=B3(L),{Molde,TINTA}=K,movil=matchMedia("(pointer:coarse)").matches,EL=(o.el||13)*Math.PI/180,SE=Math.sin(EL),CE=Math.cos(EL),FOV=14,ZE=-3.05,ZC=.08,ZV=-1.28;let ES=.92;
 const R=new L.WebGLRenderer({antialias:true,alpha:true,powerPreference:movil?"default":"high-performance"});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputColorSpace=L.SRGBColorSpace;R.toneMapping=L.NeutralToneMapping;R.shadowMap.enabled=true;R.setClearColor(0,0);
 const cv=R.domElement;cv.setAttribute("aria-hidden","true");host.appendChild(cv);
 const S=new L.Scene(),cam=new L.PerspectiveCamera(FOV,1,1,120),hemi=new L.HemisphereLight(0xffffff,0xb9b09a,2.15),sol=new L.DirectionalLight(0xffffff,2.35);
 sol.castShadow=true;sol.shadow.mapSize.set(movil?1024:2048,movil?1024:2048);sol.shadow.normalBias=.03;sol.shadow.bias=-.0005;S.add(hemi,sol,sol.target);
 const mundo=new L.Group(),fila=new L.Group();S.add(mundo,fila);

 const V=new L.Vector3();

 /* ---------- Reloj, pasos y dibujo a demanda ---------- */
 let t=0,ult=0,raf=0,hasta=0,ve=true,muerta=false,sucio=true;const PASOS=new Set(),quieto=!!o.quieto;
 /* va(seg,fn,{e:espera,fin}): fn(0…1) en ese tiempo. Sin animaciones, llega al final de una vez */
 const va=(d,fn,{e=0,fin}={})=>{if(quieto){fn(1);fin&&fin();sucio=true;pide();return{x:1}}const p={t0:t+e,d,fn,fin};PASOS.add(p);fn(0);pide();return p};
 const quita=p=>PASOS.delete(p),pasa=(d,fn,e=0)=>new Promise(ok=>va(d,fn,{e,fin:()=>ok(true)})),espera=s=>quieto?new Promise(ok=>setTimeout(()=>ok(true),s*1e3)):pasa(s,()=>{});
 const pide=()=>{if(!raf&&!muerta&&ve&&!document.hidden)raf=requestAnimationFrame(cuadro)};
 const dale=(ms=16000)=>{hasta=Math.max(hasta,performance.now()+ms);sucio=true;pide()};
 const ritmo=ritmo3(R,()=>{R.setSize(W,H,false);sucio=true});/* antes de dibujar: al cambiar de tamaño el lienzo se borra */
 function cuadro(ah){raf=0;if(muerta)return;const ms=ult?ah-ult:16,dt=Math.min(.05,ms/1000);ult=ah;const vivo=!quieto&&ah<hasta;
  if(!quieto)t+=dt;for(const p of [...PASOS]){const u=(t-p.t0)/p.d;if(u<0)continue;p.fn(Math.min(1,u));if(u>=1){PASOS.delete(p);p.fin&&p.fin()}}
  if(vivo){ocio(dt);if(PA>.05)pasea(dt)}if(vivo||PASOS.size||sucio){sucio=false;if(vivo)ritmo(ms);pinta();if(PA>.05&&o.cambia)o.cambia(rects())}
  if(vivo||PASOS.size||sucio)pide();else ult=0}
 const io="IntersectionObserver" in window?new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!ve){ve=true;ult=0;dale(9000)}else ve=v}):null;io&&io.observe(host);
 const vuelve=()=>{if(!document.hidden){ult=0;if(caido)rinde();pide()}};document.addEventListener("visibilitychange",vuelve);
 /* Al pasar a otra app, el móvil puede quitarle el lienzo a la página. Casi siempre lo devuelve al volver: three.js lo rehace y aquí se
    sigue donde estaba. Si con la página a la vista no llega en unos segundos, se avisa a quien lo puso (pierde) y se queda su dibujo */
 let caido=0;const rinde=()=>{clearTimeout(caido);caido=setTimeout(()=>{if(muerta||document.hidden)return;muerta=true;o.pierde&&o.pierde()},4000)};
 cv.addEventListener("webglcontextlost",e=>{if(muerta)return;e.preventDefault();rinde()});
 cv.addEventListener("webglcontextrestored",()=>{clearTimeout(caido);caido=0;if(muerta)return;ult=0;sucio=true;pide()});

 /* ---------- La calle ---------- */
 const LG=46,calle=()=>{const m=new Molde(.035),A="#E3E6DF";
  m.caja(LG,.14,5.4,A,0,-.14,ZC+2.05,{raya:false});for(let i=-LG/2;i<LG/2;i+=1.15)m.caja(.025,.004,5.4,"#C3C9BF",i,0,ZC+2.05,{borde:false,raya:false});
  m.caja(LG,.06,1.3,"#4B5358",0,-.16,-1.3,{raya:false,borde:false});for(let i=-LG/2;i<LG/2;i+=1.6)m.caja(.8,.006,.07,"#F4F6F2",i,-.1,-1.3,{borde:false,raya:false});
  m.caja(LG,.1,2.5,A,0,-.14,-3.2,{raya:false});return m.malla({sombra:false})};
 const solo=o.modo==="solo",liso=solo||o.calle===false,bas=solo&&!!o.bascula;let BA=null;if(liso){const m=new L.Mesh(new L.PlaneGeometry(40,9),new L.ShadowMaterial({opacity:.16,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=bas?-.3:0;m.receiveShadow=true;mundo.add(m)}else mundo.add(calle());
 /* la báscula: el contenedor va en el plato y la pantalla marca lo que diga pesa() */
 if(bas){const m=new Molde(.04);m.caja(1.6,.17,1.3,"#3A4046",0,-.3,0,{raya:false});m.caja(1.4,.08,1.12,"#C9CFC7",0,-.13,0,{borde:false,raya:false});m.caja(.13,1.5,.14,"#5E6366",1.04,-.3,-.3,{raya:false});m.caja(.9,.6,.2,"#1F1A14",1.04,1.14,-.24,{raya:false});const g=m.malla(),d=K.lamina(.76,.46,K.lienzo(380,230,()=>{}));d.position.set(1.04,1.44,-.128);g.add(d);g.position.set(-.42,0,ZC);mundo.add(g);BA={g,d,x:null}}
 function pesa(s){if(!BA||BA.x===s)return;const v=BA.x!==null;BA.x=s;const q=BA.d.material.map,c=q.image,x=c.getContext("2d");x.fillStyle=s?"#D7F2DF":"#A9C2B1";x.fillRect(0,0,c.width,c.height);x.fillStyle=TINTA;x.textAlign="center";x.textBaseline="middle";let z=150;do x.font=`900 ${z}px "EP Stencil",Stencil,sans-serif`;while(x.measureText(s||"0").width>c.width-40&&(z-=8)>40);x.fillText(s||"0",c.width/2,c.height/2+8);q.needsUpdate=true;sucio=true;pide();
  if(v&&s&&!quieto)va(.45,u=>{const k=Math.sin(u*Math.PI*2)*(1-u)*.05;BA.g.position.y=-Math.abs(k);C.forEach(e=>{if(e.g.position.y<.1)e.g.position.y=-Math.abs(k)})})}
 /* árboles, farola y, si se pide, la silueta de la ciudad */
 const EPOCA={ver:["#3A9A63","#4DA56F","#2B8150"],pri:["#F2A7BC","#7CC47F","#4DA56F"],oto:["#E08A2E","#C9552B","#D9A11E"],inv:["#DCE6EA","#F4F6F2","#C5D3DA"]};let EPO=EPOCA.ver;
 const arbol=(x,z,s,c,c0)=>{const g=new L.Group(),co=new L.Group(),m=new Molde(.04);m.cil(.09,.9,"#7B4A26",0,0,0,{n:9,raya:false});m.caja(.62,.1,.62,"#C9CFC7",0,-.04,0,{raya:false});g.add(m.malla(),co);
  [[0,.36,0,.5],[-.26,.06,.12,.35],[.28,.12,-.06,.36]].forEach(([a,y,q,r],i)=>{const e=K.bola(r,i?c:c0,.045,14,9);e.position.set(a,y,q);co.add(e)});co.position.y=1.05;g.position.set(x,-.04,z);g.scale.setScalar(s);g.copa=co;return g};
 const farola=()=>{const g=new L.Group(),m=new Molde(.03);m.cil(.13,.16,TINTA,0,0,0,{n:12,raya:false});m.cil(.05,2.3,"#3A4046",0,.16,0,{n:8,raya:false});m.caja(.62,.06,.06,"#3A4046",-.26,2.42,0,{raya:false});m.caja(.34,.09,.2,"#3A4046",-.46,2.36,0,{raya:false});g.add(m.malla());
  const l=new Molde(0);l.caja(.28,.05,.15,"#ffffff",-.46,2.31,0,{borde:false,raya:false});const M=l.malla({sombra:false,recibe:false});M.cuerpo.material=new L.MeshBasicMaterial({color:"#D8DDD6",toneMapped:false});g.add(M);g.luz=M.cuerpo.material;return g};
 const halo=(w,h,c)=>{const x=K.lienzo(128,128,q=>{const r=q.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,c);r.addColorStop(1,"rgba(255,190,80,0)");q.fillStyle=r;q.fillRect(0,0,128,128)}),d=K.lamina(w,h,x,{transparent:true,opacity:0,depthWrite:false,blending:2});d.renderOrder=6;return d};
 const verde=new L.Group();mundo.add(verde);let F=null,HA=null,HV=null;
 const silueta=c=>{const p=[],q=[];let x=-26,i=0;while(x<26){const w=1.1+(i*37%5)*.34,h=1.3+(i*53%7)*.42+(i%5===2?1.1:0),k=p.length/3;p.push(x,0,0,x+w,0,0,x+w,h,0,x,h,0);q.push(k,k+1,k+2,k,k+2,k+3);x+=w;i++}
  const g=new K.Geo();g.setAttribute("position",new K.Att(p,3));g.setIndex(q);const m=new L.Mesh(g,new L.MeshBasicMaterial({color:c,transparent:true,opacity:o.ciudadO||.12,toneMapped:false}));m.position.set(0,-.1,-6.4);return m};
 if(o.ciudad)mundo.add(silueta(o.ciudad));
 const NU=[];if(o.nubes)[[-.62,.7,.95,.16],[.36,.86,1.2,.11],[.9,.62,.8,.2]].forEach(([x,y,s,v])=>{const g=new L.Group();[[0,0,.5],[-.52,-.1,.34],[.55,-.08,.38],[.2,.2,.36]].forEach(([a,b,r])=>{const q=K.bola(r,"#FFFFFF",.045,14,9);q.position.set(a,b,0);q.traverse(z=>{z.castShadow=false});g.add(q)});g.scale.set(s,s*.8,s*.6);g.position.set(0,y,-6.5);mundo.add(g);NU.push({g,x,y,v})});

 /* ---------- El edificio ---------- */
 const E=new L.Group();E.position.z=ZE;mundo.add(E);let neg=null,clave="",vida=null,A=0,pEd=null;
 function edificio(p){const n=NEG3[p.neg]?p.neg:"otro",cl=[n,p.nombre||"",p.logo?p.logo.src||"1":""].join("|");if(cl===clave)return;const otro=n!==neg;clave=cl;neg=n;
  const m=NEG3[n](K,L,{nombre:p.nombre,logo:p.logo});while(E.children.length){const v=E.children[0];E.remove(v);suelta(v)}m.vive(0,1);const cj=new L.Box3();m.g.children.forEach(q=>{if(!q.isSprite)cj.expandByObject(q)});ES=o.es||cl3(3.2/Math.max(1,cj.max.y),.88,1.12);E.add(m.g);vida=m.vive;
  m.g.rotation.y=o.giro??-.16;if(otro)crece()}
 function crece(){pEd&&quita(pEd);A=0;pEd=va(.95,u=>{A=u;const s=back3(u,1.3);const f=ES*FE;E.scale.set(f*mix3(.7,1,s),f*Math.max(.02,s),f*mix3(.7,1,s))})}
 /* lo que deja de verse suelta su memoria (los materiales comunes se quedan) */
 function suelta(g){g.traverse(q=>{q.geometry&&q.geometry.dispose()})}

 /* ---------- Los contenedores ---------- */
 let C=[];
 const nuevo=(d,i)=>{const g=new L.Group(),c=contenedor3(L,d.k,d.c,{peligro:d.p});g.add(c);fila.add(g);const e={k:d.k,cc:d.c,g,c,v:0,ab:0,x:0,y0:0,s:1,gi:((i*37%7)-3)*.022};c.rotation.y=e.gi;if(o.sinqr)c.traverse(q=>{if(q.name==="qr")q.visible=false});return e};
 const fija=(e,v,a)=>{if(v!==undefined){e.v=v;e.c.nivel(v)}if(a!==undefined){e.ab=a;e.c.abre(a)}};
 const lleva=(e,v,a,d=.6,esp=0)=>{const v0=e.v,a0=e.ab;va(d,u=>{const s=ss3(0,1,u);fija(e,mix3(v0,v,s),mix3(a0,a,s))},{e:esp})};
 const pisa=(e,f=.16)=>va(.42,u=>{const k=Math.sin(u*Math.PI*2.2)*(1-u)*f;e.g.scale.set(e.s*(1+k*.6),e.s*(1-k),e.s*(1+k*.6))});
 function contenedores(D,{entra=true}={}){const m=new Map(C.map(e=>[e.k,e])),N=[];
  D.forEach((d,i)=>{let e=m.get(d.k);const v=d.v||0,a=d.ab||0;if(e){m.delete(d.k);if(Math.abs(e.v-v)>.004||Math.abs(e.ab-a)>.004)lleva(e,v,a)}
   else{e=nuevo(d,i);if(entra&&!quieto){const q=N.length;e.nace=true;e.g.position.y=6;va(.55,u=>{e.g.position.y=u<1?6*(1-u*u):0},{e:.35+q*.085,fin:()=>{pisa(e,.2);if(v||a)lleva(e,v,a,.5,.12)}})}else fija(e,v,a)}
   N.push(e)});
  m.forEach(e=>va(.3,u=>{e.g.scale.setScalar(Math.max(.001,1-u))},{fin:()=>{fila.remove(e.g)}}));C=N}

 /* ---------- Encuadre: todo cabe, y el suelo queda en el borde de abajo ---------- */
 let W=1,H=1,U=50,Hv=4,cy=1.5,paso=1.14,CX=0,CZ=1,Wv=8,FE=1,PA=0,PX=0,tp=0,tq=0;
 /* no caben todos: la cámara va y viene por delante de la fila. centra() la deja en medio un rato, para ver el rótulo */
 function pasea(dt){if(tq>0)tq-=dt;else tp+=dt;const q=tq>0?0:PA*Math.sin(tp*.3);PX+=(q-PX)*(1-Math.exp(-dt*(tq>0?5:2.2)))}
 const centra=(s=5)=>{tq=s;tp=0;dale(9000)};
 function talla(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;W=w;H=h;R.setSize(W,H,false);cv.style.width=W+"px";cv.style.height=H+"px";reparte(false);sucio=true;pide()}
 function reparte(anima=true){const n=Math.max(1,C.length),lado=o.modo==="lado",pie=o.pie||0,alto=solo?1.74*CE+.62*SE+(bas?.5:.1):liso?3.95*CE+.62*SE+.1:3.5*CE*.93+3*SE*.93+.62*SE+.12,nv=lado?n:Math.min(n,o.caben||n),an=bas?2.5:solo?1.36:lado?3.3*ES+.25+n*1.1:Math.max(Math.max(nv,o.min||0)*1.1+.3,3.6);
  U=Math.min((W-(lado?o.margen||0:0))/an,(H-pie)/alto);Wv=W/U;Hv=H/U;const ma=lado?(o.margen||0)/U:0,li=lado?0:(o.izq||0)/U;paso=lado?Math.min(1.3,(Wv-ma-3.3*ES-.35-(o.dcha||0))/n):li?Math.max(1.1,Math.min(1.5,(Wv-.3-li)/nv)):Math.min(1.5,(Wv-.3)/nv);PA=Math.max(0,(n*paso+.3-Wv)/2);if(PA<.05)PX=0;
  /* en un lienzo alto, el edificio y los árboles crecen y se echan atrás, para que no sobre cielo */
  {const f=lado||liso?1:cl3((Hv-pie/U-.75)/3.75,1,o.crece||1.5);if(Math.abs(f-FE)>.01){FE=f;E.position.z=ZE-(FE-1)*2.2;if(A>=1||quieto)E.scale.setScalar(ES*FE)}}
  /* el borde de abajo del lienzo queda justo delante de los contenedores (o de sus etiquetas) */
  cy=(Hv/2-pie/U-(bas?.36:0))/CE-.62*SE/CE;const x0=bas?-.42:lado?-Wv/2+ma+3.35*ES+.2+paso/2:-(n-1)/2*paso+(li?Math.max(0,Math.min(li/2,Wv/2-n*paso/2-.1)):0);
  C.forEach((e,i)=>{const x=x0+i*paso;if(!anima||quieto||e.nace){e.x=x;e.g.position.x=x;e.nace=false}else if(Math.abs(e.x-x)>.01){const a=e.x;e.x=x;va(.5,u=>{e.g.position.x=mix3(a,x,ss3(0,1,u))})}e.g.position.z=ZC;if(e.pal)e.pal.position.x=x});
  /* a lo lejos se ve más ancho: el edificio se corrige para que caiga donde se pide */
  const lej=1-E.position.z/(Hv/2/Math.tan(FOV*Math.PI/360));E.position.x=lado?(-Wv/2+ma+1.72*ES)*lej*.97:((o.ex??.5)-.5)*Wv*lej;
  const L0=Wv/2+3+PA;Object.assign(sol.shadow.camera,{left:-L0,right:L0,top:5.5,bottom:-3.5,near:.5,far:60});sol.shadow.camera.updateProjectionMatrix();if(!liso)jardin(lado,x0,ma)}
 let jar="";function jardin(lado,x0,ma){const cl=[lado,Wv.toFixed(1),E.position.x.toFixed(1),o.libre||"",ES.toFixed(2),EPO[0],PA.toFixed(1),FE.toFixed(2)].join();if(cl===jar)return;jar=cl;while(verde.children.length)verde.remove(verde.children[0]);
  const bx=E.position.x,b=Wv/2*1.24+PA,P=[];const e=2.45*ES*FE,q=2.1*FE;if(o.libre!=="izq")for(let x=bx-e;x>-b+ma*1.2;x-=q)P.push(x);if(o.libre!=="der")for(let x=bx+e;x<b;x+=q)P.push(x);
  verde.arb=P.map((x,i)=>{const a=arbol(x+(i*7%3-1)*.18,-3.0-(i%2)*.55-(FE-1)*2.6,(.86+(i*5%3)*.13)*FE,EPO[i%2],EPO[2]);verde.add(a);return a});
  F=farola();F.position.set(lado?x0-paso/2-.25:Math.min(Wv/2-.16+PA,Math.max(...C.map(e=>e.x),0)+paso/2+.02),0,ZC-.52);F.scale.setScalar(.82);F.visible=o.farola!==false;verde.add(F);
  HA=halo(1.9,1.9,"rgba(255,214,120,.9)");HA.position.set(F.position.x-.38,1.86,ZC-.4);HV=halo(3.4*ES*FE,2.1*FE,"rgba(255,206,110,.85)");HV.position.set(bx,.85*FE,E.position.z+1.35*FE);verde.add(HA,HV);luces()}

 /* ---------- El sol y la noche ---------- */
 let hh=o.hora??11,NO=0;const cDia=new L.Color("#ffffff"),cTar=new L.Color("#FFC98A"),cNoc=new L.Color("#8FB0E8"),sDia=new L.Color("#b9b09a"),sNoc=new L.Color("#38456B"),fa0=new L.Color("#D8DDD6"),fa1=new L.Color("#FFD978");
 function luces(){const n=NO=Math.max(1-ss3(5.8,7.6,hh),ss3(19.4,21.4,hh)),ta=Math.max(1-Math.min(1,Math.abs(hh-8)/2.2),1-Math.min(1,Math.abs(hh-19)/2.4)),u=cl3((hh-7)/13);
  sol.position.set(mix3(-11,11,u),mix3(8,15,Math.sin(u*Math.PI)),11);sol.color.copy(cDia).lerp(cTar,ta*.6).lerp(cNoc,n*.75);sol.intensity=mix3(2.35,1.5,n);hemi.color.copy(cDia).lerp(cNoc,n*.62);hemi.groundColor.copy(sDia).lerp(sNoc,n*.7);hemi.intensity=mix3(2.15,1.85,n);
  if(F){F.luz.color.copy(fa0).lerp(fa1,n);HA.material.opacity=n*.62;HV.material.opacity=n*.8}sucio=true}
 function hora(h){hh=((h%24)+24)%24;luces();pide()}
 const viaja=(h,d=1.4,fn)=>{const a=hh,b=h<a-.01?h+24:h;return pasa(Math.max(.01,Math.min(d,.35+Math.abs(b-a)*.3)),u=>{hora(mix3(a,b,ss3(0,1,u)));fn&&fn(hh)})};
 function epoca(e){const n=EPOCA[e]||EPOCA.ver;if(n===EPO||liso)return;EPO=n;jardin(o.modo==="lado",C.length?C[0].x:0,o.modo==="lado"?(o.margen||0)/U:0);sucio=true;pide()}

 /* ---------- Lo que pasa ---------- */
 const TMP=new Set(),objeto=e=>{const f=trozo3(b3,CO3[e.k]||"recycle")();f.scale.setScalar(.5);return f};
 function cae(k,{v,ab,n=1}={}){const e=C.find(x=>x.k===k);if(!e)return Promise.resolve(false);v=v??Math.min(1,e.v+.3);ab=ab??1;if(quieto){fija(e,v,ab);sucio=true;pide();return Promise.resolve(true)}
  dale(9000);return new Promise(ok=>{const [bx,by,bz]=e.c.boca,y0=Math.max(4.4,Hv),a0=e.ab,v0=e.v;
   va(.28,u=>e.c.abre(mix3(a0,1,back3(u))),{fin:()=>{e.ab=1}});
   for(let i=0;i<n;i++){const q=objeto(e),gi=((e.x*7+i*5.3)%2)-1;TMP.add(q);fila.add(q);q.visible=false;
    va(.62,u=>{q.visible=u>0;q.position.set(e.x+bx+gi*.25*(1-u),mix3(y0,e.y0+by-.1,u*u),ZC+bz);q.rotation.set(u*2.4,gi*u*3,gi*(1-u)*1.4);if(u>.93)q.scale.setScalar(.5*(1-(u-.93)*9))},{e:.16+i*.36,fin:()=>{fila.remove(q);TMP.delete(q);pisa(e,.24);
     const v1=mix3(v0,v,i/n),v2=mix3(v0,v,(i+1)/n);va(n>1?.32:.45,u=>fija(e,mix3(v1,v2,back3(u,1.1))),{fin:()=>{if(i<n-1)return;fija(e,v);if(ab<1)lleva(e,v,ab,.4,.25);ok(true)}})}})}})}
 let CA=null;
 function camion(ks){const G=C.filter(e=>ks.includes(e.k)).sort((a,b)=>b.x-a.x).slice(0,3).reverse();if(!G.length)return Promise.resolve(false);if(quieto){G.forEach(e=>fija(e,0,0));sucio=true;pide();return Promise.resolve(true)}
  dale(16000);if(!CA){CA=K.camion();CA.scale.setScalar(.56);CA.position.set(0,-.1,ZV);CA.visible=false;mundo.add(CA)}CA.visible=true;CA.brazo(0);
  const s=.56,cola=-3.1*s,fue=Wv/2*1.12+2.4;let x=-fue;
  const ir=(a,d,f)=>new Promise(ok=>{const x0=x,p=f==="sale"?u=>u*u:f==="entra"?u=>1-(1-u)*(1-u):u=>ss3(0,1,u);va(d,u=>{const q=mix3(x0,a,p(u));CA.position.x=q;CA.ir(q/s);CA.position.y=-.1+Math.sin(u*40)*.006},{fin:()=>{x=a;ok()}})});
  const vuelca=e=>new Promise(ok=>{const v0=e.v,hx=CA.position.x+cola*1.02-e.x,hy=1.18,hz=ZV+.1-ZC;if(e.ab<.9)va(.25,u=>fija(e,undefined,u));
   va(.55,u=>{const k=ss3(0,1,u);e.g.position.set(e.x+hx*k*.86,hy*Math.sin(k*Math.PI*.5),ZC+hz*k);e.g.rotation.z=-k*.35},{fin:()=>va(.6,u=>{const k=Math.sin(u*Math.PI);e.g.rotation.z=-.35-1.5*k;e.g.position.y=hy+.28*k;if(u>.4)fija(e,v0*(1-ss3(.4,.62,u)))},{fin:()=>{fija(e,0);
    va(.5,u=>{const k=1-ss3(0,1,u);e.g.position.set(e.x+hx*k*.86,hy*Math.sin(k*Math.PI*.5),ZC+hz*k);e.g.rotation.z=-k*.35},{fin:()=>{e.g.rotation.z=0;e.g.position.set(e.x,0,ZC);pisa(e,.14);lleva(e,0,0,.35);ok()}})}})})});
  return(async()=>{let i=0;for(const e of G){await ir(e.x-cola+.1,i++?.7:1.5,i===1?"entra":"");await vuelca(e)}await ir(fue,1.6,"sale");CA.visible=false;sucio=true;return true})()}
 /* mientras nadie toca, uno cualquiera da un saltito o abre un poco la tapa */
 let tO=2.2,uO=-1;function ocio(dt){if((tO-=dt)>0||!C.length||o.ocio===false)return;tO=1.9+Math.random()*1.8;let i=Math.floor(Math.random()*C.length);if(i===uO)i=(i+1)%C.length;uO=i;const e=C[i];if(e.y0||e.g.position.y>.01)return;
  if(e.ab<.1&&Math.random()<.5)va(1.3,u=>{const k=Math.sin(u*Math.PI);if(e.ab<.1)e.c.abre(k*.42)});else va(.5,u=>{e.g.position.y=Math.abs(Math.sin(u*Math.PI))*.2},{fin:()=>{e.g.position.y=0;pisa(e,.13)}})}
 function mira(k,z=1.5){const e=k?C.find(x=>x.k===k):null,a=CX,b=CZ,x=e?e.x:0,q=e?z:1;return pasa(.8,u=>{const s=ss3(0,1,u);CX=mix3(a,x,s);CZ=mix3(b,q,s)})}

 function pinta(){const d=Hv/2/Math.tan(FOV*Math.PI/360)/CZ,ty=CZ===1?cy:mix3(cy,(Hv/CZ/2-(o.pie||0)/U/CZ)/CE-.15,Math.min(1,(CZ-1)*2));cam.fov=FOV;cam.aspect=W/H;cam.position.set(CX+PX,ty+SE*d,CE*d);cam.lookAt(CX+PX,ty,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  vida&&vida(quieto?3.3:t,quieto?1:ss3(.35,1,A));NU.forEach(n=>{const b=Wv*.8+2;if(n.H!==Hv){n.H=Hv;V.set(0,n.y,.5).unproject(cam).sub(cam.position);n.g.position.y=cam.position.y+V.y*(-6.5-cam.position.z)/V.z}n.g.position.x=((n.x*b+t*n.v+b)%(2*b)+2*b)%(2*b)-b});if(verde.arb)verde.arb.forEach((a,i)=>a.copa.rotation.z=Math.sin(t*.9+i)*.035);for(const r of SEN){const q=r.g,b=Math.sin(t*2.1+r.i)*.045;q.scale.setScalar(Math.max(.001,r.k));q.position.set(r.e?r.e.x:0,(r.e?r.e.y0:0)+r.y+b,ZC+(r.e?0:.1));q.rotation.y=Math.sin(t*1.2+r.i*.7)*.3;q.rotation.z=r.n==="x-campana"&&Math.sin(t*2.4)>-.3?Math.sin(t*17)*.2:0}
  if(CA&&CA.visible)CA.luz.material.color.set(Math.sin(t*9)>0?"#FFB02E":"#8A5A10");R.render(S,cam)}
 function rects(){cam.updateMatrixWorld();const y=v=>(1-v)/2*H,p=(a,b,c)=>{V.set(a,b,c).project(cam);return[(V.x+1)/2*W,y(V.y)]};return C.map(e=>{const a=p(e.x-.5,0,ZC+.42),b=p(e.x+.5,0,ZC+.42),c=p(e.x,1.15,ZC);return{k:e.k,x:(a[0]+b[0])/2,w:b[0]-a[0],arriba:c[1],abajo:a[1]}})}
 function toca(k){const e=C.find(x=>x.k===k);if(!e||quieto)return;va(.34,u=>{e.g.position.y=e.y0+Math.abs(Math.sin(u*Math.PI))*.26},{fin:()=>{e.g.position.y=e.y0;pisa(e,.18)}})}
 const ola=(d=.11)=>{C.forEach((e,i)=>va(.01,()=>{},{e:i*d,fin:()=>toca(e.k)}));return espera(C.length*d+.7)};

 /* ---------- Señales encima de los contenedores, gráfico y etiquetas ---------- */
 let OB=null,SEN=[];const pieza=n=>{OB=OB||OBJ3.objetos(OBJ3.taller(L));return OB[n]()};
 function sale(n,k,{s=.5,y=1.5,e:esp=0}={}){const e=k?C.find(x=>x.k===k):null,g=new L.Group(),q=pieza(n);q.scale.setScalar(s);g.add(q);g.scale.setScalar(.001);fila.add(g);const r={g,n,e,y,k:0,i:SEN.length};SEN.push(r);return pasa(.5,u=>{r.k=back3(u,2)},esp)}
 const visto=()=>Promise.all(C.map((e,i)=>sale("x-sello",e.k,{s:.42,y:1.42,e:i*.17})));
 const limpia=()=>{const S0=SEN;SEN=[];return Promise.all(S0.map(r=>pasa(.22,u=>r.g.scale.setScalar(Math.max(.001,r.k*(1-u)))).then(()=>fila.remove(r.g))))};
 /* cada contenedor sube sobre su columna, que sale del suelo */
 function barras(V){return Promise.all(C.map((e,i)=>{const h=V?(V[e.k]||0)*(liso?2.1:1.55):0,a=e.y0;if(Math.abs(h-a)<.005)return null;
   if(!e.pal){const m=new Molde(.035);m.caja(.94,liso?1:1.9,.68,K.osc(e.cc,.78),0,liso?0:-1.9,0);e.pal=m.malla();e.pal.position.set(e.x,liso?0:a,ZC);if(liso)e.pal.scale.y=.001;fila.add(e.pal)}
   return pasa(V?.75:.4,u=>{e.y0=mix3(a,h,V?back3(u,1.3):ss3(0,1,u));e.g.position.y=e.y0;if(liso)e.pal.scale.y=Math.max(.001,e.y0);else e.pal.position.y=e.y0},V?i*.09:0).then(()=>{e.y0=h;if(!h&&e.pal){fila.remove(e.pal);e.pal=null}})}))}
 /* las etiquetas QR llegan de frente y se pegan, una a una */
 function pega(){o.sinqr=false;const p=[];C.forEach((e,i)=>e.c.traverse(q=>{if(q.name!=="qr")return;if(!q.userData.c){q.geometry.computeBoundingBox();q.userData.c=q.geometry.boundingBox.getCenter(new L.Vector3())}const c=q.userData.c;
   p.push(pasa(.5,u=>{const k=back3(u,1.6),f=1+(1-Math.min(1,u*1.2))*1.6;q.visible=u>0;q.scale.setScalar(Math.max(.001,Math.min(1,u*4)*f));q.position.set(c.x*(1-q.scale.x),c.y*(1-q.scale.x)+(1-k)*.5,c.z*(1-q.scale.x)+(1-k)*1.3)},i*.26).then(()=>{q.scale.setScalar(1);q.position.set(0,0,0);pisa(e,.12)}))}));return Promise.all(p)}
 /* como el primer día: el edificio vuelve a crecer y los contenedores vuelven a caer del cielo */
 function renace(){crece();C.forEach((e,i)=>va(.55,u=>{e.g.position.y=u<1?6*(1-u*u):0},{e:.35+i*.085,fin:()=>pisa(e,.2)}));C.forEach(e=>{e.g.position.y=quieto?0:6});return espera(1.4+C.length*.085)}
 /* se corta lo que estuviera pasando y cada cosa vuelve a su sitio */
 function corta(){PASOS.clear();TMP.forEach(q=>fila.remove(q));TMP.clear();SEN.forEach(r=>fila.remove(r.g));SEN=[];if(CA)CA.visible=false;A=1;E.scale.setScalar(ES*FE);
  C.forEach(e=>{if(e.pal){fila.remove(e.pal);e.pal=null}e.y0=0;e.g.position.set(e.x,0,ZC);e.g.rotation.z=0;e.g.scale.setScalar(1);fija(e,e.v,e.ab);e.c.traverse(q=>{if(q.name==="qr"){q.visible=true;q.scale.setScalar(1);q.position.set(0,0,0)}})});
  [...fila.children].forEach(g=>{if(!C.some(e=>e.g===g))fila.remove(g)});sucio=true;pide()}
 function pon(d,op){let vi=false;["modo","ex","izq","margen","pie","libre","caben","min","crece"].forEach(q=>{if(q in d&&o[q]!==d[q]){o[q]=d[q];vi=true}});if(vi&&!d.conts)reparte(false);if(!liso&&("neg" in d||"nombre" in d||"logo" in d)){Object.assign(o,{neg:d.neg??o.neg,nombre:d.nombre??o.nombre,logo:"logo" in d?d.logo:o.logo});edificio(o)}if(d.conts){contenedores(d.conts,op);reparte(!vi)}sucio=true;pinta();o.cambia&&o.cambia(rects());pide()}
 function fin(){muerta=true;clearTimeout(caido);cancelAnimationFrame(raf);io&&io.disconnect();ro&&ro.disconnect();document.removeEventListener("visibilitychange",vuelve);suelta(S);R.dispose();R.forceContextLoss();cv.remove()}
 const ro="ResizeObserver" in window?new ResizeObserver(()=>{if(muerta||(host.clientWidth===W&&host.clientHeight===H))return;talla();pinta();o.cambia&&o.cambia(rects())}):null;ro&&ro.observe(host);
 {const d=o.conts||[];o.conts=null;W=host.clientWidth||1;H=host.clientHeight||1;R.setSize(W,H,false);cv.style.width=W+"px";cv.style.height=H+"px";if(!liso)edificio(o);contenedores(d,{entra:o.entra!==false});reparte(false);luces();if(BA)pesa(o.bascula===true?"":o.bascula);pinta();o.cambia&&o.cambia(rects());if(!quieto)dale(o.vivo||16000)}
 return{pon,pesa,cae,camion,toca,ola,hora,viaja,mira,sale,visto,limpia,barras,pega,epoca,espera,renace,corta,centra,rects,dale,talla,fin,suelo(){cam.updateMatrixWorld();V.set(CX+PX,-.04,-4.45).project(cam);return(1-V.y)/2*H},get hh(){return hh},get conts(){return C.map(e=>({k:e.k,v:e.v,ab:e.ab}))},get vivo(){return!!raf},
  /* para dibujos fijos y pruebas: avanza s segundos sin esperar */
  avanza(s,dt=1/30){for(let q=0;q<s;q+=dt){t+=dt;for(const p of [...PASOS]){const u=(t-p.t0)/p.d;if(u<0)continue;p.fn(Math.min(1,u));if(u>=1){PASOS.delete(p);p.fin&&p.fin()}}}pinta()},cv}}
