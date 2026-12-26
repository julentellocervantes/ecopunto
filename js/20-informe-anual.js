/* =====================================================================
   v8 · Informe anual para la memoria de sostenibilidad, en PDF y Excel.
   Indicadores alineados con GRI 306 (2020): residuos generados (306-3),
   no destinados a eliminación (306-4) y destinados a eliminación (306-5).
   El Excel (.xlsx) se genera en el navegador sin librerías: hojas XML
   dentro de un ZIP sin compresión.
   ===================================================================== */
/* ---------- XLSX mínimo ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zipStore(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 const u16=v=>[v&255,(v>>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
 files.forEach(([name,txt])=>{const nb=enc.encode(name),db=typeof txt==="string"?enc.encode(txt):txt,crc=crc32(db);
  const lh=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0)]);
  parts.push(lh,nb,db);cen.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(db.length),...u32(db.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
  off+=lh.length+nb.length+db.length});
 const cs=cen.reduce((a,b)=>a+b.length,0);parts.push(...cen,new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cs),...u32(off),...u16(0)]));
 return new Blob(parts,{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
const xe=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
const colL=i=>{let s="";i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
/* sheets: [{n:nombre, rows:[[...]], w:[anchos], h:filas de cabecera (índices)}]. Celdas: número, texto, o {v,s} con estilo 1=negrita 2=número 0,0 3=% 4=título */
function xlsx(sheets,ilu){const im=ilu&&iluXls(ilu);const sx=sheets.map((sh,si)=>{const rows=sh.rows.map((r,ri)=>`<row r="${ri+1}">${r.map((c,ci)=>{if(c===null||c===undefined||c==="")return"";let v=c,s=0;if(typeof c==="object"&&!(c instanceof Date)){v=c.v;s=c.s||0}
  const ref=colL(ci)+(ri+1);if(sh.h&&sh.h.includes(ri)&&!s)s=1;if(typeof v==="number"&&isFinite(v)){v=Math.round(v*1e4)/1e4;return`<c r="${ref}"${s||Number.isInteger(v)?"":' s="2"'}${s?` s="${s}"`:""}><v>${v}</v></c>`}return`<c r="${ref}" t="inlineStr"${s?` s="${s}"`:""}><is><t xml:space="preserve">${xe(v)}</t></is></c>`}).join("")}</row>`).join("");
  const cols=sh.w?`<cols>${sh.w.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols>`:"";
  const fr=sh.h&&sh.h.length?`<sheetViews><sheetView workbookViewId="0"><pane ySplit="${Math.max(...sh.h)+1}" topLeftCell="A${Math.max(...sh.h)+2}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`:"";
  return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${fr}${cols}<sheetData>${rows}</sheetData>${ilu&&!si?'<drawing r:id="rId1"/>':""}</worksheet>`});
 const wb=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.n.slice(0,31).replace(/[\\\/?*\[\]:]/g," "))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`;
 const rel=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
 const sty=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.0"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF2B8150"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F1A14"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="9" applyNumberFormat="1"/><xf fontId="2" applyFont="1"/></cellXfs></styleSheet>`;
 const ct=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${ilu?'<Default Extension="'+im.x+'" ContentType="image/'+im.x+'"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':""}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`;
 const root=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
 /* v54.1 · el dibujo del documento, a la derecha de la primera hoja (js/76-imagen.js) */
 const RN='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/',
  dib=ilu?[["xl/worksheets/_rels/sheet1.xml.rels",RN+'drawing" Target="../drawings/drawing1.xml"/></Relationships>'],["xl/drawings/_rels/drawing1.xml.rels",RN+'image" Target="../media/image1.'+im.x+'"/></Relationships>'],["xl/media/image1."+im.x,im.b],
   ["xl/drawings/drawing1.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>${Math.max(...sheets[0].rows.map(r=>r.length))}</xdr:col><xdr:colOff>180000</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>60000</xdr:rowOff></xdr:from><xdr:ext cx="${Math.round((im.r>1?1440000:1080000)*im.r)}" cy="${im.r>1?1440000:1080000}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="EcoPunto" descr="EcoPunto"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round((im.r>1?1440000:1080000)*im.r)}" cy="${im.r>1?1440000:1080000}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`]]:[];
 return zipStore([["[Content_Types].xml",ct],["_rels/.rels",root],["xl/workbook.xml",wb],["xl/_rels/workbook.xml.rels",rel],["xl/styles.xml",sty],...sx.map((x,i)=>["xl/worksheets/sheet"+(i+1)+".xml",x]),...dib])}
