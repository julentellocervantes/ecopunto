/* Cómo se mueve cada objeto: uno por uno y según lo que es (la impresora imprime, la bombilla se enciende, el portátil se cierra).
   Lo usa scripts/objetos3d.js para dibujar las tiras de icons/3d/vida. Corre en el navegador, después de objetos.js.
   Cada función recibe a: a.g, el objeto entero (gira y salta desde el suelo); a.c, sus piezas; a.q, el momento, de 0 a 1.
   En 0 y en 1 tiene que estar como en el dibujo quieto: por eso todo se escribe con S, W y V, que valen 0 en los dos extremos. */
const PI2=Math.PI*2,paso=(q,a,b)=>{const x=Math.min(1,Math.max(0,(q-a)/(b-a)));return x*x*(3-2*x)};
function vive(t,k,ob,q){const{L,pon,h}=t,g=new L.Group(),p=new L.Group();p.add(ob);g.add(p);if(!VIDA[k])throw new Error("Sin movimiento propio: "+k);
 const a={g:p,ob,c:ob.children,q,t,h,S:Math.sin(Math.PI*q),W:n=>Math.sin(PI2*n*q),V:(x,y,z,w)=>paso(q,x,y)-paso(q,z,w),P:(x,y)=>paso(q,x,y),
  /* el trozo de tiempo de la pieza i de n, de 0 a 1, repartidas por turno */
  T:(i,n,s=.4)=>{const d=(1-s)/Math.max(1,n-1)*i;return Math.min(1,Math.max(0,(q-d)/s))},
  /* gira alrededor de un punto que no es el suelo */
  gira:(eje,an,y=1,x=0)=>{const f=new L.Group();p.remove(ob);f.position.set(x,y,0);f.rotation[eje]=an;ob.position.x-=x;ob.position.y-=y;f.add(ob);p.add(f)},
  mas:(o,x,y,z,s=1,r={})=>{if(s<=.02)return;pon(o,x,y,z,{...r,s});p.add(o)},fuera:(o,x,y,z,s=1,r={})=>{if(s<=.02)return;g.add(pon(o,x,y,z,{...r,s}))},
  bola:(c,r,b=.045)=>t.bola(r,c,b),placa:(w,al,c,f=.05,b=true)=>h.O(m=>h.pl(m,w,al,f,c,0,0,0,b?{}:h.S)),
  rayos:(x,y,z,r,s,c="#F2C21F",n=8)=>{if(s<=.05)return;g.add(pon(h.O(m=>{for(let i=0;i<n;i++){const w=i*PI2/n,u=Math.cos(w),v=Math.sin(w);h.ba(m,u*r,v*r,u*(r+.42*s),v*(r+.42*s),.12,.05,c,0)}}),x,y,z,{ry:.3}))},
  rayo:(x,y,z,s,r=0)=>{if(s<=.05)return;g.add(pon(h.O(m=>m.perfil([[.05,.6],[.32,.6],[.12,.12],[.34,.12],[-.14,-.6],[0,-.08],[-.22,-.08]],.1,"#F2C21F")),x,y,z,{s,rz:r}))}};
 VIDA[k](a);return g}
