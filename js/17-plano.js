/* =====================================================================
   v7 · Detectar la estructura de un boceto o plano (foto, imagen o PDF)
   Todo se hace en el navegador: la imagen no sale del dispositivo.
   1. Tinta: umbral adaptativo (soporta sombras y papel con luz desigual).
   2. Limpieza: se quitan letras, números y manchas (trazos cortos).
   3. Enderezado: se busca el giro que deja las paredes horizontales y verticales.
   4. Puertas: los huecos de las paredes se cierran prolongando los extremos libres.
   5. Salas: cada hueco cerrado es una sala; las salas en L se parten en rectángulos.
   6. Cuadrícula: todo se ajusta a la cuadrícula del editor para que quede limpio.
   ===================================================================== */
const PLANO=(function(){
const N=760; /* lado mayor de trabajo, en píxeles */

async function loadFile(file){
 const isPdf=/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name||"");
 if(isPdf){
  const lib=await import(new URL("vendor/pdfjs/pdf.min.mjs",document.baseURI).href);
  lib.GlobalWorkerOptions.workerSrc=new URL("vendor/pdfjs/pdf.worker.min.mjs",document.baseURI).href;
  const pdf=await lib.getDocument({data:await file.arrayBuffer()}).promise,pg=await pdf.getPage(1),v0=pg.getViewport({scale:1});
  const sc=Math.min(4,1800/Math.max(v0.width,v0.height)),vp=pg.getViewport({scale:sc}),c=document.createElement("canvas");
  c.width=Math.round(vp.width);c.height=Math.round(vp.height);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
  await pg.render({canvasContext:x,viewport:vp}).promise;return c}
 let img;
 try{img=await createImageBitmap(file,{imageOrientation:"from-image"})}
 catch(e){img=await new Promise((ok,ko)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("No se puede abrir la imagen"))};i.src=u})}
 const w=img.width,h=img.height,k=Math.min(1,1800/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
 const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);try{img.close&&img.close()}catch(e){}return c}

/* ---------- utilidades de máscara ---------- */
function gray(src){const k=N/Math.max(src.width,src.height),w=Math.max(8,Math.round(src.width*k)),h=Math.max(8,Math.round(src.height*k)),c=document.createElement("canvas");c.width=w;c.height=h;
 const x=c.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(src,0,0,w,h);const d=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h);
 for(let i=0;i<w*h;i++)g[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];return{g,w,h,k}}
function ink(g,w,h){/* umbral adaptativo con imagen integral */
 const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=g[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+s}}
 const R=Math.max(6,Math.round(Math.max(w,h)/22)),m=new Uint8Array(w*h);
 for(let y=0;y<h;y++){const y0=Math.max(0,y-R),y1=Math.min(h,y+R+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-R),x1=Math.min(w,x+R+1);
  const mean=(I[y1*(w+1)+x1]-I[y0*(w+1)+x1]-I[y1*(w+1)+x0]+I[y0*(w+1)+x0])/((y1-y0)*(x1-x0)),v=g[y*w+x];
  if(v<mean*.8&&mean-v>16)m[y*w+x]=1}}
 return m}
function comps(m,w,h){const lab=new Int32Array(w*h),L=[];let n=0;const st=new Int32Array(w*h);
 for(let i=0;i<w*h;i++){if(!m[i]||lab[i])continue;n++;let sp=0;st[sp++]=i;lab[i]=n;let x0=w,y0=h,x1=0,y1=0,c=0,bd=false;
  while(sp){const j=st[--sp],x=j%w,y=(j-x)/w;c++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(x===0||y===0||x===w-1||y===h-1)bd=true;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const q=Y*w+X;if(m[q]&&!lab[q]){lab[q]=n;st[sp++]=q}}}
  L.push({id:n,x0,y0,x1,y1,c,bd})}
 return{lab,L}}
function dilate(m,w,h,r){if(r<1)return m;let a=m;for(let k=0;k<r;k++){const o=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(a[i]||(x>0&&a[i-1])||(x<w-1&&a[i+1])||(y>0&&a[i-w])||(y<h-1&&a[i+w]))o[i]=1}a=o}return a}
function strokeW(m,w,h){const H=[];
 for(let y=0;y<h;y+=2){let r=0;for(let x=0;x<=w;x++){if(x<w&&m[y*w+x])r++;else{if(r)H.push(r);r=0}}}
 for(let x=0;x<w;x+=2){let r=0;for(let y=0;y<=h;y++){if(y<h&&m[y*w+x])r++;else{if(r)H.push(r);r=0}}}
 if(!H.length)return 2;H.sort((a,b)=>a-b);return Math.max(1,H[Math.floor(H.length*.35)])}
