/* EcoPunto · un contenedor distinto para cada residuo, como los de verdad: la campana del vidrio, el tubo de las pilas, la jaula de los
   aparatos, el bidón del aceite, la saca de los escombros… Los usan la app (Inicio, el alta y el mapa) y la web.
   contenedor3(L,tipo,color) devuelve un grupo de unas 0,9 × 1 unidades, con el frente hacia +z:
     g.abre(v)   0 cerrado, 1 abierto, cada uno a su manera
     g.nivel(v)  0 vacío, 1 lleno: asoma lo suyo, sube el visor o se ven más piezas
     g.boca      por dónde entra lo que cae, [x,y,z]
   Las claves son los tipos de js/01-base.js. Van después de js/piezas3d.js y js/objetos3d.js. */

/* las piezas y los objetos, una sola vez por página */
const B3=(()=>{let b=null;return L=>{if(!b){const t=OBJ3.taller(L),o=OBJ3.objetos(t);b={L,t,o,h:t.h,K:t.K}}return b}})();
/* qué cae en cada uno: el objeto de js/objetos3d.js */
const CO3={papel:"paper",envases:"can",vidrio:"bottle",organico:"apple",pilas:"battery",electronica:"laptop",toner:"printer",bombillas:"bulb",quimicos:"flask",resto:"trash",metal:"bolt",madera:"wood",aceite:"oil",textil:"shirt",voluminosos:"chair",animal:"meat",neumaticos:"tyre",sanitario:"syringe",escombros:"brick",
 ler130208:"drum",ler160107:"filter",ler160601:"carbat",ler160113:"brake",ler160114:"cool",ler150202:"rag",ler150110:"bucket",ler140603:"solvent",ler080111:"brush",ler120109:"drop",ler160504:"spray",ler080312:"ink",cristal_plano:"mirror",medicamentos:"pill",varios:"recycle"};

