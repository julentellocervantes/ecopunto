/* EcoPunto · un edificio para cada tipo de negocio, con el nombre del cliente en el rótulo y algo suyo que se mueve: la taza que humea,
   la lavadora que gira, la grúa, el campanario… Los usan la web (web/vitrinas.js) y la acera de la app (js/acera3d.js).
   NEG3[tipo](K,L,{nombre,logo}) devuelve {g,vive(t,a)}: cabe en 3.2 × 2.5, mide hasta 3.4 de alto y a va de 0 a 1 al salir.
   Las claves son las de NEG (js/58-comercios.js) y, para lo demás, las de los sectores. Van después de js/piezas3d.js. */

/* Un texto en un rótulo, en una línea o en dos, a la medida del hueco. Con logo, delante */
function letrero3(K,w,h,txt,c,x,y,z,logo){const R=250,W=Math.round(w*R),H=Math.round(h*R),d=K.lamina(w,h,K.lienzo(W,H,q=>{let x0=0,A=W;
  if(logo&&logo.width){const l=H*.96,e=Math.min(l/logo.width,l/logo.height),a=logo.width*e,b=logo.height*e;q.fillStyle="#fff";q.fillRect(0,(H-l)/2,l,l);q.drawImage(logo,(l-a)/2,(H-b)/2,a,b);x0=l+H*.14;A=W-x0}
  /* se mide lo que ocupan las letras de verdad: así caben también la Ñ y las tildes */
  q.fillStyle=c;q.textAlign="center";q.textBaseline="alphabetic";const T=String(txt||"").trim().replace(/\s+/g," ").toUpperCase(),P=T.split(" ");q.font='900 100px "EP Stencil",Stencil,sans-serif';
  const mide=F=>{const M=F.map(l=>{const m=q.measureText(l);return{l,w:m.width,a:m.actualBoundingBoxAscent||72,b:m.actualBoundingBoxDescent||0}}),n=M.length,alto=M.reduce((s,m)=>s+m.a+m.b,0)+(n-1)*9;return{M,s:Math.min(H*(n>1?.98:.8)/alto,A*.97/Math.max(...M.map(m=>m.w))),alto}};
  let F=mide([T]);for(let i=1;i<P.length;i++){const G=mide([P.slice(0,i).join(" "),P.slice(i).join(" ")]);if(G.s>F.s*1.12)F=G}
  q.font=`900 ${100*F.s}px "EP Stencil",Stencil,sans-serif`;let yy=(H-F.alto*F.s)/2;F.M.forEach(m=>{yy+=m.a*F.s;q.fillText(m.l,x0+A/2,yy);yy+=(m.b+9)*F.s})}),{transparent:true});d.position.set(x,y,z);return d}

