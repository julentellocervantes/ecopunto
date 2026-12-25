/* Los objetos en 3D de la app y de la web, uno a uno y con el fondo transparente. Los dibuja scripts/objetos3d.js.
   Corre dentro del navegador, después de escenas.js (usa su taller y sus colores). Cada objeto mide unas 2 unidades y se
   encuadra solo, así que da igual dónde esté apoyado. Las claves de OBJ son las de los iconos de js/02-iconos.js. */
const GO=.07,RX3=Math.PI/2,BL="#FFFFFF",CR="#33475C",HM="#8FD3FF";
function objetos(t){const{L,K,mol,pon,grupo}=t,{rect,circ}=K;
 const O=(fn,g=GO)=>mol(fn,g),pl=(m,w,h,f,c,x,y,z,o={})=>m.en({x,y,z,rx:RX3},q=>q.prisma(rect(w,h,o.r||0,o.n||4),f,c,0,-f/2,0,{raya:false,...o}));
 const di=(m,r,f,c,x,y,z,o={})=>m.en({x,y,z,rx:RX3},q=>q.cil(r,f,c,0,-f/2,0,{n:28,raya:false,...o}));
 const S={borde:false,raya:false},R0={raya:false};
 const ba=(m,x1,y1,x2,y2,g,f,c,z,o={})=>m.en({x:(x1+x2)/2,y:(y1+y2)/2,z,rz:Math.atan2(y2-y1,x2-x1)},q=>q.caja(Math.hypot(x2-x1,y2-y1),g,f,c,0,-g/2,0,{raya:false,...o}));
 const aro=(r,g,c,esq=.055)=>grupo(new L.Mesh(new L.TorusGeometry(r,g,14,36),new L.MeshLambertMaterial({color:c})),new L.Mesh(new L.TorusGeometry(r,g+esq,14,36),new L.MeshBasicMaterial({color:K.TINTA,side:1})));
 const visto=(m,x,y,z,s,c=BL)=>{ba(m,x-.45*s,y,x-.1*s,y-.34*s,.2*s,.08,c,z,S);ba(m,x-.17*s,y-.36*s,x+.5*s,y+.36*s,.2*s,.08,c,z,S)};
 const pant=(w,h,fn)=>K.lamina(w,h,K.lienzo(Math.round(w*220),Math.round(h*220),fn));
 const flechas=(x,w,h,r,g,cs)=>cs.forEach((c,i)=>{const a0=(-80+i*120)*Math.PI/180,a1=a0+1.35;x.strokeStyle=x.fillStyle=c;x.lineWidth=g;x.lineCap="round";x.beginPath();x.arc(w/2,h/2,r,a0,a1);x.stroke();x.save();x.translate(w/2+Math.cos(a1)*r,h/2+Math.sin(a1)*r);x.rotate(a1+Math.PI/2);x.beginPath();x.moveTo(g*1.7,0);x.lineTo(-g*.1,-g*1.25);x.lineTo(-g*.1,g*1.25);x.fill();x.restore()});
 const jarra=(c,mt)=>()=>{const g=O(m=>{m.caja(1.25,1.5,.72,c,0,0,0,{r:.14});m.perfil([[-.6,1.5],[.55,1.5],[.02,1.9],[-.56,1.9]],.72,c,0,0,0,R0);m.cil(.2,.2,TI,-.34,1.9,0,{n:14});pl(m,.82,.86,.05,PA,0,.72,.36,S);mt(m)});return g};
 const gota=(m,x,y,z,s,c)=>{di(m,.24*s,.06,c,x,y,z,S);m.perfil([[-.22*s,.1*s],[.22*s,.1*s],[0,.52*s]],.06,c,x,y,z,S)};
 const medalla=(c,c2,n)=>()=>{const g=O(m=>{ba(m,-.5,2.0,-.12,1.15,.34,.1,Z,-.08);ba(m,.5,2.0,.12,1.15,.34,.1,R,-.04);di(m,.72,.2,c,0,.72,0);di(m,.54,.05,c2,0,.72,.11,S)});const d=K.lamina(.9,.9,K.lienzo(160,160,(x,w)=>{x.fillStyle=TI;x.font="900 130px Stencil,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(n,w/2,w/2+8)}),{transparent:true});g.add(pon(d,0,.72,.15));return g};
 const tele=(w,h,pie,fn,c=ME)=>{const g=O(m=>{pl(m,w,h,.16,c,0,h/2+.42,0,{r:.08});if(pie){m.caja(.22,.42,.14,G,0,.05,-.04,R0);m.caja(.95,.09,.5,G,0,0,0,{r:.08,n:3,raya:false})}else [-.5,.5].forEach(x=>ba(m,x*1.5,.0,x*1.1,.46,.1,.12,G,0))});g.add(pon(pant(w-.18,h-.18,fn),0,h/2+.42,.09));return g};
 const apar=(w,h,c,fn,boton)=>{const g=O(m=>{pl(m,w,h,.2,c,0,h/2,0,{r:.13,n:5});if(boton)di(m,.06,.02,"#8A918B",0,.12,.11,S)});g.add(pon(pant(w-.16,h-.36,fn),0,h/2+.02,.106));return g};
 const OBJ={
 paper:()=>{const g=O(m=>{m.caja(1.7,.95,1.2,"#D9AE74",0,0,0);m.caja(.3,.96,1.22,"#F0DDB9",0,0,0,S)});[[0,.98,.05,.06],[.04,1.06,-.0,-.16],[-.03,1.14,.02,.12]].forEach(([x,y,z,ry],i)=>g.add(pon(O(m=>m.caja(1.32,.05,.98,i===1?"#BBD3F2":PA,0,0,0,R0),.05),x,y,z,{ry})));g.add(pon(O(m=>{for(let i=0;i<3;i++)m.caja([.8,.62,.4][i],.02,.07,Z,[0,-.09,-.2][i],0,-.25+i*.22,S)},0),-.05,1.2,.0,{ry:.12}));return g},
 can:()=>grupo(pon(O(m=>{m.cil(.42,1.12,A,0,0,0,{n:24,raya:false});m.cil(.44,.2,R,0,.45,0,{n:24,...S});m.cil(.36,.06,PL,0,1.12,0,{n:24,raya:false})}),-.42,0,.28),pon(O(m=>{m.caja(.78,1.25,.62,BL,0,0,0);m.perfil([[-.39,1.25],[.39,1.25],[.0,1.62]],.62,"#DDE8F5",0,0,0);m.caja(.79,.42,.63,Z,0,.25,0,S);m.cil(.11,.12,R,.2,1.42,0,{n:12})}),.5,0,-.28,{ry:-.2})),
 bottle:()=>O(m=>{m.cil(.48,1.15,V,0,0,0,{n:26,raya:false});m.cil(.48,.4,V,0,1.15,0,{n:26,k:.4,raya:false});m.cil(.19,.5,V,0,1.55,0,{n:18,raya:false});m.cil(.24,.14,A,0,2.02,0,{n:18});m.cil(.495,.5,PA,0,.3,0,{n:26,...S});m.cil(.5,.12,A,0,.5,0,{n:26,...S})}),
 apple:()=>{const b=(x,s)=>pon(t.bola(.62,R,.065),x,.62,0,{s});return grupo(b(-.2,1),b(.2,1),O(m=>{ba(m,0,1.05,.1,1.5,.12,.12,"#5B3A20",0,R0);m.perfil([[.1,1.3],[.42,1.62],[.86,1.56],[.5,1.26]],.12,V)}),pon(O(m=>pl(m,.12,.3,.02,"#F2B3A8",0,0,0,{r:.05,...S}),0),-.5,.85,.52,{rz:-.3,rx:-.2}))},
 battery:()=>grupo(O(m=>{m.cil(.5,1.2,TI,0,0,0,{n:26,raya:false});m.cil(.5,.55,A,0,1.2,0,{n:26,raya:false});m.cil(.2,.16,PL,0,1.75,0,{n:16});}),pon(O(m=>{pl(m,.42,.12,.03,BL,0,0,0,S);pl(m,.12,.42,.03,BL,0,0,0,S)},0),0,.72,.5)),
 laptop:()=>{const g=t.portatil();g.scale.setScalar(1);return g},
 printer:()=>{const g=O(m=>{m.caja(1.9,.75,1.2,"#5B3E8C",0,.1,0,{r:.1,n:3});m.caja(1.5,.2,.9,ME,0,.85,-.05,{r:.06,n:3});m.caja(1.35,.16,.1,TI,0,.35,.58,S);m.caja(1.25,.05,.75,PA,0,.3,.85,R0);m.caja(.2,.1,.04,"#7CE3A1",.65,.65,.6,S)});g.add(pon(O(m=>m.caja(1.2,.05,.9,PA,0,0,0,R0),.05),0,1.35,-.42,{rx:1.15}));return g},
 bulb:()=>grupo(pon(t.bola(.72,"#FFD84D",.065),0,1.35,0),O(m=>{m.cil(.34,.34,"#FFD84D",0,.52,0,{n:20,k:1.35,raya:false});m.cil(.32,.42,PL,0,.1,0,{n:20,raya:false});[.18,.32].forEach(y=>m.cil(.345,.06,G,0,y,0,{n:20,...S}));m.cil(.16,.12,TI,0,0,0,{n:14})}),pon(t.bola(.13,BL,0),-.3,1.62,.56)),
 flask:()=>O(m=>{m.cil(.82,.55,"#A8326A",0,0,0,{n:28,k:.72,raya:false});m.cil(.59,.55,"#E8D3E0",0,.55,0,{n:28,k:.36,raya:false});m.cil(.2,.45,"#E8D3E0",0,1.1,0,{n:16,raya:false});m.cil(.28,.12,PA,0,1.52,0,{n:18});di(m,.11,.05,"#F2B8D2",-.2,.3,.74,S);di(m,.07,.05,"#F2B8D2",.18,.42,.68,S)}),
 trash:()=>grupo(pon(t.bola(.82,"#3A4046",.065),0,.74,0),O(m=>{m.cil(.3,.32,"#3A4046",0,1.42,0,{n:14,k:.55,raya:false});m.cil(.2,.12,R,0,1.68,0,{n:14});m.perfil([[-.12,1.8],[.12,1.8],[.42,2.15],[.1,2.0]],.12,"#3A4046");m.perfil([[-.12,1.8],[.12,1.8],[-.1,2.0],[-.42,2.12]],.12,"#3A4046")})),
 bolt:()=>grupo(pon(O(m=>{m.cil(.5,.32,PL,0,1.25,0,{n:6});m.cil(.24,1.25,"#8E9AA3",0,0,0,{n:18,raya:false});for(let i=0;i<5;i++)m.cil(.27,.06,"#5F7486",0,.08+i*.17,0,{n:18,...S})}),-.35,0,0,{rz:.0}),pon(O(m=>{m.cil(.48,.36,"#D9A441",0,0,0,{n:6});m.cil(.22,.02,TI,0,.36,0,{n:18,...S})}),.62,0,.5)),
 wood:()=>O(m=>{[-.75,0,.75].forEach(x=>{m.caja(.24,.28,1.6,"#A0713D",x,.14,0)});[-.66,0,.66].forEach(z=>m.caja(1.9,.13,.32,"#C9995E",0,0,z));[-.68,-.23,.23,.68].forEach(z=>m.caja(1.9,.13,.32,"#DDB67E",0,.42,z))}),
 oil:jarra("#E9A23B",m=>{gota(m,0,.58,.4,.95,O2)}),
 shirt:()=>O(m=>{m.perfil([[-.55,0],[.55,0],[.6,1.55],[-.6,1.55]],.34,"#8A4F9E");m.perfil([[-.6,1.55],[-.58,.95],[-.98,.78],[-1.12,1.18]],.32,"#8A4F9E");m.perfil([[.6,1.55],[1.12,1.18],[.98,.78],[.58,.95]],.32,"#8A4F9E");di(m,.24,.38,"#5F3270",0,1.52,0,S);pl(m,.3,.3,.04,A,.25,1.0,.18,S)}),
 chair:()=>O(m=>{[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].forEach(([x,z])=>m.caja(.14,.8,.14,"#6B4A2E",x,0,z,R0));m.caja(1.24,.16,1.24,"#C9995E",0,.8,0,{r:.06,n:2});m.caja(1.1,.12,1.05,R,0,.96,.04,{r:.1,n:3});[-.5,.5].forEach(x=>m.caja(.14,1.05,.14,"#6B4A2E",x,.96,-.54,R0));m.caja(1.2,.5,.14,"#C9995E",0,1.42,-.54,{r:.04,n:2})}),
 meat:()=>grupo(pon(t.bola(.68,"#B4483C",.065),.28,1.05,0),pon(t.bola(.42,"#C96A58",.065),-.12,.72,0),O(m=>{ba(m,-.95,.18,-.3,.62,.2,.2,PA,0)}),pon(t.bola(.17,PA,.06),-1.0,.28,0),pon(t.bola(.17,PA,.06),-.85,.08,0),pon(O(m=>di(m,.24,.03,"#E8A79A",0,0,0,S),0),.38,1.2,.66,{ry:.2})),
 tyre:()=>grupo(pon(aro(.68,.32,"#33393E",.065),0,1,0),O(m=>{di(m,.46,.26,PL,0,1,0);di(m,.14,.32,G,0,1,0,S);for(let i=0;i<5;i++){const a=i*1.2566;di(m,.06,.3,TI,Math.cos(a)*.29,1+Math.sin(a)*.29,0,{n:10,...S})}})),
 syringe:()=>pon(O(m=>{m.cil(.3,1.05,"#E6F1FA",0,.55,0,{n:20,raya:false});m.cil(.31,.5,"#C7A008",0,.6,0,{n:20,...S});m.cil(.12,.2,PL,0,.35,0,{n:12,raya:false});m.cil(.035,.42,G,0,-.05,0,{n:8,raya:false,t:.04});m.cil(.42,.1,PL,0,1.58,0,{n:20});m.cil(.09,.4,PL,0,1.66,0,{n:10,raya:false});m.cil(.28,.1,PL,0,2.04,0,{n:18});[.8,1.0,1.2,1.4].forEach(y=>pl(m,.2,.04,.02,TI,0,y,.31,S))}),0,0,0,{rz:-.6}),
 brick:()=>O(m=>{const c="#B8623F";[[-.5,0],[.5,0]].forEach(([x,y])=>m.caja(.96,.46,.8,c,x,y,0));m.caja(.96,.46,.8,"#A6532F",0,.5,0);m.en({x:.72,y:.5,z:.1,ry:.5},q=>q.caja(.5,.4,.5,"#8C8F8A"));m.caja(.9,.42,.76,c,-.05,1.0,0)}),
 drum:()=>O(m=>{m.cil(.72,1.7,Z,0,0,0,{n:30,raya:false});[.04,.55,1.08,1.6].forEach(y=>m.cil(.76,.1,"#174A8A",0,y,0,{n:30,raya:false}));m.cil(.12,.08,A,-.3,1.7,.1,{n:12});pl(m,.6,.42,.06,A,0,.86,.72,S);gota(m,0,.78,.76,.5,TI)}),
 filter:()=>O(m=>{m.cil(.62,.95,A,0,.2,0,{n:28,raya:false});m.cil(.62,.35,A,0,1.15,0,{n:28,k:.82,raya:false});m.cil(.66,.2,G,0,0,0,{n:28,raya:false});m.cil(.3,.16,TI,0,1.5,0,{n:6});for(let i=0;i<12;i++){const a=i*Math.PI/6;m.en({ry:a},q=>q.caja(.05,.7,.03,"#C79A10",0,.3,.62,S))}}),
 carbat:()=>O(m=>{m.caja(1.9,1.0,1.05,ME,0,0,0,{r:.06,n:2});m.caja(1.94,.24,1.09,R,0,1.0,0,{r:.06,n:2});[[-.6,PL],[.6,PL]].forEach(([x,c])=>m.cil(.16,.2,c,x,1.24,0,{n:14}));pl(m,.4,.1,.04,BL,-.55,.55,.54,S);pl(m,.4,.1,.04,BL,.55,.55,.54,S);pl(m,.1,.4,.04,BL,.55,.55,.545,S)}),
 brake:jarra("#D9602A",m=>{di(m,.3,.05,TI,0,.72,.41,S);di(m,.17,.06,PL,0,.72,.42,S)}),
 cool:jarra("#1D9AAB",m=>{for(let i=0;i<3;i++){const a=i*Math.PI/3;ba(m,-.3*Math.cos(a),.72-.3*Math.sin(a),.3*Math.cos(a),.72+.3*Math.sin(a),.09,.05,"#1D8A99",.41,S)}}),
 rag:()=>O(m=>{[[0,"#D08BAE",1.7,1.2],[.16,"#9C5A7B",1.6,1.1],[.32,"#E6B3CC",1.5,1.04]].forEach(([y,c,w,d],i)=>m.caja(w,.15,d,c,i*.03,y,0,{r:.12,n:3,raya:false}));m.cil(.5,.62,"#9C5A7B",-.1,.48,0,{n:9,k:.18});di(m,.13,.03,TI,.5,.4,.54,S)}),
 bucket:()=>grupo(O(m=>{m.cil(.62,1.2,BL,0,0,0,{n:28,k:1.18,raya:false});m.cil(.76,.12,G,0,1.18,0,{n:28,raya:false});m.cil(.66,.03,"#C7502E",0,1.3,0,{n:28,...S});m.perfil([[.2,.45],[.42,.5],[.45,1.25],[.2,1.25]],.1,"#C7502E",0,0,.62,S);di(m,.12,.1,"#C7502E",.31,.44,.62,S)}),pon(aro(.7,.035,G,.03),0,1.2,0,{rx:.35})),
 solvent:()=>grupo(O(m=>{m.cil(.6,1.25,"#7A4FB5",0,0,0,{n:28,raya:false});m.cil(.6,.35,"#7A4FB5",0,1.25,0,{n:28,k:.42,raya:false});m.cil(.24,.26,TI,0,1.6,0,{n:16});m.cil(.615,.7,PA,0,.28,0,{n:28,...S})}),pon(O(m=>{m.en({y:.0,rz:Math.PI/4},q=>pl(q,.46,.46,.04,R,0,0,0,S));m.en({y:0,rz:Math.PI/4},q=>pl(q,.34,.34,.06,BL,0,0,0,S));gota(m,0,-.06,.04,.42,TI)},0),0,.63,.6)),
 brush:()=>pon(O(m=>{pl(m,1.3,.5,.4,"#3E7CB1",0,1.45,0,{r:.06});pl(m,1.3,.3,.36,"#F0DDB9",0,1.05,0);pl(m,1.3,.16,.34,A,0,.86,0,S);pl(m,.3,.95,.26,"#C9995E",0,2.15,0,{r:.1})}),0,0,0,{rz:Math.PI-.35}),
 drop:()=>grupo(pon(t.bola(.68,"#2F9F8B",.065),0,.68,0),O(m=>m.cil(.6,1.15,"#2F9F8B",0,.98,0,{n:28,k:.03,raya:false})),pon(t.bola(.12,BL,0),-.3,.85,.55)),
 spray:()=>O(m=>{m.cil(.45,1.3,"#C4405C",0,0,0,{n:26,raya:false});m.cil(.45,.25,PL,0,1.3,0,{n:26,k:.55,raya:false});m.cil(.17,.24,BL,0,1.55,0,{n:14});m.cil(.46,.42,PA,0,.45,0,{n:26,...S});[[.5,1.72],[.78,1.9],[.8,1.6],[1.02,1.76]].forEach(([x,y])=>di(m,.07,.08,"#F2B8C4",x,y,0,{n:10,t:.03}))}),
 ink:()=>O(m=>{m.cil(.68,.95,"#35507A",0,0,0,{n:28,raya:false});m.cil(.72,.12,PL,0,.92,0,{n:28,raya:false});m.cil(.62,.03,"#1F5FAF",0,1.04,0,{n:28,...S});pl(m,.7,.4,.06,PA,0,.45,.67,S);m.en({x:.2,y:.9,rz:-.5},q=>q.caja(.16,1.2,.08,"#C9995E",0,0,0,R0))}),
 box:()=>O(m=>{m.caja(1.7,1.1,1.3,"#D9AE74",0,0,0);m.caja(.34,1.11,1.32,"#F0DDB9",0,0,0,S);m.en({x:-.85,y:1.1,rz:.7},q=>q.caja(.06,.6,1.3,"#C99A5C",0,0,0));m.en({x:.85,y:1.1,rz:-.7},q=>q.caja(.06,.6,1.3,"#C99A5C",0,0,0));m.caja(1.6,.02,1.2,"#6B4A2E",0,1.09,0,S)}),
 barcode:()=>{const g=O(m=>{m.caja(1.5,1.7,.8,"#D9AE74",0,0,0);m.caja(1.52,.34,.82,V,0,1.2,0,S)});g.add(pon(pant(1.2,.86,(x,w,h)=>{x.fillStyle=BL;x.fillRect(0,0,w,h);x.fillStyle=TI;let q=18;[10,5,14,5,8,16,5,10,5,14,8,5,16].forEach((a,i)=>{x.fillRect(q,16,a,h-32);q+=a+8});x.fillStyle="#E2402F";x.fillRect(0,h/2-7,w,14)}),0,.62,.42));return g},
 pill:()=>grupo(pon(O(m=>{m.en({rz:Math.PI/2},q=>{q.cil(.36,.62,"#2E9D83",0,0,0,{n:24,raya:false});q.cil(.36,.62,BL,0,-.62,0,{n:24,raya:false});q.cil(.36,.2,"#2E9D83",0,.62,0,{n:24,k:.55,raya:false});q.en({rx:Math.PI},w=>w.cil(.36,.2,BL,0,.62,0,{n:24,k:.55,raya:false}))})}),0,.8,0,{rz:.7,ry:.2}),pon(O(m=>{m.cil(.36,.2,A,0,0,0,{n:24});m.caja(.5,.02,.05,"#B98B12",0,.2,0,S)}),.75,0,.55)),
 mirror:()=>O(m=>{di(m,.78,.14,G,0,1.25,0);di(m,.64,.05,"#CFE6F7",0,1.25,.07,S);ba(m,-.35,1.2,.1,1.65,.12,.02,BL,.11,S);ba(m,-.12,1.02,.34,1.46,.07,.02,BL,.11,S);m.caja(.18,.42,.16,G,0,.08,0,R0);m.cil(.5,.12,G,0,0,0,{n:24})}),
 cup:()=>O(m=>{m.cil(.48,1.4,"#F2C21F",0,0,0,{n:26,k:1.3,raya:false});m.cil(.66,.14,BL,0,1.4,0,{n:26,raya:false});m.en({x:.05,y:1.5,rz:-.2},q=>q.cil(.07,.75,R,0,0,0,{n:10,raya:false}))}),
 glass:()=>O(m=>{m.cil(.5,1.5,"#D8ECFB",0,0,0,{n:26,k:1.22,raya:false});m.cil(.55,.02,BL,0,1.5,0,{n:26,...S});m.cil(.515,.8,"#8FC3F0",0,.1,0,{n:26,k:1.11,...S})}),
 jar:()=>O(m=>{m.cil(.66,1.15,"#E3A53C",0,0,0,{n:28,raya:false});m.cil(.66,.15,"#E3A53C",0,1.15,0,{n:28,k:.8,raya:false});m.cil(.58,.26,R,0,1.3,0,{n:28});m.cil(.675,.5,PA,0,.35,0,{n:28,...S})}),
 desktop:()=>grupo(pon(tele(1.7,1.12,1,(x,w,h)=>{x.fillStyle=Z;x.fillRect(0,0,w,h);x.fillStyle="#ffffff40";x.fillRect(20,24,120,60);x.fillStyle=A;x.fillRect(20,104,180,16);x.fillStyle=BL;x.fillRect(20,136,240,12)}),-.3,0,0),pon(O(m=>{m.caja(.5,1.45,.9,ME,0,0,0,{r:.05,n:2});pl(m,.3,.07,.03,PL,0,1.2,.46,S);di(m,.06,.03,"#7CE3A1",0,.25,.46,S)}),1.0,0,-.15)),
 phone:()=>apar(1.05,2.0,"#22262A",(x,w,h)=>{x.fillStyle=V;x.fillRect(0,0,w,h);x.fillStyle=BL;x.beginPath();x.arc(w/2,130,58,0,7);x.fill();x.strokeStyle=V;x.lineWidth=16;x.lineCap="round";x.beginPath();x.moveTo(w/2-26,132);x.lineTo(w/2-6,152);x.lineTo(w/2+28,110);x.stroke();x.fillStyle="#ffffffb0";x.fillRect(34,234,w-68,20);x.fillRect(56,272,w-112,16)}),
 tablet:()=>apar(1.55,2.0,"#22262A",(x,w,h)=>{x.fillStyle=PA;x.fillRect(0,0,w,h);x.fillStyle=Z;x.fillRect(0,0,w,70);[[Z,150],[A,90],[V,190],[M,120]].forEach(([c,k],i)=>{x.fillStyle=c;x.fillRect(30+i*64,h-30-k,46,k)})},1),
 disk:()=>O(m=>{pl(m,1.4,1.9,.32,PL,0,.95,0,{r:.1});di(m,.52,.05,ME,0,1.12,.17);di(m,.17,.06,PL,0,1.12,.2,S);ba(m,.42,.4,.12,1.0,.12,.05,R,.24,{t:.03});[[-.56,.14],[.56,.14],[-.56,1.76],[.56,1.76]].forEach(([x,y])=>di(m,.06,.03,G,x,y,.17,{n:10,...S}));pl(m,.5,.2,.03,A,-.3,.24,.17,S)}),
 server:()=>O(m=>{[0,.62,1.24].forEach((y,i)=>{m.caja(1.7,.54,1.2,ME,0,y,0,{r:.06,n:2});for(let k=0;k<4;k++)pl(m,.2,.3,.03,"#5E6A72",-.6+k*.26,y+.27,.61,S);di(m,.07,.03,"#7CE3A1",.66,y+.27,.61,S);di(m,.07,.03,i?"#7CE3A1":A,.46,y+.27,.61,S)})}),
 gamepad:()=>O(m=>{pl(m,1.5,.86,.36,"#5B3E8C",0,.9,0,{r:.3});m.en({x:-.72,y:.62,rz:-.35},q=>pl(q,.5,1.0,.36,"#5B3E8C",0,0,0,{r:.22}));m.en({x:.72,y:.62,rz:.35},q=>pl(q,.5,1.0,.36,"#5B3E8C",0,0,0,{r:.22}));pl(m,.4,.13,.08,BL,-.48,.98,.2,S);pl(m,.13,.4,.08,BL,-.48,.98,.2,S);[[.5,1.14,A],[.66,.98,R],[.34,.98,"#7CE3A1"],[.5,.82,HM]].forEach(([x,y,c])=>di(m,.085,.08,c,x,y,.2,{n:12,...S}))}),
 watch:()=>{const g=O(m=>{pl(m,.66,2.2,.14,Z,0,1.1,-.08,{r:.1});pl(m,1.06,1.16,.34,"#22262A",0,1.1,.04,{r:.22});m.caja(.1,.24,.14,PL,.57,1.0,.04,R0)});g.add(pon(pant(.8,.9,(x,w,h)=>{x.fillStyle="#10212F";x.fillRect(0,0,w,h);x.fillStyle=BL;x.font="900 88px Stencil";x.textAlign="center";x.fillText("9:41",w/2,h/2+30)}),0,1.1,.222));return g},
 camera:()=>O(m=>{pl(m,1.8,1.15,.6,ME,0,.6,0,{r:.12});pl(m,.7,.3,.5,ME,0,1.28,0,{r:.06});pl(m,1.8,.34,.62,A,0,.78,0,S);di(m,.48,.5,TI,0,.58,.42);di(m,.34,.06,"#5B9BEA",0,.58,.68,S);di(m,.12,.03,BL,-.12,.7,.72,S);m.cil(.13,.12,R,-.62,1.18,0,{n:14})}),
 tv:()=>tele(2.1,1.3,0,(x,w,h)=>{[Z,"#5B9BEA",V,A,O2,R].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*w/6,0,w/6+1,h)})}),
 router:()=>O(m=>{m.caja(1.8,.4,1.0,BL,0,0,0,{r:.12,n:4});[-.65,.65].forEach(x=>m.en({x,y:.35,z:-.35,rz:-x*.25},q=>q.cil(.07,1.2,ME,0,0,0,{n:10,raya:false})));[-.4,-.2,0].forEach(x=>di(m,.05,.03,"#2BB565",x,.2,.5,{n:10,...S}));for(let i=1;i<4;i++)for(let k=-3;k<=3;k++){const a=k*.16+Math.PI/2;di(m,.045,.06,Z,Math.cos(a)*.2*i,.75+Math.sin(a)*.22*i,-.3,{n:8,...S})}}),
 switch:()=>O(m=>{m.caja(2.1,.55,1.1,"#2E6FC2",0,0,0,{r:.06,n:2});for(let i=0;i<5;i++){pl(m,.24,.22,.03,TI,-.76+i*.32,.24,.56,S);di(m,.04,.03,"#7CE3A1",-.76+i*.32,.45,.56,{n:8,...S})}di(m,.07,.03,A,.86,.28,.56,S)}),
 projector:()=>O(m=>{m.caja(1.8,.7,1.2,"#5B3E8C",0,.1,0,{r:.14,n:4});di(m,.34,.24,TI,-.36,.46,.62);di(m,.23,.05,"#CFE6F7",-.36,.46,.76,S);for(let i=0;i<4;i++)pl(m,.4,.05,.03,"#3B2763",.45,.32+i*.11,.61,S);[-.6,.6].forEach(x=>m.cil(.1,.1,TI,x,0,.3,{n:10}))}),
 monitor:()=>tele(2.0,1.3,1,(x,w,h)=>{x.fillStyle="#10212F";x.fillRect(0,0,w,h);x.fillStyle="#7CE3A1";x.fillRect(24,30,150,18);x.fillStyle=BL;x.fillRect(24,66,250,14);x.fillRect(24,96,200,14)}),
 keyboard:()=>grupo(O(m=>{m.caja(2.1,.2,.95,G,0,0,0,{r:.08,n:3});for(let f=0;f<3;f++)for(let c=0;c<8;c++)m.caja(.17,.08,.17,BL,-.84+c*.24,.2,-.28+f*.22,S);m.caja(1.0,.08,.16,BL,0,.2,.36,S)}),pon(O(m=>{m.cil(.24,.2,BL,0,0,0,{n:20,k:.8});m.caja(.05,.04,.16,R,0,.2,-.08,S)}),1.36,0,.3)),
 plug:()=>pon(O(m=>{pl(m,.9,.8,.6,A,0,1.1,0,{r:.18});[-.22,.22].forEach(x=>m.cil(.075,.5,PL,x,1.5,0,{n:12}));m.cil(.24,.3,A,0,.48,0,{n:16,k:1.3,raya:false});m.cil(.1,.55,TI,0,0,0,{n:12,raya:false})}),0,0,0,{rz:-.35}),
 chip:()=>O(m=>{m.caja(1.7,.12,1.7,V,0,0,0,{r:.06,n:2});m.caja(.9,.2,.9,TI,0,.12,0,{r:.04,n:2});m.caja(.5,.03,.5,PL,0,.32,0,S);for(let i=0;i<4;i++)[[-.68,-.5+i*.33],[.68,-.5+i*.33]].forEach(([x,z])=>m.caja(.24,.06,.1,A,x,.12,z,S));m.cil(.12,.24,PL,-.5,.12,-.64,{n:12});m.cil(.12,.24,PL,.5,.12,.64,{n:12})}),
 link:()=>grupo(pon(aro(.62,.09,ME,.05),0,.75,0,{rx:.9}),pon(aro(.5,.09,ME,.05),.08,.9,0,{rx:1.1}),pon(O(m=>{pl(m,.5,.42,.24,Z,0,0,0,{r:.05});pl(m,.34,.24,.16,PL,0,-.32,0)}),.62,.35,.45,{rz:.4})),
 car:()=>O(m=>{m.caja(2.2,.5,1.0,R,0,.28,0,{r:.12,n:3});m.perfil([[-.75,.78],[.62,.78],[.3,1.25],[-.5,1.25]],.86,R);m.perfil([[-.6,.82],[.46,.82],[.24,1.15],[-.42,1.15]],.9,"#CFE6F7",0,0,0,S);[-.65,.65].forEach(x=>[-.5,.5].forEach(z=>{di(m,.28,.16,TI,x,.28,z);di(m,.12,.18,PL,x,.28,z,S)}))}),
 tree:()=>grupo(O(m=>m.cil(.17,.9,"#7B4A26",0,0,0,{n:12,raya:false})),pon(t.bola(.66,V,.065),0,1.35,0),pon(t.bola(.42,"#3A9A63",.065),-.5,1.05,.2),pon(t.bola(.42,"#3A9A63",.065),.5,1.1,.15)),
 sprout:()=>O(m=>{m.cil(.55,.62,O2,0,0,0,{n:24,k:1.2,raya:false});m.cil(.74,.16,O2,0,.6,0,{n:24,raya:false});m.cil(.62,.02,"#5B3A20",0,.76,0,{n:24,...S});m.cil(.06,.62,V,0,.76,0,{n:10,raya:false});m.perfil([[0,1.3],[-.3,1.62],[-.9,1.72],[-.62,1.28]],.12,"#3A9A63");m.perfil([[0,1.38],[.5,1.3],[.86,1.85],[.28,1.8]],.12,"#4DB57B")}),
 recycle:()=>{const g=O(m=>{di(m,1.0,.22,V,0,1,0);di(m,.88,.04,'#3A9A63',0,1,.12,S)}),d=pant(1.8,1.8,(x,w,h)=>flechas(x,w,h,112,38,[BL,A,HM]));d.material.transparent=true;g.add(pon(d,0,1,.15));return g},
 target:()=>pon(O(m=>{di(m,1.0,.2,R,0,1,0);di(m,.74,.04,BL,0,1,.11,S);di(m,.48,.05,R,0,1,.12,S);di(m,.2,.06,BL,0,1,.13,S);m.en({x:0,y:1,z:.12,rx:RX3-.35,rz:-.75},q=>{q.cil(.05,1.0,"#6B4A2E",0,0,0,{n:8,raya:false});q.caja(.34,.36,.05,A,0,.85,0,R0);q.caja(.05,.36,.34,A,0,.85,0,R0)})}),0,0,0),
 globe:()=>grupo(pon(t.bola(.85,"#2E6FC2",.065),0,1,0),...[[-.35,.35,.7,.34],[.32,-.1,.78,.3],[-.1,-.45,.72,.2],[.3,.55,.58,.2]].map(([x,y,z,r])=>pon(t.bola(r,"#4DB57B",0),x*.93,1+y*.93,z*.8))),
 lock:()=>{const g=t.candado();return g},
 /* los que solo usa la web llevan «x-» delante, para no confundirse con los iconos de la app */
 "x-carpeta":()=>{const c=t.carpeta(.62);["indice","albaran"].forEach((h,i)=>c.dentro.add(t.pon(t.hoja(h,[V,A][i]),.05+i*.05,.12-i*.03,.02+(1-i)*.07)));return c},
 "x-hoja":()=>grupo(pon(t.hoja("tabla",V),.16,0,-.14,{rz:-.1}),pon(t.hoja("albaran",A),-.1,0,.05,{rz:.06})),"x-calendario":()=>t.calendario(),"x-escudo":()=>t.escudo(),"x-reloj":()=>t.reloj(),"x-camion":()=>t.camion(),"x-sobre":()=>t.sobre(),"x-sello":()=>t.sello(true,.6),"x-bascula":()=>t.bascula("4,5",A,"envases"),"x-trofeo":()=>t.trofeo(),"x-planta":()=>t.planta(),"x-edificio":()=>t.edificio(),
 "x-plano":()=>{const g=O(m=>{m.caja(2.2,.12,1.7,PA,0,0,0);[[0,-.8,2.2,.1],[0,.8,2.2,.1],[-1.05,0,.1,1.7],[1.05,0,.1,1.7],[-.1,-.35,.1,.9],[.5,.1,1.1,.1]].forEach(([x,z,w,f])=>m.caja(w,.42,f,Z,x,.12,z,R0))});[[V,-.62,.35],[A,.5,-.4],[Z,.62,.5]].forEach(([c,x,z])=>g.add(pon(t.cubo(c,.42),x,.12,z,{ry:-.3})));return g},
 "x-qr":()=>{const g=t.cubo(V,1.5);const q=grupo(O(m=>pl(m,1.0,1.0,.08,PA,0,0,0,{r:.08})),pon(pant(.84,.84,(x,w,h)=>{const u=w/9;x.fillStyle=PA;x.fillRect(0,0,w,h);x.fillStyle=TI;[[0,0],[6,0],[0,6]].forEach(([a,b])=>{x.fillRect(a*u,b*u,3*u,3*u);x.fillStyle=PA;x.fillRect((a+.6)*u,(b+.6)*u,1.8*u,1.8*u);x.fillStyle=TI;x.fillRect((a+1)*u,(b+1)*u,u,u)});[[4,0],[4,2],[3.5,4],[5,4],[7,4],[4,6],[6,6],[8,6],[5,7.5],[7,8],[4,8],[1,4]].forEach(([a,b])=>x.fillRect(a*u,b*u,u,u))}),0,0,.05));g.add(pon(q,.35,.75,.95,{rz:-.08,rx:-.06}));return g},
 "x-campana":()=>grupo(O(m=>{m.cil(.78,.22,A,0,.3,0,{n:28,k:.82,raya:false});m.cil(.64,.7,A,0,.52,0,{n:28,k:.72,raya:false});m.cil(.46,.3,A,0,1.22,0,{n:28,k:.4,raya:false});m.cil(.12,.2,A,0,1.5,0,{n:14,raya:false})}),pon(t.bola(.2,TI,.05),0,.22,0),pon(t.bola(.3,R,.05),.62,1.35,.3)),
 award:medalla(A,"#F7D354","★"),m1:medalla(A,"#F7D354","1"),m2:medalla("#B9C0C4","#DDE2E4","2"),m3:medalla("#C08349","#DBA777","3"),
 gear:()=>O(m=>{m.en({y:1,rx:RX3},q=>{q.cil(.68,.36,"#8E9AA3",0,-.18,0,{n:28,raya:false});for(let i=0;i<8;i++)q.en({ry:i*Math.PI/4},w=>w.caja(.34,.36,.36,"#8E9AA3",.76,-.18,0,R0));q.cil(.46,.4,PL,0,-.2,0,{n:26,...S});q.cil(.24,.44,TI,0,-.22,0,{n:20,...S})})}),
 tools:()=>grupo(pon(t.llave("#8E9AA3"),-.42,1.35,0,{rz:-.85,s:1.15}),pon(O(m=>{m.cil(.2,.85,R,0,0,0,{n:14,raya:false});m.cil(.07,.9,PL,0,.85,0,{n:10,raya:false})}),-.6,.15,.28,{rz:-.75})),
 search:()=>grupo(pon(aro(.6,.12,A,.06),0,1.35,0),O(m=>{di(m,.52,.05,"#D8ECFB",0,1.35,0,S);ba(m,.44,.9,1.0,.24,.26,.26,TI,0);ba(m,-.25,1.4,.02,1.66,.1,.03,BL,.05,S)})),
 scale:()=>{const g=O(m=>{m.caja(1.9,.28,1.5,ME,0,0,0,{r:.14,n:4});m.caja(1.66,.1,1.26,PL,0,.28,0,{r:.12,n:4});m.en({y:.14,z:.76},q=>{pl(q,.74,.2,.06,"#D7F2DF",0,0,0,S)})});g.add(pon(t.cubo(Z,.0),0,.38,0,{s:1.1}));return g},
 school:()=>O(m=>{m.caja(2.0,1.0,.9,BL,0,0,0);m.perfil([[-1.1,1.0],[1.1,1.0],[0,1.6]],1.0,R);pl(m,.4,.6,.04,CR,0,.3,.46,S);[-.65,.65].forEach(x=>pl(m,.36,.36,.04,"#FFD66B",x,.52,.46,S))}),
 cloche:()=>grupo(O(m=>{m.cil(1.05,.14,PL,0,0,0,{n:32,raya:false});m.cil(.86,.4,A,0,.14,0,{n:32,k:.92,raya:false});m.cil(.79,.32,A,0,.54,0,{n:32,k:.68,raya:false});m.cil(.54,.16,A,0,.86,0,{n:32,k:.4,raya:false});m.cil(.12,.2,TI,0,1.02,0,{n:14})}),pon(t.bola(.1,BL,0),-.42,.66,.6)),
 shop:()=>O(m=>{m.caja(1.9,1.35,1.1,BL,0,0,0);pl(m,.95,.7,.04,"#BFD8EE",-.35,.6,.56,S);pl(m,.45,.95,.04,CR,.58,.48,.56,S);for(let i=0;i<6;i++)m.en({x:-.8+i*.32,y:1.2,z:.5,rx:.5},q=>q.caja(.32,.08,.6,i%2?BL:V,0,0,.25,{t:.05,raya:false}));m.caja(2.0,.24,1.2,V,0,1.35,0)}),
 works:()=>O(m=>{m.caja(2.0,.8,1.2,BL,0,0,0);[-1,-.333,.333].forEach(x=>m.perfil([[0,0],[.667,0],[.667,.5]],1.2,O2,x,.8,0));pl(m,.6,.55,.04,G,-.5,.28,.61,S);[.25,.68].forEach(x=>pl(m,.28,.26,.04,"#FFD66B",x,.42,.61,S));m.cil(.17,2.0,BL,.72,0,-.42,{n:16,k:.82});m.cil(.155,.18,R,.72,1.7,-.42,{n:16,...S})}),
 office:()=>O(m=>{m.caja(1.15,2.2,1.0,"#5B8FD0",-.3,0,0,R0);m.caja(1.25,.12,1.1,BL,-.3,2.2,0);for(let f=0;f<4;f++){for(let c=0;c<3;c++)pl(m,.22,.26,.04,(f*2+c)%3?BL:"#FFD66B",-.64+c*.34,.55+f*.46,.51,S)}m.caja(.8,1.2,.85,Z,.7,0,.0);for(let f=0;f<2;f++)pl(m,.5,.2,.04,BL,.7,.42+f*.42,.44,S)}),
 care:()=>O(m=>{m.caja(1.8,1.2,1.1,BL,0,0,0);m.perfil([[-1.1,1.2],[1.1,1.2],[0,1.95]],1.2,"#8A4F9E");pl(m,.62,.2,.06,R,0,.68,.57,S);pl(m,.2,.62,.06,R,0,.68,.575,S);[-.62,.62].forEach(x=>pl(m,.3,.4,.04,"#BFD8EE",x,.62,.56,S))})};
 return OBJ}
const O2="#E07A1F";
/* Qué residuo asoma en cada contenedor: tipo de js/01-base.js → [color, objeto]. Se saca de la app: ver scripts/objetos3d.js */

/* Los contenedores del menú: el dibujo que llevaba cada uno en plano, ahora pintado en el frente */
const GLIFO={inicio:[V,"M-9 1L0 -8L9 1M-6 -1V9H6V-1"],anotar:[Z,"M0 -9V9M-9 0H9"],carpeta:[A,"M-9 8V-7H-3L0 -4H9V8Z"],balance:[M,"M-8 8V0M0 8V-8M8 8V-3"],equipos:[O2,"M-9 -7H9V4H-9ZM-11 9H11"],mas:["#6E716C","M-8 0H-7.9M0 0H.1M8 0H8.1"]};
function cuboMenu(t,k,ab){const{L,K,pon}=t,[c,d]=GLIFO[k],g=new L.Group(),b=K.contenedor(c);b.children.filter(o=>o.material&&o.material.map).forEach(o=>b.remove(o));b.abre(ab);g.add(b);
 const q=K.lamina(.62,.62,K.lienzo(200,200,(x,w)=>{x.translate(100,100);x.scale(7.4,7.4);x.strokeStyle=c===A?TI:BL;x.lineWidth=k==="mas"?6:4;x.lineCap=k==="mas"?"round":"butt";x.lineJoin="miter";x.stroke(new Path2D(d))}),{transparent:true});g.add(pon(q,0,.46,.345,{rx:.07}));return g}

/* Escenas de cabecera y giratorias: todo cabe junto y se encuadra solo */
const CAB={
 inicio:(t,o,p)=>{p(t.cubo(Z,.85,"papel"),-1.35,0,.1,{ry:.2});p(t.cubo(A,.95,"envases"),0,0,.25,{ry:.02,s:1.12});p(t.cubo(M,.85,"organico"),1.35,0,.1,{ry:-.2})},
 camion:(t,o,p)=>p(t.camion(.35,A),0,0,0),
 anotar:(t,o,p)=>{p(t.bascula("4,5",A,"envases"),0,0,0,{ry:.12,s:.82});p(t.movil(true),-1.75,.78,.5,{ry:.35,rz:.06,s:.86})},
 carpeta:(t,o,p)=>{const c=t.carpeta(.6);["indice","tabla","albaran","permiso"].forEach((h,i)=>{const q=t.hoja(h,[V,Z,A,R][i],{lengua:[i,4]});c.dentro.add(t.pon(q,.02+i*.05,.14-i*.03,.02+(3-i)*.09))});p(c,0,1.3,0,{ry:-.2});p(t.sello(true,.5),1.25,.5,.9,{ry:-.15})},
 balance:(t,o,p)=>{p(t.trofeo(),-.1,0,0,{ry:-.3,s:1.05});p(o.recycle(),1.75,.05,.5,{ry:-.3,s:.62})},
 equipos:(t,o,p)=>{p(o.desktop(),-1.3,0,-.3,{ry:.25,s:.95});p(t.portatil(),.85,0,.35,{ry:-.22,s:.72});p(o.phone(),2.05,0,.75,{ry:-.35,s:.55})}
};
/* Para la web: cada una da una vuelta entera en 24 dibujos */
const GIRO={
 movil:(t,o,p)=>{p(t.movil(true),.0,1.05,.5,{ry:-.1});p(t.cubo(A,.9,"envases"),-.1,0,-.55,{s:1.25})},
 bascula:(t,o,p)=>p(t.bascula("312",Z,"papel"),0,0,0,{s:1.1}),
 trofeo:(t,o,p)=>{p(t.trofeo(),0,0,0);p(t.monton(4),1.0,.1,.62);p(t.monton(2),-1.0,.1,.62)},
 uno:(t,o,p)=>p(t.cubo(V,.85,"vidrio"),0,0,0),
 tres:(t,o,p)=>{[[Z,"papel"],[A,"envases"],[M,"organico"]].forEach(([c,q],i)=>{const a=i*Math.PI*2/3;p(t.cubo(c,.85,q),Math.sin(a)*.72,0,Math.cos(a)*.72,{ry:a})})},
 edificio:(t,o,p)=>{p(o.office(),0,0,0,{s:1.3});p(t.cubo(V,.7,"vidrio"),.95,0,1.0,{s:.6,ry:.2});p(t.cubo(Z,.7,"papel"),.2,0,1.1,{s:.6})},
 ciudad:(t,o,p)=>{p(o.office(),-.9,0,-.7,{s:1.05});p(o.shop(),1.05,0,-.7,{s:.8});p(o.works(),-.9,0,1.0,{s:.8});p(o.care(),1.05,0,1.0,{s:.8})},
 escudo:(t,o,p)=>p(t.escudo(),0,0,0),
 portatil:(t,o,p)=>{p(t.portatil(),0,0,0);p(o.lock(),1.25,.0,.95,{s:.36,ry:-.2})},
 planta:(t,o,p)=>{p(o.sprout(),0,0,0)},
 bocadillo:(t,o,p)=>{p(t.bocadillo(PA,2.2,1.2,[[V,1.7],[Z,1.5],[A,1.0]]),-.3,1.9,-.2);p(t.bocadillo(A,1.5,.78,[[TI,1.05],[TI,.7]],true),.7,.86,.35)},
 calendario:(t,o,p)=>p(t.calendario(),0,0,0)
};

/* ---------- Dibujar uno: se mide lo que ocupa en pantalla y la cámara se ajusta a eso ---------- */
let PIN=null;
async function pinta(tipo,k,w,h,{yaw=-.5,el=.36,ab=0,marco=null,base=false,c=null,q=null,z=1}={}){const L=window.L3||(window.L3=await m3Lib()),t=window.T3||(window.T3=taller(L)),o=window.OB3||(window.OB3=objetos(t));
 await Promise.all(['900 40px Stencil','700 40px Atkinson'].map(f=>document.fonts.load(f)));
 if(!PIN){const cv=document.createElement("canvas"),Q=new L.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});Q.setPixelRatio(1);Q.outputColorSpace=L.SRGBColorSpace;Q.toneMapping=L.NeutralToneMapping;Q.shadowMap.enabled=true;Q.shadowMap.type=L.PCFSoftShadowMap;Q.setClearColor(0,0);
  const S=new L.Scene();S.add(new L.HemisphereLight(0xffffff,0xb9b09a,2.15));const s=new L.DirectionalLight(0xffffff,2.35);s.position.set(-7,15,11);s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.normalBias=.03;s.shadow.bias=-.0004;Object.assign(s.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:60});S.add(s,s.target);PIN={cv,Q,S}}
 const{cv,Q,S}=PIN,G0=new L.Group(),p=(ob,x,y,zz,qq)=>G0.add(t.pon(ob,x,y,zz,qq));
 if(tipo==="obj")G0.add(o[k]());else if(tipo==="menu")G0.add(cuboMenu(t,k,ab));else if(tipo==="cab")CAB[k](t,o,p);else if(tipo==="giro")GIRO[k](t,o,p);
 else if(tipo==="cubo"){const g=K3cubo(t,c);G0.add(g);const ob=o[q]();ob.updateWorldMatrix(true,true);const b=caja(L,ob),e=.78/Math.max(b.x1-b.x0,b.z1-b.z0,(b.y1-b.y0)*.9);const s=new L.Group();s.add(ob);t.pon(s,-(b.x0+b.x1)/2*e,1.2-(b.y0)*e-.42*(b.y1-b.y0)*e,0,{s:e,ry:.15});G0.add(s)}
 G0.rotation.y=yaw;S.add(G0);G0.updateWorldMatrix(true,true);
 const cam=new L.OrthographicCamera(-1,1,1,-1,.1,80);cam.position.set(0,Math.sin(el)*30,Math.cos(el)*30);cam.rotation.x=-el;cam.updateMatrixWorld();
 const m=marco||medida(L,G0,cam);let W=(m.x1-m.x0),H=(m.y1-m.y0);const e=Math.max(W/w,H/h)*1.07/z,cx=(m.x0+m.x1)/2,W2=e*w/2,H2=e*h/2,cy=base?m.y0+H2-e*2:(m.y0+m.y1)/2;
 Object.assign(cam,{left:cx-W2,right:cx+W2,top:cy+H2,bottom:cy-H2});cam.updateProjectionMatrix();
 const ss=3;Q.setSize(w*ss,h*ss,false);Q.render(S,cam);S.remove(G0);
 const a=document.createElement("canvas");a.width=w;a.height=h;const x=a.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(cv,0,0,w,h);return a.toDataURL("image/png")}
