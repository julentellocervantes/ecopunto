/* =====================================================================
   v50 · Los mismos ajustes en todos los dispositivos de la organización
   Los contenedores, el logo, dónde se tira cada cosa, lo que pesa un cubo lleno y los factores de CO2 se quedaban en el
   dispositivo en el que se ponían: el móvil del taller calculaba con otros kilos que el ordenador de la oficina.
   Ahora los guarda quien es responsable y viajan con los ajustes compartidos (XS.cf, sin SQL nuevo). El PIN y la dirección
   de los QR siguen siendo de cada dispositivo.
   ===================================================================== */
/* Un logo muy pesado no cabe en los ajustes compartidos: se queda donde se puso */
const cfDe=c=>{const o={};CF_K.forEach(k=>{if(!(k.startsWith("logo")&&String(c.logo||"").length>12e4))o[k]=c[k]});return JSON.parse(JSON.stringify(o))};
/* Del dispositivo a la organización. w: la configuración que se guarda. w0: lo que había al abrirla. Se comparte solo lo que se ha
   cambiado, encima de lo último que haya guardado otra persona. Sin w0 (una configuración importada), todo. solo: estas claves */
async function cfSube(w,w0,solo){xsLoad();try{await xsPull()}catch(e){}
 const sin=(a,b)=>a.filter(k=>!b.includes(k)),mezcla=(a,antes,ahora)=>[...new Set((a||[]).concat(sin(ahora,antes)))].filter(k=>!sin(antes,ahora).includes(k));
 if(!solo){XS.ex=w0?mezcla(XS.ex||w0.ex,w0.ex,w.ex):w.ex.slice();if(XS.neg)XS.neg.off=w0?mezcla(XS.neg.off,w0.off,w.off):w.off.slice();
  XS.mis=misFix((w.mis||[]).concat(XS.mis||[])).filter(m=>XS.ex.includes("ler"+m.c)||w.mis.some(x=>x.c===m.c))}
 const n=cfDe(w),a=w0?w0.cf:{},x=Object.assign({},XS.cf);(solo||CF_K).forEach(k=>{if(k in n&&(solo||!w0||!(k in x)||JSON.stringify(n[k])!==JSON.stringify(a[k])))x[k]=n[k]});XS.cf=x;
 return xsSave()}
/* De la organización al dispositivo */
function cfBaja(){if(!cloud())return;xsLoad();let c=0;
 if(XS.ex){tonAdd(XS.ex);tonQuita(TON.filter(k=>EXTRA.includes(k)&&!XS.ex.includes(k)));
  /* Lo que queda guardado aquí es lo de la organización: así no reaparece al volver a abrir */
  const off=XS.neg?XS.neg.off||[]:CFG.off;if(canon2(extOn(CFG))!==canon2(XS.ex)||canon2(CFG.off)!==canon2(off)){CFG.ex=XS.ex.slice();CFG.off=off.slice();S.set("ep_ext",[]);c=1}
  if(XS.neg)tonAdd(Object.keys(T).filter(k=>!EXTRA.includes(k)&&!off.includes(k)))}
 /* Lo anotado de un residuo que este dispositivo aún no conocía se había dejado fuera al recibirlo: se vuelve a pedir */
 if((XS.mis||[]).some(m=>!CFG.mis.some(x=>x.c===m.c))){CFG.mis=misFix(CFG.mis.concat(XS.mis));c=1;pull()}
 const K=XS.cf?CF_K.filter(k=>k in XS.cf&&JSON.stringify(XS.cf[k])!==JSON.stringify(CFG[k])):[];K.forEach(k=>CFG[k]=JSON.parse(JSON.stringify(XS.cf[k])));
 if(c||K.length)S.set("ep_cfg",CFG);if(!K.length)return;
 if(K.includes("fac"))Object.keys(FAC0).forEach(k=>FAC[k]=k in CFG.fac?CFG.fac[k]:FAC0[k]);
 if(K.includes("tx"))Object.keys(T0).forEach(k=>{const x=CFG.tx[k]||{};T[k].cont=x.cont||T0[k].cont;T[k].d=x.cont||T0[k].d;T[k].r=x.r||T0[k].r});
 try{brandUI();refreshViews()}catch(e){}}
/* La primera vez, lo que ya tuviera puesto quien es responsable */
const cfHay=()=>CFG.bins.length||CFG.logo||CFG.dias||["cal","fac"].some(k=>Object.keys(CFG[k]).length)||JSON.stringify(CFG.tx)!==JSON.stringify(defCfg(CFG.tp).tx);/* lo que viene de serie no cuenta: un ordenador recién entrado no debe imponer sus ajustes vacíos */
{const x0=xsSync;xsSync=async function(){const r=await x0.apply(this,arguments);try{if(xsCloud()){if(!XS.cf&&ORG.is_admin&&cfHay()){XS.cf=cfDe(CFG);xsSave()}cfBaja()}}catch(e){}return r}}
try{cfBaja()}catch(e){}
