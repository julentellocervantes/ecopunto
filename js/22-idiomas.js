/* =====================================================================
   v8.2 · Idiomas: castellano, inglés, catalán y euskera.
   La app está escrita en castellano. En otro idioma se carga el
   diccionario (js/i18n/textos.js) y se traduce lo que aparece en pantalla:
   textos, marcadores de posición, etiquetas accesibles y avisos.
   Los números se respetan ("Lleva 5 días" usa la frase "Lleva {0} días"),
   los meses y días de la semana se traducen aparte, y lo que escribe cada
   organización (nombres de departamentos, zonas…) no se toca.
   ===================================================================== */
const LANGS=[["es","Castellano"],["en","English"],["ca","Català"],["eu","Euskara"]];
let LANG=(function(){try{const v=localStorage.getItem("ep_lang");if(v&&LANGS.some(l=>l[0]===v))return v}catch(e){}
 const n=(navigator.languages||[navigator.language||"es"]).map(x=>String(x).toLowerCase());for(const x of n){if(/^ca\b/.test(x))return"ca";if(/^eu\b/.test(x))return"eu";if(/^es\b/.test(x))return"es";if(/^en\b/.test(x))return"en"}return"es"})();
const I18N={D:new Map(),C:new Map(),ready:false};
const MESC=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],MESL=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
/* Chrome no trae los meses y días en euskera (Intl devuelve los del idioma del sistema): van escritos aquí */
const I18N_EU={mc:["urt","ots","mar","api","mai","eka","uzt","abu","ira","urr","aza","abe"],ml:["urtarrila","otsaila","martxoa","apirila","maiatza","ekaina","uztaila","abuztua","iraila","urria","azaroa","abendua"],dw:["igandea","astelehena","asteartea","asteazkena","osteguna","ostirala","larunbata"]};
function i18nNames(l){if(l==="eu")return I18N_EU;const loc={en:"en-GB",ca:"ca-ES"}[l]||"es-ES",f=(o,d)=>{try{return new Intl.DateTimeFormat(loc,o).format(d)}catch(e){return""}};
 return{mc:MESC.map((_,i)=>f({month:"short"},new Date(2026,i,15)).replace(".","")),ml:MESL.map((_,i)=>f({month:"long"},new Date(2026,i,15))),dw:DIAS.map((_,i)=>f({weekday:"long"},new Date(2026,1,1+i)))}}
