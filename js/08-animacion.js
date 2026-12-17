/* ---------- Fondo vivo: cada tema tiene su propio fondo animado ----------
   Manchas de color que se mueven despacio + un motivo propio (recortes, estrellas, hojas,
   burbujas, luces, destellos o confeti). Reacciona al dedo (los aparta), a los cambios
   de pantalla (ráfaga) y al guardar (sacudida). Datos de los temas: THX (generado). */
const THX=[["clarita","Clarita","Blanco y verde","#EEF2ED","#FFFFFF","#111412","#15803D","#DCE3DA",0,0,["#22C55E","#86EFAC","#B8C0BA","#4ADE80"],["#16A34A","#111412","#8E9692","#4ADE80","#C9CEC9"],"scraps"],["noche","Noche","Negro y verde neón","#0B0E0D","#151917","#EEF2EE","#4ADE80","#050606",1,1,["#22C55E","#0EA5E9","#14532D","#2DD4BF"],["#4ADE80","#A7F3D0","#5EEAD4","#FFFFFF"],"stars"],["planta","Planta nocturna","Negro con corrientes de colores","#07110D","#0E1915","#ECF7F0","#3CFFA0","#040A07",1,1,["#3CFFA0","#3E9BFF","#B48CFF","#FF8A3D"],["#3CFFA0","#FFD43B","#3E9BFF","#FF4F6E","#B48CFF"],"stars"],["bosque","Bosque","Verde pino y calabaza","#1C4631","#FBF8EF","#13261B","#B4530F","#143524",0,1,["#2F9E62","#E3A02B","#0F3B26","#6BCB8B"],["#E3A02B","#9BD77A","#F2C14E","#E07B39","#6BCB8B"],"leaves"],["oceano","Océano","Azul mar y coral","#D3E8F5","#FFFFFF","#0E2236","#1D64A6","#B6D4EA",0,0,["#38BDF8","#1F6FB2","#FB923C","#5EEAD4"],["#1F6FB2","#38BDF8","#0E7490","#FB923C"],"bubbles"],["atardecer","Atardecer","Melocotón, rosa y ciruela","#FCE4D6","#FFFBF7","#2B1230","#B93A0C","#F7C8B2",0,0,["#FB7185","#F59E0B","#C026D3","#FDBA74"],["#F97316","#E11D48","#A21CAF","#FBBF24"],"orbs"],["lavanda","Lavanda","Lila y menta","#ECE7FA","#FFFFFF","#1E1838","#6D28D9","#D9CFF5",0,0,["#A78BFA","#34D399","#F0ABFC","#C4B5FD"],["#8B5CF6","#10B981","#D946EF","#A78BFA"],"sparkles"],["lima","Lima","Grafito y lima","#161815","#22251F","#F3F6EA","#C6F432","#0D0E0C",1,1,["#A3E635","#FACC15","#365314","#84CC16"],["#C6F432","#FACC15","#F3F6EA","#84CC16"],"confetti"],["contraste","Alto contraste","Máxima lectura","#FFFFFF","#FFFFFF","#000000","#007A3D","#E6E6E6",0,0,["#00A651","#BDBDBD","#7FD3A6","#E6E6E6"],["#000000","#007A3D"],"scraps"]];
const THD="clarita",thOf=id=>THX.find(t=>t[0]===id)||THX[0];
const BG=(function(){const cv=$("#rain"),cx=cv&&cv.getContext?cv.getContext("2d"):null;
 let W=0,H=0,on=false,raf=0,last=0,t0=performance.now(),gust=0,shake=0,px=-999,py=-999,dark=false,mo="scraps",wav=false,blobs=[],bits=[],glow={};
 function blob(c,s=256,k=.55){const o=document.createElement("canvas");o.width=o.height=s;const g=o.getContext("2d"),gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,c+"CC");gr.addColorStop(k,c+"44");gr.addColorStop(1,c+"00");g.fillStyle=gr;g.fillRect(0,0,s,s);return o}
 const R=Math.random;
 function size(){if(!cx)return;const p=Math.min(window.devicePixelRatio||1,1.5);W=window.innerWidth;H=Math.max(window.innerHeight,window.__MAXH||0);cv.width=W*p;cv.height=H*p;cx.setTransform(p,0,0,p,0,0);
  const t=thOf(root.dataset.th||THD);dark=!!t[9];mo=t[12];wav=t[0]==="oceano";
  blobs=t[10].map((c,i)=>({img:blob(c),ph:i*2.1+R(),sp:.00006+i*.00002,r:Math.max(W,H)*(.40+.06*i)}));
  glow={};t[11].forEach(c=>glow[c]=blob(c,64,.25));
  const dens={stars:2.2,orbs:.7,confetti:1.4,sparkles:1.2,bubbles:1.1,leaves:1}[mo]||1;
  const n=Math.round(Math.min(34,Math.max(8,W*H/70000*dens*(mo==="stars"?1.6:1))));
  bits=Array.from({length:n},(_,i)=>({x:R()*W,y:R()*H,vx:0,vy:0,r:R()*6.28,vr:(R()-.5)*.8,s:(mo==="orbs"?26+R()*60:mo==="stars"?1.2+R()*2.4:5+R()*9),k:i%4,c:t[11][i%t[11].length],z:.5+R()*.8,ph:R()*6.28}));paint(0,performance.now())}
 /* velocidad "natural" de cada motivo: y positivo = cae */
 const FALL={leaves:1,confetti:1},DRIFT={stars:.15,orbs:.35,sparkles:.3};
 function shape(b,tt){const s=b.s;cx.beginPath();
  if(mo==="leaves"){cx.moveTo(0,-s);cx.quadraticCurveTo(s*.95,-s*.1,0,s);cx.quadraticCurveTo(-s*.95,-s*.1,0,-s);return}
  if(mo==="confetti"){const f=Math.cos(tt*.004+b.ph);cx.rect(-s*.35,-s*.6*f,s*.7,s*1.2*f);return}
  if(mo==="sparkles"){const a=s*.9,c=s*.22;cx.moveTo(0,-a);cx.lineTo(c,-c);cx.lineTo(a,0);cx.lineTo(c,c);cx.lineTo(0,a);cx.lineTo(-c,c);cx.lineTo(-a,0);cx.lineTo(-c,-c);cx.closePath();return}
  if(mo==="bubbles"){cx.arc(0,0,s*.75,0,6.283);return}
  if(b.k===0){cx.rect(-s*.6,-s*.8,s*1.2,s*1.6)}
  else if(b.k===1){cx.arc(0,0,s*.6,0,6.283)}
  else if(b.k===2){cx.moveTo(0,-s*.75);cx.lineTo(s*.7,s*.55);cx.lineTo(-s*.7,s*.55);cx.closePath()}
  else{cx.arc(0,0,s*.65,0,6.283);cx.moveTo(s*.3,0);cx.arc(0,0,s*.3,0,6.283,true)}}
 function waves(tt){const t=thOf(root.dataset.th||THD);cx.save();[[.12,.9,22,.0011],[.16,.94,16,-.0014],[.2,.97,12,.0018]].forEach(([a,yb,amp,sp],i)=>{cx.beginPath();cx.moveTo(0,H);for(let x=0;x<=W+20;x+=20)cx.lineTo(x,H*yb+Math.sin(x*.008+tt*sp+i)*amp+gust*8);cx.lineTo(W,H);cx.closePath();cx.globalAlpha=a;cx.fillStyle=t[10][i%2];cx.fill()});cx.restore()}
 function paint(dt,t){if(!cx)return;cx.clearRect(0,0,W,H);
  const tt=t-t0;cx.globalCompositeOperation=dark?"screen":"multiply";cx.globalAlpha=dark?.34:.4;
  blobs.forEach((b,i)=>{const a=tt*b.sp+b.ph,x=W*(.5+.42*Math.cos(a*1.3+i)),y=H*(.5+.4*Math.sin(a*1.7+i*2))+gust*20*(i%2?1:-1);cx.drawImage(b.img,x-b.r,y-b.r,b.r*2,b.r*2)});
  cx.globalCompositeOperation="source-over";cx.globalAlpha=1;
  if(wav)waves(tt);
  gust*=Math.pow(.04,dt);shake*=Math.pow(.02,dt);
  const fall=FALL[mo],dr=DRIFT[mo];
  bits.forEach(b=>{if(on){const dx=b.x-px,dy=b.y-py,d2=dx*dx+dy*dy;if(d2<16000){const f=(1-d2/16000)*420*dt;const d=Math.sqrt(d2)||1;b.vx+=dx/d*f*10;b.vy+=dy/d*f*10}
    const sway=(mo==="leaves"||mo==="bubbles"||mo==="confetti")?Math.sin(tt*.0012+b.ph)*(mo==="bubbles"?10:28):0;
    const ty=fall?(14+b.s*1.6):dr?-(3+b.s*.04)*dr*6:-(8+b.s);
    b.vx+=(gust*260+sway-b.vx)*Math.min(1,dt*1.6);b.vy+=(ty-b.vy)*Math.min(1,dt*.9);
    b.x+=b.vx*dt*b.z;b.y+=b.vy*dt*b.z;b.r+=(b.vr*(mo==="leaves"?1.6:1)+b.vx*.01+shake*(R()-.5)*6)*dt;
    const m=mo==="orbs"?b.s+40:30;if(b.y<-m){b.y=H+m;b.x=R()*W}if(b.y>H+m){b.y=-m;b.x=R()*W}if(b.x<-m)b.x=W+m;if(b.x>W+m)b.x=-m}
   if(mo==="stars"||mo==="orbs"){const tw=mo==="stars"?.35+.65*Math.abs(Math.sin(tt*.0011+b.ph)):.5+.25*Math.sin(tt*.0006+b.ph),g=glow[b.c],rr=mo==="stars"?b.s*7:b.s;
    cx.globalAlpha=tw*(mo==="stars"?.9:.55);if(g)cx.drawImage(g,b.x-rr,b.y-rr,rr*2,rr*2);if(mo==="stars"){cx.globalAlpha=tw;cx.fillStyle="#FFFFFF";cx.beginPath();cx.arc(b.x,b.y,b.s*.55,0,6.283);cx.fill()}return}
   cx.save();cx.translate(b.x,b.y);cx.rotate(mo==="bubbles"?0:b.r);
   if(mo==="sparkles"){const tw=.3+.7*Math.abs(Math.sin(tt*.0013+b.ph));cx.scale(.6+.5*tw,.6+.5*tw);cx.globalAlpha=tw*.8;cx.fillStyle=b.c;shape(b,tt);cx.fill();cx.restore();return}
   if(mo==="bubbles"){cx.globalAlpha=.5;cx.lineWidth=1.8;cx.strokeStyle=b.c;shape(b,tt);cx.stroke();cx.globalAlpha=.12;cx.fillStyle=b.c;cx.fill();cx.globalAlpha=.7;cx.fillStyle="#FFFFFF";cx.beginPath();cx.arc(-b.s*.28,-b.s*.3,b.s*.14,0,6.283);cx.fill();cx.restore();return}
   cx.globalAlpha=dark?.5:.45;cx.fillStyle=b.c;shape(b,tt);cx.fill("evenodd");
   if(mo==="leaves"){cx.globalAlpha=.5;cx.strokeStyle="rgba(0,0,0,.35)";cx.lineWidth=1;cx.beginPath();cx.moveTo(0,-b.s*.9);cx.lineTo(0,b.s*.9);cx.stroke()}
   else if(mo!=="confetti"){cx.lineWidth=1.6;cx.strokeStyle=dark?"rgba(243,233,215,.5)":"rgba(31,26,20,.55)";cx.stroke()}
   cx.restore()})}
 function frame(t){if(!on)return;raf=requestAnimationFrame(frame);if(document.hidden)return;const dt=(t-last)/1000;if(dt<.03)return;last=t;paint(Math.min(dt,.06),t)}
 let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(size,220)});
 window.addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY},{passive:true});
 window.addEventListener("pointerdown",e=>{px=e.clientX;py=e.clientY},{passive:true});
 window.addEventListener("pointerup",()=>setTimeout(()=>{px=py=-999},250),{passive:true});
 size();
 return{boost(){shake=1;gust+=(R()-.5)*.6},gust(d){gust=d*1.2},theme(){size()},run(v){on=!!v;cancelAnimationFrame(raf);if(!cx)return;if(v){last=performance.now();raf=requestAnimationFrame(frame)}else paint(0,performance.now())}}})();