function dlBlob(b,name){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}

/* ---------- Datos del año ---------- */
function anData(y){const a=new Date(y,0,1).getTime(),b=new Date(y+1,0,1).getTime(),L=recs.filter(r=>r.ts>=a&&r.ts<b),P=recs.filter(r=>r.ts>=new Date(y-1,0,1).getTime()&&r.ts<a);
 const sum=A=>A.reduce((t,r)=>t+r.kg,0),tot=sum(L),rest=sum(L.filter(r=>r.tipo==="resto")),reu=sum(L.filter(r=>r.tipo==="electronica"&&r.reuse)),c=L.reduce((t,r)=>t+co2(r),0);
 const by=(A,f)=>{const m={};A.forEach(r=>{const k=f(r);if(!m[k])m[k]={kg:0,n:0,co2:0};m[k].kg+=r.kg;m[k].n++;m[k].co2+=co2(r)});return m};
 const mon=[...Array(12)].map((_,i)=>{const A=L.filter(r=>new Date(r.ts).getMonth()===i);return{kg:sum(A),n:A.length,co2:A.reduce((t,r)=>t+co2(r),0),sep:sum(A.filter(r=>r.tipo!=="resto"))}});
 const ges=(typeof GES!=="undefined"?GES:[]).filter(g=>g.f&&+g.f.slice(0,4)===y);
 const inv=(typeof INV!=="undefined"?INV:[]).filter(it=>it.sal&&it.sal.fecha&&new Date(it.sal.fecha).getFullYear()===y);
 const pers=XS.sedes.reduce((t,s)=>t+(s.p||0),0)||(BIZ&&BIZ.pers)||0;
 return{y,L,tot,rest,div:tot-rest,reu,co2:c,n:L.length,prev:sum(P),prevN:P.length,prevD:P.length&&!compOk(new Date(y-1,0,1).getTime(),a)?recDesde():0,bt:by(L,r=>r.tipo),bz:by(L,r=>r.zona),bc:by(L,r=>r.clase),bs:XS.sedes.length?sedeStats(L):[],mon,ges,inv,pers,est:sum(L.filter(r=>r.est)),demo:L.some(r=>String(r.id)[0]==="s")}}
/* v50 · Los indicadores GRI salen del destino de cada residuo, igual que en ESG: un trapo con aceite que se incinera va aparte
   del resto, pero se elimina. Con dos criterios, el informe y la memoria daban cifras distintas */
const anGri=y=>{const E=v9Esg(String(y)),h=E.rows.filter(r=>r.haz),s=A=>A.reduce((t,r)=>t+r.kg,0);return{div:E.div,eli:E.by.eli,haz:E.haz,hd:s(h.filter(r=>r.dst!=="eli")),he:s(h.filter(r=>r.dst==="eli"))}};
const AN_DST={rec:"Reciclaje",val:"Valorización",eli:"Eliminación"},anDst=(k,reu)=>k==="electronica"&&reu?"Reutilización y reciclaje":AN_DST[(ESG[k]||["",0,"eli"])[2]];
const orgName=()=>(cloud()?ORG.name:(meta.centro||CFG.nombre))||"Organización";
const pctS=v=>isFinite(v)?Math.round(v*100)+" %":"—";

