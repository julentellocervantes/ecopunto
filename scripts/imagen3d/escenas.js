/* Las escenas de scripts/imagen3d.js. Corre dentro del navegador, con las piezas de la web (web/piezas3d.js).
   Cada escena dice cuánto mundo se ve (W de ancho, H de alto) y qué hay encima del suelo. Un contenedor mide 1 de alto.
   El fondo es plano y de los colores exactos de la app, para que la imagen siga sin corte en la cabecera de un PDF. */
const V="#2B8150",A="#F2C21F",Z="#1F5FAF",R="#C23A2C",M="#7B4A26",G="#5E6366",O="#D9711C",KR="#D5BD94",PA="#FFFDF8",TI="#1F1A14",ME="#3A4046",PL="#C9CFC7";
const EL=17*Math.PI/180,PARED=-1.75;
function taller(L){const K=P3(L),{Molde,rect,lamina,lienzo}=K,RX=Math.PI/2;
 const mol=(fn,t=.045)=>{const m=new Molde(t);fn(m);return m.malla()};
 const grupo=(...o)=>{const g=new L.Group();g.add(...o);return g};
 const pon=(o,x,y,z,{ry=0,rx=0,rz=0,s=1}={})=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);return o};
 /* de pie y de frente: contorno [x,y] o rectángulo redondeado, con fondo f */
 const placa=(m,w,h,f,c,x,y,z,o={})=>m.en({x,y,z,rx:RX},q=>q.prisma(rect(w,h,o.r||0,o.n||4),f,c,0,-f/2,0,{raya:false,...o}));
 const disco=(m,r,f,c,x,y,z,o={})=>m.en({x,y,z,rx:RX},q=>q.cil(r,f,c,0,-f/2,0,{n:30,raya:false,...o}));
 const barra=(m,x1,y1,x2,y2,g,f,c,z)=>m.en({x:(x1+x2)/2,y:(y1+y2)/2,z,rz:Math.atan2(y2-y1,x2-x1)},q=>q.caja(Math.hypot(x2-x1,y2-y1)+g*.9,g,f,c,0,-g/2,0,{borde:false,raya:false}));
 const visto=(m,x,y,z,s,c="#FFFFFF")=>{barra(m,x-.5*s,y,x-.13*s,y-.36*s,.2*s,.1*s,c,z);barra(m,x-.13*s,y-.36*s,x+.5*s,y+.38*s,.2*s,.1*s,c,z)};
 const aspa=(m,x,y,z,s,c="#FFFFFF")=>{barra(m,x-.36*s,y-.36*s,x+.36*s,y+.36*s,.2*s,.1*s,c,z);barra(m,x-.36*s,y+.36*s,x+.36*s,y-.36*s,.2*s,.1*s,c,z)};
 const sello=(ok=true,r=.5)=>mol(m=>{disco(m,r,.2,ok?V:R,0,0,0);disco(m,r*.84,.05,ok?"#3A9A63":"#D6564A",0,0,.11,{borde:false});(ok?visto:aspa)(m,0,ok?-.02:0,.17,r*1.02)});
 const mat=c=>new L.MeshLambertMaterial({color:c,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),tinta=()=>new L.MeshBasicMaterial({color:K.TINTA,side:1});
 const som=o=>{o.traverse(q=>{if(q.isMesh&&!q.material.isMeshBasicMaterial){q.castShadow=q.receiveShadow=true}});return o};
 const bola=(r,c,t=.03)=>{const g=(r,a=18,b=12)=>{const p=[],q=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const u=i/a*Math.PI*2,v=j/b*Math.PI;p.push(r*Math.sin(v)*Math.cos(u),r*Math.cos(v),r*Math.sin(v)*Math.sin(u))}
   for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;q.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}const e=new K.Geo();e.setAttribute("position",new K.Att(p,3));e.setAttribute("normal",new K.Att(p.map(v=>v/r),3));e.setIndex(q);return e};
  return som(grupo(new L.Mesh(g(r),mat(c)),new L.Mesh(g(r+t),tinta())))};

 /* Lo que asoma de un contenedor abierto */
 const botella=(c,s=1)=>mol(m=>{m.cil(.11,.32,c,0,0,0,{n:14,raya:false});m.cil(.11,.12,c,0,.32,0,{n:14,k:.42,raya:false});m.cil(.05,.12,c,0,.44,0,{n:12,raya:false});m.cil(.06,.05,TI,0,.56,0,{n:12,borde:false});m.cil(.114,.12,PA,0,.1,0,{n:14,borde:false,raya:false})},.024*s);
 const lata=c=>mol(m=>{m.cil(.12,.3,c,0,0,0,{n:16,raya:false});m.cil(.1,.03,PL,0,.3,0,{n:16,borde:false})},.024);
 const manzana=(c=R)=>grupo(bola(.15,c,.024),mol(m=>{m.cil(.018,.1,"#5B3A20",0,.13,0,{n:6,borde:false});m.en({x:.07,y:.21,rz:.5},q=>q.caja(.13,.02,.07,V,0,0,0,{borde:false}))}));
 const papel=()=>mol(m=>m.caja(.4,.025,.52,PA,0,0,0,{raya:false}),.022);
 const LLENO={
  papel:g=>[[-.14,.86,-.05,.3,-.25],[.12,.9,.05,-.25,.35],[.0,.93,-.16,.05,.05]].forEach(([x,y,z,rz,ry])=>g.add(pon(papel(),x,y+.08,z,{rx:1.35,ry,rz}))),
  envases:g=>{[["#8FD3FF",-.2,0,.25],["#F6F6F2",.05,-.12,-.1],["#7CC79A",.24,.05,-.3]].forEach(([c,x,z,rz])=>g.add(pon(botella(c),x,.72,z,{rz})));g.add(pon(lata(R),0,.8,.17,{rz:.35}))},
  vidrio:g=>[["#3F8F5B",-.2,0,.22],["#5B3A20",.04,-.1,-.12],["#8CC9A0",.24,.08,-.28]].forEach(([c,x,z,rz])=>g.add(pon(botella(c),x,.7,z,{rz}))),
  organico:g=>{[[-.2,.05,R],[.02,-.1,"#8DB43A"],[.22,.06,O],[0,.18,R]].forEach(([x,z,c])=>g.add(pon(manzana(c),x,.97,z)))},
  resto:g=>[[-.15,0,.23],[.15,.04,.2]].forEach(([x,z,r])=>g.add(pon(bola(r,"#2B2F33"),x,.98,z)))};
 const cubo=(c,ab=0,q)=>{const g=K.contenedor(c);g.abre(ab);if(q)LLENO[q](g);return g};

 /* ---- Objetos ---- */
 const lin=(x,c,y,...w)=>{x.fillStyle=c;w.forEach((v,i)=>x.fillRect(60,y+i*62,v,26))};
 function sobre(){const g=new L.Group();
  g.add(mol(m=>{placa(m,2.3,1.46,.1,"#C4A878",0,.73,-.12,{r:.06});m.perfil([[-1.12,1.44],[1.12,1.44],[.12,2.32],[-.12,2.32]],.05,"#C4A878",0,0,-.12)}));
  const c=mol(m=>placa(m,1.94,1.7,.04,PA,0,0,0,{r:.03}),.035);const d=lamina(1.9,1.66,lienzo(760,664,(x,w,h)=>{x.fillStyle=PA;x.fillRect(0,0,w,h);x.fillStyle=V;x.fillRect(0,0,w,150);x.fillStyle="#fff";x.font="900 104px Stencil,sans-serif";x.textAlign="center";x.fillText("ECOPUNTO",w/2,112);x.fillStyle=TI;x.fillRect(80,214,430,40);lin(x,"#C9CFC7",300,560,500,540)}));d.position.z=.024;c.add(d);g.add(pon(c,0,1.36,-.02));
  g.add(mol(m=>{m.perfil([[-1.15,0],[0,.72],[-1.15,1.46]],.05,KR,0,0,.06);m.perfil([[1.15,0],[1.15,1.46],[0,.72]],.05,KR,0,0,.06);m.perfil([[-1.15,0],[1.15,0],[.14,.8],[-.14,.8]],.06,"#E2CDA8",0,0,.13)}));
  return g}
 function candado(){const g=new L.Group(),a=(r,t)=>new L.TorusGeometry(r,t,16,40,Math.PI),c=(t,h)=>new L.CylinderGeometry(t,t,h,20);
  const aro=new L.Group();[[.13,mat("#AEB6AD")],[.175,tinta()]].forEach(([t,mt])=>{aro.add(pon(new L.Mesh(a(.44,t),mt),0,.62,0));[-.44,.44].forEach(x=>aro.add(pon(new L.Mesh(c(t,.64),mt),x,.3,0)))});som(aro);g.add(pon(aro,0,1.2,0));
  g.add(mol(m=>{placa(m,1.66,1.3,.62,A,0,.66,0,{r:.16});placa(m,1.4,1.04,.04,"#F7D354",0,.66,.32,{r:.1,borde:false});disco(m,.17,.05,TI,0,.78,.35,{borde:false});m.perfil([[-.08,.72],[.08,.72],[.13,.34],[-.13,.34]],.05,TI,0,0,.35,{borde:false});[-.62,.62].forEach(x=>[.24,1.08].forEach(y=>disco(m,.05,.03,"#B98B12",x,y,.35,{borde:false,n:12})))}));return g}
 function llave(c=G){return mol(m=>{disco(m,.3,.12,c,0,0,0);disco(m,.13,.02,PA,0,0,.07,{borde:false});placa(m,.95,.14,.12,c,.72,0,0);[.88,1.1].forEach(x=>placa(m,.1,.26,.12,c,x,-.14,0))},.035)}
 function escudo(){const p=k=>[[0,2.3],[.98,1.95],[.98,1.1],[.72,.5],[0,0],[-.72,.5],[-.98,1.1],[-.98,1.95]].map(([x,y])=>[x*k,(y-1.18)*k+1.18]);
  return mol(m=>{m.perfil(p(1),.34,V);m.perfil(p(.84),.05,PA,0,0,.19,{borde:false});m.perfil(p(.76),.05,"#3A9A63",0,0,.22,{borde:false});visto(m,0,1.24,.29,.98)})}
 function bocadillo(c,w,h,lineas,der){return mol(m=>{m.perfil(der?[[w/2-.75,-h/2-.02],[w/2-.3,-h/2-.02],[w/2-.2,-h/2-.42]]:[[-w/2+.3,-h/2-.02],[-w/2+.75,-h/2-.02],[-w/2+.2,-h/2-.42]],.2,c);placa(m,w,h,.24,c,0,0,0,{r:.16});lineas.forEach(([k,l],i)=>placa(m,l,.11,.06,k,-w/2+.22+l/2,h/2-.3-i*.25,.13,{borde:false,r:.04}))})}
 function datafono(ok){const g=mol(m=>{placa(m,1.12,2.0,.34,ME,0,1.0,0,{r:.14});placa(m,.92,.8,.04,ok?V:R,0,1.45,.18,{borde:false,r:.05});(ok?visto:aspa)(m,0,1.45,.21,.56);
   for(let i=0;i<9;i++)placa(m,.22,.14,.06,i===8?"#3A9A63":i===6?"#D6564A":PL,-.29+i%3*.29,.84-(i/3|0)*.22,.18,{borde:false,r:.03})});
  const t=mol(m=>{placa(m,1.5,.94,.05,Z,0,0,0,{r:.09});placa(m,1.5,.2,.02,TI,0,.2,.03,{borde:false});placa(m,.24,.18,.03,A,-.5,-.12,.03,{borde:false,r:.03});placa(m,.6,.07,.02,"#8FB4E0",-.28,-.33,.03,{borde:false})},.035);
  g.add(pon(t,.78,.72,.42,{rz:.28,ry:-.2}));return g}
 function moneda(){return mol(m=>{m.cil(.3,.09,A,0,0,0,{n:26,raya:false});m.cil(.22,.02,"#F7D354",0,.09,0,{n:26,borde:false})},.03)}
 const monton=n=>{const g=new L.Group();for(let i=0;i<n;i++)g.add(pon(moneda(),(i*7%3-1)*.02,i*.1,(i*5%3-1)*.02));return g};
 function bascula(kg,c,q){const g=mol(m=>{m.caja(1.7,.16,1.3,ME,-.2,0,0,{r:.08,n:3});m.caja(1.5,.06,1.1,PL,-.2,.16,0,{r:.06,n:3,borde:false});m.caja(.12,1.75,.14,G,.86,.1,-.4);placa(m,1.0,.6,.18,TI,.86,2.0,-.34,{r:.07})});
  const d=lamina(.86,.46,lienzo(430,230,(x,w,h)=>{x.fillStyle="#D7F2DF";x.fillRect(0,0,w,h);x.fillStyle=TI;x.font="900 150px Stencil,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(kg,w/2,h/2+10)}));g.add(pon(d,.86,2.0,-.242));if(c)g.add(pon(cubo(c,q?.75:0,q),-.28,.24,0));return g}
 function monitor(){const g=mol(m=>{m.caja(1.0,.08,.6,ME,0,0,0,{r:.1,n:3});m.caja(.22,.5,.12,G,0,.06,-.1);placa(m,2.7,1.74,.14,ME,0,1.32,0,{r:.08})});
  g.add(pon(lamina(2.5,1.54,lienzo(1000,616,(x,w,h)=>{x.fillStyle=PA;x.fillRect(0,0,w,h);x.fillStyle=V;x.fillRect(0,0,w,86);x.fillStyle="#fff";x.font="900 60px Stencil,sans-serif";x.fillText("DIRECCIÓN",36,64);
   [[Z,"↓ 12 %"],[A,"4 sedes"],[V,"86 %"]].forEach(([c,t],i)=>{x.fillStyle=c;x.fillRect(36+i*314,116,296,130);x.fillStyle=c===A?TI:"#fff";x.font="900 74px Stencil,sans-serif";x.fillText(t,58+i*314,206)});
   x.strokeStyle="#E3DBCB";x.lineWidth=4;[330,420,510].forEach(y=>{x.beginPath();x.moveTo(36,y);x.lineTo(964,y);x.stroke()});x.strokeStyle=V;x.lineWidth=20;x.lineJoin=x.lineCap="round";x.beginPath();[[60,540],[220,470],[380,500],[540,400],[700,420],[920,310]].forEach(p=>x.lineTo(...p));x.stroke();x.fillStyle=A;x.strokeStyle=TI;x.lineWidth=8;x.beginPath();x.arc(920,310,26,0,7);x.fill();x.stroke()})),0,1.32,.075));return g}
 function taza(){return grupo(mol(m=>{m.cil(.2,.36,PA,0,0,0,{n:20,raya:false,k:1.08});m.cil(.18,.02,"#5B3A20",0,.35,0,{n:20,borde:false})},.03),pon(new L.Mesh(new L.TorusGeometry(.12,.045,10,20),mat(PA)),.25,.18,0),pon(new L.Mesh(new L.TorusGeometry(.12,.072,10,20),tinta()),.25,.18,0))}
 function planta(){const g=mol(m=>{m.cil(.26,.42,O,0,0,0,{n:18,raya:false,k:1.25});m.cil(.36,.1,O,0,.4,0,{n:18,raya:false});m.cil(.31,.02,"#5B3A20",0,.5,0,{n:18,borde:false});m.cil(.03,.55,V,0,.5,0,{n:8,borde:false})},.035);
  [[-.5,.78,.25],[.5,.92,-.2],[-.35,1.12,-.1],[.25,1.24,.15]].forEach(([rz,y,z],i)=>g.add(pon(mol(m=>m.perfil([[0,0],[.2,.13],[.44,0],[.2,-.13]],.05,i%2?"#3A9A63":V),.025),0,y,z*.3,{rz:i%2?.5:Math.PI-.5})));return g}
 function portatil(){const g=mol(m=>{m.caja(2.3,.12,1.45,PL,0,0,.2,{r:.08,n:3});m.caja(1.9,.02,.62,ME,0,.12,-.02,{borde:false});m.caja(.6,.02,.34,"#AEB6AD",0,.12,.6,{borde:false});for(let f=0;f<3;f++)for(let c=0;c<10;c++)m.caja(.14,.03,.13,"#5E6366",-.82+c*.182,.13,-.2+f*.18,{borde:false,raya:false})});
  const p=mol(m=>placa(m,2.3,1.5,.1,ME,0,.75,0,{r:.08}));p.add(pon(lamina(2.1,1.3,lienzo(840,520,(x,w,h)=>{x.fillStyle="#10212F";x.fillRect(0,0,w,h);x.font="700 34px monospace";x.fillStyle="#3A9A63";for(let i=0;i<11;i++)x.fillText("00 00 00 00 00 00 00 00 00 00 00 00 00 00".slice(0,41-(i>7?(i-7)*9:0)),24,54+i*44)})),0,.76,.056));g.add(pon(p,0,.1,-.55,{rx:-.2}));return g}
 function caja(){const g=mol(m=>{m.caja(1.7,.06,1.0,"#B98B53",0,.02,0);[-.47,.47].forEach(z=>[.08,.34].forEach(y=>m.caja(1.76,.2,.07,"#D9AE74",0,y,z)));[-.86,.86].forEach(x=>{[.08,.34].forEach(y=>m.caja(.07,.2,1.0,"#D9AE74",x,y,0));[-.44,.44].forEach(z=>m.caja(.1,.6,.1,"#B98B53",x,0,z))})},.035);
  for(let f=0;f<3;f++)for(let c=0;c<5;c++)g.add(pon(manzana([R,"#8DB43A",O,R,A][(f*2+c)%5]),-.62+c*.31,.52+(f+c)%2*.05,-.28+f*.28,{s:1.12,ry:c}));return g}
 function calendario(){const g=mol(m=>{placa(m,2.0,2.0,.22,PA,0,1.0,0,{r:.1});placa(m,2.0,.52,.24,R,0,1.74,0,{r:.1});[-.55,.55].forEach(x=>{disco(m,.09,.03,TI,x,1.78,.13,{borde:false,n:14});m.caja(.09,.34,.09,PL,x,1.8,.14,{r:.03,n:2})});
   for(let i=0;i<15;i++){const n=i<10;placa(m,.24,.2,.05,n?["#BFE0CB","#BFE0CB","#F7E29A"][i%3]:"#EADFCB",-.68+i%5*.34,1.24-(i/5|0)*.33,.12,{borde:false,r:.03})}});g.add(pon(sello(true,.52),.78,.5,.32));return g}
 function reloj(){return mol(m=>{disco(m,.62,.2,A,0,0,0);disco(m,.5,.03,PA,0,0,.11,{borde:false});for(let i=0;i<12;i++){const a=i*Math.PI/6;disco(m,i%3?.022:.04,.02,TI,Math.sin(a)*.41,Math.cos(a)*.41,.13,{borde:false,n:10})}barra(m,0,0,0,.32,.06,.03,TI,.15);barra(m,0,0,.2,-.1,.06,.03,R,.16)},.04)}
 function hojaCalculo(){const C=[Z,A,V,M,G,O],g=mol(m=>{m.caja(3.0,.14,1.9,PA,0,0,0,{r:.06,n:3});m.caja(3.0,.02,.32,V,0,.14,-.79,{borde:false});m.caja(.42,.02,1.58,"#DCEBE1",-1.29,.14,.16,{borde:false});
   for(let f=1;f<5;f++)m.caja(3.0,.012,.02,"#B9AE98",0,.14,-.63+f*.316,{borde:false,raya:false});for(let c=0;c<6;c++)m.caja(.02,.012,1.58,"#B9AE98",-1.08+c*.43,.14,.16,{borde:false,raya:false});
   [[0,0,.55],[1,0,.85],[2,0,1.15],[3,0,1.5],[4,0,1.9],[0,2,.3],[1,2,.5],[2,2,.42],[3,2,.75],[4,2,.95]].forEach(([c,f,h],i)=>m.caja(.3,h,.24,C[c],-.865+c*.43,.15,-.47+f*.316))});return g}
 function trofeo(){return mol(m=>{[[Z,.7],[A,1.05],[V,1.5],[M,2.0]].forEach(([c,h],i)=>m.caja(.46,h,.5,c,-.84+i*.56,.1,0));m.caja(2.4,.1,.8,PL,0,0,0,{r:.06,n:3})})}
 const camion=(b=0,c=Z)=>{const g=K.camion();g.brazo(b);g.gancho.add(K.contenedor(c));return g};
 const edificio=()=>mol(m=>{m.caja(2.6,2.5,1,PA,0,0,0);m.caja(2.74,.16,1.14,M,0,2.5,0);for(let f=0;f<3;f++)for(let c=0;c<4;c++)m.caja(.36,.42,.04,(f*3+c)%4?"#33475C":"#FFD66B",-.93+c*.62,.45+f*.68,.5,{borde:false})});
 const hoja=K.hoja,movil=(ok)=>{const g=K.movil();g.leido(ok);return g},carpeta=v=>{const g=K.carpeta();g.abre(v);return g};
 return{L,K,mol,pon,grupo,cubo,sello,sobre,candado,llave,escudo,bocadillo,datafono,monton,bascula,monitor,taza,planta,portatil,caja,calendario,reloj,hojaCalculo,trofeo,camion,edificio,hoja,movil,carpeta,manzana,botella,lata,bola}}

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
 "correo-fallido":correo((t,p)=>p(t.datafono(false),-.35,.02,.1,{ry:.2,s:1.14})),

 "doc-residuos":doc((t,p)=>{p(t.hoja("barras",V),-1.5,1.2,-.95,{ry:.2,rz:.05,s:1.15});p(t.bascula("312 kg",Z,"papel"),.2,0,-.2,{ry:.2,s:1.08});p(t.cubo(A,.8,"envases"),-1.7,0,.75,{ry:.25});p(t.cubo(M,.8,"organico"),2.0,0,.7,{ry:-.2})}),
 "doc-anual":doc((t,p)=>{p(t.hoja("tabla",V),-1.6,1.2,-.9,{ry:.24,rz:.05,s:1.15});p(t.trofeo(),.65,0,-.05,{ry:-.24,s:1.22});p(t.cubo(V,.85,"vidrio"),-1.0,0,.85,{ry:.22,s:.95})}),
 "doc-direccion":doc((t,p)=>{p(t.monitor(),-.05,0,-.35,{ry:.14,s:1.1});p(t.taza(),1.6,0,.55,{s:1.1});p(t.monton(4),-1.75,0,.45);p(t.monton(2),-1.2,0,.7)}),
 "doc-csrd":doc((t,p)=>{p(t.hoja("plan",M),1.25,1.22,-.9,{ry:-.2,rz:-.09,s:1.12});p(t.hoja("indice",V),.55,1.25,-.6,{ry:-.06,rz:-.02,s:1.12});p(t.carpeta(0),-.75,1.38,.0,{ry:.32,s:1.02});p(t.planta(),1.4,0,.5,{ry:.3,s:1.08});p(t.sello(true,.4),.2,.44,1.0,{ry:-.1})}),
 "doc-borrado":doc((t,p)=>{p(t.portatil(),-.35,0,-.4,{ry:.2,s:1.3});p(t.escudo(),1.4,0,.55,{ry:-.2,s:.82})}),
 "doc-carpeta":doc((t,p)=>{const c=t.carpeta(.62);["indice","tabla","albaran","permiso"].forEach((h,i)=>{const o=t.hoja(h,[V,Z,A,R][i],{lengua:[i,4]});c.dentro.add(t.pon(o,.02+i*.04,.12-i*.03,.02+(3-i)*.07))});p(c,.35,1.36,-.3,{ry:-.12,s:1.04});p(t.cubo(Z,.8,"papel"),1.98,0,.8,{ry:-.25});p(t.cubo(V,0),-1.9,0,.85,{ry:.3})}),
 "doc-comida":doc((t,p)=>{p(t.caja(),-.5,0,.0,{ry:.18,s:1.35});p(t.cubo(M,.9,"organico"),1.45,0,-.1,{ry:-.2,s:1.45});p(t.botella(V),-1.95,0,-.5,{s:2.4});p(t.manzana(),1.0,.17,.95,{s:1.15});p(t.lata(R),-1.35,0,-.8,{s:2.2})}),
 "doc-piloto":doc((t,p)=>{p(t.calendario(),-.55,.02,-.2,{ry:.2,s:1.15});p(t.movil(true),1.4,1.0,.4,{ry:-.26,rz:-.05});p(t.cubo(A,.8,"envases"),-1.95,0,.85,{ry:.25,s:.95})}),
 "doc-renovar":doc((t,p)=>{p(t.hoja("albaran",A),-1.25,1.2,-.8,{ry:.22,rz:.06,s:1.12});p(t.hoja("permiso",Z),0,1.24,-.2,{ry:.06,s:1.16});p(t.reloj(),1.4,.72,.5,{ry:-.22,s:1.12});p(t.cubo(V,.8,"vidrio"),-1.75,0,.8,{ry:.25,s:.95})}),
 "doc-tabla":doc((t,p)=>{p(t.hojaCalculo(),.05,0,-.35,{ry:.3,s:1.2});}),

 "cartel":{W:13.6,H:3.95,suelo:.25,px:2240,f(t,p){
  p(t.camion(.62,Z),-3.95,0,-.55,{ry:Math.PI+.1,s:.9});
  [[V,"vidrio"],[A,"envases"],[Z,"papel"],[M,"organico"],[G,"resto"]].forEach(([c,q],i)=>p(t.cubo(c,.85,q),-.5+i*1.18,0,.42+(i%2)*.28,{ry:.2-i*.09,s:1.22}));
  p(t.movil(false),5.72,1.3,.4,{ry:-.3,rz:-.06,s:1.3})}},
 "paso-1":{W:3.7,H:2.2,papel:1,px:640,f(t,p){p(t.cubo(Z,0),-.7,0,-.1,{ry:.3,s:1.45});p(t.movil(false),.95,.93,.6,{ry:-.32,rz:-.07,s:.98})}},
 "paso-2":{W:3.7,H:2.2,papel:1,px:640,f(t,p){p(t.bascula("4,5 kg",A,"envases"),-.05,0,.1,{ry:.16,s:.76})}},
 "paso-3":{W:3.7,H:2.2,papel:1,px:640,f(t,p){p(t.movil(true),-.3,.86,.2,{ry:.24,s:.9});p(t.sello(true,.46),.72,.52,.75,{ry:-.12});p(t.cubo(V,0),1.35,0,-.8,{ry:-.2,s:.9});p(t.cubo(M,0),-1.35,0,-.7,{ry:.2,s:.9})}}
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