const VIDA={
 /* ---- residuos ---- */
 paper:a=>{const h=a.c.slice(-4);[0,1,2].forEach(i=>{h[i].position.y+=a.S*(.2+.28*i);h[i].rotation.y+=a.W(1)*.5*(i-1);h[i].rotation.z=a.W(2)*.22*(i===1?-1:1)});h[3].position.y+=a.S*.76},
 can:a=>{const u=a.V(0,.2,.25,.48),v=a.V(.45,.65,.72,.98);a.c[0].position.y+=u*.8;a.c[0].rotation.z=a.P(0,.48)*PI2;a.c[1].position.y+=v*.7;a.c[1].scale.y=1-.25*a.V(.2,.4,.45,.6)},
 bottle:a=>{a.g.rotation.z=.42*a.S*Math.cos(PI2*1.5*a.q);a.g.rotation.x=.42*a.S*Math.sin(PI2*1.5*a.q)},
 apple:a=>{const x=.46*a.W(1);a.g.position.x=x;a.gira("z",-x/.5,.62)},
 battery:a=>{[0,1,2].forEach(i=>{const s=a.V(.08+i*.17,.2+i*.17,.78,.95);a.mas(a.placa(.5,.18,"#4DB57B",.05),0,.18+i*.24,.52,s)});a.g.scale.set(1+.05*a.W(3)*a.S,1+.1*a.V(.5,.62,.75,.95),1);a.rayo(-.95,1.2,.3,a.V(.5,.6,.72,.85),.2);a.rayo(.95,1.2,.3,a.V(.56,.66,.78,.9),-.2)},
 laptop:a=>{const p=a.c[a.c.length-1];p.rotation.x=-.2+1.72*a.V(.04,.38,.55,.92);a.g.position.y=.12*a.V(.36,.42,.44,.52)},
 printer:a=>{const s=a.V(.1,.62,.8,.99);a.mas(a.h.O(m=>{m.caja(1.2,.05,1.0,"#FBFAF4",0,0,0,a.h.R0);[0,1,2].forEach(i=>m.caja([.8,.9,.5][i],.02,.07,i?"#8FB4E0":"#1F5FAF",0,.05,-.2+i*.22,a.h.S))}),0,.29,.55+.75*s,a.q>.04&&a.q<.98?1:0);a.c[a.c.length-1].position.y-=.55*s;a.g.position.x=.035*a.W(9)*a.S},
 bulb:a=>{const s=a.V(.12,.25,.75,.95)*(a.q>.32&&a.q<.4?.2:1);a.rayos(0,1.35,0,.95,s);a.g.rotation.z=.1*a.W(1);a.g.scale.setScalar(1+.08*s)},
 flask:a=>{[["#F2B8D2",.16,-.1],["#A8326A",.12,.14],["#F2B8D2",.1,-.02],["#E8D3E0",.14,.08]].forEach(([c,r,x],i)=>{const u=a.T(i,4,.5);a.mas(a.bola(c,r),x+.12*Math.sin(u*9),1.6+u*.95,0,Math.sin(Math.PI*u))});a.g.rotation.z=.13*a.W(2)},
 trash:a=>{const w=a.W(2)*a.S;a.g.scale.set(1+.16*w,1-.2*w,1+.16*w);a.g.rotation.z=.12*a.W(1)},
 bolt:a=>{a.c[0].rotation.y=-PI2*a.P(0,1);a.c[0].position.y=.5*a.S;const n=a.c[1];n.rotation.y=PI2*2*a.P(0,1);n.position.set(.62-.97*a.V(.1,.35,.65,.9),.12*a.S,.5-.5*a.V(.1,.35,.65,.9))},
 wood:a=>{const y=a.V(0,.4,.48,.62);a.g.position.y=.75*y;a.g.rotation.x=-.3*y;[-1,1].forEach(d=>a.fuera(a.bola("#E2CDA8",.17),d*(1+.5*a.P(.6,1)),.12,.5,a.V(.6,.7,.78,1)))},
 oil:a=>{const v=a.V(.02,.3,.7,.97);a.gira("z",1.15*v,1,-.3);[0,1,2].forEach(i=>{const u=Math.min(1,Math.max(0,(a.q-.28-i*.12)/.3));a.fuera(a.bola("#E07A1F",.17-.02*i),-1.35,1.45-1.5*u*u,.1,u>0&&u<1?1:0)})},
 shirt:a=>{const v=a.V(.1,.38,.55,.88);a.g.scale.y=1-.55*v;a.g.rotation.y=.9*a.W(1)*a.S;a.g.scale.x=1-.25*a.V(.3,.45,.5,.75)},
 chair:a=>{const v=Math.abs(a.W(1));a.gira("x",-.42*v,0);a.g.position.z=.1*a.W(1)},
 meat:a=>{a.gira("x",PI2*a.P(0,1),.95);[0,1,2].forEach(i=>{const u=a.T(i,3,.55);a.fuera(a.bola("#E9EEF0",.13),-.2+i*.3,1.75+.6*u,0,.9*Math.sin(Math.PI*u))})},
 tyre:a=>{const x=.8*a.W(1);a.g.position.x=x;a.gira("z",-x*1.9,1);a.g.position.y=.16*Math.abs(a.W(2))},
 syringe:a=>{a.g.position.y=.25*a.V(0,.3,.38,.5);a.g.scale.y=1-.12*a.V(.38,.5,.6,.8);[0,1,2].forEach(i=>{const u=Math.min(1,Math.max(0,(a.q-.42-i*.1)/.32));a.fuera(a.bola("#2F9F8B",.12),-.12-.45*u,-.12-.5*u*u+.25*u,.2,u>0&&u<1?1:0)})},
 brick:a=>{const v=a.P(.05,.4),f=a.V(.05,.12,.75,.95);a.fuera(a.h.O(m=>m.caja(.94,.4,.76,"#D07A52",0,0,0)),.05+1.1*a.P(.72,.95),2.25-.82*v-.5*a.P(.76,.98),0,f,{rz:-.9*a.P(.72,.95)});a.g.scale.y=1-.12*a.V(.38,.44,.46,.58)},
 drum:a=>{const s=.24*a.S;a.g.rotation.z=s*Math.cos(PI2*3*a.q);a.g.rotation.x=s*Math.sin(PI2*3*a.q);a.g.rotation.y=PI2*a.P(0,1)},
 filter:a=>{a.g.rotation.y=PI2*1*a.P(0,.95);a.g.position.y=.55*a.V(0,.42,.55,.95);const u=a.P(.45,.7);a.fuera(a.bola("#16181A",.15,.03),0,.5-.42*u,.55,a.V(.4,.48,.62,.74))},
 carbat:a=>{[0,1,2].forEach(i=>a.rayo(-.36+i*.36,1.95,0,.8*a.V(.1+i*.12,.16+i*.12,.5+i*.12,.6+i*.12)*(Math.floor(a.q*24)%2?1:.55),1.2*(i-1)));a.g.position.x=.04*a.W(8)*a.S},
 brake:a=>{const x=a.q<.35?-1.0*a.P(0,.35):-1.0*(1-a.P(.35,.62));a.g.position.x=x;a.gira("z",.25*a.V(0,.15,.3,.4)-.42*a.V(.5,.63,.68,.9),0);[0,1].forEach(i=>a.fuera(a.bola("#D9DDD8",.16),-.75-.3*i,.14,.35,a.V(.55,.65+.05*i,.75,.98)))},
 cool:a=>{a.g.position.x=.05*a.W(10)*a.S;[[-.95,0],[.95,.15],[-.7,.35],[.75,.5]].forEach(([x,d])=>{const u=Math.min(1,Math.max(0,(a.q-d)/.5));a.fuera(a.h.O(m=>[0,1,2].forEach(i=>{const w=i*Math.PI/3;h3(a,m,w)})),x,2.1-1.7*u,.4,Math.sin(Math.PI*u),{rz:u*2})})},
 rag:a=>{a.g.position.x=.62*a.W(2)*a.S;a.g.rotation.z=-.2*Math.cos(PI2*2*a.q)*a.S;a.g.scale.y=1-.22*a.S;a.rayos(.95,.95,.4,.1,a.V(.6,.7,.8,.95),"#FBFAF4",4)},
 bucket:a=>{a.c[1].rotation.x=.35+1.7*a.V(.05,.3,.6,.9);[[-.35,.2],[.05,.32],[.4,.44]].forEach(([x,d])=>{const u=Math.min(1,Math.max(0,(a.q-d)/.42));a.mas(a.bola("#C7502E",.17),x,1.3+1.0*Math.sin(Math.PI*u),0,u>0&&u<1?1:0)});a.g.scale.y=1-.08*a.V(.15,.22,.25,.35)},
 solvent:a=>{[0,1,2].forEach(i=>{const u=a.T(i,3,.6);a.mas(a.bola("#C9B3EA",.17+.05*u),.22*Math.sin(u*7+i),1.95+u*.8,0,Math.sin(Math.PI*u))});a.c[1].scale.setScalar(1+.35*Math.abs(a.W(1.5))*a.S);a.g.rotation.y=.35*a.W(1)},
 brush:a=>{const x=a.W(1);a.g.position.x=.55*x;a.g.rotation.z=-.22*x;a.fuera(a.h.O(m=>h2(a,m,1.7*a.V(.1,.35,.8,.98))),0,-1.55,.35,a.V(.08,.2,.8,.98))},
 drop:a=>{const y=a.V(0,.3,.34,.5),s=a.V(.48,.56,.6,.78);a.g.position.y=.7*y;a.g.scale.set(1+.4*s,1-.45*s,1+.4*s);[-1,1].forEach(d=>[0,1].forEach(i=>{const u=a.P(.5,.92);a.fuera(a.bola("#2F9F8B",.13),d*(.6+.55*u),.2+(.8+.4*i)*Math.sin(Math.PI*u)*.7,.1*i,a.V(.5,.56,.82,.93))}))},
 spray:a=>{const s=a.V(0,.04,.3,.36);a.g.position.y=.3*Math.sin(PI2*7*a.q)*s;for(let i=0;i<7;i++){const u=((a.q*3+i/7)%1),v=a.V(.4,.48,.82,.95);a.fuera(a.bola(i%2?"#F2B8C4":"#C4405C",.09+.09*u,.03),.4+1.0*u,1.72+(i%3-1)*.4*u,0,v)}},
 ink:a=>{a.g.rotation.y=PI2*a.P(0,1);a.g.rotation.z=.16*a.W(1);[0,1,2,3].forEach(i=>{const w=i*PI2/4+a.q*5;a.fuera(a.bola("#1F5FAF",.13),.85*Math.cos(w)*a.S,1.05+.55*a.S,.85*Math.sin(w)*a.S,a.V(.2,.35,.65,.85))})},
 /* ---- envases y más residuos ---- */
 box:a=>{[["#2B8150",-.45,.05],["#F2C21F",.1,.18],["#1F5FAF",.5,.31]].forEach(([c,x,d],i)=>{const u=Math.min(1,Math.max(0,(a.q-d)/.55));const o=i===1?a.h.O(m=>m.caja(.4,.4,.4,c,0,-.2,0)):a.bola(c,.24);a.mas(o,x*(1+.4*u),1.0+1.15*Math.sin(Math.PI*u),0,u>0&&u<1?Math.min(1,4*Math.sin(Math.PI*u)):0,{rz:u*4})});a.g.scale.y=1-.13*a.V(.0,.08,.1,.2)},
 barcode:a=>{const y=.3+.65*Math.abs(a.W(1));a.mas(a.placa(1.5,.09,"#E2402F",.05,false),0,y,.47,a.V(0,.08,.9,1));a.g.scale.setScalar(1+.12*a.V(.8,.88,.9,1))},
 pill:a=>{a.c[0].rotation.z=.7+PI2*a.P(0,.8);a.c[0].position.y=.8+.55*a.V(0,.35,.45,.8);a.c[1].position.x=.75-.4*a.W(1);a.c[1].rotation.y=PI2*a.P(0,1)},
 mirror:a=>{a.g.rotation.y=.75*a.W(1);a.mas(a.placa(.16,.9,"#FFFFFF",.02,false),-.55+1.1*a.P(.2,.75),1.25,.12,a.V(.2,.35,.6,.75),{rz:-.75});a.rayos(.6,1.95,.2,.08,a.V(.62,.72,.82,.96),"#FBFAF4",4)},
 cup:a=>{const s=a.V(.05,.2,.25,.4)+a.V(.45,.6,.68,.9);a.g.scale.set(1-.12*s,1-.16*s,1-.12*s);a.g.rotation.z=-.14*s},
 glass:a=>{const v=a.V(.05,.38,.42,.75);a.gira("z",-.45*v,0);a.rayos(1.0,1.55,.2,.12,a.V(.36,.44,.52,.68),"#F2C21F",6)},
 jar:a=>{a.g.rotation.y=.55*a.W(3)*a.S;a.g.position.y=.35*a.V(.62,.76,.8,.95)},
 recycle:a=>{a.gira("z",-PI2*a.P(0,1),1)},
 /* ---- aparatos ---- */
 desktop:a=>{a.c[0].rotation.y=.6*a.V(.05,.25,.5,.7);a.c[1].position.y=.4*a.V(.25,.38,.42,.55);a.c[0].position.y=.3*a.V(.62,.75,.8,.95)},
 phone:a=>{a.gira("z",.13*a.W(8)*a.S,1);a.mas(a.bola("#D6402F",.26),.5,1.95,.12,a.V(.1,.25,.8,.97));[-1,1].forEach(d=>a.fuera(a.h.O(m=>h1(a,m,d)),d*.85,1,0,a.V(.15,.3,.75,.92)))},
 tablet:a=>a.gira("z",Math.PI/2*a.V(.05,.38,.6,.95),1),
 disk:a=>{const s=a.V(0,.06,.94,1)?1:0;if(s){a.mas(a.h.O(m=>{a.h.di(m,.52,.05,"#22282C",0,0,0,a.h.S);[0,1].forEach(i=>{const w=i*Math.PI;a.h.ba(m,.18*Math.cos(w),.18*Math.sin(w),.46*Math.cos(w),.46*Math.sin(w),.1,.03,"#8E9AA3",.03,a.h.S)});a.h.di(m,.17,.06,"#C9CFC7",0,0,.03,a.h.S)}),0,1.12,.2,1,{rz:-PI2*2*a.q});a.mas(a.h.O(m=>a.h.ba(m,0,0,-.3,.6,.13,.05,"#C23A2C",0)),.42,.4,.27,1,{rz:.42*Math.abs(a.W(2))})}},
 server:a=>{[0,1,2].forEach(i=>{const v=a.V(.05+i*.17,.2+i*.17,.38+i*.17,.55+i*.17);a.mas(a.h.O(m=>{m.caja(1.6,.46,1.1,"#4A555C",0,0,0,{r:.05,n:2});for(let k=0;k<4;k++)a.h.pl(m,.2,.26,.03,"#7CE3A1",-.6+k*.26,.23,.56,a.h.S)}),0,1.28-i*.62,.05+.62*v,v>.03?1:0)})},
 gamepad:a=>{a.gira("z",.28*a.W(2)*a.S,.8);[[.5,1.14,"#F2C21F"],[.66,.98,"#C23A2C"],[.34,.98,"#7CE3A1"],[.5,.82,"#8FD3FF"]].forEach(([x,y,c],i)=>{const u=a.T(i,4,.45);a.fuera(a.bola(c,.14),x+(x-.5)*2.4*u,y+.75*u,.3+.3*u,Math.sin(Math.PI*u))})},
 watch:a=>{const b=a.V(.05,.13,.15,.27)+a.V(.27,.35,.38,.55);a.g.scale.setScalar(1+.17*b);a.mas(a.h.O(m=>m.perfil([[0,-.26],[.28,.04],[.24,.22],[.1,.24],[0,.14],[-.1,.24],[-.24,.22],[-.28,.04]],.1,"#D6402F")),0,1.1,.3,a.V(.05,.13,.8,.95)*(1+.35*b))},
 camera:a=>{const f=a.V(.28,.36,.42,.62);a.g.position.z=-.35*f;a.g.rotation.x=-.14*f;a.rayos(0,.62,1.0,.5,f,"#FFF3B8",10);a.g.position.y=.12*a.V(.05,.15,.18,.28)},
 tv:a=>{const v=a.V(.06,.26,.55,.72);if(v>.03){a.mas(a.placa(1.94,1.14*v,"#0E1113",.03,false),0,1.07,.11,1);a.mas(a.placa(1.5*(1-a.P(.36,.5)),.08,"#FFFFFF",.03,false),0,1.07,.14,a.V(.18,.26,.4,.5))}a.g.position.y=.12*a.V(.7,.8,.84,.96)},
 router:a=>{[0,1,2].forEach(i=>{const u=(a.q*2+i/3)%1,s=a.V(0,.12,.85,1)*Math.sin(Math.PI*u);if(s>.08)a.fuera(a.h.O(m=>{const r=.3+.75*u;for(let k=-3;k<3;k++){const w=k*.2+Math.PI/2,z=w+.2;a.h.ba(m,Math.cos(w)*r,Math.sin(w)*r,Math.cos(z)*r,Math.sin(z)*r,.12*s+.03,.06,"#1F5FAF",0,a.h.S)}}),0,1.05,-.3)})},
 switch:a=>{["#D6402F","#F2C21F","#2B8150","#8A4F9E","#E07A1F"].forEach((c,i)=>{const v=a.V(.02+i*.09,.2+i*.09,.6+i*.05,.76+i*.05);a.mas(a.h.O(m=>{m.caja(.2,.2,.4,c,0,-.1,0);m.caja(.08,.08,.6,c,0,-.04,.4,a.h.R0)}),-.76+i*.32,.24,1.35-.6*v,v)})},
 projector:a=>{const v=a.V(.1,.3,.7,.95);if(v>.03){const x=new a.t.L.Mesh(new a.t.L.CylinderGeometry(.24+.62*v,.2,1.35*v,28,1,true),new a.t.L.MeshBasicMaterial({color:"#FFE680",transparent:true,opacity:.62,side:2}));x.rotation.x=Math.PI/2;x.position.set(-.36,.46,.78+.67*v);a.mas(x,-.36,.46,.78+.67*v,1,{rx:Math.PI/2})}a.g.rotation.y=.3*a.W(1)*a.S},
 monitor:a=>{const v=a.V(0,.06,.94,1)?1:0;if(v){a.mas(a.placa(1.82,1.12,"#10212F",.02,false),0,1.07,.1,1);for(let i=0;i<5;i++){const w=[1.0,1.5,.8,1.35,1.1][i]*a.P(.04+i*.17,.2+i*.17);if(w>.05)a.mas(a.placa(w,.1,i%2?"#FFFFFF":"#7CE3A1",.02,false),-.8+w/2,1.48-i*.2,.12,1)}}},
 keyboard:a=>{for(let c=0;c<8;c++){const u=Math.sin(Math.PI*Math.min(1,Math.max(0,(a.q-.04-c*.09)/.24)));if(u>.05)a.mas(a.h.O(m=>m.caja(.2,.1,.2,["#F2C21F","#2B8150","#1F5FAF","#D6402F"][c%4],0,0,0)),-.84+c*.24,.24+.42*u,-.28+(c%3)*.22,1)}a.c[1].position.z=.3-.4*a.W(1);a.c[1].position.x=1.36+.12*a.W(2)},
 plug:a=>{const v=a.V(.05,.3,.36,.7);a.g.position.y=-.3*v+.35*a.V(.3,.42,.46,.68);a.rayo(.3,2.1,.1,.8*a.V(.4,.48,.6,.74),.3);a.rayo(1.1,1.95,.1,.8*a.V(.44,.52,.64,.78),-.5);a.g.rotation.z=.12*a.W(3)*a.S},
 chip:a=>{for(let i=0;i<8;i++){const w=i*PI2/8,u=(a.q*2+(i%2)*.5)%1,s=a.V(0,.1,.88,1)*Math.sin(Math.PI*u);a.mas(a.bola(i%2?"#F2C21F":"#7CE3A1",.11,.03),Math.cos(w)*(.5+.45*u),.24+.15*u,Math.sin(w)*(.5+.45*u),s)}a.g.position.y=.08*Math.abs(a.W(2))},
 link:a=>{a.c[0].rotation.z=PI2*a.P(0,1);a.c[0].scale.setScalar(1+.18*a.S);a.c[1].scale.setScalar(1-.2*a.S);a.c[2].rotation.z=.4+.8*a.W(2)*a.S;a.c[2].position.y=.35+.3*a.S},
 /* ---- la empresa y su entorno ---- */
 cloche:a=>{const v=a.V(.04,.3,.62,.92);a.c[1].position.y+=.85*v;a.c[1].rotation.z=.32*v;a.c[2].position.y+=.85*v;a.c[2].visible=v<.02;[0,1].forEach(i=>{const u=a.T(i,2,.6);a.mas(a.bola("#D9DDD8",.14),-.25+i*.5,.55+.55*u,.1,.9*a.V(.28,.4,.55,.7))});a.mas(a.h.O(m=>{m.cil(.5,.2,"#B4483C",0,0,0,{n:20,k:.8});m.cil(.12,.12,"#2B8150",0,.2,0,{n:10})}),0,.15,0,a.V(.1,.2,.7,.82))},
 shop:a=>{const v=a.V(.05,.3,.6,.9);const f=new a.t.L.Group();f.add(a.t.pon(a.h.O(m=>a.h.pl(m,.45,.95,.05,"#4D6B87",.225,0,0)),0,0,0));a.mas(f,.355,.48,.6,v>.02?1:0,{ry:-1.5*v});a.mas(a.placa(.44,.94,"#FFD66B",.03,false),.58,.48,.58,v>.02?1:0);a.fuera(a.placa(.95,.34,"#F2C21F",.1),-.1,1.95+.12*a.W(2),.5,a.V(.2,.35,.7,.88))},
 works:a=>{[0,1,2].forEach(i=>{const u=a.T(i,3,.6);a.mas(a.bola("#B9C0C4",.17+.12*u),.72+.45*u*u,2.05+.75*u,-.42,Math.sin(Math.PI*u))});a.g.scale.y=1+.04*a.W(3)*a.S},
 office:a=>{for(let f=0;f<4;f++)for(let c=0;c<3;c++){const d=((f*3+c)*7%12)/12*.5;a.mas(a.placa(.23,.27,"#FFD66B",.03,false),-.64+c*.34,.55+f*.46,.55,a.V(.03+d,.07+d,.66+d*.5,.72+d*.5)>.3?1:0)}a.g.scale.y=1+.06*a.V(.1,.3,.4,.6)},
 care:a=>{const b=a.V(.04,.16,.18,.34)+a.V(.36,.48,.52,.75);a.mas(a.h.O(m=>{a.h.pl(m,.62,.2,.12,"#D6402F",0,0,0);a.h.pl(m,.2,.62,.12,"#D6402F",0,0,.01)}),0,.68,.62+.35*b,b>.02?1+.75*b:0)},
 school:a=>{const w=.5*a.W(2)*a.S;a.fuera(a.h.O(m=>{m.cil(.3,.34,"#F2C21F",0,-.4,0,{n:18,k:.55});m.cil(.07,.1,"#16181A",0,-.5,0,{n:10})}),0,2.15,.3,a.V(.05,.2,.8,.96),{rz:w});a.g.scale.y=1-.05*Math.abs(w)},
 car:a=>{a.g.position.x=.7*a.W(1);a.g.position.y=.07*Math.abs(a.W(4))*a.S;a.g.rotation.z=.09*Math.cos(PI2*a.q)*a.S;[0,1].forEach(i=>{const u=(a.q*2+i*.5)%1;a.fuera(a.bola("#D9DDD8",.14),-1.35-.35*u+.5*a.W(1),.35+.3*u,0,a.S*Math.sin(Math.PI*u))})},
 tree:a=>{a.g.rotation.z=.12*a.W(1);[1,2,3].forEach(i=>a.c[i].scale.setScalar(1+.1*Math.sin(PI2*2*a.q+i*2)*a.S));[0,1,2].forEach(i=>{const u=a.T(i,3,.55);a.fuera(a.bola(["#F2C21F","#E07A1F","#4DB57B"][i],.1,.03),-.7+i*.7+.18*Math.sin(u*8),1.0-.95*u,.6,Math.sin(Math.PI*u))})},
 sprout:a=>{[-.5,.05,.5].forEach((x,i)=>{const u=a.T(i,3,.45);a.fuera(a.h.O(m=>a.h.gota(m,0,0,0,.6,"#2E8FD8")),x,2.5-1.55*u*u,.35,u>0&&u<1?Math.min(1,5*(1-u)):0)});const s=a.V(.45,.65,.72,.95);a.g.scale.set(1-.06*s,1+.16*s,1-.06*s)},
 target:a=>{const v=a.P(.02,.28);a.fuera(a.h.O(m=>{m.en({rx:Math.PI/2},q=>{q.cil(.05,.95,"#6B4A2E",0,0,0,{n:8,raya:false});q.caja(.3,.3,.05,"#1F5FAF",0,.75,0,a.h.R0);q.caja(.05,.3,.3,"#1F5FAF",0,.75,0,a.h.R0)})}),-.28-.2*(1-v),.75+.3*(1-v),.15+1.5*(1-v),a.V(.02,.1,.82,.97),{ry:-.3});a.gira("x",-.2*a.V(.27,.33,.38,.55)+.1*a.V(.42,.5,.52,.66),0)},
 globe:a=>{a.gira("y",PI2*a.P(0,1),0)},
 lock:a=>{const v=a.V(.05,.25,.6,.85);a.c[0].position.y+=.42*v;a.c[0].rotation.y=.95*a.V(.2,.38,.48,.66);a.g.position.x=.06*a.W(6)*a.V(.8,.86,.92,1)},
 gear:a=>a.gira("z",-Math.PI/4*(a.P(0,.22)+a.P(.26,.48)+a.P(.52,.74)+a.P(.78,1)),1),
 tools:a=>{a.c[0].rotation.z=-.85+.7*a.W(2)*a.S;a.c[1].rotation.z=-.75-.45*a.W(1);a.c[1].position.y+=.25*a.S;a.rayos(.0,1.1,.5,.1,a.V(.4,.5,.6,.75),"#F2C21F",5)},
 search:a=>{a.g.position.x=.42*a.W(1);a.g.position.y=.42*(1-Math.cos(PI2*a.q))*.5;a.g.scale.setScalar(1+.14*a.V(.35,.5,.55,.75))},
 scale:a=>{a.c[a.c.length-1].position.y+=.8*a.V(0,.28,.32,.46);a.g.scale.y=1-.14*a.V(.44,.5,.53,.68)},
 award:a=>{a.gira("z",.42*a.W(2)*a.S,2);a.rayos(0,.72,-.2,.85,a.V(.3,.45,.65,.85),"#F2C21F",10)},
 m1:a=>{a.g.position.y=.55*a.V(0,.35,.5,.85);a.gira("y",PI2*a.P(.05,.85),0)},
 m2:a=>a.gira("z",.6*a.W(1),2),
 m3:a=>{const s=a.W(2)*a.S;a.g.position.y=.35*Math.abs(s);a.g.scale.set(1+.1*s,1-.1*s,1)},
 /* ---- los de la web ---- */
 "x-carpeta":a=>a.ob.abre(.62-.62*a.V(.04,.32,.5,.92)),
 "x-hoja":a=>{const v=a.V(.05,.35,.5,.9);a.c[0].position.x+=.75*v;a.c[0].rotation.z=-.1-.35*v;a.c[0].position.z=-.14+.4*a.V(.3,.4,.45,.6);a.c[1].position.x-=.35*v;a.c[1].rotation.z=.06+.2*v},
 "x-calendario":a=>{const v=a.P(.08,.85);if(a.q>.04&&a.q<.97){const f=new a.t.L.Group();f.add(a.t.pon(a.h.O(m=>{a.h.pl(m,1.92,1.42,.04,"#FBFAF4",0,-.71,0);for(let i=0;i<10;i++)a.h.pl(m,.24,.2,.05,"#F7E29A",-.68+i%5*.34,-.3-(i/5|0)*.33,.01,a.h.S)}),0,0,0));a.mas(f,0,1.48,.2,1-a.P(.72,.95),{rx:-2.7*v})}a.c[a.c.length-1].scale.setScalar(1+.3*a.V(.7,.82,.86,.98))},
 "x-escudo":a=>{const u=a.P(.02,.3),v=a.P(.3,.62);a.fuera(a.bola("#C23A2C",.22),1.3-1.0*u+1.2*v,1.4+.5*Math.sin(Math.PI*v),1.6-1.2*u+.7*v,a.V(.02,.1,.52,.64));a.g.position.z=-.35*a.V(.28,.34,.38,.6);a.gira("y",-.4*a.V(.28,.36,.45,.8),1)},
 "x-reloj":a=>{if(a.q>.03&&a.q<.98)a.mas(a.h.O(m=>{a.h.di(m,.34,.02,"#FBFAF4",0,0,0,a.h.S);const w=(an,l,c)=>a.h.ba(m,0,0,Math.sin(an)*l,Math.cos(an)*l,.06,.03,c,.02,a.h.S);w(PI2*a.P(0,1),.32,"#16181A");w(2.03+PI2/12*a.P(0,1)*0+PI2*a.P(0,1),.22,"#C23A2C")}),0,0,.155);a.g.rotation.z=.14*a.W(5)*a.V(.7,.8,.9,1)},
 "x-camion":a=>{a.ob.brazo(a.V(.12,.42,.55,.9));a.g.position.y=.05*Math.abs(a.W(5))*a.S;a.g.position.x=-.4*a.V(0,.14,.86,1)},
 "x-sobre":a=>{a.c[a.c.length-2].position.y+=.75*a.V(.06,.4,.6,.94);a.g.position.y=-.2*a.V(.06,.4,.6,.94)},
 "x-sello":a=>{const v=a.V(0,.3,.34,.46);a.g.scale.setScalar(1+.35*v-.14*a.V(.44,.5,.53,.7));a.gira("z",.5*v,0);a.rayos(0,0,-.1,.62,.5*a.V(.46,.54,.62,.85),"#F2C21F",9)},
 "x-bascula":a=>{const b=a.c[a.c.length-1];b.position.y+=.75*a.V(0,.25,.3,.44);b.rotation.z=.25*a.W(1)*a.V(0,.2,.28,.42);a.g.scale.y=1-.07*a.V(.42,.48,.52,.66)},
 "x-trofeo":a=>{[[-.84,.8],[-.28,1.15],[.28,1.6],[.84,2.1]].forEach(([x,y],i)=>{const u=a.P(.02+i*.14,.24+i*.14);a.mas(a.t.monton(1),x,y+.75*(1-u),0,a.V(.02+i*.14,.08+i*.14,.82,.96))})},
 "x-planta":a=>a.c.slice(-4).forEach((h,i)=>{const s=1-a.V(.02+i*.03,.16+i*.03,.3+i*.13,.52+i*.13);h.scale.setScalar(Math.max(.03,s*(1+.15*a.V(.45+i*.13,.52+i*.13,.54+i*.13,.6+i*.13))))}),
 "x-edificio":a=>{const s=a.V(.05,.25,.35,.55),r=a.V(.5,.68,.74,.96);a.g.scale.set(1-.07*s+.06*r,1+.14*s-.12*r,1);for(let f=0;f<3;f++)for(let c=0;c<4;c++)a.mas(a.placa(.38,.44,"#FFD66B",.03,false),-.93+c*.62,.45+f*.68,.54,a.V(.04+f*.12+c*.03,.08+f*.12+c*.03,.7+f*.08,.76+f*.08)>.3?1:0)},
 "x-plano":a=>a.c.slice(-3).forEach((b,i)=>{const u=a.T(i,3,.42);b.position.y+=.75*Math.sin(Math.PI*u);b.rotation.y+=PI2*paso(u,0,1)}),
 "x-qr":a=>{a.ob.abre(1.5-1.5*a.V(.5,.66,.74,.95));a.mas(a.placa(1.15,.08,"#4DE38A",.05,false),.35,.75+.45*Math.cos(PI2*a.q*1.5+0),1.08,a.V(.03,.12,.42,.52),{rz:-.08})},
 "x-campana":a=>{a.gira("z",.5*a.W(2)*a.S,1.6);a.c[1]&&(a.c[1].position.x=-.32*a.W(2)*a.S);a.c[2]&&a.c[2].scale.setScalar(1+.35*a.V(.2,.4,.6,.85))}
};
const h1=(a,m,d)=>[.0,.2].forEach((x,i)=>{for(let k=-1;k<1;k++){const w=k*.45,z=w+.45,r=.4+i*.25;a.h.ba(m,d*(Math.cos(w)*r-.3),Math.sin(w)*r,d*(Math.cos(z)*r-.3),Math.sin(z)*r,.08,.05,"#F2C21F",0)}});
const h2=(a,m,w)=>{if(w>.05)a.h.pl(m,w,.26,.05,"#3E7CB1",0,0,0,{r:.1})};
const h3=(a,m,w)=>a.h.ba(m,-.2*Math.cos(w),-.2*Math.sin(w),.2*Math.cos(w),.2*Math.sin(w),.08,.05,"#DFF6FA",0,{t:.03});