function anXLSX(y){const D=anData(y),G=anGri(y),H=r=>r,ty=Object.keys(D.bt).sort((a,b)=>D.bt[b].kg-D.bt[a].kg);
 const sh=[];
 sh.push({n:"Resumen",w:[46,18,40],h:[2],rows:[[{v:`Informe anual de residuos ${y} · ${orgName()}`,s:4}],[`Generado con EcoPunto el ${new Date().toLocaleDateString("es-ES")}${D.demo?" · incluye datos de ejemplo":""}`],["Indicador","Valor","Notas"],
  ["Residuos generados (kg)",D.tot,"GRI 306-3"],...(G.haz?[["Residuos peligrosos (kg)",G.haz,"GRI 306-3"]]:[]),["No destinados a eliminación: reciclaje, reutilización y otras valorizaciones (kg)",G.div,"GRI 306-4"],...(G.haz?[["Peligrosos no destinados a eliminación (kg)",G.hd,"GRI 306-4"]]:[]),["Destinados a eliminación (kg)",G.eli,"GRI 306-5"],...(G.haz?[["Peligrosos destinados a eliminación (kg)",G.he,"GRI 306-5"]]:[]),["Tasa de separación",{v:D.tot?D.div/D.tot:0,s:3},"Kilos que no van al resto"],
  ["Electrónica reutilizada o reparada (kg)",D.reu,""],["CO2e evitado (kg)",D.co2,"Factores EPA WARM v16 (ver hoja Factores CO2)"],["Recogidas anotadas",D.n,""],["Kilos estimados sin báscula",D.est,"Calculados por bolsas o cubos"],
  ["Personas",D.pers||"","Suma de personas de las sedes o cifra de la empresa"],["Kg por persona",D.pers?D.tot/D.pers:"",""],["Año anterior (kg)",D.prev,D.prevD?"Se empezó a anotar el "+new Date(D.prevD).toLocaleDateString("es-ES"):""],["Variación frente al año anterior",D.prev&&!D.prevD?{v:(D.tot-D.prev)/D.prev,s:3}:"",D.prevD?"El año anterior no está completo: no se compara":""],
  ["Entregas a gestor autorizado",D.ges.length,`${fmt(D.ges.reduce((t,g)=>t+g.kg,0))} kg`],["Equipos con salida registrada",D.inv.length,""]]});
 sh.push({n:"Por mes",w:[14,14,14,16,14],h:[0],rows:[["Mes","Kg","Kg separados","CO2e evitado (kg)","Recogidas"],...D.mon.map((m,i)=>[cap(new Date(y,i,1).toLocaleDateString("es-ES",{month:"long"})),m.kg,m.sep,m.co2,m.n]),[{v:"Total",s:1},D.tot,D.div,D.co2,D.n]]});
 sh.push({n:"Por tipo",w:[28,14,12,12,24,18,22],h:[0],rows:[["Residuo","Código LER","Kg","% del total","Destino","CO2e evitado (kg)","Factor (kg CO2e/kg)"],...ty.map(k=>[T[k].n,anTLer(k,y),D.bt[k].kg,{v:D.tot?D.bt[k].kg/D.tot:0,s:3},anDst(k,D.reu),D.bt[k].co2,FAC[k]||0])]});
 if(D.bs.length)sh.push({n:"Por sede",w:[24,18,12,14,14,16,12,14],h:[0],rows:[["Sede","Ciudad","Personas","Kg","Kg por persona","CO2e evitado (kg)","Separado","Recogidas"],...D.bs.map(x=>[x.s.n,x.s.c||"",x.s.p||"",x.kg,x.kgp===null?"":x.kgp,x.co2,{v:x.sep/100,s:3},x.n])]});
 sh.push({n:"Por "+GL.toLowerCase(),w:[28,12,16,12],h:[0],rows:[[GL,"Kg","CO2e evitado (kg)","Recogidas"],...Object.entries(D.bc).sort((a,b)=>b[1].kg-a[1].kg).map(([k,v])=>[k,v.kg,v.co2,v.n])]});
 sh.push({n:"Por zona",w:[28,20,12,12],h:[0],rows:[["Zona","Sede","Kg","Recogidas"],...Object.entries(D.bz).sort((a,b)=>b[1].kg-a[1].kg).map(([k,v])=>[k,(sedeOf(k)||{}).n||"",v.kg,v.n])]});
 sh.push({n:"Entregas a gestor",w:[12,24,14,10,30,18,36],h:[0],rows:[["Fecha","Residuo","Código LER","Kg","Gestor","Documento","Observaciones"],...D.ges.map(g=>[g.f,T[g.t]?T[g.t].n:g.t,anLer(g),g.kg,g.g,g.n||"",g.o||""])]});
 sh.push({n:"Equipos",w:[22,26,18,14,24,14],h:[0],rows:[["Equipo","Modelo","N.º de serie","Salida","Destino","Kg"],...D.inv.map(it=>[devOf(it.tipo)[1].replace(/^\S+\s/,""),it.mod||"",it.ser||"",it.sal.fecha||"",lab(SALS,it.sal.dest)+(it.sal.ent?" · "+it.sal.ent:""),+it.kg||""])]});
 sh.push({n:"Registros",w:[18,24,22,22,22,10,10,10],h:[0],rows:[["Fecha y hora","Residuo",GL,"Zona","Sede","Kg","Estimado","Reutilizado"],...D.L.slice().sort((a,b)=>a.ts-b.ts).map(r=>[new Date(r.ts).toLocaleString("es-ES"),T[r.tipo].n,r.clase||"",r.zona||"",(sedeOf(r.zona)||{}).n||"",r.kg,r.est?"Sí":"",r.reuse?"Sí":""])]});
 sh.push({n:"Factores CO2",w:[36,14,80],h:[0],rows:[["Residuo","kg CO2e por kg","Fuente"],...Object.keys(FAC0).map(k=>[FNAME(k),FAC[k],FNOTE[k]||""])]});
 dlBlob(xlsx(sh,"anual"),`ecopunto-informe-anual-${y}.xlsx`);toast("✓ Excel descargado")}

