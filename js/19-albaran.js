/* =====================================================================
   v8 · Foto del albarán del gestor: lee el texto en el dispositivo
   (Tesseract.js, se descarga solo la primera vez) y rellena la entrega:
   fecha, kilos, residuo (por el código LER), n.º de documento y gestor.
   La foto no sale del dispositivo ni se guarda.
   ===================================================================== */
/* Códigos LER (Lista Europea de Residuos) más habituales → tipo de residuo de la app */
const LER={"170101":"escombros","170102":"escombros","170103":"escombros","170107":"escombros","170802":"escombros","170904":"escombros","160103":"neumaticos","020202":"animal","020203":"animal","180101":"sanitario","180103":"sanitario","180104":"sanitario","180201":"sanitario","180202":"sanitario","180203":"sanitario","200101":"papel","150101":"papel","191201":"papel","150102":"envases","150104":"envases","120101":"metal","120102":"metal","120103":"metal","120104":"metal","120113":"metal","160117":"metal","160118":"metal","170401":"metal","170402":"metal","170403":"metal","170404":"metal","170405":"metal","170406":"metal","170407":"metal","191001":"metal","191002":"metal","191202":"metal","191203":"metal","150103":"madera","030105":"madera","170201":"madera","191207":"madera","200138":"madera","200110":"textil","200111":"textil","150109":"textil","191208":"textil","040222":"textil",
 "150105":"envases","150106":"envases","200139":"envases","200140":"metal","150107":"vidrio","200102":"vidrio","191205":"vidrio",
 "200108":"organico","200201":"organico","200302":"organico","200125":"aceite","160602":"pilas","160603":"pilas","160604":"pilas","160605":"pilas","160606":"pilas","160607":"pilas","160608":"pilas","160609":"pilas","160613":"pilas","160614":"pilas","160615":"pilas","200133":"pilas","200134":"pilas",/* desde el 9 de diciembre de 2026: */"200142":"pilas","200143":"pilas","200144":"pilas",
 "160213":"electronica","160214":"electronica","160216":"electronica","200135":"electronica","200136":"electronica","200123":"electronica","080318":"toner","080317":"toner","160216t":"toner","200121":"bombillas",
 "200127":"quimicos","200128":"quimicos","200129":"quimicos","200113":"quimicos","200114":"quimicos","200115":"quimicos","200119":"quimicos","070601":"quimicos","080409":"quimicos","170204":"quimicos","200126":"quimicos","200137":"quimicos","200301":"resto","200307":"voluminosos","150203":"resto"};
/* v50 · Los residuos con su código: el suyo y, en los doce de siempre, los de su familia */
lerEach(k=>{LER[k.slice(3)]=k});
Object.entries({"130208":"130110 130111 130113 130204 130205 130206 130207 130899","160107":"","150110":"150111","140603":"140602 200113","080111":"080113 080115 080117 200127","120109":"120106 120107 120108 120110","080312":"080314"}).forEach(([c,L])=>L.split(" ").filter(Boolean).forEach(x=>{if(!LER[x]||LER[x]==="quimicos")LER[x]="ler"+c}));
/* Palabras de un albarán o de un listado que dicen de qué residuo se trata. El orden importa: «filtros de aceite» antes que «aceite» */
const LERQ=[["ler150110",/envases? (metalicos? |plasticos? |vacios )*(contaminad|que contienen restos|con restos)/],["ler150202",/absorbente|trapos?( |$)|sepiolita/],["ler160107",/filtros? de aceite/],["ler160601",/baterias? (usadas? )?(de )?(plomo|coche|arranque|automo)|acumulador(es)? de plomo/],["ler160113",/liquidos? de frenos/],["ler160114",/anticongelante/],["ler120109",/taladrina|emulsiones? (y disoluciones? )?de mecanizado/],["ler160504",/aerosol/],["ler080312",/tintas? (de imprenta|que contienen)|residuos? de tintas?/],["ler140603",/disolvente/],["ler080111",/pinturas?( |$)|barniz/],["ler130208",/aceites? (minerales? |sinteticos? |usados? )*(no clorados )?(de )?(motor|mecaniz|hidraulic|industrial|lubric)/]];
const lerDe=n=>(LERQ.find(([k,re])=>re.test(n))||[""])[0];
const fmtLER=c=>c.slice(0,2)+" "+c.slice(2,4)+" "+c.slice(4,6);
/* La lista europea completa, si ya se ha cargado (64-residuos-ler.js): código → {n:nombre, p:peligroso} */
let lerM=null;
/* El código escrito como en los documentos, con su asterisco si es peligroso */
const lerCod=c=>{c=String(c||"").replace(/\D/g,"");if(c.length!==6)return"";const k="ler"+c,e=Object.values(ESG).find(x=>x[0].replace(/\D/g,"")===c);
 return fmtLER(c)+((LERD[k]?LERD[k].p:lerM&&lerM.has(c)?lerM.get(c).p:e?/\*/.test(e[0]):["200133","160604"].includes(c))?"*":"")};
