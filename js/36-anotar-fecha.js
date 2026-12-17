/* =====================================================================
   v27 · Fecha al anotar: Hoy · Ayer · Otro día
   Todo se guardaba con la hora del momento, así que quien anota el viernes lo de toda la semana
   (o lo de ayer, que se olvidó) dejaba el balance mensual y la serie semanal mal repartidos.
   - «Hoy» es lo de siempre (hora actual).
   - «Ayer» y «Otro día» guardan ese día a la hora actual (nunca en el futuro ni antes de 2 años).
   - La elección se mantiene para anotar varias seguidas del mismo día y vuelve a «Hoy» al salir
     de Anotar o tras 15 minutos sin anotar, para no fechar mal sin querer.
   ===================================================================== */
const RF={v:"hoy",d:"",t:0};
function rfDia(){if(RF.v==="hoy")return null;if(RF.v==="ayer"){const d=new Date();d.setDate(d.getDate()-1);return isoD(d)}return RF.d||null}
function anotarTs(){const iso=rfDia();RF.t=Date.now();if(!iso||iso>=isoD())return Date.now();
 const[y,m,d]=iso.split("-").map(Number),n=new Date(),ts=new Date(y,m-1,d,n.getHours(),n.getMinutes(),n.getSeconds()).getTime();
 return Math.min(Date.now(),Math.max(ts,Date.now()-730*864e5))}
function rfNota(){const n=$("#rdn"),iso=rfDia();if(!n)return;
 n.hidden=!iso;$(".rfch")&&$(".rfch").classList.toggle("pasado",!!iso);
 if(iso){const[y,m,d]=iso.split("-").map(Number);n.textContent="Se guardará con fecha "+new Date(y,m-1,d).toLocaleDateString(document.documentElement.lang||"es-ES",{weekday:"long",day:"numeric",month:"long"})+"."}}
function rfPinta(){if(!$("#rdt"))return;
 seg("#rdt",[["hoy","Hoy"],["ayer","Ayer"],["otra","Otro día"]],RF.v,v=>{RF.v=v;const i=$("#rdd");i.hidden=v!=="otra";
  if(v==="otra"){if(!RF.d){const d=new Date();d.setDate(d.getDate()-2);RF.d=isoD(d)}i.value=RF.d;setTimeout(()=>i.focus(),0)}rfNota()});
 const i=$("#rdd");i.max=isoD();const mn=new Date();mn.setDate(mn.getDate()-730);i.min=isoD(mn);i.hidden=RF.v!=="otra";if(RF.v==="otra")i.value=RF.d;rfNota()}
function rfHoy(){if(RF.v==="hoy")return;RF.v="hoy";rfPinta()}
{const i=$("#rdd");if(i){i.addEventListener("change",()=>{let v=i.value;if(v>isoD())v=isoD();if(i.min&&v&&v<i.min)v=i.min;RF.d=v;if(v&&v!==i.value)i.value=v;rfNota()})}
 rfPinta();
 // Vuelve a «Hoy» al salir de Anotar o tras un rato sin usarlo
 const g0=go;go=function(i){if(i!==1)rfHoy();return g0.apply(this,arguments)};
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&RF.v!=="hoy"&&RF.t&&Date.now()-RF.t>15*6e4)rfHoy()});
 setInterval(()=>{if(RF.v!=="hoy"&&RF.t&&Date.now()-RF.t>15*6e4&&curTab!==1)rfHoy()},6e4)}
