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
function i18nNames(l){const loc={en:"en-GB",ca:"ca-ES",eu:"eu-ES"}[l]||"es-ES",f=(o,d)=>{try{return new Intl.DateTimeFormat(loc,o).format(d)}catch(e){return""}};
 return{mc:MESC.map((_,i)=>f({month:"short"},new Date(2026,i,15)).replace(".","")),ml:MESL.map((_,i)=>f({month:"long"},new Date(2026,i,15))),dw:DIAS.map((_,i)=>f({weekday:"long"},new Date(2026,1,1+i)))}}
let I18NN=null;
/* Busca la traducción de un texto. Devuelve null si no la hay. */
function i18nLook(c){if(!c)return null;const D=I18N.D;if(D.has(c))return D.get(c);if(I18N.C.has(c))return I18N.C.get(c);let r=null;
 /* símbolos delante (✓, ▲…) o puntuación detrás (: . …) */
 let m=c.match(/^([✓▲▼⚠•→←+–—✦]+\s*|\d+\.\s+)(\S[\s\S]*)$/u);if(m){const t=i18nLook(m[2]);if(t!==null)r=m[1]+t}
 if(r===null&&(m=c.match(/^([\s\S]*?\S)(\s*[:.…!]+)$/))){const t=i18nLook(m[1]);if(t!==null)r=t+m[2]}
 /* en mayúsculas */
 if(r===null&&c.length>2&&c===c.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]{3}/.test(c)){const lo=c.toLowerCase(),t=i18nLook(lo.charAt(0).toUpperCase()+lo.slice(1))||i18nLook(lo);if(t!==null)r=t.toUpperCase()}
 /* números, meses y días como huecos */
 if(r===null&&/\d|\b(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/.test(c)){
  const v=[];let k=c.replace(/\d+(?:[.,]\d+)*/g,x=>{v.push(x);return"{"+(v.length-1)+"}"});const mm=[],ww=[];
  k=k.replace(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/g,x=>{mm.push(I18NN.ml[MESL.indexOf(x)]);return"{M}"})
   .replace(/\b(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b/g,x=>{mm.push(I18NN.mc[MESC.indexOf(x)]);return"{m}"})
   .replace(/\b(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/g,x=>{ww.push(I18NN.dw[DIAS.indexOf(x)]);return"{w}"});
  let t=D.get(k);if(t===undefined&&/^\{[mM]\}$/.test(k))t=k;
  if(t!==undefined){let i=0,j=0;r=t.replace(/\{(\d+)\}/g,(_,n)=>v[+n]!==undefined?v[+n]:"").replace(/\{[mM]\}/g,()=>mm[i++]||"").replace(/\{w\}/g,()=>ww[j++]||"")}}
 /* partes separadas por « · » o « — » */
 if(r===null&&/ · | — /.test(c)){let ch=false;const o=c.split(/( · | — )/).map(p=>{if(p===" · "||p===" — ")return p;const t=i18nLook(p);if(t!==null){ch=true;return t}return p});if(ch)r=o.join("")}
 /* avisos que empiezan con un texto fijo y siguen con un dato */
 if(r===null)for(const p of I18N_PRE){if(c.length>p.length&&c.startsWith(p)){const t=i18nLook(p.trim());if(t!==null){r=t+(/\s$/.test(p)?" ":"")+i18nList(c.slice(p.length));break}}}
 if(I18N.C.size>5000)I18N.C.clear();I18N.C.set(c,r);return r}
/* "Orgánico 10,3 kg, Vidrio 5 kg" → cada parte por separado */
function i18nList(s){const one=x=>{const t=i18nLook(x);if(t!==null)return t;const m=x.match(/^(.*?)( [\d.,]+ kg)$/);if(m){const u=i18nLook(m[1]);if(u!==null)return u+m[2]}return x};return s.split(", ").map(one).join(", ")}
function i18nStr(s){if(!I18N.ready||typeof s!=="string")return s;const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);const t=i18nLook(m[2].replace(/\s+/g," "));return t===null?s:m[1]+t+m[3]}
const I18N_PRE=["Ahora estás en «","✓ Creada «","✓ Conectado a ","✓ Guardado: ","Responsable quitado: ","No se pudo guardar un registro: ","Inventario: ","Mapa: ","Tema: ","Subiendo ","Borrar registro: ","Máximo ","Ejemplo: ","Espacio de ","Reparto por tipo: "];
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
 R.forEach(r=>{if(r[col])I18N.D.set(r[0],r[col])});I18NN=i18nNames(LANG);I18N.ready=true;document.documentElement.lang=LANG;
 i18nTree(document.body);document.title=i18nStr(document.title);
 new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")i18nText(m.target);else if(m.type==="attributes"){if(m.target.nodeType===1)i18nAttrs(m.target)}else m.addedNodes.forEach(i18nTree)}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTR});
 /* Palabras de búsqueda en el idioma */
 const KW=(window.I18N_KW||{})[LANG];if(KW&&typeof buildKW==="function"){const add=()=>Object.entries(KW).forEach(([k,id])=>{if(CAT[id])KWX.push([norm(k),id])});const b0=buildKW;buildKW=function(){b0.apply(this,arguments);add()};add()}}
function i18nLoad(){if(LANG==="es")return;const s=document.createElement("script");s.src="js/i18n/textos.js";s.onload=i18nStart;document.head.appendChild(s)}
i18nLoad();
/* Selector de idioma en Ajustes → Apariencia */
function setLang(l){try{localStorage.setItem("ep_lang",l)}catch(e){}try{sessionStorage.setItem("ep_skip","1");sessionStorage.setItem("ep_intro","1")}catch(e){}location.reload()}
{const os4=openSheet;openSheet=function(){os4.apply(this,arguments);if($("#slng"))return;const ap=$("#sap");if(!ap)return;const d=document.createElement("div");d.className="sfld field";d.id="slng";
 d.innerHTML=`<span class="lb" id="slngl">${sico("lang")}Idioma</span><div class="lngg" role="radiogroup" aria-labelledby="slngl">${LANGS.map(([k,n])=>`<button type="button" role="radio" lang="${k}" data-noi18n aria-checked="${k===LANG}" data-l="${k}">${n}</button>`).join("")}</div>`;
 const fz=$("#stz")&&$("#stz").closest(".field");if(fz)ap.insertBefore(d,fz);else ap.appendChild(d);
 d.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{if(b.dataset.l!==LANG)setLang(b.dataset.l)});
 d.addEventListener("keydown",e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();const bs=[...d.querySelectorAll("[data-l]")],i=bs.indexOf(document.activeElement);if(i>=0)bs[(i+k+bs.length)%bs.length].focus()})};stb.onclick=openSheet}