/* Giro: el ángulo que concentra la tinta en pocas filas y columnas */
function skew(m,w,h){const P=[];let cnt=0;for(let i=0;i<w*h;i++)if(m[i])cnt++;const step=Math.max(1,Math.floor(cnt/26000));let k=0;
 for(let i=0;i<w*h;i++)if(m[i]&&(k++%step===0))P.push(i%w-w/2,Math.floor(i/w)-h/2);
 if(P.length<60)return 0;const D=Math.hypot(w,h),B=Math.ceil(D/2)+2,hx=new Float32Array(B),hy=new Float32Array(B);
 const score=a=>{const c=Math.cos(a),s=Math.sin(a);hx.fill(0);hy.fill(0);for(let i=0;i<P.length;i+=2){const x=P[i]*c-P[i+1]*s,y=P[i]*s+P[i+1]*c;hx[Math.floor((x+D/2)/2)]++;hy[Math.floor((y+D/2)/2)]++}
  let q=0;for(let i=0;i<B;i++)q+=hx[i]*hx[i]+hy[i]*hy[i];return q};
 const rad=d=>d*Math.PI/180;let best=0,bs=score(0);const s0=bs;
 for(let d=-15;d<=15;d+=1){if(!d)continue;const q=score(rad(d));if(q>bs){bs=q;best=d}}
 let fine=best;for(let d=best-1;d<=best+1.001;d+=.1){const q=score(rad(d));if(q>bs){bs=q;fine=d}}
 return bs>s0*1.04&&Math.abs(fine)>=.3?rad(fine):0}
function rotate(m,w,h,a){if(!a)return m;const o=new Uint8Array(w*h),c=Math.cos(a),s=Math.sin(a),cx=w/2,cy=h/2;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=x-cx,dy=y-cy,sx=Math.round(cx+dx*c+dy*s),sy=Math.round(cy-dx*s+dy*c);if(sx>=0&&sy>=0&&sx<w&&sy<h&&m[sy*w+sx])o[y*w+x]=1}return o}
/* Puertas: si una pared acaba en un extremo libre y hay otra pared cerca en la misma línea, se cierra el hueco */
function closeGaps(m,w,h,sw,G,B){const o=m.slice(),minRun=Math.max(3*sw,6),ext=(x,y,vert)=>{let n=1;
  if(vert){for(let k=1;k<=4*sw&&x-k>=0&&m[y*w+x-k];k++)n++;for(let k=1;k<=4*sw&&x+k<w&&m[y*w+x+k];k++)n++}
  else{for(let k=1;k<=4*sw&&y-k>=0&&m[(y-k)*w+x];k++)n++;for(let k=1;k<=4*sw&&y+k<h&&m[(y+k)*w+x];k++)n++}return n},lim=2.6*sw+1,back=Math.max(2,Math.round(2*sw)),
  /* extremo libre de verdad: la pared llega sola, sin cruzarse con otra en sus últimos píxeles (evita los trazos que sobresalen en las esquinas) */
  free=(x,y,vert,dir)=>{for(let k=0;k<=back;k++){const X=vert?x:x-dir*k,Y=vert?y-dir*k:y;if(X<0||Y<0||X>=w||Y>=h||!m[Y*w+X])return k>sw;if(ext(X,Y,vert)>lim)return false}return true};
 /* horizontal */
 for(let y=B.y0;y<=B.y1;y++){let x=B.x0;while(x<=B.x1){if(!m[y*w+x]){x++;continue}let a=x;while(x<=B.x1&&m[y*w+x])x++;const b=x-1;
  if(b-a+1>=minRun){if(free(b,y,false,1)){for(let c=b+1;c<=Math.min(B.x1,b+G+1);c++){if(m[y*w+c]){for(let f=b+1;f<c;f++)o[y*w+f]=1;break}}}
   if(free(a,y,false,-1)){for(let c=a-1;c>=Math.max(B.x0,a-G-1);c--){if(m[y*w+c]){for(let f=c+1;f<a;f++)o[y*w+f]=1;break}}}}}}
 /* vertical */
 for(let x=B.x0;x<=B.x1;x++){let y=B.y0;while(y<=B.y1){if(!m[y*w+x]){y++;continue}let a=y;while(y<=B.y1&&m[y*w+x])y++;const b=y-1;
  if(b-a+1>=minRun){if(free(x,b,true,1)){for(let c=b+1;c<=Math.min(B.y1,b+G+1);c++){if(m[c*w+x]){for(let f=b+1;f<c;f++)o[f*w+x]=1;break}}}
   if(free(x,a,true,-1)){for(let c=a-1;c>=Math.max(B.y0,a-G-1);c--){if(m[c*w+x]){for(let f=c+1;f<a;f++)o[f*w+x]=1;break}}}}}}
 return o}