const CONT3=(()=>{
 const RX=Math.PI/2,S={borde:false,raya:false},R0={raya:false},{V,A,Z,R,M,G,O,PA,TI,ME,PL,O2,BL}=OBJ3.C,KR="#DDB67E";
 /* b: lo de B3; c: el color del tipo. Cada uno devuelve sus piezas montadas en g */
 const ruedas=(m,X,Zs,r=.08,c="#2B2F33")=>X.forEach(x=>Zs.forEach(z=>m.en({x,y:r,z,rz:RX},q=>q.cil(r,.08,c,0,-.04,0,{n:12}))));
 /* tapa con la bisagra en y, z: gira a grados al abrir */
 const tapa=(b,g,y,z,an,fn,x=0)=>{const t=new b.L.Group();t.position.set(x,y,z);t.add(b.h.O(fn,.03));g.add(t);return v=>{t.rotation.x=-an*v}};
 const O3m=(b,fn,g=.03)=>b.h.O(fn,g);
 /* visor de nivel: una ventanita con lo de dentro subiendo */
 const visor=(b,g,x,y,z,w,al,c)=>{const e=new b.L.Group();e.position.set(x,y,z);const f=b.h.O(m=>m.caja(w,al,.02,c,0,0,0,S),0);e.add(f);g.add(b.h.O(m=>m.caja(w+.04,al+.04,.02,PA,x,y-.02,z-.012,{raya:false,t:.02}),.02),e);return v=>{f.visible=v>.01;f.scale.y=Math.max(.01,v)}};
 /* cristal: se ve lo de dentro. Pared de detrás clara, para que el contorno no se vea a través */
 const vidriera=(b,geo,geoG,c="#E9F2F5",op=.3)=>{const L=b.L;return b.t.grupo(new L.Mesh(geoG,new L.MeshBasicMaterial({color:b.K.TINTA,side:1})),new L.Mesh(geo,new L.MeshBasicMaterial({color:c,side:1})),(()=>{const f=new L.Mesh(geo,new L.MeshLambertMaterial({color:"#FFFFFF",transparent:true,opacity:op,depthWrite:false}));f.renderOrder=3;return f})())};
 const qr=(b,g,x,y,z,l=.26,rx=0)=>{const q=b.K.pegatina(l);q.position.set(x,y,z);q.rotation.x=rx;g.add(q);return q};
 const rombo=(b,g,x,y,z,s,k="!")=>{const d=b.K.lamina(s,s,(rombo.t[k]||(rombo.t[k]=b.K.lienzo(128,128,(q,w)=>{q.translate(64,64);q.rotate(Math.PI/4);q.fillStyle="#fff";q.fillRect(-42,-42,84,84);q.strokeStyle="#C23A2C";q.lineWidth=11;q.strokeRect(-40,-40,80,80);q.rotate(-Math.PI/4);q.fillStyle=TI;q.font='900 66px "EP Stencil",Stencil,sans-serif';q.textAlign="center";q.textBaseline="middle";q.fillText(k,0,5)}))),{transparent:true});d.position.set(x,y,z);g.add(d)};rombo.t={};
 const C={
 /* ---- los de cada día ---- */
 papel(b,c){const{h,K,t}=b,os=K.osc(c,.66),g=new b.L.Group();
  g.add(O3m(b,m=>{m.caja(.84,.08,.72,os,0,0,0,{r:.05});m.en({ry:RX},q=>q.perfil([[-.33,.08],[.33,.08],[.33,1.1],[-.08,1.1],[-.33,.76]],.78,c,0,0,0,R0));m.caja(.86,.07,.46,os,0,1.09,-.12,{r:.05,...R0});m.en({y:1.09,z:.09,rx:.94},q=>q.caja(.64,.012,.36,"#0D2A4D",0,0,.21,S))}));
  const ab=tapa(b,g,1.1,.09,-0,m=>{m.caja(.74,.05,.42,K.osc(c,.86),0,.012,.21,{r:.04,...R0});m.caja(.52,.012,.09,TI,0,.062,.2,S)}),f=g.children[1];qr(b,g,0,.42,.336,.32);
  return{g,abre:v=>{f.rotation.x=.94-1.75*v},boca:[0,.98,.14],sube:.62,ry:.2}},
 envases(b,c){const{K}=b,os=K.osc(c,.82),g=new b.L.Group();
  g.add(O3m(b,m=>{ruedas(m,[-.33,.33],[-.2,.2]);m.prisma(K.rect(.84,.56,.07,3),.56,c,0,.15,0,{k:1.13,raya:false});m.caja(1.02,.08,.7,os,0,.7,0,{r:.06,...R0});[-.4,.4].forEach(x=>m.caja(.05,.36,.02,os,x,.24,.3,S));m.caja(.9,.012,.58,"#4A3B05",0,.78,0,S);[-1,1].forEach(s=>m.caja(.06,.06,.2,ME,s*.53,.62,0,R0))}));
  const N=9,P=Array.from({length:N},(_,i)=>{const a=Math.PI*i/(N-1);return[Math.cos(a)*.35,Math.sin(a)*.25]});
  const ab=tapa(b,g,.78,-.34,1.95,m=>{m.en({ry:RX,z:.34},q=>q.perfil(P,.98,c,0,0,0,R0));m.caja(.34,.05,.06,ME,0,.03,.69,R0);[-.24,.24].forEach(x=>m.en({x,y:.17,z:.34+.24,rx:.78},q=>q.cil(.085,.03,"#4A3B05",0,0,0,{n:14,...S})))});qr(b,g,0,.44,.345,.3,.06);
  return{g,abre:ab,boca:[0,.78,0],sube:.6}},
 vidrio(b,c){const{h,K}=b,os=K.osc(c,.7),g=new b.L.Group();
  g.add(O3m(b,m=>{m.cil(.5,.07,os,0,0,0,{n:28,...R0});m.cil(.47,.42,c,0,.07,0,{n:28,k:.99,...R0});m.cil(.465,.28,c,0,.49,0,{n:28,k:.83,...R0});m.cil(.36,.012,"#0E3520",0,.77,0,{n:28,...S});h.di(m,.165,.06,BL,0,.6,.415,{n:22});h.di(m,.115,.08,TI,0,.6,.415,{n:22,...S})}));
  const f=new b.L.Group();f.add(O3m(b,m=>{m.cil(.388,.2,c,0,0,0,{n:28,k:.58,...R0});m.cil(.225,.05,os,0,.2,0,{n:24,...R0});m.cil(.06,.05,ME,0,.25,0,{n:12,...R0})}),b.t.pon(h.aro(.1,.03,"#AEB6AD",.025),0,.38,0));f.position.y=.77;g.add(f);qr(b,g,0,.29,.478,.28);
  return{g,abre:v=>{f.position.set(.3*v,.77+.4*v,-.06*v);f.rotation.z=-.62*v},boca:[0,.8,0],sube:.5}},
 organico(b,c){const{h,K}=b,os=K.osc(c,.72),g=new b.L.Group();
  g.add(O3m(b,m=>{ruedas(m,[-.24,.24],[-.18]);m.cil(.31,.78,c,0,.07,0,{n:22,k:1.24,...R0});for(let i=0;i<8;i++)m.en({ry:(i+.5)*Math.PI/4},q=>q.en({y:.24,z:.335,rx:.095},w=>w.caja(.05,.42,.02,K.osc(c,.45),0,0,0,S)));m.cil(.41,.08,os,0,.84,0,{n:24,...R0});m.cil(.35,.012,"#2A1709",0,.92,0,{n:24,...S});[-1,1].forEach(s=>m.caja(.07,.05,.2,os,s*.42,.8,0,R0))}));
  const ab=tapa(b,g,.93,-.38,1.9,m=>{m.cil(.42,.06,os,0,0,.38,{n:24,...R0});m.cil(.39,.09,c,0,.06,.38,{n:24,k:.72,...R0});m.caja(.07,.09,.07,os,-.13,.12,.38,R0);m.caja(.07,.09,.07,os,.13,.12,.38,R0);m.caja(.36,.06,.08,"#6BBF7B",0,.2,.38,{r:.03,...R0});m.caja(.16,.04,.06,TI,0,.0,.81,R0)});qr(b,g,0,.46,.372,.25,.095);
  return{g,abre:ab,boca:[0,.92,0],sube:.6}},
 resto(b,c){const g=b.K.contenedor(c),q=g.abre;return{g,abre:q,boca:[0,.93,.02],sube:.5,es:1.35,r:.17}},
 pilas(b,c){const{L,h,K}=b,g=new L.Group(),cy=(r,a)=>new L.CylinderGeometry(r,r,a,26,1,true),v=vidriera(b,cy(.27,.74),cy(.3,.78));v.position.y=.53;
  g.add(O3m(b,m=>{m.cil(.36,.06,K.osc(c,.6),0,0,0,{n:26,...R0});m.cil(.32,.12,c,0,.06,0,{n:26,...R0})}),v);
  const F=[0,1,2,3].map(k=>{const f=O3m(b,m=>{[[-.1,-.08],[.11,-.05],[0,.12]].forEach(([x,z],i)=>m.en({x,y:.2+k*.17,z,ry:k+i,rz:k%2?.5*(i-1):0},q=>{q.cil(.07,.12,(k+i)%3?TI:"#3B7DD8",0,0,0,{n:10,...R0,t:.014});q.cil(.07,.05,A,0,.12,0,{n:10,...S});q.cil(.028,.03,PL,0,.17,0,{n:8,...S})}))},.014);g.add(f);return f});
  const f=new L.Group();f.add(O3m(b,m=>{m.cil(.33,.1,c,0,0,0,{n:26,...R0});m.cil(.3,.06,K.osc(c,.8),0,.1,0,{n:26,k:.8,...R0});m.caja(.26,.02,.09,TI,0,.155,0,S)}));f.position.y=.9;g.add(f);
  return{g,abre:q=>{f.position.set(.2*q,.9+.34*q,0);f.rotation.z=-.5*q},nivel:q=>F.forEach((e,i)=>e.visible=q>(i+.35)/4),boca:[0,.95,0]}},
 electronica(b,c){const{L,o,t,K}=b,g=new L.Group(),AL="#AEB9BE",X=.46,ZZ=.33;
  g.add(O3m(b,m=>{ruedas(m,[-.36,.36],[-.24,.24],.07);m.caja(1.0,.07,.74,c,0,.14,0,R0);[-X,X].forEach(x=>[-ZZ,ZZ].forEach(z=>m.caja(.055,.86,.055,c,x,.2,z,R0)));[-ZZ,ZZ].forEach(z=>z<0&&m.caja(.9,.05,.05,c,0,1.01,z,R0));[-X,X].forEach(x=>m.caja(.05,.05,.66,c,x,1.01,0,R0));
   for(let i=-3;i<4;i++)m.caja(.018,.8,.018,AL,i*.12,.21,-ZZ,S);[.42,.72].forEach(y=>{m.caja(.9,.018,.018,AL,0,y,-ZZ,S);[-X,X].forEach(x=>m.caja(.018,.018,.62,AL,x,y,0,S))});[-X,X].forEach(x=>[-.16,0,.16].forEach(z=>m.caja(.018,.8,.018,AL,x,.21,z,S)))}));
  const p=new L.Group();p.position.set(0,.21,ZZ);p.add(O3m(b,m=>{m.caja(.86,.04,.04,c,0,0,0,R0);m.caja(.86,.04,.04,c,0,.34,0,R0);[-.41,.41].forEach(x=>m.caja(.04,.34,.04,c,x,.02,0,R0));for(let i=-3;i<4;i++)m.caja(.016,.32,.016,AL,i*.115,.03,0,S)},.022));const q=K.pegatina(.22);q.position.set(0,.19,.03);p.add(q);g.add(p);
  const F=[t.pon(o.tv(),-.02,.2,-.12,{s:.3,ry:.12}),t.pon(o.desktop(),-.2,.2,.1,{s:.17,ry:.3}),t.pon(t.portatil(),.24,.21,.12,{s:.15,ry:-.35}),t.pon(o.printer(),.02,.55,-.05,{s:.2,ry:.2})];F.forEach(f=>g.add(f));
  return{g,abre:v=>{p.rotation.x=1.75*v},nivel:q=>F.forEach((e,i)=>e.visible=q>(i+.2)/4),boca:[0,.8,.05]}},
 /* ---- los de vez en cuando ---- */
 toner(b,c){const{K,h}=b,g=new b.L.Group();
  g.add(O3m(b,m=>{m.caja(.74,.72,.58,KR,0,0,0);m.caja(.75,.34,.59,c,0,.16,0,S);m.caja(.62,.012,.48,"#5B4220",0,.715,0,S);m.caja(.74,.42,.035,c,0,.72,-.275,R0);h.di(m,.13,.02,BL,0,.94,-.25,S);h.di(m,.07,.03,TI,0,.93,-.25,S)}));
  const F=[-1,1].map(s=>{const f=new b.L.Group();f.position.set(s*.37,.73,0);f.add(O3m(b,m=>m.caja(.35,.025,.56,"#CBA26A",-s*.175,0,.01,R0),.025));g.add(f);return[f,s]});qr(b,g,0,.33,.3,.25);
  return{g,abre:v=>F.forEach(([f,s])=>f.rotation.z=-s*2.3*v),boca:[0,.74,.02],sube:.55}},
 bombillas(b,c){const{K,h,L}=b,os=K.osc(c,.8),g=new L.Group();
  g.add(O3m(b,m=>{m.caja(.42,.92,.44,c,-.23,0,-.04);m.caja(.34,.012,.36,"#4A3B05",-.23,.92,-.04,S);m.caja(.43,.1,.45,TI,-.23,.12,-.04,S);m.caja(.44,.46,.5,os,.24,0,.02);h.di(m,.12,.03,"#4A3B05",.24,.27,.27,S);m.caja(.45,.05,.51,c,.24,.46,.02,R0)}));
  const T=O3m(b,m=>{[[-.32,-.12,.0],[-.2,-.1,.06],[-.28,.03,-.05],[-.15,.05,.02]].forEach(([x,z,r],i)=>m.en({x,z,rz:r},q=>{q.cil(.045,.62+i%2*.08,BL,0,0,0,{n:10,...R0,t:.02});q.cil(.048,.06,PL,0,.62+i%2*.08,0,{n:10,...R0,t:.02})}))},.02);g.add(T);
  const bo=b.t.pon(b.o.bulb(),.24,.44,.02,{s:.2});g.add(bo);const f=new L.Group();f.position.set(-.23,.93,-.26);f.add(O3m(b,m=>m.caja(.44,.03,.46,os,0,0,.22,R0)));g.add(f);qr(b,g,-.23,.5,.192,.26);
  return{g,abre:v=>{f.rotation.x=-2.1*v},nivel:q=>{T.visible=q>.02;T.position.y=.18+.44*q;bo.visible=q>.45},boca:[-.23,.95,-.04]}},
 quimicos(b,c){const{L,K,o,t}=b,os=K.osc(c,.68),g=new L.Group();
  g.add(O3m(b,m=>{[-.34,.34].forEach(x=>[-.2,.14].forEach(z=>m.caja(.08,.07,.08,ME,x,0,z,R0)));m.caja(.86,1.0,.05,K.osc(c,.4),0,.07,-.28,R0);[-.42,.42].forEach(x=>m.caja(.05,1.0,.5,c,x,.07,-.04,R0));m.caja(.94,.08,.58,os,0,1.06,-.03,R0);m.caja(.86,.05,.5,os,0,.06,-.04,R0);m.caja(.8,.03,.44,PL,0,.56,-.06,S)}));
  const P=[-1,1].map(s=>{const p=new L.Group();p.position.set(s*.43,.1,.21);p.add(O3m(b,m=>{m.caja(.42,.95,.04,c,-s*.215,0,0,R0);m.caja(.03,.16,.04,PL,-s*.37,.42,.035,S);[.12,.17,.22].forEach(y=>m.caja(.22,.02,.015,os,-s*.2,y,.022,S))}));g.add(p);rombo(b,p,-s*.21,.7,.045,.26,s<0?"!":"☠");return[p,s]});
  const F=[["flask",-.22,.6,.2],["solvent",.2,.6,.17],["jar",-.2,.12,.2],["flask",.2,.12,.19]].map(([k,x,y,s],i)=>{const f=t.pon(o[k](),x,y,-.04,{s,ry:i});g.add(f);return f});
  return{g,abre:v=>P.forEach(([p,s])=>p.rotation.y=-s*2.0*v),nivel:q=>F.forEach((e,i)=>e.visible=q>(i+.2)/4),boca:[0,.78,.12]}},
 metal(b,c){const{K,h}=b,os=K.osc(c,.74),g=new b.L.Group(),i=new b.L.Group();g.add(i);
  i.add(O3m(b,m=>{[-.26,.26].forEach(z=>m.caja(.74,.1,.09,TI,0,0,z,R0));m.perfil([[-.36,.1],[.36,.1],[.56,.64],[-.56,.64]],.7,c,0,0,0,R0);m.caja(1.18,.08,.8,os,0,.62,0,R0);m.caja(1.02,.012,.64,"#23303A",0,.7,0,S);[-.24,0,.24].forEach(x=>m.caja(.06,.46,.02,os,x,.14,.36,S));[-1,1].forEach(s=>h.di(m,.06,.08,A,s*.5,.4,.36,{n:12}))}));qr(b,i,-.12,.39,.375,.2);
  return{g,abre:v=>{i.rotation.x=.1*v},boca:[0,.7,0],sube:.5,n:4,r:.24}},
 madera(b,c){const g=new b.L.Group(),k="#C9995E",k2="#DDB67E";
  g.add(O3m(b,m=>{[-.36,0,.36].forEach(x=>m.caja(.14,.1,.7,c,x,0,0,R0));m.caja(.98,.05,.74,k2,0,.1,0,R0);[-.45,.45].forEach(x=>[-.31,.31].forEach(z=>m.caja(.07,.66,.07,c,x,.15,z,R0)));[.2,.41,.62].forEach((y,i)=>{[-.35,.35].forEach(z=>m.caja(.98,.15,.045,i%2?k:k2,0,y,z,R0));[-.485,.485].forEach(x=>m.caja(.045,.15,.66,i%2?k2:k,x,y,0,R0))});m.caja(.86,.012,.6,"#4F351A",0,.6,0,S)}));qr(b,g,.2,.485,.378,.2);
  const T=O3m(b,m=>[[-.3,-.1,.22],[-.12,.08,-.12],[.1,-.05,.16],[.28,.1,-.2]].forEach(([x,z,r],i)=>m.en({x,z,rz:r,rx:-.1},q=>q.caja(.13,.74-i%2*.12,.05,i%2?k:k2,0,0,0,R0))),.025);g.add(T);
  return{g,abre:()=>{},nivel:q=>{T.visible=q>.02;T.position.y=.1+.42*q},boca:[0,.7,0]}},
 aceite(b,c){const{K,h}=b,os=K.osc(c,.74),g=new b.L.Group();
  g.add(O3m(b,m=>{m.caja(.96,.12,.84,ME,0,0,0,{r:.08,...R0});m.cil(.34,.74,c,0,.12,0,{n:26,...R0});[.12,.36,.6].forEach(y=>m.cil(.362,.05,os,0,y,0,{n:26,...R0}));m.cil(.35,.06,TI,0,.84,0,{n:26,...R0});m.cil(.08,.08,PL,0,.9,0,{n:14,...R0});m.cil(.09,.2,PL,0,.96,0,{n:22,k:2.7,...R0});m.cil(.225,.01,"#5F3A08",0,1.155,0,{n:22,...S})}));
  const ab=tapa(b,g,1.17,-.23,1.8,m=>{m.cil(.26,.04,TI,0,0,.23,{n:22,...R0});m.cil(.04,.06,PL,0,.04,.23,{n:10,...R0})}),ni=visor(b,g,.2,.2,.33,.07,.52,O2);h.O(()=>{});const d=O3m(b,m=>{h.gota(m,-.09,.44,.345,.42,BL)},.02);g.add(d);
  return{g,abre:ab,nivel:ni,boca:[0,1.14,0]}},
 textil(b,c){const{K,h,L}=b,os=K.osc(c,.72),g=new L.Group();
  g.add(O3m(b,m=>{m.caja(.86,.06,.68,os,0,0,0,R0);m.caja(.82,1.02,.62,c,0,.06,0,{r:.04,...R0});m.en({ry:RX,y:1.08},q=>q.perfil([[-.37,0],[.37,0],[.37,.2],[-.37,.05]],.92,os,0,0,0,R0));h.pl(m,.62,.32,.02,TI,0,.88,.31,S);
   m.perfil([[-.11,.24],[.11,.24],[.12,.5],[-.12,.5]],.02,BL,0,0,.32,S);[-1,1].forEach(s=>m.perfil(s<0?[[-.12,.5],[-.22,.42],[-.17,.34],[-.1,.4]]:[[.12,.5],[.1,.4],[.17,.34],[.22,.42]],.02,BL,0,0,.32,S))}));
  const f=new L.Group();f.position.set(0,.73,.325);f.add(O3m(b,m=>{m.caja(.66,.31,.045,K.osc(c,1.0),0,0,0,R0);m.caja(.36,.05,.06,PL,0,.2,.04,R0);[-.31,.31].forEach(x=>m.en({ry:RX,x},q=>q.perfil([[0,0],[.28,.05],[.28,.29],[0,.3]],.02,os,0,0,0,S)))}));g.add(f);qr(b,g,.27,.24,.315,.2);
  return{g,abre:v=>{f.rotation.x=.95*v},boca:[0,.98,.22],sube:.4,r:.12,es:.75}},
 resto_:null,
 voluminosos(b,c){const{L,o,t}=b,g=new L.Group();
  g.add(O3m(b,m=>{ruedas(m,[-.36,.36],[-.24,.24],.1);m.caja(1.04,.08,.76,c,0,.2,0,{r:.04,...R0});m.caja(1.04,.03,.76,b.K.osc(c,.75),0,.17,0,S)}));
  const p=new L.Group();p.position.set(-.46,.26,0);p.add(O3m(b,m=>{[-.27,.27].forEach(z=>m.cil(.032,.82,ME,0,0,z,{n:8,...R0}));m.caja(.07,.07,.62,A,0,.8,0,R0);m.caja(.04,.04,.54,ME,0,.42,0,R0)}));g.add(p);
  const F=[t.pon(o.box(),.18,.28,-.1,{s:.33,ry:.15}),t.pon(o.chair(),-.12,.28,.08,{s:.36,ry:.5}),t.pon(O3m(b,m=>{m.cil(.12,.04,ME,0,0,0,{n:16,...R0});m.cil(.022,.62,PL,0,.04,0,{n:8,...S});m.cil(.19,.2,A,0,.6,0,{n:18,k:.6,...R0})}),.38,.28,.2)];F.forEach(f=>g.add(f));
  return{g,abre:v=>{p.rotation.z=.3*v},nivel:q=>F.forEach((e,i)=>e.visible=q>[.55,.08,.8][i]),boca:[0,.5,0]}},
 animal(b,c){const{K,h}=b,AC="#D3DAD8",g=new b.L.Group();
  g.add(O3m(b,m=>{ruedas(m,[-.24,.24],[-.2,.2],.06);m.cil(.38,.05,ME,0,.12,0,{n:24,...R0});m.cil(.33,.62,AC,0,.17,0,{n:28,k:1.12,...R0});m.cil(.352,.17,c,0,.38,0,{n:28,k:1.03,...S});m.cil(.39,.05,"#B4BEBB",0,.78,0,{n:28,...R0});m.cil(.33,.012,"#4A1A14",0,.83,0,{n:28,...S});[-1,1].forEach(s=>m.caja(.1,.05,.16,"#8E9A97",s*.43,.6,0,R0))}));
  const f=new b.L.Group();f.position.y=.84;f.add(O3m(b,m=>{m.cil(.4,.05,AC,0,0,0,{n:28,...R0});m.cil(.37,.09,AC,0,.05,0,{n:28,k:.6,...R0});m.cil(.07,.07,c,0,.14,0,{n:14,...R0})}));g.add(f);qr(b,g,0,.465,.372,.18);
  return{g,abre:v=>{f.position.set(.26*v,.84+.34*v,-.05*v);f.rotation.z=-.66*v},boca:[0,.84,0],sube:.5}},
 neumaticos(b,c){const{h,t,L}=b,g=new L.Group();
  g.add(O3m(b,m=>{m.caja(.94,.08,.8,A,0,0,0,{r:.06,...R0});m.caja(.95,.03,.81,TI,0,.02,0,S);m.cil(.06,1.14,ME,0,.08,0,{n:12,...R0});m.cil(.1,.06,R,0,1.2,0,{n:14,...R0})}));
  const F=[0,1,2,3].map(i=>{const f=t.pon(h.aro(.27,.115,i%2?"#454E54":"#363E43",.03),[.02,-.03,.03,-.01][i],.2+i*.225,[0,.03,-.02,.02][i],{rx:RX});g.add(f);return f});
  return{g,abre:()=>{},nivel:q=>F.forEach((e,i)=>e.visible=q>(i+.2)/4),boca:[0,1.0,0]}},
 sanitario(b,c){const{K,h,L}=b,g=new L.Group(),RJ="#C23A2C";
  g.add(O3m(b,m=>{ruedas(m,[-.2,.2],[-.16,.16],.06);m.caja(.6,.06,.5,ME,0,.11,0,{r:.08,...R0});m.prisma(K.rect(.5,.42,.12,4),.6,"#F2C21F",0,.17,0,{k:1.18,raya:false});m.caja(.68,.1,.58,RJ,0,.77,0,{r:.14,n:4,...R0});m.cil(.17,.06,RJ,0,.87,0,{n:22,...R0});m.cil(.13,.012,TI,0,.93,0,{n:20,...S})}));
  const ab=tapa(b,g,.935,-.16,1.9,m=>m.cil(.18,.05,BL,0,0,.16,{n:22,...R0}));const d=K.lamina(.34,.34,K.lienzo(160,160,(x,w)=>{x.fillStyle="#fff";x.beginPath();x.arc(80,80,78,0,7);x.fill();x.strokeStyle=TI;x.lineWidth=13;[-90,30,150].forEach(q=>{const a=q*Math.PI/180;x.beginPath();x.arc(80+Math.cos(a)*30,80+Math.sin(a)*30,27,a+2.6,a-2.6+Math.PI*2-0,true);x.stroke()});x.fillStyle=TI;x.beginPath();x.arc(80,80,11,0,7);x.fill()}),{transparent:true});d.position.set(0,.47,.243);d.rotation.x=.07;g.add(d);
  return{g,abre:ab,boca:[0,.95,0],sube:.4,n:2,r:.05,es:.7}},
 escombros(b,c){const{K,h,L,t}=b,g=new L.Group(),TE="#F1ECDF";
  g.add(O3m(b,m=>{m.prisma(K.rect(.8,.72,.1,3),.74,TE,0,0,0,{k:1.09,raya:false});m.prisma(K.rect(.835,.755,.1,3),.24,c,0,.24,0,{k:1.03,...S});m.caja(.76,.012,.68,K.osc(c,.55),0,.735,0,{r:.08,...S})}));
  const A4=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{const f=t.pon(h.aro(.12,.028,TE,.022),x*.36,.76,z*.32,{ry:x*z>0?-.7:.7});g.add(f);return f});qr(b,g,0,.37,.402,.2,.06);
  return{g,abre:v=>A4.forEach((f,i)=>f.position.y=.76+.09*v),boca:[0,.76,0],sube:.5,n:4,r:.2}},
 varios(b,c){const{L,o,t,K}=b,g=new L.Group();
  g.add(O3m(b,m=>{[-.46,.46].forEach(x=>[-.27,.27].forEach(z=>m.caja(.05,1.06,.05,ME,x,0,z,R0)));[.08,.55].forEach(y=>m.caja(.96,.04,.6,PL,0,y,0,R0));m.en({ry:RX,y:1.06},q=>q.perfil([[-.38,0],[.38,0],[.38,.14],[-.38,.04]],1.08,c,0,0,0,R0))}));
  const X=[[Z,-.22,.12],[R,.23,.12],[A,-.22,.59],[O2,.23,.59]].map(([k,x,y],i)=>{const e=new L.Group();e.position.set(x,y,0);e.add(O3m(b,m=>{m.caja(.38,.26,.54,k,0,0,0,{r:.03,...R0});m.caja(.32,.012,.48,K.osc(k,.4),0,.255,0,S);m.caja(.16,.05,.02,BL,0,.13,.275,S)}));const f=t.pon(o[["phone","spray","bulb","battery"][i]](),0,.2,.05,{s:.15,ry:.3});e.add(f);g.add(e);return[e,f]});
  return{g,abre:v=>X.forEach(([e],i)=>e.position.z=(i>1?.24:.1)*v),nivel:q=>X.forEach(([,f],i)=>f.visible=q>(i+.2)/4),boca:[0,.92,.22]}},
 cristal_plano(b,c){const{L,t}=b,g=new L.Group();
  g.add(O3m(b,m=>{m.caja(1.02,.08,.76,c,0,0,0,R0);[-.42,.42].forEach(x=>m.en({ry:RX,x},q=>q.perfil([[-.27,.08],[.27,.08],[.05,1.08],[-.05,1.08]],.07,"#C9995E",0,0,0,R0)));m.caja(.92,.09,.1,"#A0713D",0,1.02,0,R0)}));
  const P=[["#BFE0F2",.86,.78],["#E3EEF2",.7,.62],["#A9CFE4",.6,.7]].map(([k,w,a],i)=>{const f=t.pon(O3m(b,m=>{m.caja(w,a,.03,k,0,0,0,R0);m.en({x:-w*.12,y:a*.5,z:.02,rz:-.7},q=>q.caja(.05,a*.55,.005,"#FFFFFF",0,-a*.25,0,S))},.022),[0,-.08,.14][i],.09,.335-i*.052+i*.1,{rx:-.215});g.add(f);return f});
  return{g,abre:()=>{},nivel:q=>P.forEach((e,i)=>e.visible=q>(i+.1)/3),boca:[0,.9,.3]}},
 medicamentos(b,c){const{K,h,L}=b,g=new L.Group();
  g.add(O3m(b,m=>{m.caja(.7,.06,.56,ME,0,0,0,{r:.08,...R0});m.caja(.64,.92,.5,BL,0,.06,0,{r:.08,...R0});m.caja(.72,.24,.58,c,0,.98,0,{r:.1,...R0});h.pl(m,.42,.17,.02,TI,0,.84,.25,S);[[.3,.1],[.1,.3]].forEach(([w,a])=>h.pl(m,w,a,.02,"#2BB07F",-.12,.55,.255,S));h.pl(m,.5,.03,.015,PL,0,.36,.255,S)}));
  const f=new L.Group();f.position.set(0,.755,.265);f.add(O3m(b,m=>{m.caja(.46,.18,.035,c,0,0,0,R0);m.caja(.2,.035,.05,BL,0,.11,.02,S)}));g.add(f);qr(b,g,.16,.2,.256,.2);
  return{g,abre:v=>{f.rotation.x=1.0*v},boca:[0,.9,.2],sube:.3,n:2,r:.08,es:.55}},
 /* ---- los de un taller: peligrosos ---- */
 ler130208(b,c){const{K,h}=b,os=K.osc(c,.7),g=new b.L.Group();
  g.add(O3m(b,m=>{m.caja(1.04,.1,.72,TI,0,0,0,{r:.05,...R0});[-.32,.32].forEach(x=>m.perfil([[-.0-.05,0],[.05,0],[.05,.24],[-.05,.24]],.52,ME,x,.1,0,R0));m.en({x:-.5,y:.58,rz:-RX},q=>{q.cil(.32,1.0,c,0,0,0,{n:28,...R0});[.02,.28,.66,.92].forEach(y=>q.cil(.338,.05,os,0,y,0,{n:28,...R0}))});m.cil(.09,.12,ME,-.2,.88,0,{n:14,...R0});m.cil(.07,.17,PL,.0+.18,.86,0,{n:18,k:2.4,...R0});m.cil(.155,.01,TI,.18,1.03,0,{n:18,...S})}));
  const ab=tapa(b,g,1.04,-.17,1.8,m=>m.cil(.18,.04,R,0,0,.17,{n:18,...R0}),.18),ni=visor(b,g,-.3,.4,.33,.07,.36,TI);rombo(b,g,.08,.58,.345,.3,"!");
  return{g,abre:ab,nivel:ni,boca:[.18,1.02,0]}},
 ler160107(b,c){const{K,o,t,L}=b,os=K.osc(c,.72),g=new L.Group();
  g.add(O3m(b,m=>{m.cil(.38,.62,c,0,0,.04,{n:26,...R0});[.02,.28,.54].forEach(y=>m.cil(.4,.05,os,0,y,.04,{n:26,...R0}));m.cil(.41,.06,PL,0,.62,.04,{n:26,...R0});m.cil(.35,.012,"#2D3318",0,.68,.04,{n:26,...S});for(let i=-2;i<3;i++)m.caja(.68-Math.abs(i)*.1,.02,.025,PL,0,.69,.04+i*.12,S);m.caja(.13,1.24,.1,ME,0,0,-.38,R0);m.caja(.24,.06,.24,TI,0,0,-.38,R0)}));
  const p=new L.Group();p.position.set(0,1.16,-.33);p.add(O3m(b,m=>{m.caja(.08,.07,.62,A,0,0,.28,R0);m.cil(.05,.16,ME,0,-.16,.36,{n:10,...R0});m.cil(.15,.05,ME,0,-.2,.36,{n:18,...R0});m.cil(.045,.2,R,0,-.02,.62,{n:10,...R0})}));g.add(p);qr(b,g,0,.305,.452,.2);
  const F=[[-.13,.08],[.14,.0],[.0,.2]].map(([x,z],i)=>{const f=t.pon(o.filter(),x,.7,z,{s:.17,ry:i});g.add(f);return f});
  return{g,abre:v=>{p.rotation.x=-.75*v},nivel:q=>F.forEach((e,i)=>e.visible=q>(i+.1)/3),boca:[0,.74,.08]}},
 ler160601(b,c){const{K,o,t}=b,os=K.osc(c,.7),g=new b.L.Group();
  g.add(O3m(b,m=>{[-.34,.34].forEach(x=>m.caja(.16,.12,.7,ME,x,0,0,R0));m.prisma(K.rect(.96,.7,.05,2),.46,c,0,.12,0,{k:1.06,raya:false});[-.36,-.12,.12,.36].forEach(x=>m.caja(.06,.36,.02,os,x,.16,.36,S));m.caja(1.08,.07,.8,os,0,.56,0,{r:.05,...R0});m.caja(.94,.012,.66,"#2A0E0E",0,.63,0,S)}));
  const ab=tapa(b,g,.64,-.39,1.85,m=>{m.caja(1.08,.06,.8,c,0,0,.39,{r:.05,...R0});m.caja(.7,.03,.46,os,0,.06,.39,{r:.04,...S});m.caja(.3,.05,.06,PL,0,.01,.8,R0)});rombo(b,g,-.24,.36,.385,.26,"Pb");qr(b,g,.24,.36,.385,.2,.05);
  const F=[[-.26,.02],[.26,-.06]].map(([x,z],i)=>{const f=t.pon(o.carbat(),x,.4,z,{s:.21,ry:.1-i*.25});g.add(f);return f});
  return{g,abre:ab,nivel:q=>F.forEach((e,i)=>{e.visible=q>.04+i*.45;e.position.y=.34+.24*q}),boca:[0,.64,0]}},
 ler160113(b,c){const{K,h}=b,os=K.osc(c,.72),g=new b.L.Group();
  g.add(O3m(b,m=>{m.caja(.94,.13,.7,A,0,0,0,{r:.07,...R0});m.caja(.84,.012,.6,TI,0,.13,0,{r:.05,...S});m.perfil([[-.34,.13],[.34,.13],[.34,.76],[.12,.98],[-.34,.98]],.42,c,0,0,0,R0);m.en({x:-.08,y:.98},q=>{[-.16,.12].forEach(x=>q.caja(.07,.12,.12,os,x,0,0,R0));q.caja(.36,.07,.12,os,-.02,.11,0,R0)});h.di(m,.19,.03,BL,-.04,.52,.215,S);h.di(m,.12,.04,TI,-.04,.52,.215,S);h.di(m,.07,.05,PL,-.04,.52,.215,S)}));
  const f=new b.L.Group();f.position.set(.245,.885,0);f.rotation.z=-.78;f.add(O3m(b,m=>{m.cil(.085,.09,TI,0,0,0,{n:14,...R0})}));g.add(f);const ni=visor(b,g,.24,.22,.212,.06,.42,O2);
  return{g,abre:v=>{f.position.set(.245+.16*v,.885+.2*v,0);f.rotation.z=-.78-.7*v},nivel:ni,boca:[.24,.95,0]}},
 ler160114(b,c){const{K,h}=b,os=K.osc(c,.72),g=new b.L.Group();
  g.add(O3m(b,m=>{[-.26,.26].forEach(x=>[-.2,.2].forEach(z=>m.caja(.08,.24,.08,"#A0713D",x,0,z,R0)));m.caja(.72,.07,.6,"#C9995E",0,.24,0,R0);m.cil(.31,.44,c,0,.31,0,{n:26,...R0});m.cil(.31,.16,c,0,.75,0,{n:26,k:.42,...R0});m.cil(.13,.08,os,0,.91,0,{n:18,...R0});[.36,.68].forEach(y=>m.cil(.325,.03,os,0,y,0,{n:26,...S}));h.di(m,.05,.12,PL,.17,.4,.32,{n:12});m.caja(.04,.12,.04,R,.17,.42,.39,R0);
   for(let i=0;i<3;i++){const a=i*Math.PI/3;h.ba(m,-.04-.1*Math.cos(a),.56-.1*Math.sin(a),-.04+.1*Math.cos(a),.56+.1*Math.sin(a),.03,.02,BL,.315,S)}}));
  const f=new b.L.Group();f.position.y=.99;f.add(O3m(b,m=>m.cil(.15,.08,TI,0,0,0,{n:18,...R0})));g.add(f);const ni=visor(b,g,-.19,.4,.27,.05,.28,"#8FE3EC");
  return{g,abre:v=>{f.position.set(.2*v,.99+.24*v,0);f.rotation.z=-.6*v},nivel:ni,boca:[0,1.02,0]}},
 ler150202(b,c){const{K,h}=b,g=new b.L.Group();
  g.add(O3m(b,m=>{m.cil(.36,.07,ME,0,0,0,{n:26,...R0});m.cil(.33,.72,c,0,.07,0,{n:26,k:1.07,...R0});[.14,.68].forEach(y=>m.cil(.352,.04,PL,0,y,0,{n:26,k:1.01,...S}));m.cil(.33,.012,"#33182A",0,.8,0,{n:26,...S});m.caja(.24,.04,.2,PL,0,.03,.42,{r:.03,...R0});m.caja(.05,.72,.05,ME,0,.08,-.38,R0)}));
  const ab=tapa(b,g,.81,-.37,1.5,m=>{m.cil(.385,.06,PL,0,0,.37,{n:26,...R0});m.cil(.36,.15,PL,0,.06,.37,{n:26,k:.25,...R0})});rombo(b,g,0,.5,.352,.27,"!");
  return{g,abre:ab,boca:[0,.82,0],sube:.6}},
 ler150110(b,c){const{h,t,L,K}=b,g=new L.Group();
  g.add(O3m(b,m=>{ruedas(m,[-.27,.27],[-.22,.22],.06);m.caja(.76,.05,.62,ME,0,.12,0,{r:.05,...R0});m.cil(.25,.74,"#F4C3B2",0,.17,0,{n:9,k:1.3,...R0});m.cil(.31,.012,"#5A2314",0,.92,0,{n:22,...S});[-1,1].forEach(s=>m.cil(.03,.86,G,s*.39,.14,-.1,{n:8,...R0}))}),t.pon(h.aro(.35,.035,c,.024),0,.94,0,{rx:RX}));
  const ab=tapa(b,g,.98,-.36,1.8,m=>{m.cil(.39,.05,c,0,0,.36,{n:26,...R0});m.cil(.34,.05,K.osc(c,.82),0,.05,.36,{n:26,k:.8,...R0})});rombo(b,g,0,.56,.335,.28,"!");
  return{g,abre:ab,boca:[0,.96,0],sube:.6}},
 ler140603(b,c){const{h,t,L,K}=b,os=K.osc(c,.7),g=new L.Group();
  g.add(O3m(b,m=>{m.cil(.4,.05,TI,0,0,0,{n:28,...R0});m.cil(.38,.46,c,0,.05,0,{n:28,...R0});m.cil(.385,.13,A,0,.2,0,{n:28,...S});m.cil(.38,.26,c,0,.51,0,{n:28,k:.38,...R0});m.cil(.11,.12,os,0,.77,0,{n:16,...R0})}),t.pon(h.aro(.24,.032,ME,.024),0,.82,0,{ry:0}));
  const f=new L.Group();f.position.set(0,.9,0);f.add(O3m(b,m=>{m.cil(.13,.07,PL,0,0,0,{n:16,...R0});m.caja(.3,.045,.09,R,.14,.03,0,R0)}));g.add(f);rombo(b,g,0,.27,.41,.28,"!");const ni=visor(b,g,.24,.14,.31,.05,.3,"#C9B3EA");
  return{g,abre:v=>{f.rotation.z=.9*v;f.position.y=.9+.1*v},nivel:ni,boca:[0,.92,0]}},
 ler080111(b,c){const{L,K}=b,g=new L.Group(),lata=(k,x,y,z)=>{const f=O3m(b,m=>{m.cil(.155,.27,PL,0,0,0,{n:20,...R0});m.cil(.162,.13,k,0,.07,0,{n:20,...S});m.cil(.165,.03,"#A9B2AC",0,.26,0,{n:20,...R0});m.caja(.05,.13,.02,k,.05,.15,.155,S)},.025);f.position.set(x,y,z);g.add(f);return f};
  g.add(O3m(b,m=>{m.caja(1.06,.12,.8,c,0,0,0,{r:.06,...R0});m.caja(.96,.012,.7,TI,0,.12,0,{r:.05,...S})}));
  const F=[lata(R,-.33,.13,.1),lata(A,0,.13,.14),lata("#3E7CB1",.33,.13,.1),lata(V,-.17,.44,.1),lata(O2,.17,.44,.1),lata("#8A4F9E",0,.75,.1)];
  const br=O3m(b,m=>{m.caja(.2,.05,.06,"#C9995E",-.2,0,0,R0);m.caja(.14,.07,.08,PL,-.03,-.01,0,R0);m.caja(.16,.09,.08,R,.12,-.02,0,R0)},.02);br.position.set(.1,.43,.32);br.rotation.y=.4;g.add(br);
  return{g,abre:v=>{br.rotation.x=0;br.position.y=(br.b||.43)+.12*v},nivel:q=>{const n=2+Math.round(q*4);F.forEach((e,i)=>e.visible=i<n);br.b=n<4?.43:n<6?.43:.43;br.position.y=br.b},boca:[0,.9,.1]}},
 ler120109(b,c){const{L,K}=b,g=new L.Group(),AL="#C3CCD0",ca=(w,h,d)=>new L.BoxGeometry(w,h,d),v=vidriera(b,ca(.84,.74,.68),ca(.88,.78,.72),"#EEF5F2",.32);v.position.y=.52;
  const li=O3m(b,m=>m.caja(.82,.7,.66,c,0,0,0,{...S,arriba:K.osc(c,1.0)}),0);li.position.y=.16;
  g.add(O3m(b,m=>{[-.36,0,.36].forEach(x=>m.caja(.14,.09,.74,"#A0713D",x,0,0,R0));m.caja(.98,.05,.8,"#C9995E",0,.09,0,R0)}),v,li,O3m(b,m=>{[-.46,.46].forEach(x=>[-.38,.38].forEach(z=>m.caja(.045,.8,.045,AL,x,.14,z,{...R0,t:.018})));[.3,.56,.9].forEach(y=>{[-.38,.38].forEach(z=>m.caja(.92,.04,.03,AL,0,y,z,{...R0,t:.014}));[-.46,.46].forEach(x=>m.caja(.03,.04,.76,AL,x,y,0,{...R0,t:.014}))});[-.23,0,.23].forEach(x=>m.caja(.03,.76,.03,AL,x,.16,.38,{...R0,t:.014}))},.018),O3m(b,m=>{m.caja(.16,.12,.1,TI,0,.17,.4,R0)}));
  const f=new L.Group();f.position.y=.93;f.add(O3m(b,m=>{m.cil(.17,.07,R,0,0,0,{n:20,...R0});m.cil(.06,.05,TI,0,.07,0,{n:12,...R0})}));g.add(f);qr(b,g,.115,.7,.402,.2);
  return{g,abre:v=>{f.position.set(.2*v,.93+.28*v,0);f.rotation.z=-.6*v},nivel:q=>{li.visible=q>.01;li.scale.y=Math.max(.02,q)},boca:[0,.95,0]}},
 ler160504(b,c){const{L,h,t,o,K}=b,g=new L.Group();
  g.add(O3m(b,m=>{ruedas(m,[-.24,.24],[-.2,.2],.06);m.cil(.41,.07,c,0,.12,0,{n:26,...R0});for(let i=0;i<18;i++){const a=i*Math.PI/9;m.cil(.012,.68,"#8E9AA3",Math.cos(a)*.375,.19,Math.sin(a)*.375,{n:5,...S})}}),t.pon(h.aro(.38,.03,c,.02),0,.5,0,{rx:RX}),t.pon(h.aro(.39,.035,c,.024),0,.87,0,{rx:RX}));
  const ab=tapa(b,g,.9,-.39,1.7,m=>{m.cil(.41,.04,c,0,0,.39,{n:26,...R0});m.cil(.36,.1,K.osc(c,.8),0,.04,.39,{n:26,k:.55,...R0});m.cil(.05,.05,PL,0,.14,.39,{n:10,...R0})});rombo(b,g,0,.5,.42,.28,"!");
  const F=[[-.16,.0,0],[.16,-.06,1],[0,.17,2],[.02,-.2,3]].map(([x,z,i])=>{const f=t.pon(o.spray(),x-.03,.19,z,{s:.27,ry:i*.8});g.add(f);return f});
  return{g,abre:ab,nivel:q=>F.forEach((e,i)=>e.visible=q>(i+.15)/4),boca:[0,.9,0]}},
 ler080312(b,c){const{h,t,L,K}=b,g=new L.Group();
  g.add(O3m(b,m=>{m.cil(.38,.05,ME,0,.09,0,{n:26,...R0});ruedas(m,[-.24,.24],[-.18,.18],.05);m.cil(.31,.6,c,0,.14,0,{n:26,k:1.17,...R0});m.cil(.385,.06,PL,0,.72,0,{n:26,...R0});m.cil(.32,.012,"#0E1726",0,.78,0,{n:26,...S});["#1D9AD6","#D6337F","#F2C21F","#16181A"].forEach((k,i)=>m.en({ry:(i-1.5)*.27},q=>q.en({y:.26,z:.337,rx:.088},w=>w.caja(.09,.34,.02,k,0,0,0,{...R0,t:.014}))))}),t.pon(h.aro(.36,.022,ME,.018),0,.66,0,{rx:.55}));
  const f=new L.Group();f.position.y=.79;f.add(O3m(b,m=>{m.cil(.39,.05,PL,0,0,0,{n:26,...R0});m.cil(.3,.03,K.osc(PL,.85),0,.05,0,{n:26,...S})}));g.add(f);
  return{g,abre:v=>{f.position.set(.28*v,.79+.32*v,-.04*v);f.rotation.z=-.62*v},boca:[0,.8,0],sube:.45}}
 };delete C.resto_;
 /* un código LER que no está aquí: si es peligroso, un bidón con su rombo; si no, el contenedor de ruedas */
 C._peligro=(b,c)=>{const{K}=b,os=K.osc(c,.74),g=new b.L.Group();g.add(O3m(b,m=>{m.cil(.36,.84,c,0,0,0,{n:26,...R0});[.02,.28,.56,.8].forEach(y=>m.cil(.38,.05,os,0,y,0,{n:26,...R0}));m.cil(.33,.012,TI,0,.85,0,{n:26,...S})}));const ab=tapa(b,g,.86,-.36,1.8,m=>m.cil(.39,.06,os,0,0,.36,{n:26,...R0}));rombo(b,g,0,.46,.385,.32,"!");return{g,abre:ab,boca:[0,.86,0],sube:.6}};
 return C})();

