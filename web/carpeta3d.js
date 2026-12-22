/* EcoPunto · web: «Esto es lo que enseñáis», la carpeta de auditoría abierta en 3D, hoja a hoja.
   Es CSS 3D con texto de verdad: se lee nítido y no necesita tarjeta gráfica. Al bajar, la carpeta se abre y sus hojas suben
   separadas; la de la fila que se está leyendo (o la que se señala o se toca) sale al frente. Todo lo mueve la persona: si nadie
   baja ni toca, no se dibuja nada. Sin JavaScript o con «reducir movimiento» se queda abierta y quieta, como la deja web.css. */
(function(){
const st=document.querySelector(".cp3");if(!st||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const g=st.querySelector(".cp3-g"),tapa=st.querySelector(".cp3-t"),hojas=[...st.querySelectorAll(".hj3")].reverse(),filas=[...document.querySelectorAll(".ens-l li")],N=hojas.length;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* La mesa está inclinada (AX) y girada (AZ). aMesa pasa un punto de la pantalla a la mesa, para poner una hoja de frente */
const AX=58,AZ=32,ca=Math.cos(AX*Math.PI/180),sa=Math.sin(AX*Math.PI/180),cb=Math.cos(AZ*Math.PI/180),sb=Math.sin(AZ*Math.PI/180);
const aMesa=(x,y,z)=>{const v=y*ca+z*sa;return[x*cb+v*sb,-x*sb+v*cb,z*ca-y*sa]};
const k=hojas.map(()=>0);const txt=document.querySelector(".ens-txt");
let q=0,Q=0,sel=-1,fijo=-1,yFijo=0,enLista=false,mx=0,my=0,MX=0,MY=0,raf=0,last=0,vis=false,primera=true,chico=false,pega=80;

/* q: cuánto se ha abierto. Empieza cuando la carpeta asoma por abajo y acaba cuando el dibujo se queda pegado arriba.
   Después, en el ordenador sale una hoja cada 84 px; en el móvil, la de la fila que queda justo debajo del dibujo */
function lee(){const H=innerHeight,r=st.getBoundingClientRect(),v=chico?r.top:txt.getBoundingClientRect().top,b=pega+8,a=Math.max(b+180,Math.min(b+400,H*.93-r.height*.68));q=cl((a-v)/(a-b));
 if(fijo>=0&&!enLista&&Math.abs(scrollY-yFijo)>70)fijo=-1;
 let s=fijo;if(s<0&&q>=1){if(chico)filas.forEach((f,i)=>{if(f.getBoundingClientRect().top<r.bottom+76)s=i});else s=Math.min(N-1,Math.floor((b-v)/84))}
 if(s!==sel){sel=s;filas.forEach((f,i)=>f.classList.toggle("on",i===s))}}

function pinta(){const abre=ss(.04,.56,Q),K=Math.max(...k);
 g.style.transform=`scale(var(--z,1)) rotateX(${(AX-MY*5).toFixed(2)}deg) rotateZ(${(AZ+MX*7+(1-ss(0,.9,Q))*16).toFixed(2)}deg)`;
 tapa.style.transform=`translateZ(14px) rotateY(${(-112*abre-7*Math.sin(abre*Math.PI)).toFixed(2)}deg)`;
 /* de frente y por delante de todo: la esquina más cercana de la hoja de arriba llega a 365 */
 const F=chico?aMesa(-128,-118,400):aMesa(-150,-128,400);
 hojas.forEach((h,i)=>{const n=N-1-i,e=ss(.36+i*.07,.72+i*.07,Q),z=mix(2+n*2.6,26+n*92,e),t=k[i],s=ss(0,.6,t),f=ss(.36,1,t);
  /* sale resbalando hacia quien mira, sin rozar la tapa ni las otras hojas, y luego se pone de pie */
  const x=mix(mix(K*26*(1-t),0,s),F[0],f),y=mix(mix(-K*18*(1-t),350,s),F[1],f),zz=mix(z+s*10,F[2],f);
  h.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${zz.toFixed(1)}px) rotateZ(${(-AZ*f).toFixed(2)}deg) rotateX(${(-AX*f).toFixed(2)}deg) scale(${mix(1,.84,f).toFixed(3)})`;
  /* la sombra de la hoja de encima: se quita cuando esa hoja sale, y mientras la carpeta está cerrada */
  h.style.setProperty("--o",i?((1-t)*.24*e*(1-k[i-1]*.75)).toFixed(2):"0")})}

function paso(now){raf=0;const dt=cl((now-last)/1000,0,.05);last=now;lee();
 if(primera){primera=false;Q=q}Q+=(q-Q)*(1-Math.exp(-dt*7));if(Math.abs(q-Q)<.0008)Q=q;
 MX+=(mx-MX)*(1-Math.exp(-dt*6));MY+=(my-MY)*(1-Math.exp(-dt*6));
 let quieta=Q===q&&Math.abs(mx-MX)+Math.abs(my-MY)<.004;
 /* una hoja no sale hasta que la anterior se ha apartado */
 const libre=k.every((v,i)=>i===sel||v<.42);
 k.forEach((v,i)=>{const o=i===sel?(libre?1:v):0,w=cl(v+Math.sign(o-v)*dt/(o?.62:.5),0,1);if(Math.abs(o-v)>.0001){k[i]=o>v?Math.min(o,w):Math.max(o,w);quieta=false}});
 if(sel>=0&&!libre)quieta=false;
 pinta();if(vis&&!quieta)raf=requestAnimationFrame(paso)}
const anda=()=>{if(!raf&&vis){last=performance.now();raf=requestAnimationFrame(paso)}};

filas.forEach((f,i)=>{f.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){enLista=true;fijo=i;anda()}});
 f.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"){enLista=false;fijo=-1;anda()}});
 f.addEventListener("click",()=>{fijo=i;yFijo=scrollY;anda()})});
hojas.forEach((h,i)=>h.addEventListener("click",()=>{fijo=i;yFijo=scrollY;anda()}));
if(matchMedia("(hover:hover) and (pointer:fine)").matches){const s=st.closest("section");s.addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;anda()},{passive:true});s.addEventListener("pointerleave",()=>{mx=my=0;anda()})}
const talla=()=>{chico=innerWidth<=900;pega=parseFloat(getComputedStyle(st).top)||80;st.style.setProperty("--z",Math.min(1.1,st.clientWidth/(chico?670:650),st.clientHeight/(chico?560:600)).toFixed(3));anda()};talla();
addEventListener("scroll",anda,{passive:true});addEventListener("resize",talla);
if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;anda()},{rootMargin:"120px 0px"}).observe(st.closest("section"));else{vis=true;anda()}
st.classList.add("viva");
})();
