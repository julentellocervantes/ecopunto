/* EcoPunto · web: las vitrinas, escenas 3D pequeñas dentro de la página.
   Los contenedores de «Para negocios como el vuestro» se abren al llegar a ellos y sale la maqueta de cada negocio.
   Usa las piezas de js/piezas3d.js y los edificios de js/negocios3d.js. Una vitrina se prepara cuando falta poco para verla, solo dibuja mientras se ve
   y baja la resolución ella sola si el aparato no llega. Sin tarjeta gráfica no se monta nada y queda la página de siempre. */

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
   E=monta(P3(L),L,{host,RM,dale});host.appendChild(R.domElement);talla();ritmo=ritmo3(R,talla);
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

/* ---------- ¿Qué plan os encaja?: una calle con vuestras sedes. Cada sede es un edificio y cuantas más personas, más plantas ---------- */
(function(){const caja=document.getElementById("calcula"),host=caja&&caja.querySelector(".v3");if(!host||!gl3())return;
 const P=document.getElementById("cp"),Sd=document.getElementById("cs"),num=(x,m)=>Math.min(m,Math.max(1,Math.round(+x.value||1)));
 caja.classList.add("tres");host.addEventListener("sin3d",()=>caja.classList.remove("tres"));
 const COL=["#1F5FAF","#2B8150","#7B4A26","#C23A2C","#5E6366","#F2C21F"],PASO=3.1,MAX=14;
 vitrina3(host,(K,L,{RM,dale})=>{const S=new L.Scene(),cam=new L.PerspectiveCamera(20,1,1,400),luz=luz3(L,S,20,12,90),AZ=17*Math.PI/180,EL=13*Math.PI/180;
  const suelo=new L.Mesh(new L.PlaneGeometry(300,60),new L.ShadowMaterial({opacity:.2,depthWrite:false}));suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;S.add(suelo);
  /* la calle, larga para que siga por los dos lados, y un árbol en cada hueco */
  {const m=new K.Molde(.045);m.caja(150,.1,2.5,"#DDE2DA",0,-.1,-.35,{raya:false});m.caja(150,.06,2.7,"#33373C",0,-.1,2.3,{raya:false});m.caja(150,.12,.2,"#F4F6F2",0,-.1,.98,{raya:false});m.caja(150,.12,.2,"#F4F6F2",0,-.1,3.65,{raya:false});
   for(let i=-40;i<41;i++)m.caja(.85,.01,.08,"#F4F6F2",i*1.8,-.035,2.85,{borde:false,raya:false});S.add(m.malla({sombra:false}))}
  const arb=new L.Group();S.add(arb);{const m=new K.Molde(.04);for(let i=-22;i<23;i++){const x=i*PASO,h=.9+((i*7+70)%5)*.12;m.cil(.06,.5,"#5B3A20",x,0,-.25,{n:8,borde:false});m.cil(.34,h,"#2B8150",x,.42,-.25,{n:14,k:.1,t:.035})}arb.add(m.malla())}
  /* un edificio de n plantas; se guarda el molde, que se repite */
  const moldes=new Map(),edif=(v,n,c)=>{const id=v+"-"+n+c;let q=moldes.get(id);if(q)return q.malla();
   const w=[1.9,1.65,2.05,1.75][v],d=1.35,H=.2+n*.6,m=new K.Molde(.05),luzV=(a,b)=>(a*7+b*3+v*5)%4===0?"#FFD66B":K.VIDRIO;
   m.caja(w,H,d,K.BLANCO,0,0,0);m.caja(w+.14,.15,d+.14,c,0,H,0);
   for(let f=0;f<n;f++){for(let j=-1;j<2;j++)if(f||j)m.caja(w*.2,.3,.04,luzV(f,j+1),j*w*.29,.2+f*.6,d/2,{borde:false});for(let j=0;j<2;j++)m.caja(.04,.3,.26,luzV(f,j+4),w/2,.2+f*.6,(j-.5)*.56,{borde:false})}
   m.caja(.36,.5,.04,K.VIDRIO,0,0,d/2,{borde:false});m.caja(.62,.07,.34,c,0,.54,d/2+.17,{t:.03});
   if(v===0)m.caja(.5,.24,.4,"#C9CFC7",-.4,H+.15,-.2);if(v===1)m.cil(.26,.34,"#C9CFC7",.3,H+.15,-.15,{n:14});if(v===2)m.caja(w*.7,.34,.08,c,0,H+.15,d/2-.1);if(v===3){m.caja(.05,.62,.05,K.TINTA,.45,H+.15,-.2,{borde:false});m.caja(.32,.05,.05,K.TINTA,.45,H+.5,-.2,{borde:false})}
   moldes.set(id,m);return m.malla()};
  const E=Array.from({length:MAX},(_,i)=>{const g=new L.Group(),cu=K.contenedor(COL[i%6]);g.position.set(0,0,-.75);cu.scale.setScalar(.52);cu.position.set(.62,0,1.15);g.add(cu);S.add(g);return{g,cu,i,k:0,n:0,m:null,x:0,bote:0,ab:0}});
  const ca=K.camion();ca.scale.setScalar(.4);S.add(ca);
  let W=1,H=1,N=0,alto=1,ax=0,vW=9,vH=4,tw=9,th=4,x=-9,ya=false;
  const mide=()=>{const s=num(Sd,500),p=num(P,1e5),n=Math.min(MAX,s),por=p/s,pis=Math.min(8,Math.max(1,Math.round(1.1+Math.log2(Math.max(1,por/6)))));
   E.forEach((e,i)=>{const q=i<n?Math.min(8,Math.max(1,pis+(n>1?[0,-1,1,0,-1,1][i%6]:0))):0;if(q&&q!==e.n){if(e.m)e.g.remove(e.m);e.m=edif(i%4,q,COL[i%6]);e.g.add(e.m);if(e.n)e.bote=1;e.n=q}e.vivo=i<n;
    /* el primero en medio y los demás, a un lado y a otro */
    const j=n%2?(i%2?-(i+1)/2:i/2):(i%2?-(i+1)/2+.5:i/2+.5);e.tx=j*PASO});
   alto=Math.max(...E.filter(e=>e.vivo).map(e=>e.n))*.6+1.15;const caben=Math.min(n,W<520?3:W<800?5:8);tw=caben*PASO+(n>1?2.4:.6);th=alto+2.1;ax=n%2?PASO/2:0;if(n!==N){N=n}ya=true};
  [P,Sd].forEach(q=>q.addEventListener("input",()=>{mide();dale()}));
  return{S,cam,talla(w,h){W=w;H=h;mide()},
   dibuja(t,dt,q){if(!ya)mide();const f=q?1:1-Math.exp(-dt*5);vW+=(tw-vW)*f;vH+=(th-vH)*f;
    const u=Math.min(W/vW,H/vH),d=H/(u*2*Math.tan(10*Math.PI/180)),cy=H/u/2-1.55;cam.aspect=W/H;cam.updateProjectionMatrix();cam.position.set(Math.sin(AZ)*Math.cos(EL)*d,cy+Math.sin(EL)*d,.6+Math.cos(AZ)*Math.cos(EL)*d);cam.lookAt(0,cy,.6);
    const me=W/u/2;luz.f(Math.min(30,me+3),12,90);luz.s.position.set(-11,24,18);
    arb.position.x+=(ax-arb.position.x)*f;
    x+=dt*3;if(x>me+5)x=-me-5;if(q)x=-1.4;ca.position.set(x,-.04,2.05);ca.ir(x/.4);ca.luz.visible=Math.sin(t*9)>-.2;
    E.forEach(e=>{e.k=q?+e.vivo:cl3(e.k+(e.vivo?dt/.55:-dt/.3));e.g.visible=e.k>.001;if(!e.g.visible){e.x=e.tx;return}
     e.x+=(e.tx-e.x)*f;const s=e.vivo?back3(e.k,1.9):e.k;e.bote=Math.max(0,e.bote-dt*2.6);const b=Math.sin(e.bote*Math.PI)*.12*e.bote;
     e.g.position.x=e.x;if(e.m)e.m.scale.set(Math.max(.001,Math.min(1,s*1.1)+b*.6),Math.max(.001,s-b),Math.max(.001,Math.min(1,s*1.1)+b*.6));e.cu.scale.setScalar(Math.max(.001,.52*s));
     /* al pasar el camión, el contenedor de cada sede abre la tapa */
     const ce=Math.abs(x-.9-e.x)<1.1;e.ab+=((ce?1:0)-e.ab)*(q?1:1-Math.exp(-dt*9));e.cu.abre(e.ab*.8);e.cu.position.y=e.ab*.1})}}},"500px")})();