const NEG3=(()=>{
 const S={borde:false},P0={borde:false,raya:false},R0={raya:false},RX=Math.PI/2;
 const solar=(K,m)=>m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
 const hueco=(m,w,h,c,x,y,z)=>m.caja(w,h,.05,c,x,y,z,S);
 const toldo=(K,m,x,y,z,w,n,c,c2=K.BLANCO,f=.5)=>{const a=w/n;for(let i=0;i<n;i++)m.en({x:x+(i-(n-1)/2)*a,y,z,rx:.44},q=>q.caja(a,.05,f,i%2?c2:c,0,0,f/2,{t:.035,raya:false}))};
 const disco=(m,r,f,c,x,y,z,o={})=>m.en({x,y,z,rx:RX},q=>q.cil(r,f,c,0,-f/2,0,{n:24,raya:false,...o}));
 const pieza=(K,t,fn,o)=>{const m=new K.Molde(t);fn(m);return m.malla(o)};
 const en=(o,x,y,z,r={})=>{o.position.set(x,y,z);o.rotation.set(r.rx||0,r.ry||0,r.rz||0);if(r.s)o.scale.setScalar(r.s);return o};
 /* local bajo con cornisa para el rótulo: la forma de casi todas las tiendas de barrio */
 const local=(K,m,{x=-.2,w=2.5,h=1.36,d=1.25,z=-.42,c=K.BLANCO,f=K.TINTA,a=.5}={})=>{m.caja(w,h,d,c,x,.14,z);m.caja(w+.16,a,d+.15,f,x,.14+h,z)};
 const N={
 hotel(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),MA="#7B4A26",O=[];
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
  R.add(letrero3(K,1.52,.42,nombre||"HOTEL","#FFF6E6",0,.39,.056,logo));
  const no=K.C(K.VIDRIO),si=K.C("#FFD66B");
  return{g,vive:(t,a)=>O.forEach((mt,i)=>mt.color.copy(no).lerp(si,a*ss3(.1,.3,.5+.62*Math.sin(t*.55+i*1.7))))}},

 restaurante(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),AM="#F2C21F";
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
  const an=nombre?1.5:1.16,r=new K.Molde(.04);r.caja(an,.52,.1,AM,0,0,0);const B=r.malla();B.position.set(nombre?-.74:-.78,1.7,.02);g.add(B);
  B.add(letrero3(K,an-.1,.44,nombre||"BAR",K.TINTA,0,.26,.056,logo));
  const hu=humo(K,L,g,[.2,2.45,-.7],3);
  return{g,vive:(t,a)=>{const k=back3(cl3(a*2.2-1.1));tela.scale.set(mix3(.16,1,k),mix3(1.7,1,k),mix3(.16,1,k));tela.rotation.y=(1-k)*2+Math.sin(t*.5)*.12;hu(t,a)}}},

 comercio(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),AZ="#1F5FAF";
  m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
  m.caja(2.4,1.7,1.25,K.BLANCO,-.22,.14,-.42);m.caja(2.56,.5,1.4,AZ,-.22,1.84,-.42);
  /* escaparate con maniquíes de colores */
  m.caja(1.12,.86,.05,"#BFD8EE",-.72,.3,.21,{borde:false});[["#C23A2C",-1.0,.44],["#F2C21F",-.72,.56],["#2B8150",-.44,.36]].forEach(([c,x,h])=>m.caja(.17,h,.04,c,x,.32,.25,{borde:false}));
  m.caja(.7,1.02,.05,K.VIDRIO,.42,.14,.21,{borde:false});
  for(let i=0;i<8;i++)m.en({x:-.22+(i-3.5)*.3,y:1.56,z:.2,rx:.46},q=>q.caja(.3,.05,.5,i%2?K.BLANCO:AZ,0,0,.25,{t:.035,raya:false}));
  g.add(m.malla());
  if(nombre)g.add(letrero3(K,2.4,.42,nombre,"#fff",-.22,2.09,.29,logo));else{const d=K.lamina(.9,.4,K.lienzo(270,120,(x,w,h)=>{x.strokeStyle="#fff";x.lineWidth=13;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(w/2-58,98);x.lineTo(w/2+58,98);x.lineTo(w/2,56);x.closePath();x.stroke();x.beginPath();x.moveTo(w/2,56);x.lineTo(w/2,42);x.arc(w/2+10,30,12,Math.PI*.8,Math.PI*2.35);x.stroke()}),{transparent:true});d.position.set(-.22,2.09,.29);g.add(d);}
  /* persiana que sube al abrir */
  const pe=new L.Group(),q=new K.Molde(.03);for(let i=0;i<8;i++)q.caja(.76,.125,.05,i%2?"#C9CFC7":"#B4BCB3",0,-.13*(i+1),0,{borde:i===7||i===0});const P=q.malla();pe.add(P);pe.position.set(.42,1.18,.27);g.add(pe);
  /* cajas de cartón en la acera */
  const C=[[1.12,.14,.62,.5,.1],[1.16,.64,.6,.4,-.2],[.62,.14,.86,.34,.5]].map(([x,y,z,l,ry],i)=>{const b=new K.Molde(.04);b.caja(l,l*.82,l,K.KRAFT,0,0,0);b.caja(l*.22,l*.83,l*1.01,"#F0DDB9",0,0,0,{borde:false,raya:false});const B=b.malla();B.position.set(x,y,z);B.rotation.y=ry;g.add(B);return[B,y]});
  return{g,vive:(t,a)=>{pe.scale.y=mix3(1,.13,ss3(.45,1,a));C.forEach(([b,y],i)=>{const s=(t*.42+i*.13)%1;b.position.y=y+(s<.14?Math.sin(s/.14*Math.PI)*.2*a:0)})}}},

 oficina(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),GL="#6E93B4";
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
  if(nombre){const r=new K.Molde(.04);r.caja(1.8,.46,.08,K.TINTA,0,0,0);const R=r.malla();R.position.set(-.34,2.5,.34);R.add(letrero3(K,1.7,.38,nombre,"#fff",0,.23,.045,logo));g.add(R)}
  const c=new K.Molde(.04);c.caja(.5,.52,.52,"#F2C21F",0,0,0);c.caja(.34,.3,.03,"#FFF6D8",0,.12,.262,{borde:false});c.caja(.03,.3,.34,"#FFF6D8",.252,.12,0,{borde:false});const A=c.malla();g.add(A);
  return{g,vive:(t,a)=>{const s=Math.sin(t*.7),k=ss3(-.62,.62,s);A.position.set(.98,.28+k*2.02*a,-.36)}}},

 industria(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),RO="#C23A2C";
  m.caja(3.1,.14,2.4,K.HORMIGON,0,0,0,{r:.22});
  m.caja(2.22,1.12,1.36,K.BLANCO,-.3,.14,-.38);
  for(let i=0;i<3;i++){m.perfil([[0,0],[.76,0],[.76,.54]],1.48,RO,-1.44+i*.76,1.26,-.38);m.caja(.05,.34,1.2,"#BFD8EE",-1.44+i*.76+.755,1.34,-.38,{borde:false})}
  /* puerta de carga y bidones */
  m.caja(.78,.8,.05,"#5E6366",-.86,.14,.31,{borde:false});for(let i=0;i<4;i++)m.caja(.78,.03,.07,K.TINTA,-.86,.3+i*.18,.31,{borde:false,raya:false});
  m.caja(1.02,.08,.72,"#C9A06A",1.02,.14,.62);[["#1F5FAF",.78],["#F2C21F",1.24]].forEach(([c,x])=>{m.cil(.2,.5,c,x,.22,.62,{n:16});m.cil(.215,.05,K.TINTA,x,.36,.62,{n:16,borde:false,raya:false});m.cil(.215,.05,K.TINTA,x,.54,.62,{n:16,borde:false,raya:false})});
  /* chimenea */
  m.cil(.2,2.5,K.BLANCO,1.14,.14,-.66,{n:18,k:.82});[1.75,2.2].forEach(y=>m.cil(.185,.2,RO,1.14,y,-.66,{n:18,borde:false,raya:false}));
  g.add(m.malla());
  if(nombre){const r=new K.Molde(.04);r.caja(2.24,.5,.08,K.TINTA,0,0,0);const R=r.malla();R.position.set(-.3,1.2,.4);R.add(letrero3(K,2.12,.42,nombre,"#fff",0,.25,.045,logo));g.add(R)}
  const e=new K.Molde(.035);e.en({rx:Math.PI/2},q=>{q.cil(.27,.1,"#F2C21F",0,-.05,0,{n:20});for(let i=0;i<8;i++)q.en({ry:i*Math.PI/4},w=>w.caja(.15,.1,.13,"#F2C21F",.31,-.05,0,{raya:false}));q.cil(.1,.12,K.TINTA,0,-.05,0,{n:14,borde:false})});
  const E=e.malla(),E2=e.malla();E.position.set(.12,.82,.36);E2.position.set(.5,.52,.36);E2.scale.setScalar(.72);g.add(E,E2);
  const hu=humo(K,L,g,[1.14,2.75,-.66],4);
  return{g,vive:(t,a)=>{E.rotation.z=t*.8;E2.rotation.z=-t*1.12+.3;hu(t,a)}}},

 consultora(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.045),VE="#2B8150";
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
  if(nombre){const r=new K.Molde(.04);[-.9,.9].forEach(x=>r.caja(.07,1.9,.07,K.TINTA,x,.14,0,{borde:false}));r.caja(2.3,.5,.1,VE,0,2.0,0);const R=r.malla();R.position.z=-1.05;R.add(letrero3(K,2.2,.42,nombre,"#fff",0,2.25,.056,logo));g.add(R)}
  /* cada cliente se marca como listo por turno */
  const tx=K.lienzo(96,96,(x,w)=>{x.fillStyle=K.TINTA;x.beginPath();x.arc(48,48,47,0,7);x.fill();x.fillStyle=VE;x.beginPath();x.arc(48,48,38,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=11;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(31,50);x.lineTo(43,62);x.lineTo(66,36);x.stroke()});
  const S=Q.map(([x,z],i)=>{const s=new L.Sprite(new L.SpriteMaterial({map:tx,toneMapped:false}));s.position.set(x,[1.62,1.38,1.12,1.06][i],z);g.add(s);return s});
  return{g,vive:(t,a)=>{c.rotation.y=-g.rotation.y*.75;S.forEach((s,i)=>{const u=(t*.22)%1,k=back3(cl3((u-.08-i*.13)/.1))*(1-ss3(.9,.98,u))*a;s.scale.setScalar(Math.max(.001,.36*k))})}}},

 cafeteria(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),MA="#7B4A26",CR="#F6EBDD";solar(K,m);local(K,m,{c:CR,f:MA});
  hueco(m,1.2,.62,"#FFD66B",-.68,.46,.21);hueco(m,.5,.94,K.VIDRIO,.56,.14,.21);toldo(K,m,-.68,1.36,.2,1.5,6,MA,CR);
  m.cil(.05,.62,K.TINTA,1.18,.14,.7,{n:8,...S});m.cil(.34,.06,CR,1.18,.76,.7,{n:18});m.cil(.09,.12,K.BLANCO,1.1,.82,.68,{n:12,t:.025});g.add(m.malla(),letrero3(K,2.44,.42,nombre||"CAFÉ","#FFF6E6",-.2,1.76,.29,logo));
  /* la taza del tejado, que gira y humea */
  const t=new L.Group();t.add(pieza(K,.05,q=>{q.cil(.74,.08,K.BLANCO,0,0,0,{n:28,...R0});q.cil(.36,.66,K.BLANCO,0,.08,0,{n:28,k:1.45,...R0});q.cil(.435,.2,MA,0,.38,0,{n:28,k:1.12,...P0});q.cil(.47,.015,"#5B3A20",0,.74,0,{n:26,...P0})}),en(K.aro(.2,.065,K.BLANCO,.045),.58,.46,0));t.position.set(-.2,2.03,-.42);g.add(t);
  const hu=humo(K,L,g,[-.2,2.95,-.42],3);return{g,vive:(q,a)=>{t.rotation.y=q*.35*a;hu(q,a)}}},

 alimentacion(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),V="#2B8150";solar(K,m);local(K,m,{x:0,w:2.8,h:1.3,f:V});
  hueco(m,.86,.74,"#BFD8EE",-.9,.4,.21);hueco(m,.86,.74,"#BFD8EE",.9,.4,.21);hueco(m,.86,1.04,"#22313F",0,.14,.21);m.caja(1.1,.08,.5,V,0,1.22,.42,{t:.035});g.add(m.malla(),letrero3(K,2.7,.42,nombre||"SÚPER","#fff",0,1.69,.29,logo));
  /* puertas que se abren solas y la cesta gigante, con la compra que salta dentro */
  const P=[-1,1].map(s=>{const p=pieza(K,.025,q=>q.caja(.42,1.0,.03,"#BFD8EE",0,0,0,R0));p.position.set(s*.215,.15,.26);g.add(p);return[p,s]});
  const c=new L.Group();c.position.set(0,1.96,-.42);c.add(pieza(K,.05,q=>{q.prisma(K.rect(1.15,.72,.08,3),.52,"#C23A2C",0,0,0,{k:1.16,raya:false});for(let i=-3;i<4;i++)q.caja(.05,.3,.02,"#7D2018",i*.17,.12,.41,P0);q.caja(1.42,.09,.92,"#C23A2C",0,.5,0,{r:.08,...R0});q.caja(1.2,.012,.72,"#5B1A14",0,.59,0,P0)}));g.add(c);
  const X=[pieza(K,.035,q=>{q.caja(.3,.52,.26,K.BLANCO,0,0,0,R0);q.caja(.305,.18,.265,"#1F5FAF",0,.12,0,P0);q.perfil([[-.15,.52],[.15,.52],[0,.7]],.26,"#DDE8F5",0,0,0,R0)}),pieza(K,.035,q=>{q.cil(.1,.86,"#D9A45B",0,0,0,{n:12,...R0});[.2,.42,.64].forEach(y=>q.en({y,z:.1,rz:.5},w=>w.caja(.16,.03,.02,"#F6DFB0",0,0,0,P0)))}),K.bola(.2,"#C23A2C",.035),K.bola(.22,"#6BBF7B",.035)];
  [[-.36,.42,.04,.12],[.05,.4,-.12,-.18],[.0,.72,.16,0],[.36,.72,.0,0]].forEach(([x,y,z,rz],i)=>{en(X[i],x,y,z,{rz});X[i].y0=y;c.add(X[i])});
  return{g,vive:(t,a)=>{const k=ss3(.1,.5,Math.sin(t*.9))*a;P.forEach(([p,s])=>p.position.x=s*(.215+.4*k));X.forEach((x,i)=>{const u=(t*.5+i*.25)%1;x.position.y=x.y0+(u<.22?Math.sin(u/.22*Math.PI)*.34*a:0)})}}},

 fruteria(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),V="#3A9A63";solar(K,m);local(K,m,{x:0,w:2.5,h:1.3,c:"#F6EBDD",f:"#D9711C"});hueco(m,2.1,.8,"#5B3A20",0,.3,.21);toldo(K,m,0,1.34,.2,2.5,9,V,"#F6EBDD");
  /* cajas en escalera, cada una de una fruta */
  [["#C23A2C",-.96],["#F2C21F",-.32],["#D9711C",.32],["#8DB43A",.96]].forEach(([c,x])=>{m.caja(.56,.2,.36,"#C9995E",x,.62,.42,{t:.03});m.caja(.56,.44,.36,"#C9995E",x,.14,.8,{t:.03});for(let i=0;i<3;i++)for(let j=0;j<2;j++){m.cil(.08,.1,c,x-.17+i*.17,.82,.35+j*.15,{n:8,k:.6,...P0});m.cil(.08,.1,c,x-.17+i*.17,.58,.73+j*.15,{n:8,k:.6,...P0})}});
  g.add(m.malla(),letrero3(K,2.44,.42,nombre||"FRUTERÍA","#fff",0,1.7,.29,logo));
  /* tajada de sandía que se mece en el tejado */
  const s=new L.Group(),arc=(r,n=18)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI+Math.PI*i/n;return[Math.cos(a)*r,Math.sin(a)*r]});s.add(pieza(K,.05,q=>{q.perfil(arc(1.02),.34,"#2B8150",0,0,0,R0);q.perfil(arc(.9),.36,"#E8F3DC",0,-.005,0,P0);q.perfil(arc(.82),.38,"#D6453A",0,-.01,0,P0);[[-.5,-.2],[-.2,-.32],[.12,-.2],[.42,-.34],[-.04,-.6],[.3,-.6],[-.34,-.55],[.6,-.14]].forEach(([x,y])=>q.en({x,y,rz:x*.6},w=>w.caja(.05,.1,.4,K.TINTA,0,-.05,0,P0)))}));s.position.set(0,3.06,-.42);g.add(s);
  return{g,vive:(t,a)=>{const k=Math.sin(t*1.3)*.16*a;s.rotation.z=k;s.position.x=-k*.95}}},

 carniceria(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),R="#C23A2C";solar(K,m);local(K,m,{x:0,w:2.5,f:R});for(let i=0;i<8;i++)m.caja(.15,.15,.02,i%2?R:"#F6D9D4",-1.05+i*.3,.18,.215,P0);hueco(m,1.3,.6,"#F6D9D4",-.45,.48,.21);hueco(m,.5,.98,K.VIDRIO,.78,.14,.21);toldo(K,m,-.45,1.36,.2,1.6,7,R);
  g.add(m.malla(),letrero3(K,2.44,.42,nombre||"CARNICERÍA","#fff",0,1.76,.29,logo));
  /* la vaca del tejado: mira a un lado y a otro */
  const v=new L.Group(),N0="#2B2F33";v.add(pieza(K,.05,q=>{[[-.42,-.18],[.36,-.18],[-.42,.18],[.36,.18]].forEach(([x,z])=>{q.caja(.17,.36,.17,K.BLANCO,x,0,z,R0);q.caja(.18,.09,.18,N0,x,0,z,P0)});q.caja(1.16,.56,.62,K.BLANCO,-.02,.34,0,{r:.1,...R0});q.caja(.36,.4,.64,N0,-.16,.44,0,P0);q.caja(.24,.22,.64,N0,.34,.7,0,P0);q.caja(.26,.1,.26,"#F0B5AE",-.2,.28,0,P0)}));
  const c=new L.Group();c.add(pieza(K,.045,q=>{q.caja(.38,.44,.4,K.BLANCO,.12,-.1,0,{r:.06,...R0});q.caja(.2,.24,.42,"#F0B5AE",.27,-.12,0,{r:.05,...R0});q.caja(.24,.45,.13,N0,.06,-.1,.14,P0);[-1,1].forEach(z=>{q.caja(.1,.1,.2,N0,.02,.22,z*.29,R0);q.caja(.06,.17,.06,"#F2E3C0",.08,.34,z*.13,R0);q.caja(.03,.05,.05,K.TINTA,.38,-.02,z*.08,P0)});[-.13,.13].forEach(z=>q.caja(.05,.07,.03,z>0?K.BLANCO:K.TINTA,.17,.13,.205,P0))}));c.position.set(.64,.92,0);
  const r=pieza(K,.03,q=>{q.caja(.05,.5,.05,K.BLANCO,0,-.5,0,R0);q.caja(.09,.13,.09,N0,0,-.6,0,R0)});r.position.set(-.64,.84,0);v.add(c,r);v.position.set(-.1,2.03,-.42);v.rotation.y=-.35;v.scale.setScalar(1.05);g.add(v);
  return{g,vive:(t,a)=>{c.rotation.y=-Math.sin(t*.8)*.6*a;c.rotation.z=-.1+Math.sin(t*1.6)*.07*a;r.rotation.z=-.25+Math.sin(t*3)*.3*a}}},

 panaderia(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),DO="#C98A3A",CR="#FBF1DF";solar(K,m);local(K,m,{x:-.5,w:2.0,c:CR,f:"#8A5A22"});hueco(m,1.0,.6,"#FFD66B",-.86,.46,.21);hueco(m,.46,.94,K.VIDRIO,.12,.14,.21);[0,1,2].forEach(i=>m.cil(.09,.13,DO,-1.18+i*.31,.48,.27,{n:10,k:.7,...P0}));toldo(K,m,-.5,1.36,.2,2.0,7,DO,CR);
  /* el molino */
  m.cil(.52,1.9,CR,1.02,.14,-.3,{n:18,k:.74,...R0});m.cil(.45,.52,"#C23A2C",1.02,2.04,-.3,{n:18,k:.08,...R0});hueco(m,.2,.3,K.VIDRIO,1.02,.9,.16);g.add(m.malla(),letrero3(K,1.98,.42,nombre||"PANADERÍA","#FFF1D2",-.5,1.76,.29,logo));
  const A=pieza(K,.032,q=>{for(let i=0;i<4;i++)q.en({rz:i*RX},w=>{w.caja(.06,.98,.05,"#7B4A26",0,0,0,R0);w.caja(.24,.68,.03,"#FFF6E6",.13,.26,.0,R0);[.4,.6,.8].forEach(y=>w.caja(.24,.02,.04,"#7B4A26",.13,y,.005,P0))});disco(q,.12,.14,"#F2C21F",0,0,.03)});A.position.set(1.02,1.94,.22);g.add(A);
  /* una hogaza recién hecha */
  const h=pieza(K,.045,q=>{q.prisma(K.rect(1.1,.62,.28,6),.2,DO,0,0,0,{k:1.06,...R0});q.prisma(K.rect(1.166,.657,.29,6),.24,"#DDA252",0,.2,0,{k:.62,...R0});[-.26,0,.26].forEach(x=>q.en({x,y:.4,rz:0,ry:.5},w=>w.caja(.07,.05,.4,"#FFF1D2",0,0,0,P0)))});h.position.set(-.5,2.03,-.42);g.add(h);const hu=humo(K,L,g,[-.5,2.6,-.42],3);
  return{g,vive:(t,a)=>{A.rotation.z=-t*.9*a;const k=Math.sin(t*1.8)*.025*a;h.scale.set(1-k,1+k*2,1-k);hu(t,a)}}},

 peluqueria(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),MO="#A8326A";solar(K,m);local(K,m,{x:-.3,w:2.3,c:"#F6E4EC",f:MO});hueco(m,1.2,.74,"#BFD8EE",-.72,.38,.21);hueco(m,.5,.96,K.VIDRIO,.48,.14,.21);[-1.0,-.44].forEach(x=>{m.caja(.24,.1,.04,MO,x,.62,.25,P0);m.caja(.05,.26,.04,K.TINTA,x,.38,.25,P0);m.caja(.24,.26,.04,MO,x,.7,.25,P0)});
  m.cil(.2,.14,"#C9CFC7",1.16,.14,.42,{n:18,...R0});m.cil(.2,.14,"#C9CFC7",1.16,1.66,.42,{n:18,...R0});g.add(m.malla(),letrero3(K,2.24,.42,nombre||"PELUQUERÍA","#fff",-.3,1.76,.29,logo));
  /* el poste, que gira, y las tijeras, que cortan */
  const tx=K.lienzo(128,256,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);[["#C23A2C",0],["#1F5FAF",64]].forEach(([c,o])=>{x.fillStyle=c;for(let y=-128;y<h+128;y+=128){x.beginPath();x.moveTo(0,y+o);x.lineTo(w,y+o-128);x.lineTo(w,y+o-96);x.lineTo(0,y+o+32);x.fill()}})});tx.wrapS=tx.wrapT=1000;
  const p=new L.Group();p.add(new L.Mesh(new L.CylinderGeometry(.15,.15,1.4,22,1,true),new L.MeshBasicMaterial({map:tx,toneMapped:false})),new L.Mesh(new L.CylinderGeometry(.19,.19,1.44,22),K.tinta()));p.position.set(1.16,.97,.42);const bo=K.bola(.17,"#F2C21F",.04);bo.position.set(1.16,1.94,.42);g.add(p,bo);
  const T=[-1,1].map(s=>{const f=new L.Group();f.add(pieza(K,.045,q=>q.perfil(s>0?[[-.08,-.1],[.07,-.1],[.05,1.0],[-.02,1.08]]:[[-.07,-.1],[.08,-.1],[.02,1.08],[-.05,1.0]],.07,"#DDE3DF",0,0,s*.045,R0)),en(K.aro(.17,.055,MO,.04),s*.13,-.3,s*.045));return f});
  const tj=new L.Group();tj.add(...T,pieza(K,.02,q=>disco(q,.06,.24,"#5E6366",0,0,0)));tj.position.set(-.3,2.62,-.3);tj.rotation.z=-1.05;tj.scale.setScalar(1.12);g.add(tj);
  return{g,vive:(t,a)=>{tx.offset.y=-(t*.22*a)%1;const k=(.16+.3*Math.abs(Math.sin(t*1.7)))*(.4+.6*a);T[0].rotation.z=k;T[1].rotation.z=-k}}},

 farmacia(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),V="#2B8150";solar(K,m);local(K,m,{x:0,w:2.5,h:1.36,f:V});hueco(m,.94,.7,"#BFE6D2",-.7,.4,.21);hueco(m,.94,.7,"#BFE6D2",.7,.4,.21);hueco(m,.42,.96,K.VIDRIO,0,.14,.21);[[-1,.3],[-.7,.42],[-.4,.24],[.42,.36],[.72,.26],[1,.42]].forEach(([x,h],i)=>m.caja(.2,h,.03,["#fff",V,"#8DB43A"][i%3],x,.4,.25,P0));m.cil(.09,.42,K.TINTA,0,2.0,-.3,{n:10,...S});
  g.add(m.malla(),letrero3(K,2.44,.42,nombre||"FARMACIA","#fff",0,1.76,.29,logo));
  /* la cruz: tres anillos que se encienden de dentro afuera */
  const c=new L.Group(),cr=(q,l,a,f,k,z)=>{q.caja(l,a,f,k,0,-a/2,z,P0);q.caja(a,l,f,k,0,-l/2,z,P0)};c.add(pieza(K,.05,q=>{q.caja(1.24,.46,.24,"#123524",0,-.23,0,R0);q.caja(.46,1.24,.24,"#123524",0,-.62,0,R0)}));
  const A=[[1.12,.35],[.82,.24],[.5,.13]].map(([l,a],i)=>{const M=pieza(K,0,q=>{cr(q,l,a,.02,"#ffffff",.125+i*.012);cr(q,l,a,.02,"#ffffff",-.125-i*.012)},{sombra:false,recibe:false}),mt=new L.MeshBasicMaterial({color:V,toneMapped:false});M.cuerpo.material=mt;c.add(M);return mt});c.position.set(0,2.78,-.3);g.add(c);
  const a0=K.C("#1B5A37"),a1=K.C("#5CF29B");return{g,vive:(t,a)=>{c.rotation.y=Math.sin(t*.55)*.55*a;A.forEach((mt,i)=>mt.color.copy(a0).lerp(a1,.12+.88*a*ss3(.1,.7,Math.sin(t*2.4+i*1.1))))}}},

 clinica(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),AZ="#1D8A99";solar(K,m);m.caja(2.6,1.84,1.25,K.BLANCO,0,.14,-.42);m.caja(2.76,.5,1.4,AZ,0,1.98,-.42);m.caja(2.62,.3,1.27,"#BFE3E8",0,1.24,-.42,P0);for(let i=0;i<5;i++)m.caja(.05,.3,.03,K.BLANCO,-1.04+i*.52,1.24,.22,P0);hueco(m,.8,.86,K.VIDRIO,0,.14,.21);m.caja(1.1,.08,.56,AZ,0,1.02,.44,{t:.035});[-.48,.48].forEach(x=>m.cil(.035,.88,K.TINTA,x,.14,.66,{n:8,...S}));
  g.add(m.malla(),letrero3(K,2.66,.42,nombre||"CLÍNICA","#fff",0,2.23,.29,logo));
  /* monitor con el pulso y el corazón, que late a la vez */
  const tx=K.lienzo(512,128,(x,w,h)=>{x.fillStyle="#0E2A33";x.fillRect(0,0,w,h);x.strokeStyle="#5CF2D0";x.lineWidth=11;x.lineJoin="round";x.beginPath();[[0,70],[120,70],[150,52],[176,70],[200,70],[222,104],[252,16],[284,112],[306,70],[348,70],[380,48],[410,70],[512,70]].forEach(q=>x.lineTo(...q));x.stroke()});tx.wrapS=1000;
  const mo=new L.Group(),pa=K.lamina(1.24,.46,tx);pa.position.set(0,.3,.07);tx.repeat.x=.9;mo.add(pieza(K,.045,q=>{q.caja(1.36,.58,.12,K.TINTA,0,.01,0,{r:.03})}),pa);mo.position.set(.42,2.5,-.2);g.add(mo);
  const co=pieza(K,.05,q=>{const r=.235,c=K.circ(r,20);[-1,1].forEach(s=>q.perfil(c.map(([x,y])=>[x+s*.19,y+.11]),.26,"#C23A2C",0,0,0,R0));q.perfil([[-.4,.02],[-.2,.12],[.2,.12],[.4,.02],[0,-.44]],.262,"#C23A2C",0,0,0,R0);q.caja(.3,.2,.264,"#C23A2C",0,-.06,0,P0);q.en({x:-.24,y:.14,z:.135,rz:.6},w=>w.caja(.08,.16,.01,"#F0A79E",0,-.04,0,P0))});co.position.set(-.78,2.96,-.3);g.add(co);
  return{g,vive:(t,a)=>{tx.offset.x=(t*.45*a)%1;const u=(t*1.1)%1,k=1+a*(.16*Math.exp(-Math.pow((u-.12)/.05,2))+.1*Math.exp(-Math.pow((u-.3)/.06,2)));co.scale.setScalar(k)}}},

 floristeria(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),V="#2B8150",CL="#CFE9E4";solar(K,m);m.caja(2.3,1.1,1.2,CL,0,.14,-.4,R0);[-1.12,-.56,0,.56,1.12].forEach(x=>m.caja(.07,1.1,.05,V,x,.14,.22,P0));m.caja(2.42,.46,1.32,V,0,1.24,-.4);
  /* invernadero de cristal */
  m.en({ry:RX,y:1.7,z:-.4},q=>q.perfil([[-.62,0],[.62,0],[0,.56]],2.3,CL,0,0,0,R0));[-1.12,-.56,0,.56,1.12].forEach(x=>[-1,1].forEach(s=>m.en({x,y:1.98,z:-.4+s*.31,rx:s*.735},q=>q.caja(.06,.04,.84,V,0,0,0,P0))));m.caja(2.4,.07,.1,V,0,2.24,-.4,R0);hueco(m,.5,.9,K.VIDRIO,0,.14,.23);
  [[-.9,.6,"#C23A2C"],[-.55,.72,"#F2C21F"],[.6,.72,"#8A4F9E"],[.95,.58,"#D6568F"]].forEach(([x,z,c])=>{m.cil(.13,.24,"#D9711C",x,.14,z,{n:12,k:1.25,t:.03,...R0});m.cil(.17,.2,V,x,.38,z,{n:10,k:.8,t:.03,...R0});m.cil(.1,.1,c,x,.56,z,{n:8,...P0})});g.add(m.malla(),letrero3(K,2.3,.4,nombre||"FLORISTERÍA","#fff",0,1.47,.27,logo));
  /* margaritas enormes que se mecen detrás */
  const F=[["#FFFFFF","#F2C21F",-.92,1.7,.38],["#F2C21F","#7B4A26",.06,1.95,.46],["#D6568F","#F2C21F",.98,1.62,.36]].map(([c,b,x,al,r])=>{const f=new L.Group();f.add(pieza(K,.04,q=>{q.cil(.05,al,V,0,0,0,{n:8,...R0});q.en({y:al*.62,rz:.7},w=>w.caja(.36,.05,.14,"#3A9A63",.2,0,0,{r:.06,...R0}));for(let i=0;i<8;i++)q.en({y:al,z:.03,rz:i*Math.PI/4},w=>w.perfil(K.circ(r*.4,10).map(([u,v])=>[u*.78,v*1.15+r*.72]),.07,c,0,0,0,R0));disco(q,r*.42,.14,b,0,al,.06)}));f.position.set(x,1.35,-1.0);g.add(f);return f});
  return{g,vive:(t,a)=>F.forEach((f,i)=>{f.rotation.z=Math.sin(t*1.1+i*1.4)*.11*a;f.scale.y=.35+.65*back3(cl3(a*1.6-i*.2))})}},

 ferreteria(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),AZ="#1F5FAF";solar(K,m);local(K,m,{x:0,w:2.5,c:"#E9DCC3",f:AZ});hueco(m,1.3,.8,"#33475C",-.42,.34,.21);hueco(m,.5,.96,K.VIDRIO,.8,.14,.21);[[-.86,.5,"#C23A2C"],[-.58,.62,"#F2C21F"],[-.3,.44,"#D9711C"],[-.02,.6,"#C9CFC7"]].forEach(([x,h,c])=>{m.caja(.05,h,.03,"#C9995E",x,.4,.25,P0);m.caja(.17,.12,.04,c,x,.4+h-.06,.25,P0)});
  g.add(m.malla(),letrero3(K,2.44,.42,nombre||"FERRETERÍA","#fff",0,1.76,.29,logo));
  /* llave inglesa que aprieta la tuerca y vuelve */
  const tu=pieza(K,.05,q=>{q.en({rx:RX},w=>w.cil(.4,.3,"#F2C21F",0,-.15,0,{n:6,...R0}));disco(q,.2,.32,K.TINTA,0,0,0,{borde:false});disco(q,.13,.34,"#C9CFC7",0,0,0,{borde:false})}),ll=pieza(K,.05,q=>{const P="#D3DAD8";[-1,1].forEach(s=>q.perfil([[.12,s*.4],[-.46,s*.4],[-.62,s*.5],[-.5,s*.72],[.0,s*.68]],.2,P,0,0,-.02,R0));q.perfil([[-.46,-.5],[-.46,.5],[-.62,.6],[-.86,.34],[-.86,-.34],[-.62,-.6]],.2,P,0,0,-.021,R0);q.caja(1.2,.27,.18,"#C23A2C",-1.4,-.135,-.02,{r:.04,...R0});disco(q,.07,.2,K.TINTA,-1.84,0,-.02,{borde:false})});
  const j=new L.Group();j.add(tu,ll);j.position.set(.62,2.72,-.36);j.scale.setScalar(.92);g.add(j);
  return{g,vive:(t,a)=>{const u=(t*.32)%1,k=u<.55?ss3(0,.55,u):1-ss3(.62,.95,u),n=Math.floor(t*.32);ll.rotation.z=(.42-.9*k)*a;tu.rotation.z=-(n+(u<.55?k:1))*Math.PI/3*a}}},

 informatica(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),OS="#2B3640";solar(K,m);m.caja(2.4,.2,1.5,"#C9CFC7",0,.14,-.2,{r:.1});m.caja(1.7,.02,.4,OS,0,.34,.24,P0);m.caja(2.4,2.0,.5,OS,0,.34,-.62,{r:.06,...R0});m.caja(2.4,.46,.56,"#D9711C",0,.34,-.6,P0);m.caja(.07,.5,.07,K.TINTA,0,2.34,-.62,S);g.add(m.malla(),letrero3(K,2.3,.4,nombre||"INFORMÁTICA","#fff",0,.58,-.31,logo));
  /* la fachada es una pantalla con código que sube */
  const tx=K.lienzo(512,512,(x,w,h)=>{x.fillStyle="#10212F";x.fillRect(0,0,w,h);const C=["#5CF29B","#8FD3FF","#F2C21F","#F6F6F2","#E68A7E"];let s=7;for(let i=0;i<16;i++){let X=20+[0,1,2,2,1,0,1,2,3,2,1,1,0,0,1,0][i]*34;for(let j=0;j<3;j++){s=(s*73+41)%997;const a=36+s%120;if(X+a>w-20)break;x.fillStyle=C[(s>>3)%5];x.fillRect(X,8+i*32,a,16);X+=a+14}}});tx.wrapT=1000;tx.repeat.y=.62;
  const pa=K.lamina(2.18,1.32,tx);pa.position.set(0,1.56,-.362);g.add(pa);
  /* la wifi */
  const W=[.2,.42,.64].map(r=>{const a=new L.Mesh(new L.TorusGeometry(r,.055,10,26,Math.PI*.5),new L.MeshBasicMaterial({color:"#F2C21F",toneMapped:false})),b=new L.Mesh(new L.TorusGeometry(r,.098,10,28,Math.PI*.54),K.tinta()),e=new L.Group();a.rotation.z=Math.PI*.25;b.rotation.z=Math.PI*.23;e.add(a,b);e.position.set(0,2.76,-.62);g.add(e);return a.material}),pu=K.bola(.09,"#F2C21F",.04);pu.position.set(0,2.8,-.62);g.add(pu);
  const c0=K.C("#5E6366"),c1=K.C("#F2C21F");return{g,vive:(t,a)=>{tx.offset.y=-(t*.09*a)%1;W.forEach((mt,i)=>mt.color.copy(c0).lerp(c1,a*ss3(.12+i*.16,.24+i*.16,(t*.55)%1)*(1-ss3(.86,.98,(t*.55)%1))))}}},

 hogar(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),MO="#8A4F9E";solar(K,m);m.caja(2.2,1.3,1.25,"#FBF1DF",-.35,.14,-.42);m.caja(2.36,.48,1.4,MO,-.35,1.44,-.42);
  /* tejado de casa con su chimenea y un sofá en el escaparate */
  m.perfil([[-1.24,0],[1.24,0],[.8,.74],[-.8,.74]],1.36,"#C8553D",-.35,1.92,-.42);m.caja(.26,.5,.26,"#9A6B4F",-.95,2.3,-.5);hueco(m,1.5,.92,"#F7E0B0",-.52,.3,.21);m.caja(1.0,.26,.1,MO,-.52,.34,.26,{t:.025,...R0});m.caja(1.0,.26,.05,"#A86ABD",-.52,.6,.24,{t:.025,...R0});[-1.06,.02].forEach(x=>m.caja(.14,.38,.12,MO,x,.34,.27,{t:.025,...R0}));hueco(m,.4,.96,K.VIDRIO,.52,.14,.21);
  m.cil(.3,.07,K.TINTA,1.12,.14,.2,{n:20,...R0});m.cil(.04,2.1,"#C9995E",1.12,.2,.2,{n:8,...R0});g.add(m.malla(),letrero3(K,2.28,.4,nombre||"HOGAR","#fff",-.35,1.68,.29,logo));
  /* la lámpara: se enciende tirando de la cadena */
  const pl=pieza(K,.045,q=>{q.cil(.5,.52,"#F2C21F",0,0,0,{n:24,k:.56,...R0});q.cil(.47,.02,"#FFF6D8",0,-.01,0,{n:24,...P0})});pl.position.set(1.12,2.24,.2);const luz=pl.cuerpo.material=new L.MeshLambertMaterial({vertexColors:true,emissive:"#FFB400",emissiveIntensity:0});const ca=pieza(K,.02,q=>{q.caja(.025,.34,.025,K.TINTA,0,-.34,0,P0);q.cil(.045,.07,"#C23A2C",0,-.4,0,{n:10,...R0})});ca.position.set(1.36,2.26,.3);g.add(pl,ca);
  return{g,vive:(t,a)=>{const u=(t*.24)%1,on=u<.5?ss3(.08,.12,u):1-ss3(.58,.62,u);luz.emissiveIntensity=.75*on*a;ca.position.y=2.26-.1*a*(Math.exp(-Math.pow((u-.06)/.025,2))+Math.exp(-Math.pow((u-.56)/.025,2)));pl.rotation.y=Math.sin(t*.7)*.2}}},

 lavanderia(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),AZ="#1F5FAF";solar(K,m);m.caja(2.4,2.62,1.4,K.BLANCO,0,.14,-.4,{r:.07,...R0});m.caja(2.42,.5,1.42,AZ,0,2.2,-.4,P0);m.caja(2.52,.09,1.52,"#C9CFC7",0,2.74,-.4,{r:.07,...R0});disco(m,.86,.12,"#C9CFC7",0,1.2,.33,{n:32});disco(m,.7,.05,"#16324A",0,1.2,.38,{n:32,...P0});m.caja(.34,.12,.06,"#C9CFC7",.92,1.86,.32,{t:.025,...R0});
  g.add(m.malla(),letrero3(K,2.3,.42,nombre||"LAVANDERÍA","#fff",0,2.45,.32,logo));
  /* la ropa dando vueltas en el tambor */
  const d=pieza(K,.03,q=>{q.en({z:0},w=>{w.perfil([[-.42,.1],[-.2,.3],[.05,.2],[-.05,-.02],[-.3,-.06]],.06,"#C23A2C",0,0,0,R0);w.perfil([[.1,.34],[.4,.22],[.44,-.02],[.18,.02]],.06,"#F2C21F",0,0,.01,R0);w.perfil([[-.1,-.1],[.22,-.08],[.3,-.36],[.0,-.48],[-.24,-.34]],.06,"#8FD3FF",0,0,.02,R0);w.perfil([[-.46,-.1],[-.28,-.14],[-.26,-.36],[-.42,-.3]],.06,"#FFFFFF",0,0,0,R0)})});d.position.set(0,1.2,.44);g.add(d);
  const cr=new L.Mesh(new L.CircleGeometry(.7,32),new L.MeshBasicMaterial({color:"#BFE3F7",transparent:true,opacity:.22,depthWrite:false,toneMapped:false}));cr.position.set(0,1.2,.5);cr.renderOrder=2;const br=pieza(K,0,q=>q.en({x:-.38,y:1.5,z:.52,rz:-.75},w=>w.caja(.08,.34,.005,"#FFFFFF",0,0,0,P0)),{sombra:false});g.add(cr,br);
  /* pompas de jabón */
  const tp=K.lienzo(96,96,x=>{x.fillStyle=K.TINTA;x.beginPath();x.arc(48,48,46,0,7);x.fill();x.fillStyle="#DDF1FB";x.beginPath();x.arc(48,48,39,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(35,33,10,0,7);x.fill()}),B=[0,1,2,3,4].map(()=>{const s=new L.Sprite(new L.SpriteMaterial({map:tp,toneMapped:false}));g.add(s);return s});
  return{g,vive:(t,a)=>{d.rotation.z=-t*2.1*a;B.forEach((s,i)=>{const u=(t*.26+i/5)%1;s.position.set(-.8+i*.4+Math.sin(u*7+i)*.1,2.86+u*.62,-.3);s.scale.setScalar(Math.max(.001,(.1+.05*(i%3))*2*a*ss3(0,.12,u)*(1-ss3(.88,1,u))))})}}},

 gimnasio(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),AM="#F2C21F",OS="#2B2F33";solar(K,m);local(K,m,{x:0,w:2.6,c:"#5E6366",f:OS});hueco(m,2.2,.7,"#FFE9A8",0,.42,.21);[-.9,-.3,.3,.9].forEach(x=>{disco(m,.09,.03,OS,x,.92,.25,P0);m.caja(.14,.34,.03,OS,x,.44,.25,P0)});m.caja(2.62,.09,.03,AM,0,1.3,.22,P0);[-.86,.86].forEach(x=>m.caja(.16,1.2,.16,"#C23A2C",x,2.0,-.42));g.add(m.malla(),letrero3(K,2.54,.42,nombre||"GIMNASIO",AM,0,1.76,.29,logo));
  /* la barra, que sube y baja */
  const b=pieza(K,.045,q=>q.en({rz:RX},w=>{w.cil(.045,2.9,"#D3DAD8",0,-1.45,0,{n:10,...R0});[[1.0,.44,"#C23A2C",.13],[1.15,.36,"#1F5FAF",.12],[1.29,.27,AM,.1]].forEach(([y,r,c,f])=>[1,-1].forEach(s=>w.cil(r,f,c,0,s>0?y:-y-f,0,{n:24,...R0})))}));b.position.set(0,2.5,-.28);g.add(b);
  return{g,vive:(t,a)=>{const u=(t*.42)%1,k=u<.38?ss3(0,.38,u):1-ss3(.52,.9,u);b.position.y=2.42+.62*k*a;b.rotation.z=Math.sin(t*9)*.012*a*k}}},

 reformas(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.045),LA="#C8653D",AM="#F2C21F",HO="#C9CFC7";solar(K,m);
  /* obra a medias: pilares, forjados y el ladrillo hasta donde llega hoy */
  for(let f=0;f<3;f++)m.caja(2.1,.12,1.3,HO,-.42,.14+f*.86,-.35);for(let f=0;f<2;f++)[[-1.36,-.88],[.52,-.88],[-1.36,.18],[.52,.18]].forEach(([x,z])=>m.caja(.14,.74,.14,HO,x,.26+f*.86,z,R0));
  for(let i=0;i<5;i++)for(let j=0;j<(i<4?5:3);j++)m.caja(.36,.13,.12,j%2?LA:"#B4552F",-1.14+j*.375+(i%2?.06:0),.27+i*.14,.2,{t:.02,...R0});for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)m.caja(.36,.13,.12,i%2?LA:"#B4552F",-1.14+j*.375,1.13+i*.14,.2,{t:.02,...R0});
  /* andamio con la lona del nombre */
  [-1.5,.7].forEach(x=>m.caja(.05,2.5,.05,AM,x,.14,.5,R0));[1.02,1.9,2.56].forEach(y=>m.caja(2.26,.05,.05,AM,-.4,y,.5,R0));m.caja(2.1,.54,.03,"#1F5FAF",-.4,1.98,.53,{t:.03,...R0});
  /* grúa */
  for(let i=0;i<8;i++){m.caja(.24,.05,.24,AM,1.2,.3+i*.36,-.5,P0)}[[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]].forEach(([x,z])=>m.caja(.05,2.96,.05,AM,1.2+x,.14,-.5+z,R0));m.caja(.5,.14,.5,HO,1.2,.14,-.5);g.add(m.malla(),letrero3(K,2.02,.46,nombre||"REFORMAS","#fff",-.4,2.25,.551,logo));
  const b=new L.Group();b.add(pieza(K,.035,q=>{q.caja(.34,.3,.34,AM,0,-.02,0);q.caja(.2,.14,.03,"#BFD8EE",0,.08,.18,P0);[-.07,.07].forEach(z=>q.caja(2.1,.05,.05,AM,-.62,.34,z,R0));for(let i=0;i<9;i++)q.caja(.04,.05,.18,AM,-1.55+i*.2,.34,0,P0);q.caja(.32,.28,.3,"#5E6366",.42,.12,0);q.caja(.05,.42,.05,AM,0,.36,0,R0)}));b.position.set(1.2,3.02,-.5);g.add(b);
  const c=new L.Group();c.add(pieza(K,.03,q=>{q.caja(.025,.62,.025,K.TINTA,0,-.62,0,P0);q.caja(.5,.06,.3,"#C9995E",0,-.94,0,R0);for(let i=0;i<2;i++)for(let j=0;j<2;j++)q.caja(.22,.12,.26,j?LA:"#B4552F",-.12+j*.24,-.88+i*.13,0,{t:.02,...R0})}));c.position.set(-1.35,.36,0);b.add(c);
  return{g,vive:(t,a)=>{b.rotation.y=(.45*Math.sin(t*.42)+.15)*a;c.rotation.z=Math.cos(t*.42)*.1*a;c.scale.y=1-.18*a*(.5+.5*Math.sin(t*.84))}}},

 imprenta(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),OS="#22303C",G4=["#1D9AD6","#D6337F","#F2C21F","#16181A"];solar(K,m);local(K,m,{x:0,w:2.6,h:1.24,f:OS});G4.forEach((c,i)=>m.caja(.5,.5,.03,c,-.9+i*.6,.42,.215,P0));
  /* la prensa del tejado: rodillos y el pliego que pasa entre ellos */
  [-.95,.95].forEach(x=>m.caja(.16,.98,.86,"#5E6366",x,1.88,-.42,{r:.06}));m.caja(1.8,.1,.8,"#C9CFC7",0,1.88,-.42,R0);g.add(m.malla(),letrero3(K,2.54,.42,nombre||"IMPRENTA","#fff",0,1.64,.29,logo));
  const ro=(r,c,y,z)=>{const e=new L.Group();e.add(pieza(K,.04,q=>q.en({rz:RX},w=>{w.cil(r,1.72,c,0,-.86,0,{n:22,...R0});for(let i=0;i<3;i++)w.en({ry:i*2.094},v=>v.caja(.05,1.66,.05,K.osc(c==="#16181A"?"#5E6366":c,.72),r-.012,-.83,0,P0))})));e.position.set(0,y,z);g.add(e);return e},R1=ro(.3,"#D3DAD8",2.72,-.42),R2=ro(.19,"#1D9AD6",2.22,-.42);
  const tx=K.lienzo(256,512,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);for(let k=0;k<2;k++){G4.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(52+i*51,60+k*256,22,0,7);x.fill()});x.fillStyle="#2B8150";x.fillRect(28,102+k*256,200,64);x.fillStyle="#C9CFC7";[186,212].forEach(y=>x.fillRect(28,y+k*256,200-(y>200?70:0),13))}});tx.wrapT=1000;tx.repeat.y=.44;
  const ho=new L.Group(),pa=K.lamina(1.3,.86,tx);pa.position.z=.012;ho.add(pieza(K,.028,q=>q.caja(1.34,.9,.015,K.BLANCO,0,-.45,-.004,R0)),pa);ho.position.set(0,2.36,.17);ho.rotation.x=-.8;g.add(ho);
  return{g,vive:(t,a)=>{R1.rotation.x=t*1.1*a;R2.rotation.x=-t*1.75*a;tx.offset.y=(t*.16*a)%1}}},

 almacen(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.045),AZ="#1F5FAF",NA="#D9711C";solar(K,m);m.caja(2.8,2.5,.08,"#DCE5DE",0,.14,-1.0,R0);[-1.4,1.4].forEach(x=>m.caja(.08,2.5,1.1,"#C9CFC7",x,.14,-.5,R0));m.caja(3.0,.5,1.24,AZ,0,2.62,-.46);
  /* estanterías por dentro */
  [-1.24,-.42,.42,1.24].forEach(x=>[-.88,-.42].forEach(z=>m.caja(.06,2.4,.06,AZ,x,.14,z,R0)));[.62,1.26,1.9].forEach(y=>m.caja(2.5,.07,.5,NA,0,y,-.65,{t:.025,...R0}));
  [[-.83,.14,.44],[0,.14,.36],[.84,.14,.46],[-.98,.69,.36],[-.6,.69,.28],[.84,.69,.42],[-.83,1.33,.42],[.2,1.33,.34],[-.2,1.33,.26],[1.0,1.33,.28],[-.98,1.97,.3],[0,1.97,.42],[.84,1.97,.36]].forEach(([x,y,l],i)=>{m.caja(l,l*.86,.4,i%3?K.KRAFT:"#C9995E",x,y,-.62,{t:.025,...R0});m.caja(l*.2,l*.87,.41,"#F0DDB9",x,y,-.62,P0)});g.add(m.malla(),letrero3(K,2.9,.42,nombre||"ALMACÉN","#fff",0,2.87,.17,logo));
  /* carretilla que sube cajas a su hueco */
  const f=new L.Group();f.add(pieza(K,.035,q=>{[-.2,.2].forEach(x=>q.caja(.06,2.1,.06,K.TINTA,x,.08,-.2,R0));q.caja(.5,.34,.52,"#F2C21F",0,.12,.18,{r:.05});q.caja(.42,.05,.4,"#F2C21F",0,1.02,.2,R0);[[-.19,.02],[.19,.02],[-.19,.38],[.19,.38]].forEach(([x,z])=>q.caja(.04,.6,.04,K.TINTA,x,.44,z,P0));[[-.27,0],[.27,0],[-.27,.36],[.27,.36]].forEach(([x,z])=>q.en({x,y:.1,z,rz:RX},w=>w.cil(.1,.08,K.TINTA,0,-.04,0,{n:12,...R0})))}));const h=pieza(K,.03,q=>{q.caja(.44,.05,.36,K.TINTA,0,0,-.36,R0);q.caja(.38,.34,.34,K.KRAFT,0,.05,-.38,R0);q.caja(.08,.345,.35,"#F0DDB9",0,.05,-.38,P0)});f.add(h);f.position.set(0,.14,.46);g.add(f);
  return{g,vive:(t,a)=>{const u=(t*.13)%1;f.position.x=.84*Math.sin(u*Math.PI*2)*a;h.position.y=.08+a*1.45*ss3(-.25,.85,Math.sin(u*Math.PI*4+.9))}}},

 academia(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),LA="#B4552F",VE="#2B8150";solar(K,m);m.caja(2.3,1.2,1.2,"#F6EBDD",-.3,.14,-.4);m.caja(2.44,.48,1.34,LA,-.3,1.34,-.4);[-1.02,-.62,.02,.42].forEach(x=>hueco(m,.26,.5,"#BFD8EE",x,.52,.21));hueco(m,.36,.8,"#7B4A26",-.3,.14,.21);
  /* torre con la campana */
  m.caja(.8,.3,.8,"#F6EBDD",-.3,1.82,-.4);[[-.32,-.32],[.32,-.32],[-.32,.32],[.32,.32]].forEach(([x,z])=>m.caja(.12,.62,.12,"#F6EBDD",-.3+x,2.12,-.4+z,R0));m.prisma(K.rect(1.0,1.0),.5,LA,-.3,2.74,-.4,{k:.06});
  /* el lápiz */
  m.cil(.24,2.0,"#F2C21F",1.16,.44,-.1,{n:6});m.cil(.25,.14,"#C9CFC7",1.16,.32,-.1,{n:6,...R0});m.cil(.24,.18,"#E68A9A",1.16,.14,-.1,{n:6,...R0});m.cil(.24,.36,"#F0D9B0",1.16,2.44,-.1,{n:6,k:.34,...R0});m.cil(.082,.13,K.TINTA,1.16,2.8,-.1,{n:6,k:.1,...R0});g.add(m.malla(),letrero3(K,2.36,.4,nombre||"ACADEMIA","#fff",-.3,1.58,.28,logo));
  const c=pieza(K,.035,q=>{q.cil(.24,.1,"#F2C21F",0,-.5,0,{n:18,k:.9,...R0});q.cil(.216,.3,"#F2C21F",0,-.4,0,{n:18,k:.55,...R0});q.cil(.04,.1,K.TINTA,0,-.1,0,{n:8,...R0});q.cil(.06,.08,K.TINTA,0,-.57,0,{n:10,...R0})});c.position.set(-.3,2.72,-.4);g.add(c);
  const no=pieza(K,.025,q=>{disco(q,.07,.03,VE,0,0,0);q.caja(.03,.28,.03,VE,.06,0,0,R0);q.caja(.12,.05,.03,VE,.11,.24,0,R0)}),N2=[no,no.clone()];g.add(...N2);
  return{g,vive:(t,a)=>{c.rotation.z=Math.sin(t*2.6)*.42*a;N2.forEach((n,i)=>{const u=(t*.4+i*.5)%1;n.position.set(-.3+(i?1:-1)*(.5+u*.5),2.4+u*.6,-.1);n.scale.setScalar(Math.max(.001,1.1*a*ss3(0,.15,u)*(1-ss3(.75,1,u))))})}}},

 residencia(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),TE="#C8653D",CR="#FBF1DF",V="#2B8150";solar(K,m);m.caja(2.1,1.74,1.2,CR,-.44,.14,-.4);m.caja(2.24,.48,1.34,"#1D8A99",-.44,1.88,-.4);m.perfil([[-1.18,0],[1.18,0],[.7,.56],[-.7,.56]],1.3,TE,-.44,2.36,-.4);
  /* balcones con geranios */
  [-1.06,-.44,.18].forEach((x,i)=>{hueco(m,.36,.56,i%2?"#FFD66B":"#BFD8EE",x,1.12,.21);m.caja(.54,.06,.24,TE,x,1.04,.32,{t:.025,...R0});for(let k=0;k<4;k++)m.caja(.03,.22,.03,K.BLANCO,x-.21+k*.14,1.1,.42,P0);m.caja(.52,.12,.1,V,x,1.28,.44,{t:.02,...R0});for(let k=0;k<4;k++)m.cil(.055,.08,["#C23A2C","#D6568F"][k%2],x-.19+k*.125,1.38,.45,{n:8,...P0})});hueco(m,.5,.74,K.VIDRIO,-.44,.14,.21);[-1.06,.18].forEach(x=>hueco(m,.4,.44,"#BFD8EE",x,.4,.21));
  /* banco del jardín */
  m.caja(.66,.06,.2,"#C9995E",.98,.4,.78,{t:.025,...R0});m.caja(.66,.22,.05,"#C9995E",.98,.5,.68,{t:.025,...R0});[.74,1.22].forEach(x=>m.caja(.05,.26,.2,K.TINTA,x,.14,.78,P0));m.cil(.09,1.0,"#7B4A26",1.12,.14,-.2,{n:10,...R0});g.add(m.malla(),letrero3(K,2.16,.4,nombre||"RESIDENCIA","#fff",-.44,2.12,.28,logo));
  /* el árbol, con dos pájaros que le dan vueltas */
  const c=new L.Group();[[0,.3,0,.5,V],[-.26,.02,.1,.36,"#3A9A63"],[.26,.06,-.04,.36,"#3A9A63"]].forEach(([x,y,z,r,k])=>c.add(en(K.bola(r,k,.05,14,9),x,y,z)));c.position.set(1.12,1.36,-.2);g.add(c);
  const P=["#F2C21F","#1F5FAF"].map(k=>{const p=new L.Group(),al=[-1,1].map(s=>{const w=pieza(K,.02,q=>q.caja(.12,.02,.2,k,0,0,s*.1,R0));p.add(w);return w});p.add(pieza(K,.022,q=>{q.caja(.24,.13,.12,k,0,-.06,0,{r:.04,...R0});q.caja(.07,.05,.05,"#D9711C",.15,-.03,0,R0);q.caja(.02,.03,.13,K.TINTA,.07,.0,0,P0)}));g.add(p);return[p,al]});
  return{g,vive:(t,a)=>{c.rotation.z=Math.sin(t*.9)*.05*a;P.forEach(([p,al],i)=>{const u=t*.8+i*Math.PI;p.position.set(1.02+Math.cos(u)*.78,1.95+Math.sin(u*2)*.12+i*.25,-.2+Math.sin(u)*.7);p.rotation.y=-u-Math.PI/2;p.scale.setScalar(Math.max(.001,a));al.forEach((w,j)=>w.rotation.x=(j?-1:1)*Math.sin(t*11+i)*.6)})}}},

 asociacion(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),MO="#5B3E8C",C4=["#C23A2C","#F2C21F","#2B8150","#1F5FAF"];solar(K,m);local(K,m,{x:0,w:2.5,h:1.3,c:"#F6EBDD",f:MO});[-.86,.86].forEach(x=>{hueco(m,.5,.62,"#FFD66B",x,.46,.21)});hueco(m,.76,.92,"#7B4A26",0,.14,.21);m.caja(.03,.92,.06,K.TINTA,0,.14,.22,P0);[-1.42,1.42].forEach(x=>m.cil(.05,2.95,"#C9995E",x,.14,.5,{n:8,...R0}));g.add(m.malla(),letrero3(K,2.44,.42,nombre||"ASOCIACIÓN","#fff",0,1.7,.29,logo));
  /* dos tiras de banderines entre los postes */
  const B=[];[[2.95,.42,.5],[2.75,.3,.5]].forEach(([y0,ca,z],f)=>{const cu=[];for(let i=0;i<=12;i++){const u=i/12;cu.push([-1.42+u*2.84,y0-ca*4*u*(1-u)])}g.add(pieza(K,0,q=>{for(let i=0;i<12;i++){const[a,b]=cu[i],[c,d]=cu[i+1];q.en({x:(a+c)/2,y:(b+d)/2,z,rz:Math.atan2(d-b,c-a)},w=>w.caja(.25,.022,.022,K.TINTA,0,0,0,P0))}}));
   for(let i=0;i<9;i++){const u=(i+.75)/9.5,x=-1.42+u*2.84,y=y0-ca*4*u*(1-u),b=pieza(K,.022,q=>q.perfil([[-.11,0],[.11,0],[0,-.28]],.015,C4[(i+f*2)%4],0,0,0,R0));b.position.set(x,y,z);g.add(b);B.push([b,i*.7+f])}});
  /* globos atados al tejado */
  const G=[["#C23A2C",-.3,.62],["#F2C21F",0,.86],["#1F5FAF",.3,.6]].map(([c,x,y])=>{const e=new L.Group(),b=K.bola(.22,c,.035,16,10);b.scale.y=1.16;b.position.y=y;e.add(b,pieza(K,0,q=>q.caja(.02,y-.2,.02,K.TINTA,0,0,0,P0)));e.position.set(x*.55,1.94,-.42);e.rz=-x*.7;g.add(e);return e});
  return{g,vive:(t,a)=>{B.forEach(([b,f])=>{b.rotation.x=Math.sin(t*3+f)*.42*a;b.rotation.z=Math.sin(t*2.1+f)*.1*a});G.forEach((e,i)=>{e.rotation.z=e.rz+Math.sin(t*1.2+i)*.1*a;e.scale.setScalar(.6+.4*a)})}}},

 coches(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),RO="#C23A2C",AM="#F2C21F";solar(K,m);m.caja(2.9,2.3,.1,"#DCE5DE",0,.14,-1.02,R0);[-1.42,1.42].forEach(x=>m.caja(.14,2.3,1.3,"#C9CFC7",x,.14,-.42));m.caja(3.0,.52,1.46,RO,0,2.44,-.42);
  /* panel de herramientas y carro */
  m.caja(1.1,.6,.04,"#C9995E",-.72,1.5,-.95,{t:.02,...R0});[-1.1,-.86,-.62,-.38].forEach((x,i)=>m.caja(.06,.34+i%2*.08,.03,["#5E6366",RO,"#5E6366","#1F5FAF"][i],x,1.6,-.92,P0));m.caja(.44,.66,.34,AM,1.12,.14,-.66);[.3,.48,.64].forEach(y=>m.caja(.36,.02,.35,K.TINTA,1.12,y,-.655,P0));
  /* elevador de dos columnas */
  [-.98,.98].forEach(x=>{m.caja(.16,1.9,.2,"#1F5FAF",x,.14,-.05,R0);m.caja(.34,.06,.5,"#1F5FAF",x,.14,-.05,{t:.025,...R0})});g.add(m.malla(),letrero3(K,2.9,.44,nombre||"TALLER","#fff",0,2.7,.32,logo));
  const c=new L.Group(),AZ="#2B8150";c.add(pieza(K,.045,q=>{[-.62,.62].forEach(x=>q.caja(.5,.05,.12,AM,x*1.15,-.05,0,P0));q.perfil([[-.88,.04],[.9,.04],[.9,.3],[.5,.4],[-.88,.4]],.7,AZ,0,0,0,R0);q.perfil([[-.62,.4],[.46,.4],[.2,.72],[-.44,.72]],.6,"#BFD8EE",0,0,0,R0);q.caja(.62,.05,.62,AZ,-.12,.72,0,R0);q.caja(.06,.34,.62,AZ,-.08,.4,0,P0);q.caja(.05,.1,.14,"#FFF3B0",.89,.18,.22,P0);[-.52,.54].forEach(x=>[-.36,.36].forEach(z=>q.en({x,y:.04,z,rx:RX},w=>{w.cil(.17,.12,K.TINTA,0,-.06,0,{n:16,...R0});w.cil(.08,.13,"#C9CFC7",0,-.065,0,{n:12,...P0})})))}));c.position.set(0,.3,-.05);g.add(c);
  return{g,vive:(t,a)=>{const s=Math.sin(t*.6);c.position.y=.36+1.12*a*ss3(-.55,.55,s)}}},

 otro(K,L,{nombre,logo}={}){const g=new L.Group(),m=new K.Molde(.05),V="#2B8150",LA="#C8653D";solar(K,m);local(K,m,{x:-.3,w:2.2,h:1.36,c:"#E8C9A8",f:V});for(let i=0;i<9;i++)m.caja(.24,.1,.02,LA,-1.18+(i*5%7)*.3,.24+i*.13,.215,P0);hueco(m,.9,.62,"#BFD8EE",-.72,.5,.23);hueco(m,.48,.96,K.VIDRIO,.36,.14,.23);m.caja(.76,.07,.4,V,.36,1.16,.42,{t:.03});
  m.cil(.2,.34,"#D9711C",1.12,.14,.5,{n:14,k:1.2,...R0});m.cil(.3,.44,V,1.12,.48,.5,{n:12,k:.7,...R0});m.cil(.21,.3,"#3A9A63",1.12,.9,.5,{n:12,k:.35,...R0});m.cil(.045,1.3,"#C9CFC7",-1.0,2.0,-.42,{n:8,...R0});m.cil(.07,.08,"#F2C21F",-1.0,3.3,-.42,{n:10,...R0});g.add(m.malla(),letrero3(K,2.14,.42,nombre||"LOCAL","#fff",-.3,1.76,.29,logo));
  /* la bandera al viento */
  const B=[0,1,2,3,4,5].map(i=>{const b=pieza(K,.03,q=>{q.caja(.2,.62,.03,"#D9711C",.1,0,0,R0)});b.position.set(-.95+i*.2,2.56,-.42);g.add(b);return b});
  return{g,vive:(t,a)=>{let x=-.95,z=-.42,y=0;B.forEach((b,i)=>{const r=Math.sin(t*3.2-i*.9)*.5*a*(.3+i*.14);b.position.set(x,2.56+y,z);b.rotation.y=r;x+=Math.cos(r)*.2;z-=Math.sin(r)*.2;y-=.006*i})}}}
 };
 /* las que comparten edificio con otra */
 N.ropa=N.comercio;N.tienda=N.comercio;N.hosteleria=N.restaurante;N.taller=N.industria;
 return N})();
/* Bocanadas de humo: círculos con contorno que suben y se deshacen */
let TXH=null;function humo(K,L,g,[x,y,z],n){TXH=TXH||K.lienzo(96,96,c=>{c.fillStyle=K.TINTA;c.beginPath();c.arc(48,48,46,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(48,48,38,0,7);c.fill()});
 const S=Array.from({length:n},()=>{const s=new L.Sprite(new L.SpriteMaterial({map:TXH,toneMapped:false,transparent:true}));g.add(s);return s});
 return(t,a)=>S.forEach((s,i)=>{const u=(t*.32+i/n)%1;s.position.set(x+Math.sin(u*5+i)*.09+u*.16,y+u*.95,z);s.scale.setScalar(Math.max(.001,(.14+u*.3)*a*(1-ss3(.72,1,u))))})}
