/* ---------- Configuración de la organización ---------- */
const b64e=s=>{const u=new TextEncoder().encode(s);let b="";u.forEach(c=>b+=String.fromCharCode(c));return btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const decCfg=s=>{try{const b=atob(String(s).replace(/-/g,"+").replace(/_/g,"/"));const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))));return o&&typeof o==="object"?o:null}catch(e){return null}};
const lines=s=>[...new Set(String(s).split(/\n/).map(x=>x.trim().slice(0,60)).filter(Boolean))].slice(0,40);
let W=null,W0=null;
/* v50 · Los tipos marcados son los que se ven al anotar (TON), vengan de este dispositivo o de la organización. Antes salían los de
   este dispositivo, y al guardar desde un segundo ordenador se borraban los tipos de toda la organización */
function openCfg(src,imp){closeSheetQ();W=fixCfg(JSON.parse(JSON.stringify(src||CFG)));W0=null;
 if(!src){W.ex=TON.filter(k=>EXTRA.includes(k));W.off=Object.keys(T).filter(k=>!EXTRA.includes(k)&&!TON.includes(k));if(cloud())W.mis=misFix(W.mis.concat(XS.mis||[]));W0={ex:W.ex.slice(),off:W.off.slice(),cf:cfDe(W)}}if(cloud()){W.nombre=ORG.name;W.gL=GL;W.gP=GP.toLowerCase();W.zonas=ZONAS.slice();W.grupos=CLASES.slice()}if(!W.base)W.base=CFG.base||"";$("#cfimp").hidden=!imp;renderCfg();$("#cfg").hidden=false;$("#cfg").scrollTop=0;$("#cfx").focus()}
function closeCfg(){$("#cfg").hidden=true;W=null;stb.focus()}
function renderCfg(){
 seg("#cftp",Object.keys(PRE).map(k=>[k,PRE[k].n]),W.tp,v=>{readCfg();const o=PRE[W.tp],p=PRE[v],same=(a,b)=>a.join("\n")===b.join("\n");
  if(same(W.zonas,o.zonas))W.zonas=p.zonas.slice();if(same(W.grupos,o.grupos))W.grupos=p.grupos.slice();
  ["gL","gP","lu","tag"].forEach(k=>{if(W[k]===o[k])W[k]=p[k]});if(canon(W.tx)===canon(o.tx))W.tx=JSON.parse(JSON.stringify(p.tx));W.tp=v;renderCfg()});
 $("#cfn").value=W.nombre;$("#cftg").value=W.tag;$("#cfgl").value=W.gL;$("#cfgp").value=W.gP;$("#cflu").value=W.lu;
 $("#cfz").value=W.zonas.join("\n");$("#cfg2").value=W.grupos.join("\n");
 const fila=k=>{const t=T0[k],x=W.tx[k]||{},l=LERD[k];return `<details><summary><input type="checkbox" data-k="${k}"${tipoOn(W,k)?" checked":""} aria-label="Recogemos ${esc(t.n)}">${t.e} <span>${esc(t.n)}</span>${l?`<small class="cfle">${l.c}</small>`:""}</summary><div class="f2">
<div><label for="tc_${k}">Dónde se tira</label><input id="tc_${k}" data-f="cont" data-k="${k}" value="${esc(x.cont||t.cont)}" autocomplete="off"></div>
<div><label for="tr_${k}">Quién lo vacía</label><input id="tr_${k}" data-f="r" data-k="${k}" value="${esc(x.r||t.r)}" autocomplete="off"></div>
<div style="grid-column:1/-1"><label for="tk_${k}">Kg de una papelera de 30 L llena</label><input id="tk_${k}" data-f="cal" data-k="${k}" inputmode="decimal" value="${String(Math.round(30*(W.cal[k]||DENS[k])*10)/10).replace(".",",")}" autocomplete="off"></div></div></details>`},ks=Object.keys(T0);
 $("#cfty").innerHTML=ks.filter(k=>!LERD[k]).map(fila).join("");$("#cftl").innerHTML=ks.filter(k=>LERD[k]).map(fila).join("");
 const fcam=k=>`<div class="field" style="margin:0"><label for="ff_${k}">${esc(FNAME(k))} <small>(por defecto ${String(FAC0[k]).replace(".",",")})</small></label><input id="ff_${k}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" value="${k in W.fac?String(W.fac[k]).replace(".",","):""}" placeholder="${String(FAC0[k]).replace(".",",")}"></div>`,fks=Object.keys(FAC0).filter(k=>!LERD[k]||tipoOn(W,k)),f0=fks.filter(k=>LERD[k]&&!FAC0[k]);
 /* v50 · los que cuentan 0 (aceite, filtros, disolventes…) van plegados: solo hacen falta si el gestor da su cifra */
 $("#cffac").innerHTML=fks.filter(k=>!f0.includes(k)).map(fcam).join("")+(f0.length?`<details class="cff0"${f0.some(k=>k in W.fac)?" open":""}><summary>Residuos que cuentan 0 kg de CO2: ${f0.length}</summary><div class="facs">${f0.map(fcam).join("")}</div></details>`:"");
 const cl=cloud();$("#cfcl").hidden=!cl;if(cl)$("#cfcl").innerHTML="Estás conectado a «"+esc(ORG.name)+"». Su nombre, sus "+esc(GP.toLowerCase())+" y sus zonas son compartidos: los cambia un responsable en Ajustes → Responsables.";
 ["#cfn","#cfgl","#cfgp","#cfz","#cfg2"].forEach(id=>{$(id).readOnly=cl});
 $("#cfdias").value=String(W.dias||0);$("#cfb").value=W.base;$("#cfpin").value="";pinHint();logoPrev();cfgSync()}
