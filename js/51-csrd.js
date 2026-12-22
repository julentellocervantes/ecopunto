/* =====================================================================
   v43 · Informe CSRD (ESRS E5 · uso de recursos y economía circular)
   Desde Balance › ESG: PDF y Excel con los datos del requisito E5-5
   (flujos de salida: residuos) listos para la memoria de sostenibilidad
   y la verificación del auditor:
   - residuos generados; desviados de la eliminación, peligrosos y no
     peligrosos, por preparación para la reutilización, reciclaje y otras
     valorizaciones; destinados a eliminación; no reciclados (kg y %);
   - comparación con el año anterior, desglose por sede y por residuo
     con su código LER;
   - calidad del dato: kilos pesados frente a estimados y cuadre con los
     certificados del gestor; metodología.
   ===================================================================== */
function csrdData(y){y=+y;const E=v9Esg(String(y)),P=v9Esg(String(y-1)),M={};
 /* Matriz peligroso × destino */
 const mx={haz:{reu:0,rec:0,val:0,eli:0},no:{reu:0,rec:0,val:0,eli:0}};E.rows.forEach(r=>{mx[r.haz?"haz":"no"][r.dst]+=r.kg});
 const div=x=>x.reu+x.rec+x.val,est=E.L.filter(r=>r.est).reduce((t,r)=>t+r.kg,0);
 const ges=GES.filter(g=>String(g.f).slice(0,4)===String(y)),gkg=ges.reduce((t,g)=>t+g.kg,0);
 let sedes=[];try{xsLoad();if(XS.sedes.length)sedes=sedeStats(E.L).filter(x=>x.kg>0)}catch(e){}
 const noRec=E.tot-E.by.rec-E.by.reu;
 return{y,E,P,mx,div,est,ges,gkg,sedes,noRec,noRecPc:E.tot?noRec/E.tot*100:0,parc:P.tot&&!compOk(new Date(y-1,0,1).getTime(),new Date(y,0,1).getTime())?recDesde():0,var:P.tot&&compOk(new Date(y-1,0,1).getTime(),new Date(y,0,1).getTime())?(E.tot-P.tot)/P.tot*100:null,demo:E.L.some(r=>String(r.id)[0]==="s")}}
function csrdVar(a,b){return b?((a-b)/b*100):null}
function csrdPct(v){return v===null||!isFinite(v)?"—":(v>0?"+":"")+Math.round(v)+" %"}
/* Filas de la tabla E5-5 (indicador, año, año anterior) */
function csrdFilas(D){const E=D.E,P=D.P,pm={haz:{reu:0,rec:0,val:0,eli:0},no:{reu:0,rec:0,val:0,eli:0}};P.rows.forEach(r=>{pm[r.haz?"haz":"no"][r.dst]+=r.kg});
 return[["E5-5 37(a)","Residuos generados (total)",E.tot,P.tot],
  ["E5-5 37(b)","Desviados de la eliminación (total)",E.div,P.div],
  ["E5-5 37(b)","  Peligrosos · preparación para la reutilización",D.mx.haz.reu,pm.haz.reu],["E5-5 37(b)","  Peligrosos · reciclaje",D.mx.haz.rec,pm.haz.rec],["E5-5 37(b)","  Peligrosos · otras valorizaciones",D.mx.haz.val,pm.haz.val],
  ["E5-5 37(b)","  No peligrosos · preparación para la reutilización",D.mx.no.reu,pm.no.reu],["E5-5 37(b)","  No peligrosos · reciclaje",D.mx.no.rec,pm.no.rec],["E5-5 37(b)","  No peligrosos · otras valorizaciones",D.mx.no.val,pm.no.val],
  ["E5-5 37(c)","Destinados a eliminación (total)",E.by.eli,P.by.eli],["E5-5 37(c)","  Peligrosos · otras operaciones de eliminación",D.mx.haz.eli,pm.haz.eli],["E5-5 37(c)","  No peligrosos · otras operaciones de eliminación",D.mx.no.eli,pm.no.eli],
  ["E5-5 37(d)","Residuos no reciclados",D.noRec,P.tot-P.by.rec-P.by.reu],
  ["E5-5 39","Residuos peligrosos (total)",E.haz,P.haz],["E5-5 39","Residuos radiactivos","no aplica","no aplica"]]}
