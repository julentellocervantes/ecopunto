/* ---------- Instalar y funcionar sin conexión ---------- */
let bip=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();bip=e;$("#sins").hidden=false});
$("#sins").onclick=async()=>{if(!bip)return;bip.prompt();try{await bip.userChoice}catch(e){}bip=null;$("#sins").hidden=true};
window.addEventListener("appinstalled",()=>{$("#sins").hidden=true;toast("✓ App instalada")});
{const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
 if(ios&&!sa){const h=$("#sinh");h.hidden=false;h.textContent="En iPhone o iPad: pulsa Compartir y después «Añadir a pantalla de inicio». Luego registra con el botón Escanear de la app, para que los datos se queden en la app instalada."}}
/* Actualización automática: busca versión nueva al abrir y al volver a la app; si llega, recarga sola (o avisa si estás escribiendo).
   Quien abre la app ya publicada la nueva tiene la página entera en esa versión: no hay nada que recargar. Hasta la 50 podían
   mezclarse archivos de dos versiones, así que al venir de ellas sí se recarga. */
if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
 const SW=navigator.serviceWorker,had=!!SW.controller,copias=()=>window.caches?caches.keys().then(k=>k.filter(x=>/^ecopunto-v\d/.test(x)).map(x=>x.slice(10))).catch(()=>[]):Promise.resolve([]);let done=false,entera=false;
 /* al cambiar, la copia de la anterior todavía está: la recién llegada es la de número más alto */
 if(had)copias().then(k=>{entera=k.length>0&&k.every(v=>parseInt(v,10)>50)});
 SW.addEventListener("controllerchange",async()=>{if(!had||done)return;if(entera&&(await copias()).sort((a,b)=>a.localeCompare(b,"es",{numeric:true})).pop()===window.EP_VER)return;done=true;const ae=document.activeElement,busy=ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&ae.value;
  if(busy){const t=$("#toast");t.textContent="Hay una versión nueva. Toca aquí para verla.";t.classList.add("on");t.style.pointerEvents="auto";t.onclick=()=>location.reload()}else location.reload()});
 window.addEventListener("load",()=>{SW.register("sw.js",{updateViaCache:"none"}).then(reg=>{const up=()=>reg.update().catch(()=>{});up();document.addEventListener("visibilitychange",()=>{if(!document.hidden)up()});setInterval(up,30*60e3)}).catch(()=>{})})}
window.addEventListener("online",()=>toast("Conexión recuperada"));window.addEventListener("offline",()=>toast("Sin conexión: la app sigue funcionando"));

/* ---------- Abrir desde un QR o un enlace ---------- */
{const P=new URLSearchParams(location.search),clean=()=>{try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}};
 if(P.has("o")&&sb&&(!ORG||ORG.code!==P.get("o").toUpperCase())){S.set("ep_seen",1);conecta(P.get("o"),false)}
 /* v50 · El enlace de una sede: ?org=CÓDIGO&sede=ID. Se guarda hasta estar conectado */
 if(P.has("org")&&P.get("sede"))try{sessionStorage.setItem("ep_sdin",P.get("sede").slice(0,20))}catch(e){}
 if(P.has("org")){const c=P.get("org");clean();enter();if(sb){S.set("ep_seen",1);const r=S.get("ep_recs",[]);if(Array.isArray(r)&&r.length&&r.every(x=>String(x.id)[0]==="s"))S.set("ep_recs",[]);conecta(c,false)}else toast("Esta copia de la app no tiene servidor para compartir datos")}
 else if(P.has("t")){clean();enter();alEntrar(()=>openQL(parseBin(P)))}
 else if(P.has("cfg")){const c=decCfg(P.get("cfg"));clean();enter();if(c)alEntrar(()=>openCfg(c,true));else toast("El enlace de configuración no es válido")}
 else if(P.has("scan")){clean();enter();alEntrar(()=>openScan())}
 else if(P.has("demo")&&(!PUERTA||SP.list.some(x=>x.id!=="demo"&&accEn(x.id)))){const k=P.get("demo");clean();document.addEventListener("DOMContentLoaded",()=>{if(SP.id!=="demo"||!/\(demo\)$/.test(CFG.nombre))startDemo(k);else enter()})}}