const numES=s=>{s=String(s).replace(/\s/g,"");if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,"").replace(",",".");else if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,"");else s=s.replace(",",".");return parseFloat(s)};
/* Lee los datos de un texto de albarán. Devuelve {f,kg,ler,t,n,g} con lo que encuentre. */
function albParse(txt){const o={},raw=String(txt||""),L=raw.split(/\r?\n/).map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean),all=L.join("\n"),now=new Date();
 /* Fecha */
 const MS=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],dates=[];
 all.replace(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/g,(m,d,mo,y,i)=>{y=+y;if(y<100)y+=2000;dates.push([new Date(y,+mo-1,+d),i]);return m});
 all.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,(m,y,mo,d,i)=>{dates.push([new Date(+y,+mo-1,+d),i]);return m});
 all.replace(/\b(\d{1,2}) de ([a-záé]+) de (\d{4})\b/gi,(m,d,mes,y,i)=>{const k=MS.indexOf(mes.toLowerCase());if(k>=0)dates.push([new Date(+y,k,+d),i]);return m});
 const ok=dates.filter(([d])=>!isNaN(d)&&d.getFullYear()>2000&&d<=new Date(now.getTime()+2*DAY));
 if(ok.length){const lab=ok.find(([d,i])=>/fecha/i.test(all.slice(Math.max(0,i-40),i)));const d=(lab||ok[0])[0];o.f=new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
 /* Kilos: se prefiere la línea con «neto», después «peso», «cantidad» o «total» */
 const cand=[];L.forEach((l,i)=>{const re=/(\d{1,3}(?:[.,\s]\d{3})*(?:[.,]\d+)?|\d+(?:[.,]\d+)?)\s*(kg|kgs|kilos?|kilogramos?|t|tn|tm|toneladas?)\b\.?/gi;let m;
  while((m=re.exec(l))){let v=numES(m[1]);if(!(v>0))continue;if(/^(t|tn|tm|toneladas?)$/i.test(m[2]))v*=1000;
   const ctx=(L[i-1]||"")+" "+l.slice(0,m.index),w=/neto/i.test(ctx)?4:/peso/i.test(ctx)?3:/cantidad|total/i.test(ctx)?2:/bruto|tara/i.test(ctx)?-2:1;cand.push([v,w])}});
 if(!cand.length)L.forEach((l,i)=>{if(/peso|neto|cantidad|kg/i.test(l)){const m=l.match(/(\d+(?:[.,]\d+)?)\s*$/)||(L[i+1]||"").match(/^(\d+(?:[.,]\d+)?)\b/);if(m)cand.push([numES(m[1]),1])}});
 if(cand.length){cand.sort((a,b)=>b[1]-a[1]);const v=cand[0][0];if(v>0&&v<1e6)o.kg=Math.round(v*100)/100}
 /* Código LER */
 const lm=[...all.matchAll(/\b(\d{2})[\s.\-]?(\d{2})[\s.\-]?(\d{2})\s?\*?(?!\d)/g)].map(m=>m[1]+m[2]+m[3]).filter(c=>+c.slice(0,2)>=1&&+c.slice(0,2)<=20&&+c.slice(2,4)<=99);
 const near=[...all.matchAll(/(?:LER|C[oó]digo|CER|residuo)[^\n\d]{0,25}(\d{2}[\s.\-]?\d{2}[\s.\-]?\d{2})/gi)].map(m=>m[1].replace(/\D/g,""));
 const ler=near.find(c=>LER[c])||lm.find(c=>LER[c])||near[0]||null;if(ler){o.ler=fmtLER(ler);if(LER[ler])o.t=LER[ler]}
 if(!o.t){const n=norm(all);o.t=lerDe(n)||undefined;const kw=[["escombros","escombro|construccion|demolicion"],["neumaticos","neumatico"],["animal","sandach|subproductos? animal|restos carnic|visceras"],["sanitario","sanitari[oa]s?|punzante|biosanitari"],["quimicos","taladrina|contaminad|absorbente|aceites? (de )?(motor|mecaniz|hidraulic|industrial|lubric)|peligros"],["madera","madera|palet"],["metal","metal|chatarra|viruta|acero|hierro|cobre"],["textil","textil|ropa"],["aceite","aceite"],["voluminosos","voluminos|mueble"],["papel","papel|carton"],["envases","envase|plastico|lata"],["vidrio","vidrio"],["pilas","pila|bateria|acumulador"],["electronica","raee|electric|electronic|aparato"],["toner","toner|cartucho"],["bombillas","lampara|fluorescente|bombilla"],["quimicos","quimic|disolvente|aerosol|pintura"],["organico","organic|biorresiduo"]];
  const h=!o.t&&kw.find(([k,r])=>GTON().includes(k)&&new RegExp(r).test(n));if(h)o.t=h[0]}
 /* N.º de documento */
 const dm=all.match(/(?:N[ºo°.]?\s*(?:de\s*)?(?:documento|albar[aá]n|doc\.?|DI)|Albar[aá]n\s*(?:n[ºo°.]*)?|Documento de identificaci[oó]n\s*(?:n[ºo°.]*)?|DI\s*n[ºo°.]*|Ref(?:erencia)?\.?)\s*[:#.]?\s*([A-Z0-9][A-Z0-9\-\/.]{2,30})/i);
 if(dm&&/\d/.test(dm[1]))o.n=dm[1].replace(/[.\-\/]+$/,"").slice(0,40);
 else{const di=all.match(/\b(DI[\-\/]?\d[\w\-\/]{3,}|ALB[\-\/]?\d[\w\-\/]{2,})\b/i);if(di)o.n=di[1].slice(0,40)}
 /* Gestor: empresa (S.L., S.A., S.L.U., S.Coop.) cerca de «gestor», «transportista» o «destino» */
 const corp=/\b(S\.?\s?L\.?\s?U?\.?|S\.?\s?A\.?\s?U?\.?|S\.?\s?Coop\.?|SLU|SAU)\s*$/i;
 let gi=-1;L.forEach((l,i)=>{if(gi<0&&/gestor|destinatari|transportista|recogid[oa] por|empresa autorizada/i.test(l))gi=i});
 const pick=i=>{const l=L[i]||"",m=l.replace(/^[^:]*(gestor|destinatario|transportista|recogido por|empresa autorizada)[^:]*:\s*/i,"").replace(/\b(NIF|CIF|NIMA)\b.*$/i,"").trim();return m.length>2&&!/^\d+$/.test(m)?m:""};
 if(gi>=0)o.g=pick(gi)||pick(gi+1);if(!o.g){const c=L.find(l=>corp.test(l.replace(/\b(NIF|CIF|NIMA)\b.*$/i,"").trim()));if(c)o.g=c.replace(/\b(NIF|CIF|NIMA)\b.*$/i,"").trim()}
 if(o.g)o.g=o.g.replace(/^[\-:·\s]+/,"").slice(0,80);
 return o}

/* Mejora la foto para leerla: tamaño razonable, gris y contraste */
function albPrep(img){const M=2200,s=Math.min(1,M/Math.max(img.width,img.height)),w=Math.round(img.width*s),h=Math.round(img.height*s),c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(img,0,0,w,h);
 const d=x.getImageData(0,0,w,h),p=d.data;let mn=255,mx=0;for(let i=0;i<p.length;i+=4){const g=.299*p[i]+.587*p[i+1]+.114*p[i+2];p[i]=g;if(g<mn)mn=g;if(g>mx)mx=g}
 const k=mx>mn?255/(mx-mn):1;for(let i=0;i<p.length;i+=4){const g=Math.max(0,Math.min(255,(p[i]-mn)*k));p[i]=p[i+1]=p[i+2]=g}x.putImageData(d,0,0);return c}
let TESS=null;
function tessLoad(){if(window.Tesseract)return Promise.resolve();if(TESS)return TESS;TESS=new Promise((res,rej)=>{const s=document.createElement("script");s.src="vendor/tesseract/tesseract.min.js";s.onload=res;s.onerror=()=>{TESS=null;rej(new Error("No se pudo descargar el lector de texto"))};document.head.appendChild(s)});return TESS}
async function albOCR(file,onP){await tessLoad();const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error("No se pudo abrir la imagen"));i.src=URL.createObjectURL(file)});
 const base=new URL("vendor/tesseract/",location.href).href;
 const w=await Tesseract.createWorker("spa",1,{workerPath:base+"worker.min.js",corePath:base,langPath:base+"lang",gzip:true,logger:m=>{if(onP&&m&&typeof m.progress==="number")onP(m.status,m.progress)}});
 try{const {data}=await w.recognize(albPrep(img));return data.text||""}finally{w.terminate();URL.revokeObjectURL(img.src)}}

