/* =====================================================================
   v58 · La portada de los informes es vuestra calle
   El informe de residuos, el del piloto y el anual llevan arriba vuestro negocio en 3D, con vuestro nombre en el rótulo y vuestros
   contenedores. Se dibuja una vez, sin que se note, al entrar en Balance o en la Carpeta o al abrir «Tu plan», y otra si cambian el
   nombre, el logo o los residuos. Si no da tiempo o no hay tarjeta gráfica, sale el dibujo de siempre (docCab, en js/76-imagen.js).
   ===================================================================== */
/* alto de la cabecera en milímetros (la hoja mide 210 de ancho) y cómo se encuadra; z: dónde acaba el sitio del texto */
const FOT_V={residuos:{h:46,z:92,v:{modo:"lado",margen:740,dcha:.4}},piloto:{h:44,z:92,v:{modo:"lado",margen:740,dcha:.4}},anual:{h:96,z:126,v:{modo:"frente",ex:.77,min:13,libre:"izq"}}};
const FOT={k:"",im:{},va:false,t:0};
const fotClave=()=>[aceNeg(CFG.neg,CFG.sec),CFG.nombre,(CFG.logo||"").length,iniTipos().slice(0,7).join()].join("|");
const fotDe=k=>{if(k==="renovar")k="piloto";return FOT.im[k]&&FOT.k===fotClave()?{im:FOT.im[k],...FOT_V[k]}:null};
async function fotHaz(){if(FOT.va||!acePuede()||!CFG.nombre)return;const k=fotClave();if(FOT.k===k)return;FOT.va=true;const im={};
 try{const L=await aceTrae(),logo=await aceLogo(CFG.logo),conts=iniTipos().slice(0,7).map(t=>({k:t,c:T[t].c,p:!!(LERD[t]&&LERD[t].p),v:.8,ab:1}));
  for(const[n,o]of Object.entries(FOT_V)){const w=1680,h=Math.round(w*o.h/210),d=document.createElement("div");d.setAttribute("aria-hidden","true");d.style.cssText=`position:fixed;left:-${w+20}px;top:0;width:${w}px;height:${h}px;pointer-events:none`;document.body.append(d);
   const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#2B8150";x.fillRect(0,0,w,h);x.fillStyle="#236B42";for(let i=0;i<w;i+=153)x.fillRect(i-2,0,4,h);
   /* se copia nada más pintarlo: después el navegador borra el lienzo */
   const a=acera3d(L,d,{neg:aceNeg(CFG.neg,CFG.sec),nombre:CFG.nombre,logo,conts,pie:6,hora:11,quieto:true,...o.v});x.drawImage(a.cv,0,0,w,h);a.fin();d.remove();im[n]=c.toDataURL("image/jpeg",.87);
   await new Promise(r=>setTimeout(r,60))}
  FOT.im=im;FOT.k=k}
 catch(e){console.warn("Sin portada en 3D:",e.message)}finally{FOT.va=false}}
const fotPide=()=>{clearTimeout(FOT.t);FOT.t=setTimeout(()=>window.requestIdleCallback?requestIdleCallback(()=>fotHaz(),{timeout:3000}):fotHaz(),900)};
{const g0=go0;go0=function(){const r=g0.apply(this,arguments);if(curTab===3)fotPide();return r};
 const p0=planAbre;planAbre=function(){fotPide();return p0.apply(this,arguments)};
 if(curTab===3)fotPide()}