function csrdXLSX(y){if(typeof pilNo==="function"&&pilNo(4))return;const D=csrdData(y),E=D.E,F=csrdFilas(D),ON=orgName();
 const sh=[{n:"ESRS E5-5",w:[14,52,16,16,14],h:[2],rows:[[{v:`Informe CSRD · ESRS E5-5 Residuos ${D.y} · ${ON}`,s:4}],[`Generado con EcoPunto el ${new Date().toLocaleDateString("es-ES")}${D.demo?" · incluye datos de ejemplo":""}`],
  ["Requisito","Indicador",`${D.y} (kg)`,`${D.y-1} (kg)`,"Variación"],...F.map(f=>[f[0],f[1],typeof f[2]==="number"?f[2]:f[2],typeof f[3]==="number"?f[3]:f[3],!D.parc&&typeof f[2]==="number"&&typeof f[3]==="number"&&f[3]?{v:(f[2]-f[3])/f[3],s:3}:""]),
  ["E5-5 37(d)","Residuos no reciclados (% del total)",{v:D.noRecPc/100,s:3},"",""],["","Tasa de valorización (% desviado de la eliminación)",{v:E.pc/100,s:3},{v:D.P.pc/100,s:3},""],
  ["","Kg por persona",E.pp===null?"":E.pp,D.P.pp===null?"":D.P.pp,""],["","CO2e evitado (kg)",E.c2,D.P.c2,""]]},
 {n:"Por residuo",w:[28,12,12,34,14],h:[0],rows:[["Residuo","Código LER","Peligroso","Destino","kg"],...E.rows.map(r=>[T[r.tipo]?T[r.tipo].n:r.tipo,r.ler,r.haz?"Sí":"No",ESGD[r.dst],r.kg])]}];
 if(D.sedes.length)sh.push({n:"Por sede",w:[26,18,12,14,14,14],h:[0],rows:[["Sede","Ciudad","Personas","kg","Desviado de eliminación","CO2e evitado (kg)"],...D.sedes.map(x=>[x.s.n,x.s.c||"",x.s.p||"",x.kg,{v:x.sep/100,s:3},x.co2])]});
 sh.push({n:"Calidad del dato",w:[52,16,40],h:[0],rows:[["Comprobación","Valor","Nota"],["Kilos pesados con báscula",E.tot-D.est,""],["Kilos estimados por recipiente",D.est,E.tot?`${Math.round(D.est/E.tot*100)} % del total`:""],
  ["Kilos certificados por gestores autorizados",D.gkg,`${D.ges.length} entregas registradas`],["Recogidas anotadas",E.L.length,""]]});
 sh.push({n:"Metodología",w:[110],rows:csrdMetodo(D).map(t=>[t])});
 dlBlob(xlsx(sh),`ecopunto-csrd-esrs-e5-${D.y}.xlsx`);toast("✓ Excel CSRD descargado")}
const csrdParc=D=>`En ${D.y-1} se empezó a anotar el ${new Date(D.parc).toLocaleDateString("es-ES")}: ese año no está completo y no se calcula la variación.`;
function csrdMetodo(D){return[...(D.parc?[csrdParc(D)]:[]),"Datos: recogidas anotadas en EcoPunto por la organización, con báscula o estimadas por recipiente (bolsas o cubos), y entregas a gestor autorizado registradas en Balance › Gestores.",
 "Clasificación: cada residuo se asigna a su código LER orientativo (Lista Europea de Residuos, Decisión 2014/955/UE) y a un destino: preparación para la reutilización (electrónica reutilizada o reparada), reciclaje, otras valorizaciones (compostaje, biocombustible) u otras operaciones de eliminación (resto y químicos).",
 "Eliminación: EcoPunto no distingue entre incineración y vertedero; todo se informa como «otras operaciones de eliminación». Confirmad el destino final con los documentos de identificación del gestor.",
 "Residuos peligrosos: los marcados con asterisco en la Lista Europea de Residuos (pilas, RAEE, lámparas y químicos). Residuos radiactivos: no aplica a la actividad de oficina.",
 "Unidades: kilogramos. Los porcentajes se calculan sobre el total generado en el año.",
 "Estas cifras están preparadas para el requisito de divulgación E5-5 de la norma ESRS E5 (Reglamento Delegado (UE) 2023/2772). La organización debe revisarlas y el verificador contrastarlas con los certificados del gestor."]}
