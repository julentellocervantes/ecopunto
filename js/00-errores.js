/* =====================================================================
   v13 · Aviso de errores (gratis y sin cuentas nuevas)
   Se carga antes que nada. Cuando algo falla en JavaScript en un dispositivo,
   manda un aviso corto a Supabase (función ep_log_error, supabase/v13_errores.sql).
   No se envía nada personal: mensaje, archivo, línea, página sin parámetros,
   navegador y versión. Los responsables lo ven en admin.html → Errores.
   En localhost no se envía nada: se guarda en window.EP_ERRS para las pruebas.
   ===================================================================== */
(function(){
 var VER="39.0.0",URL0="https://dzznmsfskcuzsteofvnj.supabase.co",KEY0="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
 var sent={},count=0,MAX=10,LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
 window.EP_ERRS=[];window.EP_VER=VER;
 function ls(k){try{var v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}}
 function orgCode(){try{if(typeof ORG!=="undefined"&&ORG&&ORG.code)return ORG.code}catch(e){}
  var sp=ls("ep_space"),k=(!sp||sp==="main")?"ep_org":sp+":ep_org";return ls(k)||""}
 function noise(m,src){return !m||/ResizeObserver loop|^Script error\.?$|Non-Error promise rejection|AbortError|The play\(\) request|NotAllowedError: play/i.test(m)||/^(chrome|moz|safari)-extension:/.test(src||"")}
 function report(msg,src,line){
  msg=String(msg||"").slice(0,500);src=String(src||"");
  if(noise(msg,src))return;
  var key=msg+"|"+src+"|"+line;if(sent[key]||count>=MAX)return;sent[key]=1;count++;
  var d={msg:msg,src:src.replace(location.origin,"").replace(/[?#].*$/,""),line:line||null,
   page:location.pathname,ua:navigator.userAgent.slice(0,200),ver:VER};
  window.EP_ERRS.push(d);
  if(LOCAL||ls("ep_noerr"))return;
  var c=ls("ep_sb")||{},u=c.url||URL0,k=c.key||KEY0;
  try{fetch(u+"/rest/v1/rpc/ep_log_error",{method:"POST",keepalive:true,
   headers:{"Content-Type":"application/json",apikey:k,Authorization:"Bearer "+k},
   body:JSON.stringify({p_code:orgCode(),p_data:d})}).catch(function(){})}catch(e){}
 }
 window.epReport=report;
 addEventListener("error",function(e){if(e.target&&e.target!==window)return;/* fallos al cargar imágenes, etc. */
  report(e.message||(e.error&&e.error.message),e.filename,e.lineno)},true);
 addEventListener("unhandledrejection",function(e){var r=e.reason;
  var m=r&&(r.message||r.msg)||String(r);
  /* los fallos de red de Supabase ya se tratan en la app (cola sin conexión) */
  if(/Failed to fetch|NetworkError|Load failed|network/i.test(m))return;
  report("Promesa sin tratar: "+m,r&&r.stack?(String(r.stack).match(/(https?:\/\/[^\s)]+?):(\d+):\d+/)||[])[1]:"",r&&r.stack?+((String(r.stack).match(/:(\d+):\d+/)||[])[1]||0):0)});
})();