/* ---------- Páginas por sector: el negocio de esa página, de pie encima de su tabla ---------- */
document.querySelectorAll(".v3[data-neg]").forEach(host=>{const pon=NEG3[host.dataset.neg];if(!pon||!gl3())return;const s=host.parentNode;s.classList.add("tres");host.addEventListener("sin3d",()=>s.classList.remove("tres"));
 vitrina3(host,(K,L,{RM})=>{const S=new L.Scene(),cam=new L.PerspectiveCamera(20,1,1,200),EL=15*Math.PI/180;luz3(L,S,5,5,60,1024);const n=pon(K,L);S.add(n.g);let W=1,H=1,k=RM?1:0,gi=0,gv=0,sa=0;
  host.addEventListener("pointerenter",()=>{gv+=Math.PI*2;sa=1});host.addEventListener("click",()=>{gv+=Math.PI*2;sa=1});
  return{S,cam,talla(w,h){W=w;H=h;const u=Math.min(W/4.5,H/4.35),d=H/(u*2*Math.tan(10*Math.PI/180)),cy=H/u/2-.62;cam.aspect=W/H;cam.position.set(0,cy+Math.sin(EL)*d,Math.cos(EL)*d);cam.lookAt(0,cy,0);cam.updateProjectionMatrix()},
   dibuja(t,dt,q){if(!q)k=Math.min(1,k+dt/1.1);gi+=(gv-gi)*(1-Math.exp(-dt*5));sa=Math.max(0,sa-dt*1.9);const c=cl3(k/.62),e=back3(cl3((k-.55)/.45),2.4);
    n.g.position.y=(1-c*c)*4.4+Math.sin(sa*Math.PI)*.4;n.g.scale.set(1+(1-e)*.05*(k>.55),1-(1-e)*.1*(k>.55),1+(1-e)*.05*(k>.55));n.g.rotation.y=-.6+gi+(1-c)*-1.4+(q?0:Math.sin(t*.45)*.2);n.vive(t,cl3((k-.4)/.6))}}},"300px")});
