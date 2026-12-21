/* =====================================================================
   v48 · Dominio propio
   La web vive en WEB y la app en APP (Cloudflare Pages, ver _worker.js y
   docs/dominio-propio.md). Se carga antes que nada, en <head>.
   1. Quien abre la dirección antigua (github.io, p. ej. una etiqueta QR ya
      impresa) pasa a la nueva con la misma ruta, y la primera vez se lleva los
      datos de ese dispositivo (localStorage) dentro del enlace (#migrar=…).
   2. La app nueva recibe esos datos, los guarda si el dispositivo aún no tenía
      nada en la dirección nueva y quita el #migrar= de la barra.
   Los datos nunca salen del navegador: van tras «#», que no se manda al servidor.
   ===================================================================== */
(function(){
 var APP="https://app.ecopunto.eu",WEB="https://ecopunto.eu",OLD=/https?:\/\/julentellocervantes\.github\.io\/ecopunto\/?/g;
 window.EP_DOM={app:APP,web:WEB};
 var L=location,h=L.hostname,MAX=1500000;
 function b64(u8){var s="",i;for(i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
 function unb64(t){t=t.replace(/-/g,"+").replace(/_/g,"/");var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
 function pipe(u8,T){return new Response(new Blob([u8]).stream().pipeThrough(new T("gzip"))).arrayBuffer().then(function(b){return new Uint8Array(b)})}
 function dump(){var o={},i,k;for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&k!=="ep_migrado")o[k]=localStorage.getItem(k)}return o}
 function haveData(){for(var i=0;i<localStorage.length;i++)if(/(^|:)ep_(cfg|recs|org)$/.test(localStorage.key(i)||""))return true;return false}

 /* 1 · Dirección antigua → dirección nueva */
 if(/\.github\.io$/.test(h)){
  try{window.stop()}catch(e){}
  var rest=L.pathname.replace(/^\/[^/]+/,"")||"/",dest;
  if(/^\/web(\/|$)/.test(rest))dest=WEB+(rest.slice(4).replace(/^\/?(index\.html)?$/,"/")||"/");
  else if(/^\/legal\//.test(rest))dest=WEB+rest;
  else dest=APP+rest;
  dest+=L.search;
  var hash=L.hash.replace(/^#/,""),go=function(p){L.replace(dest+(p?"#migrar="+p+(hash?"!"+encodeURIComponent(hash):""):(hash?"#"+hash:"")))};
  var data=null;
  try{if(!localStorage.getItem("ep_migrado")&&haveData())data=dump()}catch(e){}
  if(!data||typeof CompressionStream==="undefined"||/^\/web(\/|$)/.test(rest))return go("");
  pipe(new TextEncoder().encode(JSON.stringify(data)),CompressionStream).then(function(z){
   var p=b64(z);if(p.length>MAX)return go("");
   try{localStorage.setItem("ep_migrado",JSON.stringify(new Date().toISOString()))}catch(e){}
   go(p)}).catch(function(){go("")});
  return;
 }

 /* 2 · Llegada a la dirección nueva con datos */
 var m=/^#migrar=([A-Za-z0-9_-]+)(?:!(.*))?$/.exec(L.hash);
 if(!m)return;
 try{window.stop()}catch(e){}
 var back=L.pathname+L.search+(m[2]?"#"+decodeURIComponent(m[2]):""),done=function(){L.replace(back)};
 if(typeof DecompressionStream==="undefined")return done();
 pipe(unb64(m[1]),DecompressionStream).then(function(u8){
  if(haveData())return;
  var txt=new TextDecoder().decode(u8).replace(OLD,APP+"/"),o=JSON.parse(txt);
  Object.keys(o).forEach(function(k){if(typeof o[k]==="string")localStorage.setItem(k,o[k])});
  try{sessionStorage.setItem("ep_migrado_ok","1")}catch(e){}
 }).catch(function(){}).then(done);
})();
