(function(){
var SB_URL="https://dzznmsfskcuzsteofvnj.supabase.co",SB_KEY="sb_publishable_qRfbWDM6DjIav2M1Aa8QBQ_JHZQbzZK";
var T={papel:["Papel y cartón","#1F5FAF",3.9],envases:["Envases y plásticos","#F2C21F",1.9],vidrio:["Vidrio","#2B8150",.3],organico:["Orgánico","#7B4A26",.2],pilas:["Pilas y baterías","#C23A2C",0],electronica:["Electrónica reciclada","#D9711C",1],reuso:["Electrónica reutilizada","#2B8150",20],toner:["Tóner y cartuchos","#5B3E8C",1],bombillas:["Bombillas y lámparas","#E3B53C",.3],quimicos:["Productos químicos","#A8326A",0],resto:["Resto","#5E6366",0],aceite:["Aceite usado","#B08D2E",0]};
var MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
var q=new URLSearchParams(location.search),slug=q.get("p")||"",badge=q.has("badge"),m=document.getElementById("m");
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var fmt=function(n){return(Math.round(n*10)/10).toLocaleString("es-ES")},fq=function(n){return n>=10?Math.round(n).toLocaleString("es-ES"):fmt(n)};
if(badge)document.body.classList.add("badge");
var fallo=function(t,txt,retry){if(badge){m.innerHTML='<p class="msg">'+esc(t)+"</p>";return}
 m.innerHTML='<section class="card err" role="alert"><p class="kick">Impacto en reciclaje</p><h1>'+esc(t)+"</h1><p>"+esc(txt)+'</p><div class="acc">'+(retry?'<button type="button" class="pri" id="rt">Reintentar</button>':"")+'<a href="./web/">Conocer EcoPunto</a></div></section>';
 if(retry)document.getElementById("rt").onclick=function(){location.reload()}};
if(!/^[a-f0-9]{6,40}$/.test(slug)){fallo("Enlace no válido","Falta el código de la organización o está incompleto. Pide de nuevo el enlace a quien te lo pasó: se copia desde EcoPunto, en Ajustes › Página pública de impacto.");return}
fetch(SB_URL+"/rest/v1/rpc/ep_public_stats",{method:"POST",headers:{"apikey":SB_KEY,"Content-Type":"application/json"},body:JSON.stringify({p_slug:slug})})
.then(function(r){return r.json()}).then(function(d){
 if(!d||!d.name){fallo("Página no disponible","Esta página no existe o la organización la ha desactivado.");return}
 var fac=d.fac||{},F=function(k){var v=Number(fac[k]);return v>=0&&v<1000?v:(T[k]?T[k][2]:0)};
 var tot=0,co2=0,rows=[];Object.keys(d.tot||{}).forEach(function(k){var kg=Number(d.tot[k])||0;tot+=kg;co2+=kg*F(k);rows.push([k,kg])});
 var mes=0;Object.keys(d.mes||{}).forEach(function(k){mes+=Number(d.mes[k])||0});
 var nm=esc(d.name),self=location.href.replace(/[?&]badge=1/,"");document.title="Impacto en reciclaje · "+d.name;
 if(badge){m.innerHTML='<a class="bd" href="'+esc(self)+'" target="_blank" rel="noopener"><p>Reciclaje medido con EcoPunto</p><h1>'+nm+'</h1><div class="r"><div><b>'+fq(tot)+'</b><small>kg separados</small></div><div class="g"><b>'+fq(co2)+'</b><small>kg CO2e evitados</small></div></div></a>';return}
 rows.sort(function(a,b){return b[1]-a[1]});var mx=rows.length?rows[0][1]:1;
 var since=d.since?new Date(d.since).toLocaleDateString("es-ES",{month:"long",year:"numeric"}):"";
 var months=[],n=new Date();for(var i=11;i>=0;i--){var x=new Date(n.getFullYear(),n.getMonth()-i,1),key=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0"),f=(d.months||[]).filter(function(y){return y.m===key})[0];months.push([MES[x.getMonth()],f?Number(f.kg):0])}
 while(months.length>3&&!months[0][1])months.shift();/* v24: sin meses vacíos de antes de empezar */
 var mm=Math.max.apply(null,[1].concat(months.map(function(x){return x[1]})));
 m.innerHTML='<section class="card"><p class="kick">Impacto en reciclaje</p><h1>'+nm+'</h1><p class="lead">'+(since?"Desde "+esc(since)+", ":"")+"cada recogida se pesa o se estima y se anota. Estas son las cifras de toda la organización.</p></section>"+
 '<section class="card"><div class="big"><div><b>'+fq(tot)+'</b><small>kg de residuos separados</small></div><div class="g"><b>'+fq(co2)+'</b><small>kg de CO2e evitados</small></div><div><b>'+fq(mes)+'</b><small>kg este mes</small></div></div>'+
 '<div class="eq"><span>≈ '+fq(co2/0.15)+' km en coche que no se han emitido</span><span>≈ '+fq(co2/22)+' árboles absorbiendo CO2 un año</span></div></section>'+
 (rows.length?'<section class="card"><h2>Por tipo de residuo</h2><div class="bars">'+rows.map(function(r){var t=T[r[0]]||[r[0],"#5E6366"];return'<div class="bar" style="--c:'+t[1]+';--w:'+Math.max(2,r[1]/mx*100)+'%"><span>'+esc(t[0])+'</span><i></i><span>'+fmt(r[1])+' kg</span></div>'}).join("")+"</div></section>":"")+
 '<section class="card"><h2>'+(months.length<12?"Mes a mes":"Últimos 12 meses")+'</h2><div class="mb" role="img" aria-label="Kilos por mes en los últimos '+months.length+' meses">'+months.map(function(x){return'<div title="'+x[0]+': '+fmt(x[1])+' kg"><i style="--h:'+(x[1]/mm*100)+'%"></i><small>'+x[0]+"</small></div>"}).join("")+"</div></section>"+
 '<footer><p>Datos medidos con <a href="./web/">EcoPunto</a>. CO2 calculado con factores orientativos por tipo de residuo.</p></footer>';
}).catch(function(){fallo("Sin conexión","No se pudieron cargar los datos. Comprueba la conexión y prueba de nuevo.",true)});
})();