/* ---------- Respuesta a cada toque ---------- */
document.addEventListener("pointerdown",e=>{if(calm)return;const b=e.target.closest(".btn,.act,.chip,.seg button,.kb,.subtabs button,.nv button,.qf button,.tools button,.cl,.x");if(!b)return;
 const r=b.getBoundingClientRect(),s=document.createElement("span"),z=Math.max(r.width,r.height)*2.2;s.className="splash";s.style.cssText=`width:${z}px;height:${z}px;left:${e.clientX-r.left-z/2}px;top:${e.clientY-r.top-z/2}px`;
 if(getComputedStyle(b).position==="static")b.style.position="relative";b.appendChild(s);setTimeout(()=>s.remove(),650)},{passive:true});
/* inclinación 3D al pasar el ratón o al pulsar */
const TILT=".act,.stat,.bd.ok,.eq,.gauge";
function tilt(e){if(e.pointerType&&e.pointerType!=="mouse")return;const el=e.target.closest&&e.target.closest(TILT);if(!el||calm)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty("--rx",(-y*10).toFixed(2)+"deg");el.style.setProperty("--ry",(x*12).toFixed(2)+"deg");el.style.setProperty("--mx",((x+.5)*100).toFixed(1)+"%");el.style.setProperty("--my",((y+.5)*100).toFixed(1)+"%");el.classList.add("tl")}
document.addEventListener("pointermove",tilt,{passive:true});
document.addEventListener("pointerout",e=>{const el=e.target.closest&&e.target.closest(TILT);if(el&&!el.contains(e.relatedTarget)){el.classList.remove("tl");el.style.removeProperty("--rx");el.style.removeProperty("--ry")}},{passive:true});
/* cabecera que se despega al desplazar */
{const hd=document.querySelector(".col>header"),mm=$("#main");mm.addEventListener("scroll",()=>hd.classList.toggle("sc",mm.scrollTop>6),{passive:true})}