/* Los objetos grandes de la web: cada uno repite lo suyo en 24 dibujos, sin salto entre el último y el primero */
const GIROV={
 movil:(t,o,p,q)=>{const s=Math.sin(Math.PI*q),m=t.movil(true),b=t.cubo("#F2C21F",.9,"envases");m.leido&&m.leido(q>.35&&q<.9?1:0);p(m,-.55*Math.sin(PI2*q),1.05+.28*s,.55+.3*s,{ry:-.1+.3*Math.sin(PI2*q),rz:-.12*s});b.abre&&b.abre(.9-.75*(paso(q,.5,.62)-paso(q,.72,.86)));p(b,-.1,0,-.55,{s:1.25})},
 bascula:(t,o,p,q)=>p(vive(t,"x-bascula",t.bascula("312","#1F5FAF","papel"),q),0,0,0,{s:1.1}),
 trofeo:(t,o,p,q,g)=>{g.rotation.y+=PI2*q;p(t.trofeo(),0,0,0);p(t.monton(4),1.0,.1+.5*Math.max(0,Math.sin(PI2*2*q)),.62);p(t.monton(2),-1.0,.1+.5*Math.max(0,-Math.sin(PI2*2*q)),.62)},
 uno:(t,o,p,q)=>{const g=K3cubo(t,"vidrio","#2B8150"),s=Math.sin(Math.PI*q);g.abre(1-.12*Math.sin(PI2*3*q)*s);p(g,0,0,0);p(vive(t,"bottle",o.bottle(),q),-.04,.5+1.0*s,.02,{s:.4,ry:PI2*paso(q,.1,.9)})},
 tres:(t,o,p,q)=>[["#1F5FAF","papel"],["#F2C21F","envases"],["#7B4A26","organico"]].forEach(([c,k],i)=>{const a=(i/3+q)*PI2,b=t.cubo(c,.85,k);p(b,Math.sin(a)*.72,.32*Math.max(0,Math.sin(PI2*(q*3+i/3))),Math.cos(a)*.72,{ry:a})}),
 edificio:(t,o,p,q)=>{p(vive(t,"office",o.office(),q),0,0,0,{s:1.3});[["#2B8150","vidrio",.95,1.0],["#1F5FAF","papel",.2,1.1]].forEach(([c,k,x,z],i)=>{const b=t.cubo(c,.7,k);b.abre&&b.abre(.7-.6*Math.pow(Math.sin(Math.PI*(q+i*.5)),2));p(b,x,.3*Math.pow(Math.max(0,Math.sin(PI2*(q+i*.5))),2),z,{s:.6,ry:.2-.2*i})})},
 ciudad:(t,o,p,q)=>[["office",-.9,-.7,1.05],["shop",1.05,-.7,.8],["works",-.9,1.0,.8],["care",1.05,1.0,.8]].forEach(([k,x,z,s],i)=>p(vive(t,k,o[k](),(q+i*.25)%1),x,0,z,{s})),
 escudo:(t,o,p,q)=>p(vive(t,"x-escudo",t.escudo(),q),0,0,0),
 portatil:(t,o,p,q)=>{const m=t.portatil(),v=paso(q,.05,.35)-paso(q,.6,.92);m.children[m.children.length-1].rotation.x=-.2+1.7*v;p(m,0,0,0);p(vive(t,"lock",o.lock(),(q+.4)%1),1.25,0,.95,{s:.36,ry:-.2})},
 planta:(t,o,p,q)=>p(vive(t,"sprout",o.sprout(),q),0,0,0),
 bocadillo:(t,o,p,q)=>{const a=1-.55*Math.pow(Math.max(0,Math.sin(PI2*q)),2),b=1-.6*Math.pow(Math.max(0,-Math.sin(PI2*q)),2);p(t.bocadillo("#FBFAF4",2.2,1.2,[["#2B8150",1.7*a],["#1F5FAF",1.5*a],["#F2C21F",1.0*a]]),-.3,1.9+.12*Math.sin(PI2*q),-.2,{s:a,rz:.12*Math.sin(PI2*q)});p(t.bocadillo("#F2C21F",1.5,.78,[["#16181A",1.05],["#16181A",.7]],true),.7,.86-.12*Math.sin(PI2*q),.35,{s:b})},
 calendario:(t,o,p,q)=>p(vive(t,"x-calendario",t.calendario(),q),0,0,0)
};