let I18NN=null;
/* Busca la traducción de un texto. Devuelve null si no la hay. */
/* «Viernes» → «Friday»: si el original va en mayúscula, la traducción también */
function i18nCap(o,t){return o&&t&&o.charAt(0)!==o.charAt(0).toLowerCase()?t.charAt(0).toUpperCase()+t.slice(1):t}
function i18nLook(c){if(!c)return null;const D=I18N.D;if(D.has(c))return D.get(c);if(I18N.C.has(c))return I18N.C.get(c);let r=null;
 /* símbolos delante (✓, ▲…) o puntuación detrás (: . …) */
 let m=c.match(/^([✓▲▼⚠•→←+➕·–—✦]+\s*|\d+\.\s+)(\S[\s\S]*)$/u);if(m){const t=i18nLook(m[2]);if(t!==null)r=m[1]+t}
 if(r===null&&(m=c.match(/^([\s\S]*?\S)(\s*[:.…!]+)$/))){const t=i18nLook(m[1]);if(t!==null)r=t+m[2]}
 /* en mayúsculas */
 if(r===null&&c.length>2&&c===c.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]{3}/.test(c)){const lo=c.toLowerCase(),t=i18nLook(lo.charAt(0).toUpperCase()+lo.slice(1))||i18nLook(lo);if(t!==null)r=t.toUpperCase()}
 /* números, meses, días y nombres propios de la organización como huecos */
 if(r===null){const K=i18nKey(c);if(K.k!==c){let t=D.get(K.k);if(t===undefined&&/^\{[mM]\}$/.test(K.k))t=K.k;
  if(t!==undefined){let i=0,j=0,h=0;r=t.replace(/\{(\d+)\}/g,(_,n)=>K.v[+n]!==undefined?K.v[+n]:"").replace(/\{[mM]\}/g,()=>{const x0=K.mm[i++]||"",x=x0.toLowerCase().replace(/^sept$/,"sep"),a=MESL.indexOf(x),b=MESC.indexOf(x),t=a>=0?I18NN.ml[a]:b>=0?I18NN.mc[b]:x0;return i18nCap(x0,t)})
   .replace(/\{w\}/g,()=>{const x0=K.ww[j++]||"",t=I18NN.dw[DIAS.indexOf(x0.toLowerCase())]||x0;return i18nCap(x0,t)}).replace(/\{s\}/g,()=>i18nName(K.ss[h++]||""));
   /* en catalán, «d'abril» y «d'agost» */
   if(LANG==="ca"&&K.mm.length)r=r.replace(/(?<![\p{L}])([Dd])e (?=(?:abril|agost|octubre)(?![\p{L}]))/gu,"$1'")}}}
 /* partes separadas por « · » o « — » */
 if(r===null&&/ · | — /.test(c)){let ch=false;const o=c.split(/( · | — )/).map(p=>{if(p===" · "||p===" — ")return p;const t=i18nLook(p);if(t!==null){ch=true;return t}return p});if(ch)r=o.join("")}
 /* «Completar: Gestor autorizado»: la acción y la cosa, por separado */
 if(r===null){const i=c.indexOf(": ");if(i>0){const a=i18nLook(c.slice(0,i)),z=c.slice(i+2),b=a!==null?i18nLook(z)??(/^[\d.,]+ (kg|%|€|km|t)$/.test(z)?z:null):null;/* «Orgánico: 686 kg»: la medida se queda igual */if(b!==null)r=a+": "+b}}
 /* avisos que empiezan con un texto fijo y siguen con un dato */
 if(r===null)for(const p of I18N_PRE){if(c.length>p.length&&c.startsWith(p)){const t=i18nLook(p.trim());if(t!==null){r=t+(/\s$/.test(p)?" ":"")+i18nList(c.slice(p.length));break}}}
 if(I18N.C.size>5000)I18N.C.clear();I18N.C.set(c,r);return r}