const K3cubo=(t,c)=>{const g=t.K.contenedor(c);g.children.filter(o=>o.material&&o.material.map).forEach(o=>g.remove(o));g.abre(1);return g};
function puntos(G0,fn){G0.traverse(q=>{if(!q.isMesh||!q.geometry)return;const a=q.geometry.attributes.position;for(let i=0;i<a.count;i++)fn(a.getX(i),a.getY(i),a.getZ(i),q.matrixWorld)})}
function caja(L,g){const v=new L.Vector3(),b={x0:9,x1:-9,y0:9,y1:-9,z0:9,z1:-9};puntos(g,(x,y,z,m)=>{v.set(x,y,z).applyMatrix4(m);b.x0=Math.min(b.x0,v.x);b.x1=Math.max(b.x1,v.x);b.y0=Math.min(b.y0,v.y);b.y1=Math.max(b.y1,v.y);b.z0=Math.min(b.z0,v.z);b.z1=Math.max(b.z1,v.z)});return b}
function medida(L,g,cam){const v=new L.Vector3(),inv=cam.matrixWorld.clone().invert(),b={x0:99,x1:-99,y0:99,y1:-99};puntos(g,(x,y,z,m)=>{v.set(x,y,z).applyMatrix4(m).applyMatrix4(inv);b.x0=Math.min(b.x0,v.x);b.x1=Math.max(b.x1,v.x);b.y0=Math.min(b.y0,v.y);b.y1=Math.max(b.y1,v.y)});return b}
/* El marco común a todas las posturas, para que al girar o abrirse no baile */
async function marcoDe(tipo,k,posturas,el=.36){const L=window.L3||(window.L3=await m3Lib()),t=window.T3||(window.T3=taller(L)),o=window.OB3||(window.OB3=objetos(t)),B={x0:99,x1:-99,y0:99,y1:-99};
 const cam=new L.OrthographicCamera(-1,1,1,-1,.1,80);cam.position.set(0,Math.sin(el)*30,Math.cos(el)*30);cam.rotation.x=-el;cam.updateMatrixWorld();
 for(const {yaw=-.5,ab=0} of posturas){const g=new L.Group();if(tipo==="menu")g.add(cuboMenu(t,k,ab));else if(tipo==="obj")g.add(o[k]());else GIRO[k](t,o,(ob,x,y,z,q)=>g.add(t.pon(ob,x,y,z,q)));g.rotation.y=yaw;g.updateWorldMatrix(true,true);const b=medida(L,g,cam);B.x0=Math.min(B.x0,b.x0);B.x1=Math.max(B.x1,b.x1);B.y0=Math.min(B.y0,b.y0);B.y1=Math.max(B.y1,b.y1)}
 return B}