/* Rectángulo más grande dentro de una máscara (método del histograma) */
function maxRect(M,w,h){const H=new Int32Array(w);let best={a:0};const st=new Int32Array(w+1);
 for(let y=0;y<h;y++){for(let x=0;x<w;x++)H[x]=M[y*w+x]?H[x]+1:0;let sp=0;
  for(let x=0;x<=w;x++){const v=x<w?H[x]:0;while(sp&&H[st[sp-1]]>=v){const t=st[--sp],hh=H[t],l=sp?st[sp-1]+1:0,a=hh*(x-l);if(a>best.a)best={a,x:l,y:y-hh+1,w:x-l,h:hh}}st[sp++]=x}}
 return best}

/* ---------- detección principal ----------
   gap: 0.6 huecos pequeños · 1 normal · 1.6 grandes */
function detect(src,opt){opt=opt||{};const t0=performance.now(),{g,w,h,k}=gray(src);let m=ink(g,w,h);
 /* quitar letras, cotas y manchas; y la mesa o sombras que tocan el borde */
 let {lab,L}=comps(m,w,h);const big=Math.max(w,h),keep=new Uint8Array(L.length+1);
 L.forEach(c=>{const bw=c.x1-c.x0+1,bh=c.y1-c.y0+1;if(Math.max(bw,bh)<big*.07)return;if(c.bd&&c.c>w*h*.06)return;if(c.bd&&(bw>w*.97||bh>h*.97)&&c.c>w*h*.02)return;keep[c.id]=1});
 /* tramos cortos de pared (entre una puerta y una esquina): alargados y pegados a una pared ya aceptada */
 {const K=new Uint8Array(w*h);for(let i=0;i<w*h;i++)if(m[i]&&keep[lab[i]])K[i]=1;const KD=dilate(K,w,h,6),near=new Uint8Array(L.length+1);
  for(let i=0;i<w*h;i++)if(m[i]&&KD[i])near[lab[i]]=1;
  L.forEach(c=>{if(keep[c.id]||!near[c.id])return;const bw=c.x1-c.x0+1,bh=c.y1-c.y0+1,mx=Math.max(bw,bh),mn=Math.min(bw,bh);if(mx>=big*.03&&mx>=mn*5)keep[c.id]=1})}
 for(let i=0;i<w*h;i++)if(m[i]&&!keep[lab[i]])m[i]=0;
 let n=0;for(let i=0;i<w*h;i++)n+=m[i];if(n<big*2)return{ok:false,why:"No se ve ningún trazo claro. Prueba con más luz, de frente y con líneas más marcadas."};
 const ang=opt.noSkew?0:skew(m,w,h);m=rotate(m,w,h,ang);m=dilate(m,w,h,1);
 let B={x0:w,y0:h,x1:0,y1:0};for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){if(x<B.x0)B.x0=x;if(x>B.x1)B.x1=x;if(y<B.y0)B.y0=y;if(y>B.y1)B.y1=y}
 const sw=strokeW(m,w,h),Uw=B.x1-B.x0+1,Uh=B.y1-B.y0+1,G=Math.round((opt.gap||1)*.12*Math.max(Uw,Uh));
 m=closeGaps(m,w,h,sw,G,B);m=closeGaps(m,w,h,sw,G,B);
 /* salas: zonas blancas cerradas dentro del contorno */
 const X0=Math.max(0,B.x0-2),Y0=Math.max(0,B.y0-2),X1=Math.min(w-1,B.x1+2),Y1=Math.min(h-1,B.y1+2),rl=new Int32Array(w*h),st=new Int32Array(w*h),R=[];let rn=0;
 for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const i=y*w+x;if(m[i]||rl[i])continue;rn++;let sp=0;st[sp++]=i;rl[i]=rn;let a=0,ext=false,x0=w,y0=h,x1=0,y1=0;
  while(sp){const j=st[--sp],px=j%w,py=(j-px)/w;a++;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;if(px<=X0||py<=Y0||px>=X1||py>=Y1)ext=true;
   const nb=[px>X0?j-1:-1,px<X1?j+1:-1,py>Y0?j-w:-1,py<Y1?j+w:-1];for(const q of nb){if(q>=0&&!m[q]&&!rl[q]){rl[q]=rn;st[sp++]=q}}}
  R.push({id:rn,a,ext,x0,y0,x1,y1})}
 const UA=Uw*Uh,minA=Math.max(UA*.0035,14*sw*sw),thin=2.2*sw+3,rooms=[];
 R.forEach(r=>{if(r.ext||r.a<minA)return;const bw=r.x1-r.x0+1,bh=r.y1-r.y0+1;if(Math.min(bw,bh)<thin)return;
  const fill=r.a/(bw*bh);if(fill>=.86){rooms.push({x:r.x0,y:r.y0,w:bw,h:bh,g:r.id});return}
  const M=new Uint8Array(bw*bh);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)if(rl[(r.y0+y)*w+r.x0+x]===r.id)M[y*bw+x]=1;
  let left=r.a,parts=0;while(parts<4){const q=maxRect(M,bw,bh);if(!q.a||q.a<r.a*.1||Math.min(q.w,q.h)<thin)break;parts++;rooms.push({x:r.x0+q.x,y:r.y0+q.y,w:q.w,h:q.h,g:r.id});
   for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++)M[y*bw+x]=0;left-=q.a;if(left<r.a*.12)break}});
 if(!rooms.length)return{ok:false,why:"No se han encontrado salas cerradas. Repasa las paredes para que se toquen en las esquinas, o prueba con «Huecos grandes».",ang,sw};
 /* a la línea media de la pared y a la cuadrícula */
 const e=sw/2+.5;rooms.forEach(r=>{r.x-=e;r.y-=e;r.w+=2*e;r.h+=2*e});
 let ux=Infinity,uy=Infinity,ux1=-Infinity,uy1=-Infinity;rooms.forEach(r=>{ux=Math.min(ux,r.x);uy=Math.min(uy,r.y);ux1=Math.max(ux1,r.x+r.w);uy1=Math.max(uy1,r.y+r.h)});
 const MG=opt.grid||48,cell=Math.max(ux1-ux,uy1-uy)/MG,W=Math.max(4,Math.round((ux1-ux)/cell)),Hh=Math.max(4,Math.round((uy1-uy)/cell));
 /* bordes casi iguales (dos salas a ambos lados de la misma pared) se unen en uno solo */
 const snap=vals=>{const v=[...new Set(vals)].sort((a,b)=>a-b),map=new Map();let grp=[];const done=()=>{const m=grp.reduce((a,b)=>a+b,0)/grp.length;grp.forEach(x=>map.set(x,Math.round(m)));grp=[]};
  v.forEach(x=>{if(grp.length&&x-grp[0]>.8)done();grp.push(x)});if(grp.length)done();return map};
 const cx=rooms.map(r=>[(r.x-ux)/cell,(r.x+r.w-ux)/cell]),cy=rooms.map(r=>[(r.y-uy)/cell,(r.y+r.h-uy)/cell]),SX=snap(cx.flat()),SY=snap(cy.flat());
 let out=rooms.map((r,i)=>{const x=SX.get(cx[i][0]),y=SY.get(cy[i][0]);let x2=SX.get(cx[i][1]),y2=SY.get(cy[i][1]);if(x2<=x)x2=x+1;if(y2<=y)y2=y+1;return{x,y,w:x2-x,h:y2-y,g:r.g}});
 /* piezas de una misma sala en L: sin solaparse */
 out.forEach((a,i)=>out.forEach((b,j)=>{if(j<=i||a.g!==b.g)return;const s=a.w*a.h>=b.w*b.h?b:a,l=s===a?b:a;
  const ox=Math.min(s.x+s.w,l.x+l.w)-Math.max(s.x,l.x),oy=Math.min(s.y+s.h,l.y+l.h)-Math.max(s.y,l.y);if(ox<=0||oy<=0)return;
  if(ox>=s.w){if(s.y<l.y){s.h=Math.max(1,l.y-s.y)}else{const e=l.y+l.h;s.h=Math.max(1,s.y+s.h-e);s.y=e}}
  else if(oy>=s.h){if(s.x<l.x){s.w=Math.max(1,l.x-s.x)}else{const e=l.x+l.w;s.w=Math.max(1,s.x+s.w-e);s.x=e}}}));
 /* sin duplicados ni piezas metidas dentro de otra */
 out=out.filter((r,i)=>!out.some((q,j)=>j!==i&&q.x<=r.x&&q.y<=r.y&&q.x+q.w>=r.x+r.w&&q.y+q.h>=r.y+r.h&&(q.w*q.h>r.w*r.h||j<i)));
 out.sort((a,b)=>a.y-b.y||a.x-b.x);
 /* fondo: la imagen original enderezada y recortada a la misma caja que el mapa */
 const kk=src.width/w,bg=document.createElement("canvas"),sc=Math.min(1,1400/Math.max((ux1-ux)*kk,(uy1-uy)*kk));
 bg.width=Math.max(1,Math.round((ux1-ux)*kk*sc));bg.height=Math.max(1,Math.round((uy1-uy)*kk*sc));
 {const x=bg.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,bg.width,bg.height);x.scale(sc,sc);x.translate(-ux*kk,-uy*kk);x.translate(w*kk/2,h*kk/2);x.rotate(ang);x.translate(-w*kk/2,-h*kk/2);x.drawImage(src,0,0,w*kk,h*kk)}
 return{ok:true,W,H:Hh,rooms:out,ang:ang*180/Math.PI,sw,ms:Math.round(performance.now()-t0),bg,box:{x:ux,y:uy,w:ux1-ux,h:uy1-uy,iw:w,ih:h}}}
return{loadFile,detect}})();
