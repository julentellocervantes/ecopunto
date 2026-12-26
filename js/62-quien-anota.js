/* =====================================================================
   v50 · Quien anota ve lo suyo
   En una organización compartida, casi todos entran con el código, desde su móvil, para anotar. Al abrir la app ven lo que
   necesitan para eso, no los avisos y la puesta en marcha de quien la lleva.
   1. Inicio: anotar, dónde va cada cosa, el mes, las últimas recogidas, la liga, el reto y el mapa. «Personalizar» lo cambia.
   2. Avisos: contenedores por vaciar, incidencias y retos.
   3. v58.1 · El plan es de toda la organización: cualquiera ve cuál es («Tu plan», sin precios ni pagos) y abre todo lo que
      incluye: la carpeta, los informes, ESG, «Para dirección» y las sedes. Lo que el plan no trae no se le enseña cerrado.
   4. Cambiar el plan, los ajustes y las cifras de la empresa sigue siendo de quien es responsable: el servidor no lo admite de
      nadie más, así que aquí tampoco se ofrece.
   5. Con el código a secas no llegan las entregas, los gestores ni los equipos (el servidor pide una cuenta aceptada: el código
      está en un cartel). Se dice, y se ofrece entrar con la cuenta.
   ===================================================================== */
const QA_W=["quick","find","mes","last","liga","reto","mapa"],QA_AV=["full","inc","reto","parado"],
 /* lo que solo puede hacer quien es responsable */
 QA_NO=["Copia de seguridad e importar CSV","Vista de Inicio para dirección","Piloto automático","Gestores autorizados","Plan contra el desperdicio de comida"],
 /* lo que no llega si se entra solo con el código */
 QA_CTA=["Importar del gestor","Coste y retorno"],
 /* entrada del menú → fila de la tabla de planes */
 QA_PLAN={"Equipos e inventario":5,"Liga y retos":6,"Indicadores ESG (GRI 306)":4,"Informe anual PDF":4,"Informe CSRD (ESRS E5)":4,"Resumen para dirección":8,"Coste y retorno":8};

/* Entra solo con el código, sin una cuenta aceptada en el equipo */
const qaSolo=()=>esEquipo()&&!eqRole();
/* Mira, pero no cambia las cifras ni los ajustes de la empresa */
const qaMira=()=>!!cloud()&&!ORG.is_admin;
/* Lo que no entra en el plan (los equipos, o la liga en el Esencial): a quien anota no se le enseña una pestaña cerrada que no puede abrir */
const qaSinRaee=()=>esEquipo()&&plnFalta(5),qaVe=v=>plnCierra(v)===null;
function qaInicio(){const s=wState();
 if(esEquipo()){if(!s.eq&&!s.pre&&!s.o.length){s.eq=s.h.slice();s.h=wIds().filter(k=>!QA_W.includes(k));wSave();wLayout()}}
 else if(s.eq){s.h=s.eq;delete s.eq;wSave();wLayout()}
 /* a quien anota le hace más falta saber dónde va algo que cómo va el mes; a quien la lleva, al revés */
 {const f=$('#wg>.w[data-w="find"]'),m=$('#wg>.w[data-w="mes"]');if(f&&m&&!!(f.compareDocumentPosition(m)&2)===esEquipo())esEquipo()?f.after(m):f.before(m)}
 /* v58.2 · dibujar el mapa no es cosa de quien anota, y a un local de una sola zona no le hace falta: les sale cuando ya está dibujado */
 const m=$('#wg>.w[data-w="mapa"]');if(m){mapLoad();m.toggleAttribute("data-sin",!MAP.pl.length&&(esEquipo()||!mpCan()||ZONAS.length<2))}}
function qaBalance(){const p=$("#p4"),eq=esEquipo();if(eq&&p.dataset.v&&!qaVe(p.dataset.v))setView("res");
 let b=$("#qapie");if(!qaSolo()){if(b)b.remove();return}
 const k=eqPend()?"p":"c";if(!b||b.dataset.k!==k){if(b)b.remove();b=document.createElement("p");b.id="qapie";b.className="qapie";b.dataset.k=k;
  b.innerHTML=k==="p"?`<span>${EQ_ESPERA}</span> <span>Hasta entonces no se ven las entregas, los gestores ni los equipos.</span>`:
   `<span>Has entrado solo con el código. Con tu cuenta ves también las entregas, los gestores y los equipos.</span> <button type="button" class="lnk" id="qaentra">Entrar con mi cuenta</button>`;
  const e=b.querySelector("#qaentra");if(e)e.onclick=()=>cuEntrar({cta:1})}
 /* en la carpeta y las entregas, donde se nota lo que falta, va arriba */
 const D=$("#p4 .dash"),arr=["carp","ges"].includes(p.dataset.v);if(arr?b.nextElementSibling!==D:b.previousElementSibling!==D)arr?D.before(b):D.after(b)}