/* ---------- Dinamismo ---------- */
function fx(el){vib([18,40,18]);try{BG.boost()}catch(e){}if(calm||!el)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
 for(let i=0;i<16;i++){const p=document.createElement("i"),a=Math.PI*2*i/16+Math.random()*.4,d=60+Math.random()*70;p.className="pt";p.style.borderRadius=i%3?"2px":"50%";p.style.cssText=`--x:${x}px;--y:${y}px;--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d-20}px;background:${["var(--azul)","var(--amar)","var(--verde)","var(--naran)","var(--paper)"][i%5]}`;document.body.appendChild(p);setTimeout(()=>p.remove(),900)}}
let tx0=0,ty0=0;const mn=$("#main");
mn.addEventListener("touchstart",e=>{const t=e.touches[0];tx0=t.clientX;ty0=t.clientY},{passive:true});
mn.addEventListener("touchmove",e=>{if(WDRAG||calm||e.target.closest("input,select,textarea,.seg,#ex,#cats,.subtabs,.qf"))return;const t=e.touches[0],dx=t.clientX-tx0,dy=t.clientY-ty0;if(Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.6){const k=(curTab===0&&dx>0)||(curTab===3&&dx<0)?.12:.38;mn.classList.add("drag");mn.classList.remove("back");mn.style.transform=`translateX(${(dx*k).toFixed(1)}px) rotate(${(dx*k*.012).toFixed(2)}deg)`;mn.style.opacity=String(1-Math.min(.4,Math.abs(dx)/800))}},{passive:true});
["touchend","touchcancel"].forEach(ev=>mn.addEventListener(ev,()=>{if(!mn.classList.contains("drag"))return;mn.classList.remove("drag");mn.classList.add("back");mn.style.transform="";mn.style.opacity=""},{passive:true}));
mn.addEventListener("touchend",e=>{if(e.target.closest("input,select,.seg"))return;const t=e.changedTouches[0],dx=t.clientX-tx0,dy=t.clientY-ty0;if(Math.abs(dx)>80&&Math.abs(dx)>Math.abs(dy)*1.8){const i=curTab+(dx<0?1:-1);if(i>=0&&i<4)tab(i)}},{passive:true});
function badges(s){const RR=recs.filter(r=>String(r.id)[0]!=="s"),n=new Date(),tot=RR.reduce((a,r)=>a+r.kg,0),mes=RR.filter(r=>{const d=new Date(r.ts);return d.getMonth()==n.getMonth()&&d.getFullYear()==n.getFullYear()}).reduce((a,r)=>a+r.kg,0);
 const B=[["🌱","Primer registro",RR.length>=1],["⚖️","50 kg recogidos",tot>=50],["♻️","Electrónica con segunda vida",RR.some(r=>r.tipo==="electronica"&&r.reuse)],["🎯","Meta del mes",mes>=goal],...(([["🏫","Participa cada "+GL.toLowerCase(),new Set(RR.map(r=>r.clase)).size>=CLASES.length]])),["🌍","100 kg de CO2 evitados",RR.reduce((a,r)=>a+co2(r),0)>=100],["🔋","Pilas bien gestionadas",RR.some(r=>r.tipo==="pilas")]];
 const seen=S.get("ep_bd",[]),now=[];
 $("#bd").innerHTML=B.map(([e,t,ok],i)=>{if(ok)now.push(i);const nw=ok&&!seen.includes(i);return `<div class="bd${ok?" ok":""}${nw?" new":""}"><span aria-hidden="true">${ok?e:"🔒"}</span>${esc(t)}</div>`}).join("");
 S.set("ep_bd",now);const nb=$(".bd.new");if(nb){toast("🏅 ¡Nuevo logro desbloqueado!");fx(nb)}}
