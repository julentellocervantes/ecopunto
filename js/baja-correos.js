/* correos.html · Dejar de recibir los correos con el enlace que lleva cada uno, sin entrar en la app.
   Hace falta pulsar el botón: hay antivirus que abren los enlaces de los correos y darían de baja a quien no lo ha pedido. */
(function(){
 var SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
 var t=new URLSearchParams(location.search).get("t")||"",b=document.getElementById("baja"),p=document.getElementById("txt"),h=document.getElementById("tit");
 function di(a,x){h.textContent=a;p.textContent=x;b.hidden=true;h.focus()}
 if(!/^[0-9a-f-]{36}$/i.test(t)){di("Ese enlace no está completo","Ábrelo desde el correo o elige lo que recibes en Ajustes, dentro de la app.");return}
 b.hidden=false;
 b.onclick=function(){b.disabled=true;
  fetch(SB_URL+"/rest/v1/rpc/ep_correo_baja",{method:"POST",headers:{apikey:SB_KEY,Authorization:"Bearer "+SB_KEY,"Content-Type":"application/json"},body:JSON.stringify({p_token:t})})
   .then(function(r){if(!r.ok)throw 0;return r.json()})
   .then(function(ok){ok?di("Hecho","Ya no te llegarán avisos ni resúmenes. Puedes volver a activarlos cuando quieras en Ajustes, dentro de la app."):di("Ese enlace ya no vale","Elige lo que recibes en Ajustes, dentro de la app.")})
   .catch(function(){b.disabled=false;p.textContent="No hay conexión con el servidor. Prueba otra vez en un momento."})}
})();