function csrdPDF(y){if(typeof pilNo==="function"&&pilNo(4))return;const J=window.jspdf&&window.jspdf.jsPDF;if(!J){pdfLoad(()=>csrdPDF(y));return}
 const D=csrdData(y),E=D.E,F=csrdFilas(D),ON=orgName(),d=new J({unit:"mm",format:"a4"}),W=210,M=16,CW=178;let yy=0;
 const tx=(t,x,y,sz,b,c,al)=>{d.setFont("helvetica",b?"bold":"normal");d.setFontSize(sz);d.setTextColor(...(c||[20,30,24]));d.text(String(t),x,y,al?{align:al}:undefined)};
 const fl=c=>d.setFillColor(...c),chk=h=>{if(yy+h>276){d.addPage();yy=22;return true}return false};
 const H=t=>{chk(30);yy+=6;tx(t,M,yy,14,1,[17,20,18]);fl([22,163,74]);d.rect(M,yy+2.2,16,1.3,"F");yy+=10};
 const P=t=>{d.setFont("helvetica","normal");d.setFontSize(10);const l=d.splitTextToSize(t,CW);chk(l.length*5+2);d.setTextColor(50,62,56);d.text(l,M,yy);yy+=l.length*4.8+2};
 const tbl=(cols,rows)=>{const head=()=>{fl([17,20,18]);d.roundedRect(M,yy-4.6,CW,7.4,1.5,1.5,"F");let x=M+2;cols.forEach(c=>{tx(c[0],c[2]?x+c[1]-4:x,yy,8.5,1,[255,255,255],c[2]?"right":0);x+=c[1]});yy+=6};chk(16);head();
  rows.forEach((r,i)=>{d.setFont("helvetica","normal");d.setFontSize(8.5);const L=r.map((v,j)=>d.splitTextToSize(String(v),cols[j][1]-4).slice(0,3)),n=Math.max(1,...L.map(l=>l.length)),rh=6.4+(n-1)*3.8;
   if(chk(rh+.6))head();if(i%2){fl([244,246,243]);d.rect(M,yy-4.4,CW,rh,"F")}let x=M+2;L.forEach((l,j)=>{const c=cols[j];l.forEach((s,k)=>tx(s,c[2]?x+c[1]-4:x,yy+k*3.8,8.5,0,[30,40,34],c[2]?"right":0));x+=c[1]});yy+=rh});yy+=3};
 const kg=v=>typeof v==="number"?fmt(v):v;
 fl([17,20,18]);d.rect(0,0,W,86,"F");fl([22,163,74]);d.rect(0,86,W,3,"F");
 tx("ECOPUNTO · INFORME CSRD",M,22,9,1,[134,239,172]);tx("ESRS E5-5 · Residuos "+D.y,M,46,26,1,[255,255,255]);
 tx(d.splitTextToSize(ON,CW)[0],M,62,16,1,[255,255,255]);tx("Uso de recursos y economía circular · flujos de salida",M,74,10,0,[200,214,204]);
 if(D.demo)tx("Incluye datos de ejemplo",W-M,22,9,1,[253,224,71],"right");
 yy=102;[[fmt(E.tot)+" kg","residuos generados"],[Math.round(E.pc)+" %","desviado de la eliminación"],[fmt(E.haz)+" kg","residuos peligrosos"],[csrdPct(D.var),"frente a "+(D.y-1)]].forEach((k,i)=>{const x=M+i*(CW/4);fl([244,246,243]);d.roundedRect(x,yy,CW/4-4,28,3,3,"F");tx(k[0],x+5,yy+13,14,1,[17,20,18]);tx(k[1],x+5,yy+21,8,0,[80,94,86])});yy+=40;
 H("Requisito de divulgación E5-5");
 tbl([["Requisito",26],["Indicador",80],[String(D.y)+" (kg)",26,1],[String(D.y-1)+" (kg)",26,1],["Var.",20,1]],F.map(f=>[f[0],f[1],kg(f[2]),kg(f[3]),!D.parc&&typeof f[2]==="number"&&typeof f[3]==="number"?csrdPct(csrdVar(f[2],f[3])):D.parc?"—":""]));
 if(D.parc)P(csrdParc(D));
 P(`Residuos no reciclados: ${fmt(D.noRec)} kg, el ${Math.round(D.noRecPc)} % del total. Tasa de valorización: ${Math.round(E.pc)} %${D.P.tot?` (${Math.round(D.P.pc)} % en ${D.y-1})`:""}.`);
 H("Por residuo y código LER");
 tbl([["Residuo",50],["LER",24],["Peligroso",22],["Destino",56],["kg",26,1]],E.rows.map(r=>[T[r.tipo]?T[r.tipo].n:r.tipo,r.ler,r.haz?"Sí":"No",ESGD[r.dst].split(" (")[0],fmt(r.kg)]));
 if(D.sedes.length){H("Por sede");tbl([["Sede",56],["Personas",24,1],["kg",30,1],["Desviado",30,1],["CO2e (kg)",38,1]],D.sedes.map(x=>[x.s.n,x.s.p||"—",fmt(x.kg),Math.round(x.sep)+" %",fmt(x.co2)]))}
 H("Calidad del dato");
 tbl([["Comprobación",110],["Valor",68,1]],[["Kilos pesados con báscula",fmt(E.tot-D.est)+" kg"],["Kilos estimados por recipiente",fmt(D.est)+" kg"+(E.tot?` (${Math.round(D.est/E.tot*100)} %)`:"")],["Kilos certificados por gestores autorizados",fmt(D.gkg)+" kg"],["Entregas a gestor registradas",String(D.ges.length)],["Recogidas anotadas",String(E.L.length)]]);
 H("Metodología");csrdMetodo(D).forEach(P);
 const N=d.getNumberOfPages();for(let i=2;i<=N;i++){d.setPage(i);fl([22,163,74]);d.rect(M,287,CW,.5,"F");tx(("EcoPunto · Informe CSRD "+D.y+" · "+ON).slice(0,90),M,292,8,0,[100,116,106]);tx("Página "+i+" de "+N,W-M,292,8,0,[100,116,106],"right")}
 d.save(`ecopunto-csrd-esrs-e5-${D.y}.pdf`);toast("✓ Informe CSRD descargado")}