const ago=ts=>{const m=Math.max(0,Math.round((Date.now()-ts)/6e4));if(m<2)return"ahora";if(m<60)return"hace "+m+" min";const h=Math.round(m/60);if(h<24)return"hace "+h+" h";const d=Math.round(h/24);return d<2?"ayer":"hace "+d+" d"};
function idleHTML(){return ""}
function fillIdle(){}
$("#out").addEventListener("click",e=>{const b=e.target.closest("[data-ex]");if(!b)return;q.value=b.dataset.ex;show();toRes()});
function home(){const s=stats(),pr=Math.min(1,s.mes/goal),h=new Date().getHours(),pg=$("#hpg");
 $("#demob").hidden=!s.demo||cloud();if(!q.value.trim()&&!$("#out .res")){$("#out").innerHTML=idleHTML();fillIdle()}
 $("#hg").textContent=(h<6?"Buenas noches":h<13?"Buenos días":h<21?"Buenas tardes":"Buenas noches")+(CFG.nombre?", "+CFG.nombre:"");
 count($("#hpct"),Math.round(pr*100),0," %");$("#htxt").textContent=fmt(s.mes)+" de "+fmt(goal)+" kg este mes";$("#hco2").textContent=fmt(s.co2)+" kg de CO2 evitados. Toca para ver el balance.";
 pg.style.setProperty("--lvl",0);requestAnimationFrame(()=>requestAnimationFrame(()=>pg.style.setProperty("--lvl",pr)));
 wRender();spUI();
 }
function rsum(){const w=Date.now()-7*864e5,r=recs.filter(x=>x.ts>w),kg=r.reduce((a,x)=>a+x.kg,0);$("#rsum").innerHTML=`<h3>Esta semana</h3><div class="bignum">${fmt(kg)} kg</div><p style="margin:0;color:var(--dim)">${r.length} recogidas registradas y ${fmt(r.reduce((a,x)=>a+co2(x),0))} kg de CO2 evitados. Cada kilo cuenta para la meta del mes.</p>`}