/* La carpeta de quien no es responsable: sin los botones que cambian datos de la empresa ni, si no entra en el plan, la descarga */
const QA_CP=["ent","gst","tas","pel","rae","des"];
{const c0=cpData;cpData=function(){const C=c0.apply(this,arguments);if(!qaSolo())return C;
 /* lo que no llega no «falta»: no se cuenta */
 const L=C.L.filter(x=>!QA_CP.includes(x.id)),V=L.filter(x=>x.e!=="na");return Object.assign({},C,{L,q:"",ok:V.filter(x=>x.e==="ok").length,tot:V.length,falta:V.filter(x=>x.e!=="ok")})}}
{const d0=dirCumView;dirCumView=function(){const r=d0.apply(this,arguments);if(!qaMira())return r;
 $$('#dircum .cpq,#cpside .cpqs,#dircum :is([data-cp="gst"],[data-cp="tas"],[data-cp="des"]) [data-cpa]').forEach(x=>x.remove());
 if(esEquipo()&&cpPil())$$("#cpzip,#cpside .cpno").forEach(x=>x.remove());
 if(qaSolo()){const z=$("#cpzip"),h=z&&z.nextElementSibling,f=$("#dircum .cpfr");if(z){if(h&&h.classList.contains("hint"))h.remove();z.remove()}
  if(f)f.textContent="Lo que se puede comprobar con el código. El resto se ve con tu cuenta."}
 return r}}
/* sin las entregas a la vista, no se puede decir que lo peligroso siga guardado */
{const f0=cpFechas;cpFechas=function(){const L=f0.apply(this,arguments);return qaSolo()?L.filter(x=>x.id.slice(0,4)!=="pel-"):L}}
{const a0=dirAcciones;dirAcciones=function(){const A=a0.apply(this,arguments);return qaMira()?A.filter(x=>x[2]!=="Poner cifras"&&!(qaSolo()&&x[2]==="Registrar entrega")):A}}
{const s0=cpSet;cpSet=function(){if(qaMira()){toast("Solo un responsable puede cambiar esto");return}return s0.apply(this,arguments)}}
{const f0=cpFecDlg;cpFecDlg=function(){const r=f0.apply(this,arguments),i=qaMira()&&$("#cpau");if(i)i.closest(".field").remove();return r}}
function equipoUI(){const c=document.body.classList;c.toggle("equipo",esEquipo());c.toggle("sinrae",qaSinRaee());c.toggle("solocod",qaSolo());c.toggle("nocambia",qaMira());try{qaInicio();qaBalance()}catch(e){}}

{const v0=setView;setView=function(v){return v0.call(this,esEquipo()&&!qaVe(v)?"res":v)}}
{const a0=avList;avList=function(){const L=a0.apply(this,arguments);return esEquipo()?L.filter(x=>QA_AV.includes(x.k)):L}}
{const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);return esEquipo()?A.filter(x=>!QA_NO.includes(x[0])&&!(qaSolo()&&QA_CTA.includes(x[0]))&&!(QA_PLAN[x[0]]&&plnFalta(QA_PLAN[x[0]]))):A}}
{const s0=setView;setView=function(){const r=s0.apply(this,arguments);try{qaBalance()}catch(e){}return r}}
/* El final del piloto y el cierre de mes, también de quien la lleva. Cuando ya no se puede anotar, a todos se les dice por qué */
{const d0=decFin;decFin=function(){if(!esEquipo()||planVer())return d0.apply(this,arguments);const b=$("#pilfin");if(b)b.remove();document.body.classList.remove("pilfin")}}
{const c0=cierreMes;cierreMes=function(){if(!esEquipo())return c0.apply(this,arguments);const b=$("#cierre");if(b)b.remove()}}
/* El papel llega del servidor un momento después de conectar */
{const o0=orgUI;orgUI=async function(){equipoUI();const r=await o0.apply(this,arguments);equipoUI();return r}}
{const a0=eqAccess;eqAccess=async function(){const antes=esEquipo()+"|"+qaSolo(),r=await a0.apply(this,arguments);equipoUI();if(cloud()&&antes!==esEquipo()+"|"+qaSolo())try{refreshViews()}catch(e){}return r}}
{const p0=planTodo;planTodo=function(){const r=p0.apply(this,arguments);document.body.classList.toggle("sinrae",qaSinRaee());try{qaBalance()}catch(e){}return r}}
equipoUI();