/* Botones en Balance › ESG */
function csrdBotones(){const b=$("#v9esg");if(!b||$("#csrdw"))return;const row=b.querySelector(".v9row");if(!row)return;
 const sel=$("#v9ey"),y=()=>{const v=sel?sel.value:"";return/^\d{4}$/.test(v)?+v:new Date().getFullYear()};
 const w=document.createElement("div");w.id="csrdw";w.className="csrdw";
 w.innerHTML=`<p class="lb" id="csrdl">Informe CSRD · ESRS E5-5 (con el año anterior y por sede)</p><div class="v9row" role="group" aria-labelledby="csrdl"><button type="button" class="btn" id="csrdpdf">PDF CSRD</button><button type="button" class="btn ghost" id="csrdxls">Excel CSRD</button></div>`;
 row.after(w);$("#csrdpdf").onclick=()=>csrdPDF(y());$("#csrdxls").onclick=()=>csrdXLSX(y())}
{const v0=v9EsgView;v9EsgView=function(){const r=v0.apply(this,arguments);try{csrdBotones()}catch(e){}return r}}
if(typeof v9Acts==="function"){const a0=v9Acts;v9Acts=function(){const A=a0.apply(this,arguments);A.push(["Informe CSRD (ESRS E5)","csrd esrs e5 informe sostenibilidad auditoria residuos memoria",()=>{tab(3);setView("esg")}]);return A}}