/* Plantilla de un texto: "Lleva 5 días" → "Lleva {0} días" */
let I18N_NR=null,I18N_NT=0;
function i18nNamesRe(){const now=Date.now();if(I18N_NR!==null&&now-I18N_NT<3000)return I18N_NR;I18N_NT=now;const n=new Set();const add=x=>{if(typeof x==="string"&&x.trim().length>1)n.add(x.trim())};
 try{(typeof ZONAS!=="undefined"?ZONAS:[]).forEach(add);(typeof CLASES!=="undefined"?CLASES:[]).forEach(add);if(typeof CFG!=="undefined")add(CFG.nombre);if(typeof ORG!=="undefined"&&ORG)add(ORG.name);
  if(typeof T!=="undefined")Object.values(T).forEach(t=>{add(t.n);add(t.n.charAt(0).toLowerCase()+t.n.slice(1))});if(typeof GP!=="undefined"){add(GP);add(GP.toLowerCase())}if(typeof XS!=="undefined"&&XS&&XS.sedes)XS.sedes.forEach(z=>add(z.n))}catch(e){}
 if(typeof I18N_XN!=="undefined")I18N_XN.forEach(add);
 const a=[...n].filter(x=>!/^\d+$/.test(x)).sort((x,y)=>y.length-x.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
 I18N_NR=a.length?new RegExp("(?<![\\p{L}\\d])("+a.join("|")+")(?![\\p{L}\\d])","gu"):false;return I18N_NR}
function i18nName(x){const t=i18nLook(x);if(t!==null)return t;const c=x.charAt(0).toUpperCase()+x.slice(1);if(c!==x){const u=i18nLook(c);if(u!==null)return u.charAt(0).toLowerCase()+u.slice(1)}return x}
function i18nKey(c){const v=[],mm=[],ww=[],ss=[];let k=c;const re=i18nNamesRe();
 if(re)k=k.replace(re,x=>{ss.push(x);return"\u0001"});
 k=k.replace(/\d+(?:[.,]\d+)*/g,x=>{v.push(x);return"{"+(v.length-1)+"}"})
  .replace(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/gi,x=>{mm.push(x);return"{M}"})
  .replace(/(?<![\p{L}])(ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)(?![\p{L}])/gu,x=>{mm.push(x);return"{m}"})
  .replace(/(?<![\p{L}])(lunes|martes|miércoles|jueves|viernes|sábado|domingo)(?![\p{L}])/giu,x=>{ww.push(x);return"{w}"}).replace(/\u0001/g,"{s}");
 return{k,v,mm,ww,ss}}
/* "Orgánico 10,3 kg, Vidrio 5 kg" → cada parte por separado */
function i18nList(s){const one=x=>{const t=i18nLook(x);if(t!==null)return t;const m=x.match(/^(.*?)( [\d.,]+ kg)$/);if(m){const u=i18nLook(m[1]);if(u!==null)return u+m[2]}return x};return s.split(", ").map(one).join(", ")}
function i18nStr(s){if(!I18N.ready||typeof s!=="string")return s;const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);const t=i18nLook(m[2].replace(/\s+/g," "));return t===null?s:m[1]+t+m[3]}
const I18N_PRE=["Ahora estás en «","✓ Creada «","✓ Conectado a ","✓ Guardado: ","Responsable quitado: ","No se pudo guardar un registro: ","Inventario: ","Mapa: ","Tema: ","Subiendo ","Borrar registro: ","Arrastra la luz o usa las flechas para mover: ","Recogemos ","Corregir registro: ","No se pudo corregir: ","Máximo ","Ejemplo: ","Espacio de ","Reparto por tipo: ","Quitar "].concat(Array.from({length:11},(_,i)=>`Kilos de los últimos ${12-i} meses: `));
const I18N_SKIP="script,style,textarea,code,pre,[data-noi18n],.albtx,.wm,.intro-w,.tg,.spn,.brand .olg";
const I18N_ATTR=["placeholder","aria-label","title","alt","aria-description"];
const I18N_OUT=new WeakMap();
function i18nText(n){const p=n.parentElement;if(!p||p.closest(I18N_SKIP))return;const v=n.nodeValue;if(!v||!/[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(v))return;if(I18N_OUT.get(n)===v)return;
 if(p.tagName==="OPTION"&&!p.hasAttribute("value"))p.setAttribute("value",p.textContent);
 const t=i18nStr(v);if(t!==v){I18N_OUT.set(n,t);n.nodeValue=t}}
function i18nAttrs(el){if(el.closest(I18N_SKIP))return;for(const a of I18N_ATTR){const v=el.getAttribute(a);if(!v)continue;const k="__i18n_"+a;if(el[k]===v)continue;const t=i18nStr(v);if(t!==v){el[k]=t;el.setAttribute(a,t)}}
 if(el.tagName==="INPUT"&&/^(button|submit)$/.test(el.type)&&el.value){const t=i18nStr(el.value);if(t!==el.value)el.value=t}}
function i18nTree(root){if(!root)return;if(root.nodeType===3){i18nText(root);return}if(root.nodeType!==1&&root.nodeType!==11)return;
 if(root.nodeType===1){if(root.closest(I18N_SKIP))return;i18nAttrs(root)}
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&n.matches(I18N_SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;
 while((n=w.nextNode())){if(n.nodeType===3)i18nText(n);else if(n.attributes.length)i18nAttrs(n)}}
function i18nStart(){if(I18N.ready)return;const R=window.I18N_TEXTOS||[],col={en:1,ca:2,eu:3}[LANG];if(!col)return;
 R.forEach(r=>{if(r[col])I18N.D.set(r[0],r[col])});I18NN=i18nNames(LANG);I18N.ready=true;document.documentElement.lang=LANG;try{if(LANG!=="es"&&typeof home==="function")home()}catch(e){}
 i18nTree(document.body);document.title=i18nStr(document.title);
 new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")i18nText(m.target);else if(m.type==="attributes"){if(m.target.nodeType===1)i18nAttrs(m.target)}else m.addedNodes.forEach(i18nTree)}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTR});
 i18nDocs();
 /* Palabras de búsqueda en el idioma */
 const KW=(window.I18N_KW||{})[LANG],KL=(window.I18N_KWL||{})[LANG]||{};if(KW&&typeof buildKW==="function"){
  /* v50 · Las palabras de los residuos con código LER solo cuentan si la organización los usa, y entonces mandan: en un taller, «oil» es el de motor */
  const add=()=>{const L=Object.keys(KL).filter(k=>TON.includes(KL[k])),ya=new Set(L);L.forEach(k=>KWX.push([norm(k),KL[k]]));Object.entries(KW).forEach(([k,id])=>{if(CAT[id]&&!ya.has(k))KWX.push([norm(k),id])})};
  const b0=buildKW;buildKW=function(){b0.apply(this,arguments);add()};add()}}
/* Un residuo añadido con la app abierta también es un nombre propio para las plantillas de frases */
if(typeof lerEach==="function")lerEach(()=>{I18N_NR=null});
/* PDF y Excel: los textos pasan por el diccionario antes de escribirse */
function i18nDocs(){const tr=x=>Array.isArray(x)?x.map(tr):typeof x==="string"?i18nStr(x):x;
 const J=window.jspdf&&window.jspdf.jsPDF;if(J&&!J.__i18n){const W=function(...a){const d=new J(...a);const t0=d.text,s0=d.splitTextToSize;
   d.text=function(t,...r){return t0.call(this,tr(t),...r)};if(s0)d.splitTextToSize=function(t,...r){return s0.call(this,tr(t),...r)};return d};
  Object.assign(W,J);W.API=J.API;W.__i18n=true;window.jspdf.jsPDF=W}
 if(typeof xlsx==="function"&&!xlsx.__i18n){const x0=xlsx;xlsx=function(sh){return x0.call(this,sh.map(z=>Object.assign({},z,{n:typeof z.n==="string"?i18nStr(z.n).slice(0,31):z.n,
   rows:z.rows.map(r=>r.map(c=>typeof c==="string"?i18nStr(c):c&&typeof c==="object"&&typeof c.v==="string"?Object.assign({},c,{v:i18nStr(c.v)}):c))})))};xlsx.__i18n=true}}
const I18N_SRC=(document.currentScript&&document.currentScript.src||"js/22-idiomas.js").replace(/22-idiomas\.js.*$/,"i18n/textos.js");
function i18nLoad(){if(LANG==="es")return;const s=document.createElement("script");s.src=I18N_SRC;s.onload=i18nStart;document.head.appendChild(s)}
i18nLoad();
/* Selector de idioma en Ajustes → Apariencia (y uno pequeño para el panel y la web) */
function setLang(l){try{localStorage.setItem("ep_lang",l)}catch(e){}try{sessionStorage.setItem("ep_skip","1");sessionStorage.setItem("ep_intro","1")}catch(e){}location.reload()}
function i18nPicker(host){if(!host)return;const s=document.createElement("select");s.className="lngsel";s.setAttribute("data-noi18n","");s.setAttribute("aria-label","Idioma · Language · Hizkuntza");
 s.innerHTML=LANGS.map(([k,n])=>`<option value="${k}" lang="${k}"${k===LANG?" selected":""}>${n}</option>`).join("");s.onchange=()=>setLang(s.value);host.appendChild(s);return s}
if(typeof openSheet==="function"){const os4=openSheet;openSheet=function(){os4.apply(this,arguments);if($("#slng"))return;const ap=$("#sap");if(!ap)return;const d=document.createElement("div");d.className="sfld field";d.id="slng";
 d.innerHTML=`<span class="lb" id="slngl">${sico("lang")}Idioma</span><div class="lngg" role="radiogroup" aria-labelledby="slngl">${LANGS.map(([k,n])=>`<button type="button" role="radio" lang="${k}" data-noi18n aria-checked="${k===LANG}" data-l="${k}">${n}</button>`).join("")}</div>`;
 const fz=$("#stz")&&$("#stz").closest(".field");if(fz)ap.insertBefore(d,fz);else ap.appendChild(d);
 d.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{if(b.dataset.l!==LANG)setLang(b.dataset.l)});
 d.addEventListener("keydown",e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();const bs=[...d.querySelectorAll("[data-l]")],i=bs.indexOf(document.activeElement);if(i>=0)bs[(i+k+bs.length)%bs.length].focus()})};stb.onclick=openSheet}