function pinHint(){$("#cfpinh").textContent=W.pin?"PIN puesto. Escribe otro para cambiarlo.":"Se pedirá en este dispositivo para borrar registros o cambiar esta configuración.";$("#cfpinx").hidden=!W.pin}
function logoPrev(){$("#cflgp").innerHTML=W.logo?`<img src="${W.logo}" alt="Logo">`:"Sin logo";$("#cflgx").hidden=!W.logo}
function loadLogo(f){return new Promise((ok,ko)=>{if(!f||!/^image\//.test(f.type)){ko();return}const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const m=260,k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok([c.toDataURL("image/png"),c.width/c.height])};im.onerror=()=>{URL.revokeObjectURL(u);ko()};im.src=u})}
$("#cflg").onchange=e=>{loadLogo(e.target.files[0]).then(([u,r])=>{W.logo=u;W.logoR=r;logoPrev()}).catch(()=>toast("No he podido leer esa imagen"));e.target.value=""};
$("#cflgx").onclick=()=>{W.logo="";logoPrev()};$("#cfpinx").onclick=()=>{W.pin="";pinHint();toast("PIN quitado. Guarda para aplicarlo.")};
const canon2=a=>(a||[]).slice().sort().join();
const canon=o=>JSON.stringify(Object.keys(o||{}).sort().map(k=>[k,o[k].cont||"",o[k].r||""]));
function readCfg(){if(!W)return;const v=id=>$(id).value.trim();
 W.nombre=v("#cfn").slice(0,80);W.tag=v("#cftg").slice(0,12);W.gL=v("#cfgl").slice(0,20)||PRE[W.tp].gL;W.gP=v("#cfgp").slice(0,24)||PRE[W.tp].gP;W.lu=v("#cflu").slice(0,60)||PRE[W.tp].lu;
 const z=lines($("#cfz").value),g=lines($("#cfg2").value);if(z.length)W.zonas=z;if(g.length)W.grupos=g;
 const ck=$$("#cfty input[type=checkbox],#cftl input[type=checkbox]");W.off=ck.filter(c=>!c.checked&&!EXTRA.includes(c.dataset.k)).map(c=>c.dataset.k);W.ex=ck.filter(c=>c.checked&&EXTRA.includes(c.dataset.k)).map(c=>c.dataset.k);W.dias=+$("#cfdias").value||0;
 W.tx={};W.cal={};$$("#cfty input[data-f],#cftl input[data-f]").forEach(i=>{const k=i.dataset.k,f=i.dataset.f,x=i.value.trim();
  if(f==="cal"){const n=parseFloat(x.replace(",","."));if(n>0&&n<500&&Math.abs(n/30-DENS[k])>.002)W.cal[k]=Math.round(n/30*1000)/1000}
  else if(x&&x!==T0[k][f])(W.tx[k]=W.tx[k]||{})[f]=x.slice(0,60)});
 $$("#cffac input").forEach(i=>{const k=i.dataset.k,x=i.value.trim().replace(",",".");delete W.fac[k];if(!x)return;const n=parseFloat(x);if(/^\d+(\.\d+)?$/.test(x)&&n>=0&&n<1000&&n!==FAC0[k])W.fac[k]=n});
 W.base=v("#cfb").slice(0,300);const pn=v("#cfpin");if(/^\d{4,8}$/.test(pn)){W.pin=hsh(pn);$("#cfpin").value="";pinHint()}}
function cfgSync(){$("#cfgh").textContent="3. "+cap(W.gP);fillBinForm();binsR();baseHint();cfgQR()}
function fillBinForm(){const zs=$("#bnz"),zv=zs.value;zs.innerHTML=W.zonas.map(z=>`<option>${esc(z)}</option>`).join("");if(W.zonas.includes(zv))zs.value=zv;
 const ts=$("#bnt"),tv=ts.value,on=Object.keys(T0).filter(k=>tipoOn(W,k));ts.innerHTML=on.map(k=>`<option value="${k}">${T0[k].e} ${esc(T0[k].n)}</option>`).join("");if(on.includes(tv))ts.value=tv;
 const ls=$("#bnl"),lv=ls.value;ls.innerHTML=LITBIN.map(x=>`<option value="${x[2]}">${esc(x[1])}</option>`).join("");if(lv)ls.value=lv}
const wKg=b=>b.k>0?b.k:r1((b.l||30)*(W.cal[b.t]||DENS[b.t]||.1));
function binsR(){$("#cfbl").innerHTML=W.bins.length?W.bins.map((b,i)=>`<div class="rec"><span aria-hidden="true">${T0[b.t]?T0[b.t].e:"?"}</span><span>${esc(b.n)}<small>${esc(b.z)} · ${esc(litName(b.l))} · lleno ≈ ${fmt(wKg(b))} kg</small></span><b></b><button type="button" class="x" data-i="${i}" aria-label="Quitar contenedor: ${esc(b.n)}">×</button></div>`).join(""):'<p class="empty">Aún no hay contenedores. Añade uno abajo: cada uno tendrá su propio QR.</p>';
 $$("#cfbl .x").forEach(x=>x.onclick=()=>{W.bins.splice(+x.dataset.i,1);binsR();cfgQR();toast("Contenedor quitado")})}
function baseHint(){const b=W.base||defBase(),h=$("#cfbh");$("#cfb").placeholder=defBase()||"https://tu-centro.github.io/ecopunto/";
 h.textContent=/^https:\/\//.test(b)?"Los QR abrirán: "+b:/^http:\/\/(localhost|127\.)/.test(b)?"Ahora mismo es una dirección local de pruebas: los móviles no podrán abrirla. Cuando publiquéis la app, escribe aquí su dirección https://.":"Para que los QR funcionen, la app tiene que estar publicada en una web https:// (por ejemplo GitHub Pages o Netlify). Escribe aquí su dirección."}
function binURL(b,base){const p=new URLSearchParams({t:b.t,z:b.z,l:String(b.l)});if(cloud())p.set("o",ORG.code);if(b.n)p.set("n",b.n);if(b.k)p.set("k",String(b.k));return base+"?"+p}
function qrSVG(text,ecl){const q=qrcode(0,ecl||"M");q.addData(text);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true,alt:"Código QR"})}
function cfgURL(){const c=Object.assign({},W);delete c.base;delete c.logo;delete c.logoR;delete c.pin;return (W.base||defBase()||"https://")+"?cfg="+b64e(JSON.stringify(c))}
function cfgQR(){try{$("#cfqr").innerHTML=qrSVG(cfgURL(),"L")}catch(e){$("#cfqr").innerHTML='<p class="hint" style="max-width:220px">Hay demasiados datos para un solo QR. Usa «Copiar enlace».</p>'}}
$("#cfg").addEventListener("change",e=>{if(e.target.closest("#bnn,#bnz,#bnt,#bnl,#bnk"))return;readCfg();cfgSync()});
$("#badd").onclick=()=>{readCfg();const kx=$("#bnk").value.trim().replace(",","."),kn=kx?parseFloat(kx):0,er=$("#berr");
 if(kx&&!(/^\d+(\.\d+)?$/.test(kx)&&kn>0&&kn<1000)){er.textContent="Escribe los kilos con un número, por ejemplo 3,5, o déjalo vacío.";$("#bnk").focus();return}
 if(W.bins.length>=60){er.textContent="Máximo 60 contenedores.";return}
 er.textContent="";const t=$("#bnt").value;if(!T0[t])return;W.bins.push({n:$("#bnn").value.trim().slice(0,40)||T0[t].n,z:$("#bnz").value,t,l:+$("#bnl").value||30,k:kn||0});
 $("#bnn").value="";$("#bnk").value="";binsR();cfgQR();toast("✓ Contenedor añadido")};
/* v54.5 · Corrección Q y no H: el logo tapa un 6 % y Q aguanta un 25 %. Con H los cuadros eran más pequeños y desde lejos se leía peor */
/* Etiqueta QR impresa (v45.1): QR grande con el logo de la organización en el centro su nombre justo debajo y, debajo del nombre, el logo de EcoPunto (sin nombre, solo «EcoPunto») */
const EP_MARK='<svg class="etq-mk" viewBox="0 0 48 48" aria-hidden="true"><rect x="1.5" y="1.5" width="45" height="45" rx="13" fill="#2B8150"/><g fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"><path d="M27.4 10.4A14 14 0 0 1 37.5 27.9"/><path d="M34.1 33.7A14 14 0 0 1 13.9 33.7"/><path d="M10.5 27.9A14 14 0 0 1 20.6 10.4"/></g><g fill="#fff"><path d="M33.8 26.8L36.3 31.9L41.1 28.9z"/><path d="M16.7 31.1L11.0 30.7L11.2 36.4z"/><path d="M21.5 14.1L24.7 9.4L19.7 6.7z"/></g><circle cx="24" cy="24" r="5" fill="#fff"/></svg>';
function etqHTML(b,base){const t=T0[b.t],nm=W.nombre||"",lg=W.logo||"",r=W.logoR||1;
 const mid=lg?`<span class="etq-lg${r>1.6?" anc":""}"><img src="${lg}" alt="${nm?"Logo de "+esc(nm):"Logo"}"></span>`:`<span class="etq-lg ep">${EP_MARK}</span>`;
 return `<div class="etq" style="--c:${t.c};--tc:${tc(t.c)}"><div class="etq-cab">${esc(t.n)}${LERD[b.t]?`<small>LER ${LERD[b.t].c}${LERD[b.t].p?" · Residuo peligroso":""}</small>`:""}</div><div class="etq-qr">${qrSVG(binURL(b,base),"Q")}${mid}</div>${nm?`<div class="etq-nm${nm.length>22?" xl":nm.length>13?" l":""}">${esc(nm)}</div><div class="etq-ep">${EP_MARK}<span class="etq-wm"><span>Eco</span>Punto</span></div>`:`<div class="etq-wm"><span>Eco</span>Punto</div>`}<div class="etq-pie"><b>${esc(b.n)}${b.z?" · "+esc(zonaL(b.z)):""}</b><small>Al vaciarlo, escanéalo con la cámara del móvil</small></div></div>`}
$("#bprint").onclick=()=>{readCfg();const base=W.base||defBase();
 if(!W.bins.length){$("#berr").textContent="Añade al menos un contenedor para imprimir su QR.";return}
 if(!/^https?:\/\//.test(base)){$("#cfbh").textContent="Falta la dirección web de la app (https://…). Sin ella, el QR no sabe qué abrir.";$("#cfb").focus();return}
 const imp=()=>{$("#printv").innerHTML=W.bins.map(b=>etqHTML(b,base)).join("");setTimeout(()=>window.print(),80)};
 if(cloud()||!sb){imp();return}
 /* v48 · Sin organización compartida, el QR no lleva código: lo que anoten otros móviles no llega a nadie */
 xDlg("Antes de imprimir, comparte la organización",`<p class="wsub">Ahora mismo los registros se guardan solo en este dispositivo. Si imprimes ya las etiquetas, lo que anote el resto del equipo se quedará en su móvil y no lo verás.</p><p class="wsub">Al compartirla, cada QR lleva el código de tu organización. Si la compartes más adelante, tendrás que imprimir las etiquetas otra vez.</p>
  <button type="button" class="btn" id="bpshare">Compartir la organización</button><button type="button" class="btn ghost" id="bpsolo">Imprimir solo para este dispositivo</button>`);
 $("#bpsolo").onclick=()=>{xDlgClose();imp()};
 $("#bpshare").onclick=()=>{S.set("ep_cfg",W);S.set("ep_ext",[]);try{sessionStorage.setItem("ep_skip","share")}catch(e){}location.reload()}};
$("#cfcp").onclick=async()=>{readCfg();const u=cfgURL();try{await navigator.clipboard.writeText(u);toast("✓ Enlace copiado")}catch(e){prompt("Copia este enlace:",u)}};
/* Con organización compartida se espera un momento a que llegue al servidor: la página se recarga después */
$("#cfsv").onclick=async()=>{readCfg();const w=W,w0=W0;Object.keys(DENS).forEach(k=>{if((w.cal[k]||0)!==(CFG.cal[k]||0))w.cald[k]=isoD()});S.set("ep_cfg",w);S.set("ep_ext",[]);if(cloud()&&ORG.is_admin){$("#cfsv").disabled=true;try{await Promise.race([cfSube(w,w0),new Promise(r=>setTimeout(r,3000))])}catch(e){}$("#cfsv").disabled=false}
 if(w.tp!==CFG.tp&&!cloud()&&recs.length&&recs.every(r=>String(r.id)[0]==="s"))S.set("ep_recs","demo");if(w.nombre&&(!meta.centro||meta.centro===CFG.nombre)){meta.centro=w.nombre;S.set("ep_meta",meta)}toast("✓ Configuración guardada");try{sessionStorage.setItem("ep_skip","1")}catch(e){}
 setTimeout(()=>{try{history.replaceState(null,"",location.pathname)}catch(e){}location.reload()},450)};
$("#cfx").onclick=closeCfg;$("#scfg").onclick=async()=>{if(await askPin("Escribe el PIN para cambiar la configuración."))openCfg(null,false)};$("#sqr").onclick=openScan;
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(!$("#ql").hidden)closeQL();else if(!$("#scan").hidden)stopScan();else if(!$("#cfg").hidden)closeCfg()});