/* El contenedor de un tipo, listo para usar. peligro: si el código lleva asterisco */
function contenedor3(L,tipo,color,{peligro=false,objeto=null}={}){const b=B3(L),f=CONT3[tipo]||(peligro?CONT3._peligro:CONT3.resto),x=f(b,color),g=x.g,q=objeto||CO3[tipo]||"recycle";
 g.boca=x.boca;g.abre=x.abre;g.tipo=tipo;
 /* los que no traen su propio nivel: asoma un montón de lo suyo */
 if(x.nivel)g.nivel=x.nivel;else{const F=[],n=x.n||3,r=x.r??.15,e=(x.es||1)*.36,[bx,by,bz]=x.boca,mo=new L.Group(),ob=trozo3(b,q);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.6,o=ob();o.scale.setScalar(e*(i%2?.92:1));o.position.set(Math.cos(a)*r,(i%2)*.03,Math.sin(a)*r*.7);o.rotation.set(.25*Math.sin(a*2),(x.ry||0)+i*1.9,.3*Math.cos(a));mo.add(o);F.push(o)}
  mo.position.set(bx,by,bz);g.add(mo);g.nivel=v=>{mo.visible=v>.01;mo.position.y=by-(x.sube||.5)*(1-v)*.36-.07;F.forEach((o,i)=>o.visible=v>i/n*.8)}}
 /* todo lo que se mueve cambia en alguna de estas posturas; lo demás se funde */
 const pon=(a,n)=>()=>{g.abre(a);g.nivel(n)};funde3(L,g,[pon(0,0),pon(.3,.2),pon(.6,.4),pon(1,.6),pon(1,.8),pon(1,1)]);g.nivel(0);g.abre(0);return g}
