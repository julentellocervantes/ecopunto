/* EcoPunto · web: las vitrinas, escenas 3D pequeñas dentro de la página.
   Los contenedores de «Para negocios como el vuestro» se abren al llegar a ellos y sale la maqueta de cada negocio.
   Usa las piezas de piezas3d.js. Una vitrina se prepara cuando falta poco para verla, solo dibuja mientras se ve
   y baja la resolución ella sola si el aparato no llega. Sin tarjeta gráfica no se monta nada y queda la página de siempre. */

/* Maquetas de cada negocio. Caben en 3.2 × 2.5 y miden hasta 3.4 de alto. Cada una devuelve {g, vive(t,a)}: a va de 0 a 1 al salir */
const NEG3={
 hotel(K,L){const g=new L.Group(),m=new K.Molde(.05),MA="#7B4A26",O=[];
  m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
  m.caja(1.85,2.55,1.3,K.BLANCO,-.42,.14,-.35);m.caja(2.02,.16,1.46,MA,-.42,2.69,-.35);
  m.caja(1.12,.92,1.42,"#F6EBDD",1.0,.14,-.29);m.caja(1.24,.13,1.54,MA,1.0,1.06,-.29);
  /* puerta, marquesina y cipreses */
  m.caja(.5,.62,.05,K.VIDRIO,-.42,.14,.32,{borde:false});m.caja(.86,.07,.5,MA,-.42,.86,.5,{t:.035});
  [-1.02,.18].forEach(x=>{m.cil(.05,.16,"#5B3A20",x,.14,.62,{n:8,borde:false});m.cil(.19,.72,"#2B8150",x,.28,.62,{n:14,k:.12,t:.035})});
  m.caja(.7,.42,.05,"#FFD66B",1.0,.36,.43,{borde:false});
  g.add(m.malla());
  /* ventanas: se encienden por grupos, como en un hotel por la tarde */
  const T=[0,1,2,3].map(()=>new K.Molde(0));let n=0;
  for(let f=0;f<3;f++){for(let c=0;c<3;c++)T[(n++*7+f)%4].caja(.32,.38,.04,"#FFFFFF",-.42+(c-1)*.56,.98+f*.56,.31,{raya:true});for(let c=0;c<2;c++)T[(n++*5+f)%4].caja(.04,.38,.32,"#FFFFFF",.515,.98+f*.56,-.62+c*.54,{raya:true})}
  T.forEach((q,i)=>{const M=q.malla({sombra:false,recibe:false}),mt=new L.MeshBasicMaterial({color:K.VIDRIO});M.cuerpo.material=mt;g.add(M);O.push(mt)});
  /* rótulo en la azotea */
  const r=new K.Molde(.04);[-.62,.62].forEach(x=>r.caja(.06,.16,.06,K.TINTA,x,0,0,{borde:false}));r.caja(1.62,.5,.1,MA,0,.14,0);const R=r.malla();R.position.set(-.42,2.85,.12);g.add(R);
  const d=K.lamina(1.52,.42,K.lienzo(456,126,(x,w,h)=>{x.fillStyle="#FFF6E6";x.font="900 118px Stencil,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("HOTEL",w/2,h/2+7)}),{transparent:true});d.position.set(0,.39,.056);R.add(d);
  const no=K.C(K.VIDRIO),si=K.C("#FFD66B");
  return{g,vive:(t,a)=>O.forEach((mt,i)=>mt.color.copy(no).lerp(si,a*ss3(.1,.3,.5+.62*Math.sin(t*.55+i*1.7))))}},

 restaurante(K,L){const g=new L.Group(),m=new K.Molde(.05),AM="#F2C21F";
  m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
  m.caja(1.95,1.42,1.2,K.BLANCO,-.48,.14,-.45);m.caja(2.1,.14,1.34,K.TINTA,-.48,1.56,-.45);
  m.caja(.46,.78,.05,K.VIDRIO,-1.08,.14,.17,{borde:false});m.caja(.98,.62,.05,"#FFD66B",-.2,.3,.17,{borde:false});
  /* toldo a rayas */
  for(let i=0;i<7;i++)m.en({x:-.48+(i-3)*.285,y:1.24,z:.15,rx:.42},q=>q.caja(.285,.05,.56,i%2?K.BLANCO:AM,0,0,.28,{t:.035,raya:false}));
  m.caja(.26,.62,.26,"#C9CFC7",.2,1.7,-.7);m.caja(.34,.08,.34,K.TINTA,.2,2.32,-.7,{borde:false});
  /* mesa y taburetes */
  m.cil(.05,.5,K.TINTA,.98,.14,.42,{n:8,borde:false});m.cil(.42,.06,K.BLANCO,.98,.62,.42,{n:18});m.cil(.1,.13,"#2B8150",.92,.68,.3,{n:10,borde:false});m.cil(.07,.18,AM,1.1,.68,.5,{n:10,borde:false});
  [[.42,.62],[1.42,.0],[1.3,.92]].forEach(([x,z])=>m.cil(.16,.3,AM,x,.14,z,{n:14}));
  g.add(m.malla());
  /* sombrilla que se abre */
  const s=new L.Group(),p=new K.Molde(.035),q=new K.Molde(.045),R=.84;p.cil(.035,1.95,K.TINTA,0,0,0,{n:8,borde:false});s.add(p.malla());
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=(i+1)/8*Math.PI*2;q.prisma([[0,0],[Math.cos(a)*R,Math.sin(a)*R],[Math.cos(b)*R,Math.sin(b)*R]],.42,i%2?K.BLANCO:AM,0,0,0,{k:.02,t:.03})}
  const tela=q.malla();tela.position.y=1.5;s.add(tela);s.position.set(1.0,.14,.48);g.add(s);
  const r=new K.Molde(.04);r.caja(1.16,.52,.1,AM,0,0,0);const B=r.malla();B.position.set(-.78,1.7,.02);g.add(B);
  const d=K.lamina(1.06,.44,K.lienzo(318,132,(x,w,h)=>{x.fillStyle=K.TINTA;x.font="900 128px Stencil,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("BAR",w/2,h/2+8)}),{transparent:true});d.position.set(0,.26,.056);B.add(d);
  const hu=humo(K,L,g,[.2,2.45,-.7],3);
  return{g,vive:(t,a)=>{const k=back3(cl3(a*2.2-1.1));tela.scale.set(mix3(.16,1,k),mix3(1.7,1,k),mix3(.16,1,k));tela.rotation.y=(1-k)*2+Math.sin(t*.5)*.12;hu(t,a)}}},

 comercio(K,L){const g=new L.Group(),m=new K.Molde(.05),AZ="#1F5FAF";
  m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
  m.caja(2.4,1.7,1.25,K.BLANCO,-.22,.14,-.42);m.caja(2.56,.5,1.4,AZ,-.22,1.84,-.42);
  /* escaparate con maniquíes de colores */
  m.caja(1.12,.86,.05,"#BFD8EE",-.72,.3,.21,{borde:false});[["#C23A2C",-1.0,.44],["#F2C21F",-.72,.56],["#2B8150",-.44,.36]].forEach(([c,x,h])=>m.caja(.17,h,.04,c,x,.32,.25,{borde:false}));
  m.caja(.7,1.02,.05,K.VIDRIO,.42,.14,.21,{borde:false});
  for(let i=0;i<8;i++)m.en({x:-.22+(i-3.5)*.3,y:1.56,z:.2,rx:.46},q=>q.caja(.3,.05,.5,i%2?K.BLANCO:AZ,0,0,.25,{t:.035,raya:false}));
  g.add(m.malla());
  const d=K.lamina(.9,.4,K.lienzo(270,120,(x,w,h)=>{x.strokeStyle="#fff";x.lineWidth=13;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(w/2-58,98);x.lineTo(w/2+58,98);x.lineTo(w/2,56);x.closePath();x.stroke();x.beginPath();x.moveTo(w/2,56);x.lineTo(w/2,42);x.arc(w/2+10,30,12,Math.PI*.8,Math.PI*2.35);x.stroke()}),{transparent:true});d.position.set(-.22,2.09,.29);g.add(d);
  /* persiana que sube al abrir */
  const pe=new L.Group(),q=new K.Molde(.03);for(let i=0;i<8;i++)q.caja(.76,.125,.05,i%2?"#C9CFC7":"#B4BCB3",0,-.13*(i+1),0,{borde:i===7||i===0});const P=q.malla();pe.add(P);pe.position.set(.42,1.18,.27);g.add(pe);
  /* cajas de cartón en la acera */
  const C=[[1.12,.14,.62,.5,.1],[1.16,.64,.6,.4,-.2],[.62,.14,.86,.34,.5]].map(([x,y,z,l,ry],i)=>{const b=new K.Molde(.04);b.caja(l,l*.82,l,K.KRAFT,0,0,0);b.caja(l*.22,l*.83,l*1.01,"#F0DDB9",0,0,0,{borde:false,raya:false});const B=b.malla();B.position.set(x,y,z);B.rotation.y=ry;g.add(B);return[B,y]});
  return{g,vive:(t,a)=>{pe.scale.y=mix3(1,.13,ss3(.45,1,a));C.forEach(([b,y],i)=>{const s=(t*.42+i*.13)%1;b.position.y=y+(s<.14?Math.sin(s/.14*Math.PI)*.2*a:0)})}}},

 oficina(K,L){const g=new L.Group(),m=new K.Molde(.05),GL="#6E93B4";
  m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
  m.caja(1.62,2.86,1.24,GL,-.34,.14,-.36,{raya:false});
  for(let i=0;i<6;i++)m.caja(1.76,.1,1.38,K.BLANCO,-.34,.62+i*.476,-.36,{t:.03});
  for(let i=0;i<4;i++)m.caja(.05,2.8,.05,"#DCE5DE",-.34+(i-1.5)*.42,.16,.28,{borde:false,raya:false});for(let i=0;i<3;i++)m.caja(.05,2.8,.05,"#DCE5DE",.49,.16,-.36+(i-1)*.42,{borde:false,raya:false});
  m.caja(.6,.5,.05,K.VIDRIO,-.34,.14,.28,{borde:false});m.caja(.92,.07,.46,K.TINTA,-.34,.66,.5,{borde:false});
  m.caja(.5,.3,.5,"#C9CFC7",-.62,3.1,-.5);m.cil(.03,.62,K.TINTA,-.02,3.1,-.6,{n:6,borde:false});
  /* hueco del ascensor de fuera */
  m.caja(.62,.12,.66,"#5E6366",.98,.14,-.36);m.caja(.62,.12,.66,"#5E6366",.98,2.86,-.36);[[.71,-.65],[1.25,-.65],[.71,-.07],[1.25,-.07]].forEach(([x,z])=>m.caja(.06,2.62,.06,K.TINTA,x,.26,z,{borde:false,raya:false}));
  m.cil(.06,.3,"#5B3A20",1.1,.14,.72,{n:8,borde:false});m.cil(.27,.36,"#2B8150",1.1,.4,.72,{n:12,k:.72,t:.035});m.cil(.24,.3,"#2B8150",1.1,.74,.72,{n:12,k:.3,t:.035});
  g.add(m.malla());
  const c=new K.Molde(.04);c.caja(.5,.52,.52,"#F2C21F",0,0,0);c.caja(.34,.3,.03,"#FFF6D8",0,.12,.262,{borde:false});c.caja(.03,.3,.34,"#FFF6D8",.252,.12,0,{borde:false});const A=c.malla();g.add(A);
  return{g,vive:(t,a)=>{const s=Math.sin(t*.7),k=ss3(-.62,.62,s);A.position.set(.98,.28+k*2.02*a,-.36)}}},

 industria(K,L){const g=new L.Group(),m=new K.Molde(.05),RO="#C23A2C";
  m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
  m.caja(2.22,1.12,1.36,K.BLANCO,-.3,.14,-.38);
  for(let i=0;i<3;i++){m.perfil([[0,0],[.76,0],[.76,.54]],1.48,RO,-1.44+i*.76,1.26,-.38);m.caja(.05,.34,1.2,"#BFD8EE",-1.44+i*.76+.755,1.34,-.38,{borde:false})}
  /* puerta de carga y bidones */
  m.caja(.78,.8,.05,"#5E6366",-.86,.14,.31,{borde:false});for(let i=0;i<4;i++)m.caja(.78,.03,.07,K.TINTA,-.86,.3+i*.18,.31,{borde:false,raya:false});
  m.caja(1.02,.08,.72,"#C9A06A",1.02,.14,.62);[["#1F5FAF",.78],["#F2C21F",1.24]].forEach(([c,x])=>{m.cil(.2,.5,c,x,.22,.62,{n:16});m.cil(.215,.05,K.TINTA,x,.36,.62,{n:16,borde:false,raya:false});m.cil(.215,.05,K.TINTA,x,.54,.62,{n:16,borde:false,raya:false})});
  /* chimenea */
  m.cil(.2,2.5,K.BLANCO,1.14,.14,-.66,{n:18,k:.82});[1.75,2.2].forEach(y=>m.cil(.185,.2,RO,1.14,y,-.66,{n:18,borde:false,raya:false}));
  g.add(m.malla());
  const e=new K.Molde(.035);e.en({rx:Math.PI/2},q=>{q.cil(.27,.1,"#F2C21F",0,-.05,0,{n:20});for(let i=0;i<8;i++)q.en({ry:i*Math.PI/4},w=>w.caja(.15,.1,.13,"#F2C21F",.31,-.05,0,{raya:false}));q.cil(.1,.12,K.TINTA,0,-.05,0,{n:14,borde:false})});
  const E=e.malla(),E2=e.malla();E.position.set(.12,.82,.36);E2.position.set(.5,.52,.36);E2.scale.setScalar(.72);g.add(E,E2);
  const hu=humo(K,L,g,[1.14,2.75,-.66],4);
  return{g,vive:(t,a)=>{E.rotation.z=t*.8;E2.rotation.z=-t*1.12+.3;hu(t,a)}}},

 consultora(K,L){const g=new L.Group(),m=new K.Molde(.045),VE="#2B8150";
  m.cil(1.62,.14,K.HORMIGON,0,0,0,{n:40});
  /* la carpeta en medio y los clientes alrededor, cada uno unido a ella */
  const Q=[[-1.02,-.5],[1.0,-.62],[1.02,.62],[-.98,.66]];
  Q.forEach(([x,z])=>{const l=Math.hypot(x,z);m.en({x:x/2,z:z/2,ry:-Math.atan2(z,x)},q=>{for(let i=0;i<4;i++)q.caja(.12,.02,.07,VE,(i-1.5)*.22,.14,0,{borde:false,raya:false})})});
  /* hotel, tienda, taller y bar en pequeño */
  m.en({x:Q[0][0],y:.14,z:Q[0][1]},q=>{q.caja(.52,1.02,.44,K.BLANCO);q.caja(.6,.09,.52,"#7B4A26",0,1.02,0);for(let f=0;f<3;f++)for(let c=0;c<2;c++)q.caja(.13,.15,.03,K.VIDRIO,(c-.5)*.24,.18+f*.28,.225,{borde:false,raya:false})});
  m.en({x:Q[1][0],y:.14,z:Q[1][1]},q=>{q.caja(.66,.42,.46,K.BLANCO);for(let i=0;i<2;i++)q.perfil([[0,0],[.33,0],[.33,.24]],.5,"#C23A2C",-.33+i*.33,.42,0,{t:.035});q.cil(.07,.86,K.BLANCO,.2,.14,-.14,{n:10})});
  m.en({x:Q[2][0],y:.14,z:Q[2][1]},q=>{q.caja(.62,.5,.42,K.BLANCO);q.caja(.7,.1,.5,"#1F5FAF",0,.5,0);q.caja(.4,.24,.03,"#BFD8EE",0,.1,.215,{borde:false,raya:false});for(let i=0;i<4;i++)q.en({x:(i-1.5)*.155,y:.42,z:.2,rx:.5},w=>w.caja(.155,.04,.2,i%2?K.BLANCO:"#1F5FAF",0,0,.1,{t:.02,raya:false}))});
  m.en({x:Q[3][0],y:.14,z:Q[3][1]},q=>{q.caja(.6,.46,.42,K.BLANCO);q.caja(.68,.09,.5,K.TINTA,0,.46,0);q.caja(.3,.24,.03,"#FFD66B",.08,.1,.215,{borde:false,raya:false});for(let i=0;i<4;i++)q.en({x:(i-1.5)*.15,y:.4,z:.2,rx:.5},w=>w.caja(.15,.04,.2,i%2?K.BLANCO:"#F2C21F",0,0,.1,{t:.02,raya:false}))});
  g.add(m.malla());
  const c=new L.Group(),h=K.hoja("indice",VE,{lengua:[0,4]}),f=new K.Molde(.05);f.en({rx:Math.PI/2,z:-.1},q=>q.caja(1.72,.07,2.3,K.KRAFT,0,0,0,{r:.07,n:3,raya:false}));c.add(f.malla(),h);c.scale.setScalar(.62);c.position.set(0,.92,0);g.add(c);
  /* cada cliente se marca como listo por turno */
  const tx=K.lienzo(96,96,(x,w)=>{x.fillStyle=K.TINTA;x.beginPath();x.arc(48,48,47,0,7);x.fill();x.fillStyle=VE;x.beginPath();x.arc(48,48,38,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=11;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(31,50);x.lineTo(43,62);x.lineTo(66,36);x.stroke()});
  const S=Q.map(([x,z],i)=>{const s=new L.Sprite(new L.SpriteMaterial({map:tx,toneMapped:false}));s.position.set(x,[1.62,1.38,1.12,1.06][i],z);g.add(s);return s});
  return{g,vive:(t,a)=>{c.rotation.y=-g.rotation.y*.75;S.forEach((s,i)=>{const u=(t*.22)%1,k=back3(cl3((u-.08-i*.13)/.1))*(1-ss3(.9,.98,u))*a;s.scale.setScalar(Math.max(.001,.36*k))})}}}
};
/* Bocanadas de humo: círculos con contorno que suben y se deshacen */
let TXH=null;function humo(K,L,g,[x,y,z],n){TXH=TXH||K.lienzo(96,96,c=>{c.fillStyle=K.TINTA;c.beginPath();c.arc(48,48,46,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(48,48,38,0,7);c.fill()});
 const S=Array.from({length:n},()=>{const s=new L.Sprite(new L.SpriteMaterial({map:TXH,toneMapped:false,transparent:true}));g.add(s);return s});
 return(t,a)=>S.forEach((s,i)=>{const u=(t*.32+i/n)%1;s.position.set(x+Math.sin(u*5+i)*.09+u*.16,y+u*.95,z);s.scale.setScalar(Math.max(.001,(.14+u*.3)*a*(1-ss3(.72,1,u))))})}

/* ---------- La vitrina: un lienzo que se prepara antes de llegar, dibuja solo si se ve y se adapta al aparato ---------- */
function vitrina3(host,monta,antes="600px"){if(!host||!gl3())return null;
 const RM=matchMedia("(prefers-reduced-motion: reduce)").matches,tac=matchMedia("(pointer:coarse)").matches;
 let E=null,R=null,raf=0,ve=false,ini=false,ult=0,t=0,W=0,H=0,ritmo=null;
 const talla=()=>{if(!E)return;W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;R.setSize(W,H,false);E.talla(W,H);dale()};
 const pinta=ya=>{raf=0;const ms=ya-ult,dt=cl3(ms/1000,0,.05);ult=ya;t+=dt;E.dibuja(RM?99:t,RM?0:dt,RM);R.render(E.S,E.cam);if(ritmo&&ms>0)ritmo(ms);if(ve&&!document.hidden&&!RM)raf=requestAnimationFrame(pinta)};
 function dale(){if(!raf&&E&&ve){ult=performance.now();raf=requestAnimationFrame(pinta)}}
 const empieza=()=>{if(ini)return;ini=true;listo3().then(L=>{
   R=new L.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});R.setPixelRatio(Math.min(devicePixelRatio||1,tac?1.75:2));
   R.outputColorSpace=L.SRGBColorSpace;R.toneMapping=L.NeutralToneMapping;R.shadowMap.enabled=true;R.setClearColor(0,0);
   E=monta(P3(L),L,{host,RM});host.appendChild(R.domElement);talla();ritmo=ritmo3(R,talla);
   return R.compileAsync(E.S,E.cam)}).then(()=>{host.classList.add("on");dale()}).catch(e=>{console.warn(e);host.classList.add("no");E=null;host.dispatchEvent(new Event("sin3d"))})};
 if("ResizeObserver" in window)new ResizeObserver(talla).observe(host);else addEventListener("resize",talla);
 document.addEventListener("visibilitychange",()=>dale());
 new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))empieza()},{rootMargin:antes+" 0px"}).observe(host);
 new IntersectionObserver(es=>{ve=es[es.length-1].isIntersecting;if(ve)dale();else if(E&&E.fuera)E.fuera(es[es.length-1].boundingClientRect.top>0)}).observe(host);
 return{dale}}
/* Luz de estudio: la misma en todas, de arriba a la izquierda */
function luz3(L,S,w,h,d,tam=2048){S.add(new L.HemisphereLight(0xffffff,0xb9b09a,2.15));const s=new L.DirectionalLight(0xffffff,2.35);s.position.set(-7,15,11);s.castShadow=true;s.shadow.mapSize.set(tam,tam);s.shadow.normalBias=.03;s.shadow.bias=-.0004;S.add(s,s.target);
 const f=(w,h,d)=>{Object.assign(s.shadow.camera,{left:-w,right:w,top:h,bottom:-h,near:.5,far:d});s.shadow.camera.updateProjectionMatrix()};f(w,h,d);return{s,f}}

/* ---------- Para negocios como el vuestro: cada contenedor se abre y sale su maqueta ---------- */
(function(){const sec=document.querySelector(".sects"),host=sec&&sec.querySelector(".v3");if(!host||!gl3())return;
 sec.classList.add("tres");host.addEventListener("sin3d",()=>sec.classList.remove("tres"));
 /* la caja mide 4.6 de ancho y 3 de fondo; se mira de frente y 18° desde arriba, así el frente es la propia tarjeta de la página */
 const AN=4.6,FO=3,EL=18*Math.PI/180,cE=Math.cos(EL),sE=Math.sin(EL);
 vitrina3(host,(K,L,{RM})=>{const S=new L.Scene(),cam=new L.OrthographicCamera(-1,1,1,-1,.1,260),luz=luz3(L,S,20,20,160);
  const C=[...sec.querySelectorAll("li a")].map((a,i)=>{const c=(a.parentNode.style.getPropertyValue("--c")||"#5E6366").trim(),g=new L.Group(),m=new K.Molde(.055),in1=K.osc(c,.52),q=new K.Molde(.055);S.add(g);
   /* por dentro, a la sombra, y la tapa con la bisagra detrás */
   m.caja(AN-.24,1.3,.14,in1,0,-1.3,-FO+.07,{raya:false});[-1,1].forEach(s=>m.caja(.14,1.3,FO,in1,s*(AN/2-.19),-1.3,-FO/2,{raya:false}));m.caja(AN-.3,.1,FO-.1,K.osc(c,.3),0,-1.3,-FO/2,{borde:false,raya:false});g.add(m.malla());
   const t=new L.Group();t.position.set(0,.02,-FO);q.caja(AN+.02,.16,FO+.1,K.osc(c,.8),0,0,FO/2+.05,{r:.12,n:3});q.caja(AN-.7,.07,FO-.7,K.osc(c,.9),0,-.07,FO/2,{r:.1,n:3,borde:false});q.caja(1.1,.1,.2,K.osc(c,.5),0,.02,FO+.12,{t:.04,raya:false});t.add(q.malla());g.add(t);
   const n=NEG3[a.dataset.neg](K,L);n.e=/hotel|oficina/.test(a.dataset.neg)?.92:1.04;g.add(n.g);
   const o={a,g,t,n,i,ab:0,va:false,gi:0,gv:0,sa:0,ry:0,x:0};
   const s=()=>{if(o.ab>.9){o.gv+=Math.PI*2;o.sa=1}};a.addEventListener("pointerenter",s);a.addEventListener("focus",s);return o});
  let W=1,H=1;
  return{S,cam,
   talla(w,h){W=w;H=h;const b=host.getBoundingClientRect(),u=C[0].a.offsetWidth/AN;cam.left=-w/2/u;cam.right=w/2/u;cam.top=h/2/u;cam.bottom=-h/2/u;cam.position.set(0,sE*90,cE*90);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
    let fila=-1,ay=null;C.forEach(o=>{const r=o.a.getBoundingClientRect();o.y=r.top-b.top;if(ay===null||Math.abs(o.y-ay)>40){fila++;ay=o.y;o.col=0}else o.col=C[o.i-1].col+1;
     /* cada fila va a otra profundidad: de frente no se nota y ninguna da sombra a la de abajo */
     const v=(h/2-o.y+7)/u,p=fila*13;o.g.position.set((r.left-b.left+r.width/2-w/2)/u,v/cE-p*sE,-p*cE)});
    const n=(fila+1)*7+6;luz.f(w/2/u+4,n+fila*6,190);luz.s.position.set(-7,15-fila*2,11-fila*6);luz.s.target.position.set(0,-fila*2,-fila*6);luz.s.position.set(-28,60-fila*2,44-fila*6)},
   dibuja(t,dt,q){const top=host.getBoundingClientRect().top,VH=innerHeight;
    C.forEach(o=>{if(q)o.ab=1;else{if(!o.va&&top+o.y<VH*.86){o.va=true;o.ab=-.13*o.col}if(o.va)o.ab=Math.min(1,o.ab+dt/1.25)}
     const a=cl3(o.ab),tp=back3(cl3(a/.5),1.2),k=back3(cl3((a-.3)/.62),1.35);o.t.rotation.x=-1.9*tp;
     o.gi+=(o.gv-o.gi)*(1-Math.exp(-dt*5));o.sa=Math.max(0,o.sa-dt*1.9);
     o.n.g.visible=k>.001;o.n.g.scale.setScalar(Math.max(.001,o.n.e*(.25+.75*k)));o.n.g.position.set(0,mix3(-2.2,.34,k)+Math.sin(o.sa*Math.PI)*.45,-FO/2);
     o.n.g.rotation.y=-.6+(1-k)*-1.5+o.gi+(q?0:Math.sin(t*.45+o.i*.9)*.16);o.n.vive(t+o.i,a)})},
   /* si se vuelve a subir por encima de la sección, la próxima vez se abren otra vez */
   fuera(abajo){if(abajo)C.forEach(o=>{o.va=false;o.ab=0})}}})})();