/* Formulario de entregas: botón de foto, campo LER y CSV con LER */
function albInit(){const f=$("#gform");if(!f||$("#albph"))return;const h=f.querySelector("h3"),hint=f.querySelector(".hint");
 const bar=document.createElement("div");bar.className="albh";bar.innerHTML=`<label class="qa phbtn" for="albph" style="--b:var(--amar)"><span aria-hidden="true">📷</span><span>Foto del albarán<small>Se rellena solo</small></span></label><input id="albph" type="file" accept="image/*" capture="environment" class="vh">`;
 (hint||h).after(bar);const st=document.createElement("div");st.id="albst";st.className="albst";st.setAttribute("aria-live","polite");bar.after(st);
 const gn=$("#gn").closest(".field"),lf=document.createElement("div");lf.className="field";lf.innerHTML=`<label for="gler">Código LER (opcional)</label><input id="gler" type="text" autocomplete="off" inputmode="numeric" placeholder="Ejemplo: 20 01 01" maxlength="12">`;
 const gg=$("#gg").closest(".field");gg.before(lf);
 $("#gler").addEventListener("change",e=>{const c=e.target.value.replace(/\D/g,"");if(c.length===6){e.target.value=fmtLER(c);if(LER[c]&&GTON().includes(LER[c]))$("#gt").value=LER[c]}});
 $("#albph").addEventListener("change",async e=>{const file=e.target.files&&e.target.files[0];e.target.value="";if(!file)return;
  const pv=URL.createObjectURL(file);st.innerHTML=`<img class="albimg" src="${pv}" alt="Foto del albarán"><p>Leyendo el albarán… <span id="albpc"></span></p><progress id="albpr" max="1" value="0"></progress>`;
  $$("#gform input.auto").forEach(i=>i.classList.remove("auto"));
  try{const txt=await albOCR(file,(s,p)=>{const pr=$("#albpr"),pc=$("#albpc");if(pr)pr.value=s==="recognizing text"?p:Math.min(.3,p*.3);if(pc)pc.textContent=s==="recognizing text"?Math.round(p*100)+" %":"preparando el lector (solo la primera vez)"});
   const o=albParse(txt),set=(id,v)=>{if(v===undefined||v===null||v==="")return 0;const el=$(id);el.value=v;el.classList.add("auto");return 1};
   let n=0;n+=set("#gf",o.f);n+=set("#gk",o.kg!==undefined?String(o.kg).replace(".",","):"");if(o.t&&GTON().includes(o.t)){$("#gt").value=o.t;$("#gt").classList.add("auto");n++}n+=set("#gn",o.n);n+=set("#gg",o.g);n+=set("#gler",o.ler);
   if(!$("#go").value)$("#go").value="Datos leídos de la foto del albarán";
   st.innerHTML=`<p>${n?`✓ Se han rellenado ${n} ${n===1?"dato":"datos"} (en verde). <b>Revísalos</b> antes de registrar la entrega.`:"No se han encontrado datos claros. Prueba con una foto más cerca, recta y con buena luz, o escríbelos a mano."}</p><details><summary>Ver el texto leído</summary><div class="albtx">${esc(txt.trim()||"(sin texto)")}</div></details>`;
   const first=$("#gform input.auto");(first||$("#gk")).focus()}
  catch(er){st.innerHTML=`<p class="err">${esc(er.message||"No se pudo leer el albarán")}. Escribe los datos a mano.</p>`}finally{URL.revokeObjectURL(pv)}});
 /* Guardar también el LER */
 const add0=$("#gadd").onclick;$("#gadd").onclick=function(){const n0=GES.length,ler=$("#gler").value.trim();add0.apply(this,arguments);if(GES.length>n0){if(ler){GES[0].l=ler.slice(0,12);S.set("ep_ges",GES)}$("#gler").value="";$$("#gform .auto").forEach(i=>i.classList.remove("auto"));st.innerHTML=""}};
 $("#gcsv").onclick=()=>{const rows=[["Fecha","Residuo","Código LER","Kg","Gestor","Documento","Observaciones"]].concat(GES.map(x=>[x.f,T[x.t]?T[x.t].n:x.t,x.l||"",String(x.kg).replace(".",","),x.g,x.n,x.o]));
  const csv="﻿"+rows.map(r=>r.map(csvQ).join(";")).join("\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="entregas-gestor.csv";a.click()}}
{const gi0=gesInit;gesInit=function(){gi0.apply(this,arguments);try{albInit()}catch(e){}}}