/* Copias para escenas con muchos: comparten las mallas y se abren igual. Van vacías */
const copia3=(()=>{const M=new Map();return(L,tipo,color,o)=>{const k=tipo+color;let m=M.get(k);
 if(!m){const g=contenedor3(L,tipo,color,o),A=[];g.nivel(0);g.traverse(q=>A.push(q));A.forEach(q=>{if(!q.visible&&q.parent)q.parent.remove(q)});const T=[];g.traverse(q=>T.push(q));
  const f=v=>{g.abre(v);return T.map(q=>{q.updateMatrix();return q.matrix.elements.join()+q.visible})},a=f(0),b=f(.5),c=f(1);g.abre(0);M.set(k,m={g,T,mv:T.map((q,i)=>i).filter(i=>i&&T[i].matrixAutoUpdate&&(a[i]!==b[i]||a[i]!==c[i]))})}
 const c=m.g.clone(),B=[];c.traverse(q=>B.push(q));c.boca=m.g.boca;c.tipo=tipo;let va=0;c.abre=v=>{if(v===va)return;va=v;m.g.abre(v);m.mv.forEach(i=>{const x=m.T[i],y=B[i];y.position.copy(x.position);y.quaternion.copy(x.quaternion);y.scale.copy(x.scale);y.visible=x.visible})};return c}})();
/* Un objeto suelto de tamaño 1 (lo más grande de su caja), apoyado en el centro. Devuelve una función que da copias que comparten la malla */
const trozo3=(()=>{const M=new Map();return(b,k)=>{let f=M.get(k);if(!f){const{L,o}=b,g=o[k](),B=new L.Box3().setFromObject(g),c=B.getCenter(new L.Vector3()),s=B.getSize(new L.Vector3()),e=1/Math.max(s.x,s.y,s.z),d=new L.Group();g.position.x-=c.x;g.position.y-=B.min.y;g.position.z-=c.z;const w=new L.Group();w.add(g);w.scale.setScalar(e);d.add(w);funde3(L,d,[()=>{}]);f=()=>d.clone();M.set(k,f)}return f}})();