/* v50 · código LER de una entrega: el que pone el documento o, si no lo pone, el habitual de ese residuo */
const anTLer=(k,y)=>esgLer(k,new Date(+y+1,0,1).getTime());
const anLer=g=>lerCod(g.l)||g.l||cpLer(g.t,new Date(g.f).getTime());
function anPDF(y){const J=window.jspdf&&window.jspdf.jsPDF;if(!J){pdfLoad(()=>anPDF(y));return}
 const D=anData(y),G=anGri(y),d=new J({unit:"mm",format:"a4"}),W=210,M=16,CW=178,ON=orgName();let yy=0;
 const tx=(t,x,y,sz,b,c,al)=>{d.setFont("helvetica",b?"bold":"normal");d.setFontSize(sz);d.setTextColor(...(c||[31,26,20]));d.text(String(t),x,y,al?{align:al}:undefined)};
 const fl=c=>d.setFillColor(...c),chk=h=>{const t=pend;pend="";const n=yy+h+(t?16:0)>276;if(n){d.addPage();yy=22}if(t)tit(t);return n};
 /* v22: título junto a lo que va debajo; tablas cortas enteras y cabecera repetida en las largas */
 /* v58: sin sig, el título espera a saber cuánto ocupa lo que lo sigue (una tabla entera, por ejemplo) y se dibuja con ello */
 let pend="";const H=(t,sig)=>{if(!sig){if(pend)chk(0);pend=t;return}chk(16+sig);tit(t)},tit=t=>{const f=d.getFont(),z=d.getFontSize();yy+=6;tx(t,M,yy,14,1,[31,26,20]);fl([43,129,80]);d.rect(M,yy+2.2,16,1.3,"F");fl([226,216,199]);d.rect(M+16,yy+2.6,CW-16,.5,"F");yy+=10;d.setFont(f.fontName,f.fontStyle);d.setFontSize(z)};
 const P=t=>{d.setFont("helvetica","normal");d.setFontSize(10);const l=d.splitTextToSize(t,CW);chk(l.length*5+2);d.setTextColor(62,52,40);d.text(l,M,yy);yy+=l.length*4.8+2};
 const tbl=(cols,rows)=>{chk(rows.length<=10?16+rows.length*6.4:16+3*6.4);
  const head=()=>{fl([31,26,20]);d.roundedRect(M,yy-4.6,CW,7.4,1.5,1.5,"F");let x=M+2;cols.forEach(c=>{tx(c[0],c[2]?x+c[1]-4:x,yy,8.5,1,[255,255,255],c[2]?"right":0);x+=c[1]});yy+=7.4};head();
  /* v23: el texto largo de una celda pasa a la línea siguiente (hasta 3) en vez de cortarse */
  rows.forEach((r,i)=>{d.setFont("helvetica","normal");d.setFontSize(8.5);const L=r.map((v,j)=>d.splitTextToSize(String(v),cols[j][1]-4).slice(0,3)),n=Math.max(1,...L.map(l=>l.length)),rh=6.4+(n-1)*3.8;
   if(chk(rh+.6))head();if(i%2){fl([247,242,232]);d.rect(M,yy-4.4,CW,rh,"F")}let x=M+2;L.forEach((l,j)=>{const c=cols[j];l.forEach((s,k)=>tx(s,c[2]?x+c[1]-4:x,yy+k*3.8,8.5,0,[31,26,20],c[2]?"right":0));x+=c[1]});yy+=rh});yy+=3};
 /* Portada */
 docCab(d,{k:"anual",h:96,gr:String(y),cab:"ECOPUNTO · INFORME ANUAL DE RESIDUOS",tit:ON,sub:"Para la memoria de sostenibilidad · Indicadores GRI 306",demo:D.demo});
 yy=114;const K=[[fmt(D.tot),"kg de residuos"],[pctS(D.tot?D.div/D.tot:NaN),"separado del resto"],[fmt(D.co2),"kg CO2e evitados"],[D.pers?fmt(D.tot/D.pers):"—","kg por persona"]];
 K.forEach((k,i)=>{const x=M+i*(CW/4);fl([247,242,232]);d.roundedRect(x,yy,CW/4-4,30,3,3,"F");tx(k[0],x+5,yy+14,17,1,[31,26,20]);tx(k[1],x+5,yy+23,8.5,0,[91,77,59])});yy+=42;
 H("Resumen");
 const vt=D.prev&&!D.prevD?(D.tot-D.prev)/D.prev:null;
 const ps=pctS(D.tot?D.div/D.tot:NaN),pe=pctS(D.tot?G.div/D.tot:NaN);
 /* cada frase se traduce por separado y luego se juntan */
 P([`Durante ${y}, ${ON} registró ${fmt(D.tot)} kg de residuos en ${D.n} recogidas.`,ps===pe?`El ${ps} se separó del resto y no fue a eliminación.`:`El ${ps} se separó del resto y el ${pe} no fue a eliminación.`,
  D.reu?`Se evitaron unos ${fmt(D.co2)} kg de CO2 equivalente, ${fmt(D.reu*FAC.reuso)} kg de ellos gracias a ${fmt(D.reu)} kg de electrónica reutilizada o reparada.`:`Se evitaron unos ${fmt(D.co2)} kg de CO2 equivalente.`,
  vt!==null?`Frente a ${y-1} (${fmt(D.prev)} kg), la cantidad registrada ${vt>=0?"sube":"baja"} un ${Math.abs(Math.round(vt*100))} %.`:D.prevD?`En ${y-1} se empezó a anotar el ${new Date(D.prevD).toLocaleDateString("es-ES")}, así que los dos años no se comparan.`:""].filter(Boolean).map(cpTr).join(" "));
 if(D.est)P(`${fmt(D.est)} kg (${pctS(D.est/D.tot)}) se estimaron sin báscula, por bolsas o cubos.`);
 H("Indicadores GRI 306 (2020)");
 tbl([["Indicador",120],["kg",58,1]],[["306-3 Residuos generados",fmt(D.tot)],...(G.haz?[["  de ellos, peligrosos",fmt(G.haz)]]:[]),["306-4 Residuos no destinados a eliminación",fmt(G.div)],...(G.haz?[["  de ellos, peligrosos",fmt(G.hd)]]:[]),["  de ellos, preparación para la reutilización (electrónica)",fmt(D.reu)],["306-5 Residuos destinados a eliminación",fmt(G.eli)],...(G.haz?[["  de ellos, peligrosos",fmt(G.he)]]:[])]);
 H("Por tipo de residuo");
 const ty=Object.keys(D.bt).sort((a,b)=>D.bt[b].kg-D.bt[a].kg);
 tbl([["Residuo",56],["LER",24],["kg",24,1],["% total",20,1],["Destino",28],["CO2e (kg)",26,1]],ty.map(k=>[T[k].n,anTLer(k,y),fmt(D.bt[k].kg),pctS(D.tot?D.bt[k].kg/D.tot:NaN),anDst(k,D.reu),fmt(D.bt[k].co2)]));
 H("Evolución mes a mes",56);
 {const mx=Math.max(1,...D.mon.map(m=>m.kg)),bw=CW/12,h=40,base=yy+h;D.mon.forEach((m,i)=>{const bh=m.kg/mx*h,x=M+i*bw+2;fl([247,242,232]);d.rect(x,yy,bw-4,h,"F");fl([217,206,187]);d.rect(x,base-.3,bw-4,.6,"F");fl([43,129,80]);if(bh>0)d.rect(x,base-bh,bw-4,bh,"F");
  const sp=m.kg?m.sep/m.kg:0;tx(MES[i],x+(bw-4)/2,base+5,7.5,0,[91,77,59],"center");if(m.kg)tx(fmt(m.kg),x+(bw-4)/2,base-bh-1.5,6.5,1,[31,26,20],"center")});yy=base+12}
 if(D.bs.length){H("Comparación de sedes");tbl([["Sede",46],["Personas",22,1],["kg",24,1],["kg/persona",26,1],["Separado",26,1],["CO2e (kg)",34,1]],D.bs.map(x=>[x.s.n,x.s.p||"—",fmt(x.kg),x.kgp===null?"—":fmt(x.kgp),x.kg?Math.round(x.sep)+" %":"—",fmt(x.co2)]))}
 if(!sinGrupos()){H(GP);tbl([[GL,90],["kg",40,1],["CO2e evitado (kg)",48,1]],Object.entries(D.bc).sort((a,b)=>b[1].kg-a[1].kg).slice(0,20).map(([k,v])=>[k,fmt(v.kg),fmt(v.co2)]))}
 xsLoad();const RY=XS.retos.filter(r=>{const w=+r.d1.slice(0,4)===y&&retScore(r)[0];return w&&w.v>0});if(RY.length){H("Retos entre "+GP.toLowerCase());tbl([["Reto",70],["Fechas",46],["Ganador",62]],RY.map(r=>{const w=retScore(r)[0];return[r.n,new Date(dms(r.d0)).toLocaleDateString("es-ES")+" - "+new Date(dms(r.d1)).toLocaleDateString("es-ES"),dms(r.d1)+DAY>Date.now()?"En curso":w&&w.v>0?w.g+" ("+rUnit(r,w.v)+")":"—"]}))}
 H("Entregas a gestor autorizado");if(D.ges.length)tbl([["Fecha",22],["Residuo",36],["LER",22],["kg",18,1],["Gestor",46],["Documento",34]],D.ges.slice().sort((a,b)=>String(a.f).localeCompare(String(b.f))).map(g=>[new Date(g.f).toLocaleDateString("es-ES"),T[g.t]?T[g.t].n:g.t,anLer(g),fmt(g.kg),g.g,g.n||""]));else P("No hay entregas a gestor registradas este año.");
 if(D.inv.length){H("Equipos dados de salida");tbl([["Equipo",44],["Modelo",50],["Destino",56],["Fecha",28]],D.inv.map(it=>[devOf(it.tipo)[1].replace(/^\S+\s/,""),it.mod||"",lab(SALS,it.sal.dest),new Date(it.sal.fecha).toLocaleDateString("es-ES")]))}
 H("Metodología");
 P("Los kilos proceden de las recogidas anotadas en EcoPunto (con báscula o estimadas por recipiente). El CO2 equivalente evitado se calcula multiplicando los kilos de cada residuo por su factor de reciclaje del modelo WARM v16 de la Agencia de Protección Ambiental de EE. UU. (EPA, diciembre de 2023), pasado a kg de CO2e por kg. La electrónica reutilizada usa una estimación prudente propia. Los factores de esta organización:");
 tbl([["Residuo",58],["kg CO2e/kg",26,1],["Fuente",94]],Object.keys(FAC0).filter(k=>k==="reuso"||D.bt[k]).map(k=>[FNAME(k),String(FAC[k]).replace(".",","),FNOTE[k]||""]));
 P("Las cifras son estimaciones para informar y comparar. No sustituyen a los documentos de identificación de residuos de los gestores autorizados.");
 const N=d.getNumberOfPages();for(let i=2;i<=N;i++){d.setPage(i);fl([43,129,80]);d.rect(M,287,CW,.5,"F");tx(("EcoPunto · Informe anual "+y+" · "+ON).slice(0,90),M,292,8,0,[112,97,76]);tx("Página "+i+" de "+N,W-M,292,8,0,[112,97,76],"right")}
 saveFile(`ecopunto-informe-anual-${y}.pdf`,d.output("blob"))}

/* ---------- Botones en Carpeta › Informe ---------- */
(function(){const w=$("#dpdf");if(!w||$("#anr"))return;const box=w.closest(".box");const ys=[...new Set(recs.map(r=>new Date(r.ts).getFullYear()).concat([new Date().getFullYear()]))].sort((a,b)=>b-a);
 const d=document.createElement("div");d.className="anr org-only";d.id="anr";
 d.innerHTML=`<p class="lb anlb" id="anlb">Informe anual para la memoria de sostenibilidad</p><div class="anrow" role="group" aria-labelledby="anlb"><label for="any" class="vh">Año</label><select id="any">${ys.map(y=>`<option>${y}</option>`).join("")}</select><button type="button" class="wmini" id="anpdf">PDF anual</button><button type="button" class="wmini" id="anxls">Excel</button></div>`;
 box.append(d);
 $("#anpdf").onclick=()=>anPDF(+$("#any").value);$("#anxls").onclick=()=>anXLSX(+$("#any").value)})();
