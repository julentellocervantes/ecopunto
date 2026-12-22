/* =====================================================================
   v50 · Quien anota ve lo suyo
   En una organización compartida, casi todos entran con el código, desde su móvil, para anotar. Veían lo mismo que quien
   la lleva: siete avisos que no podían resolver, un menú de diecinueve entradas y siete pestañas en Balance.
   1. Inicio: anotar, dónde va cada cosa, el mes, las últimas recogidas, la liga, el reto y el mapa. «Personalizar» lo cambia.
   2. Avisos: contenedores por vaciar, incidencias y retos.
   3. Balance: el resumen y la comparación entre departamentos. Los informes, los gestores, la carpeta y el plan son de
      quien lleva la organización y de dirección.
   4. El menú y la búsqueda, sin lo anterior.
   A quien la lleva y entra en otro móvil con el código, Balance le ofrece entrar con su cuenta. Al hacerlo, todo vuelve.
   ===================================================================== */
const QA_W=["quick","find","mes","last","liga","reto","mapa"],QA_V=["res","cla"],QA_AV=["full","inc","reto","parado"],
 QA_M=["Inicio","Anotar una recogida","Equipos e inventario","Balance","Liga y retos","Recogidas al calendario","Avisos","Ajustes","Escanear QR o código de barras","Modo pantalla","Mapa del edificio","Ver el tutorial","Historial de registros","Atajos de teclado"];

/* Lo que no entra en el plan (los equipos, o la liga en el Esencial): a quien anota no se le enseña una pestaña cerrada que no puede abrir */
const qaSinRaee=()=>esEquipo()&&plnFalta(5),qaVe=v=>QA_V.includes(v)&&plnCierra(v)===null;
function qaInicio(){const s=wState();
 if(esEquipo()){if(!s.eq&&!s.pre&&!s.o.length){s.eq=s.h.slice();s.h=wIds().filter(k=>!QA_W.includes(k));wSave();wLayout()}}
 else if(s.eq){s.h=s.eq;delete s.eq;wSave();wLayout()}
 /* a quien anota le hace más falta saber dónde va algo que cómo va el mes; a quien la lleva, al revés */
 {const f=$('#wg>.w[data-w="find"]'),m=$('#wg>.w[data-w="mes"]');if(f&&m&&!!(f.compareDocumentPosition(m)&2)===esEquipo())esEquipo()?f.after(m):f.before(m)}
 /* dibujar el mapa no es cosa suya, y a un local de tres zonas no le hace falta: sale cuando ya está dibujado */
 const m=$('#wg>.w[data-w="mapa"]');if(m){mapLoad();m.toggleAttribute("data-sin",!MAP.pl.length)}}
function qaBalance(){const p=$("#p4"),eq=esEquipo();if(eq&&p.dataset.v&&!qaVe(p.dataset.v))setView("res");
 let b=$("#qapie");if(!eq||eqRole()){if(b)b.remove();return}if(b)return;
 b=document.createElement("p");b.id="qapie";b.className="qapie";
 b.innerHTML=`<span>¿Llevas la organización? Con tu cuenta ves también los informes, los gestores y la carpeta de auditoría.</span> <button type="button" class="lnk" id="qaentra">Entrar con mi cuenta</button>`;
 $("#p4 .dash").after(b);$("#qaentra").onclick=()=>cuEntrar({cta:1})}
function equipoUI(){const c=document.body.classList;c.toggle("equipo",esEquipo());c.toggle("sinrae",qaSinRaee());try{qaInicio();qaBalance()}catch(e){}}

{const v0=setView;setView=function(v){return v0.call(this,esEquipo()&&!qaVe(v)?"res":v)}}
{const a0=avList;avList=function(){const L=a0.apply(this,arguments);return esEquipo()?L.filter(x=>QA_AV.includes(x.k)):L}}
{const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);return esEquipo()?A.filter(x=>QA_M.includes(x[0])&&!(x[0]==="Equipos e inventario"&&plnFalta(5))&&!(x[0]==="Liga y retos"&&plnFalta(6))):A}}
/* El final del piloto y el cierre de mes, también de quien la lleva. Cuando ya no se puede anotar, a todos se les dice por qué */
{const d0=decFin;decFin=function(){if(!esEquipo()||planVer())return d0.apply(this,arguments);const b=$("#pilfin");if(b)b.remove();document.body.classList.remove("pilfin")}}
{const c0=cierreMes;cierreMes=function(){if(!esEquipo())return c0.apply(this,arguments);const b=$("#cierre");if(b)b.remove()}}
/* El papel llega del servidor un momento después de conectar */
{const o0=orgUI;orgUI=async function(){equipoUI();const r=await o0.apply(this,arguments);equipoUI();return r}}
{const a0=eqAccess;eqAccess=async function(){const antes=esEquipo(),r=await a0.apply(this,arguments);equipoUI();if(cloud()&&antes!==esEquipo())try{refreshViews()}catch(e){}return r}}
{const p0=planTodo;planTodo=function(){const r=p0.apply(this,arguments);document.body.classList.toggle("sinrae",qaSinRaee());try{qaBalance()}catch(e){}return r}}
equipoUI();
