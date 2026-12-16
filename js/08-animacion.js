/* ---------- Fondo vivo: manchas de color de contenedor y recortes que flotan ----------
   Reacciona al dedo (los aparta), a los cambios de pantalla (ráfaga) y al guardar (sacudida). */
const BG=(function(){const cv=$("#rain"),cx=cv&&cv.getContext?cv.getContext("2d"):null;
 let W=0,H=0,on=false,raf=0,last=0,t0=performance.now(),gust=0,shake=0,px=-999,py=-999,dark=false,blobs=[],bits=[];
 const COL=(["#16A34A","#111412","#8E9692","#5B625D","#C9CEC9","#2E3330"]);
 function blob(c,r){const o=document.createElement("canvas"),s=256;o.width=o.height=s;const g=o.getContext("2d"),gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,c+"CC");gr.addColorStop(.55,c+"44");gr.addColorStop(1,c+"00");g.fillStyle=gr;g.fillRect(0,0,s,s);return o}
 function size(){if(!cx)return;const p=Math.min(window.devicePixelRatio||1,1.5);W=window.innerWidth;H=Math.max(window.innerHeight,window.__MAXH||0);cv.width=W*p;cv.height=H*p;cx.setTransform(p,0,0,p,0,0);
  dark=matchMedia("(prefers-color-scheme:dark)").matches&&root.dataset.theme!=="light";
  blobs=(([["#9AA39D",.0,.15],["#C9CEC9",2.1,.8],["#22C55E",4.2,.4],["#5B625D",1.3,1.2]])).map(([c,ph,sp],i)=>({img:blob(c),ph,sp:.00006+i*.00002,r:Math.max(W,H)*(.42+.06*i)}));
  const n=Math.round(Math.min(18,Math.max(8,W*H/70000)));bits=Array.from({length:n},(_,i)=>({x:Math.random()*W,y:Math.random()*H,vx:0,vy:-(6+Math.random()*14),r:Math.random()*6.28,vr:(Math.random()-.5)*.8,s:5+Math.random()*9,k:i%4,c:COL[i%COL.length],z:.5+Math.random()*.8}));paint(0,performance.now())}
 function shape(b){const s=b.s;cx.beginPath();
  if(b.k===0){cx.rect(-s*.6,-s*.8,s*1.2,s*1.6)}
  else if(b.k===1){cx.arc(0,0,s*.6,0,6.283)}
  else if(b.k===2){cx.moveTo(0,-s*.75);cx.lineTo(s*.7,s*.55);cx.lineTo(-s*.7,s*.55);cx.closePath()}
  else{cx.arc(0,0,s*.65,0,6.283);cx.moveTo(s*.3,0);cx.arc(0,0,s*.3,0,6.283,true)}}
 function paint(dt,t){if(!cx)return;cx.clearRect(0,0,W,H);
  const tt=t-t0;cx.globalCompositeOperation=dark?"screen":"multiply";cx.globalAlpha=dark?.32:.42;
  blobs.forEach((b,i)=>{const a=tt*b.sp+b.ph,x=W*(.5+.42*Math.cos(a*1.3+i)),y=H*(.5+.4*Math.sin(a*1.7+i*2))+gust*20*(i%2?1:-1);cx.drawImage(b.img,x-b.r,y-b.r,b.r*2,b.r*2)});
  cx.globalCompositeOperation="source-over";cx.globalAlpha=1;
  gust*=Math.pow(.04,dt);shake*=Math.pow(.02,dt);
  bits.forEach(b=>{if(on){const dx=b.x-px,dy=b.y-py,d2=dx*dx+dy*dy;if(d2<16000){const f=(1-d2/16000)*420*dt;const d=Math.sqrt(d2)||1;b.vx+=dx/d*f*10;b.vy+=dy/d*f*10}
    b.vx+=(gust*260-b.vx)*Math.min(1,dt*1.6);b.vy+=(-(8+b.s)-b.vy)*Math.min(1,dt*.9);
    b.x+=b.vx*dt*b.z;b.y+=b.vy*dt*b.z;b.r+=(b.vr+b.vx*.01+shake*(Math.random()-.5)*6)*dt;
    if(b.y<-30){b.y=H+30;b.x=Math.random()*W}if(b.x<-30)b.x=W+30;if(b.x>W+30)b.x=-30}
   cx.save();cx.translate(b.x,b.y);cx.rotate(b.r);cx.globalAlpha=dark?.35:.45;cx.fillStyle=b.c;shape(b);cx.fill("evenodd");cx.lineWidth=1.6;cx.strokeStyle=dark?"rgba(243,233,215,.5)":"rgba(31,26,20,.55)";cx.stroke();cx.restore()})}
 function frame(t){if(!on)return;raf=requestAnimationFrame(frame);if(document.hidden)return;const dt=(t-last)/1000;if(dt<.03)return;last=t;paint(Math.min(dt,.06),t)}
 let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(size,220)});
 window.addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY},{passive:true});
 window.addEventListener("pointerdown",e=>{px=e.clientX;py=e.clientY},{passive:true});
 window.addEventListener("pointerup",()=>setTimeout(()=>{px=py=-999},250),{passive:true});
 try{matchMedia("(prefers-color-scheme:dark)").addEventListener("change",()=>setTimeout(size,60))}catch(e){}
 size();
 return{boost(){shake=1;gust+=(Math.random()-.5)*.6},gust(d){gust=d*1.2},run(v){on=!!v;cancelAnimationFrame(raf);if(!cx)return;if(v){last=performance.now();raf=requestAnimationFrame(frame)}else paint(0,performance.now())}}})();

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
