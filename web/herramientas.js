/* Herramientas gratuitas: buscador de códigos LER (codigos-ler.html) y etiqueta de residuo peligroso.
   Los datos y las cuentas son los de la app (js/ler.js y js/etiqueta-rp.js). Aquí solo está la pantalla. Nada se envía. */
(()=>{
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const P=new URLSearchParams(location.search);
/* Lista de resultados. elegir: en la etiqueta, cada fila es un botón; en el buscador, se copia el código */
function resultados(caja,v,elegir){const n=v.replace(/\D/g,""),viejo=/^[\d\s.\-*]+$/.test(v)&&LERX.fuera[n],L=viejo||LERX.busca(v,elegir?6:12);
 if(!L.length){caja.innerHTML=`<p class="hx">Con esas palabras no sale. Prueba con el material (plástico, metal, madera) o con el código del documento de vuestro gestor.</p>`;return}
 caja.innerHTML=`${viejo?`<p class="hx av">El ${LERX.cod(n)} se retiró el 9 de diciembre de 2026. Ahora se usa ${viejo.length>1?"uno de estos":"este"}:</p>`:""}<ul>${L.map(c=>{const x=LERX.M.get(c),d=`<b>${LERX.cod(c)}</b><span>${esc(x.n).replace(/(\d\d) (\d\d) (\d\d)/g,"$1\u00a0$2\u00a0$3")}</span>`;
  return elegir?`<li><button type="button" data-c="${c}">${d}</button></li>`:`<li>${d}<small${x.p?' class="p"':""}>${x.p?"Peligroso: seis meses guardado como máximo":"No peligroso: hasta dos años si se recicla, uno si se elimina"}</small><p><button type="button" data-copia="${LERX.cod(c)}">Copiar el código</button>${x.p?` <a href="etiqueta-residuo-peligroso.html?ler=${c}">Hacer su etiqueta</a>`:""}</p></li>`}).join("")}</ul>`}

/* ---------- Buscador ---------- */
const q=$("#lq");if(q){const r=$("#lr"),ini=r.innerHTML;let t=0;
 const busca=()=>{const v=q.value.trim();if(v.length<2){r.innerHTML=ini;return}resultados(r,v)};
 q.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(busca,120)});q.addEventListener("search",busca);
 r.addEventListener("click",e=>{const p=e.target.closest("[data-q]"),c=e.target.closest("[data-copia]");
  if(p){q.value=p.dataset.q;busca();q.focus()}
  if(c)navigator.clipboard.writeText(c.dataset.copia).then(()=>{c.textContent="Copiado";setTimeout(()=>c.textContent="Copiar el código",1800)}).catch(()=>{c.textContent=c.dataset.copia})});
 if(P.get("q")){q.value=P.get("q").slice(0,60);busca()}
 /* Un enlace a un código (#c130208) abre su capítulo */
 const abre=()=>{const l=/^#c\d{6}$/.test(location.hash)&&document.getElementById(location.hash.slice(1));if(l){l.closest("details").open=true;l.scrollIntoView({block:"center"})}};addEventListener("hashchange",abre);abre()}

/* ---------- Etiqueta ---------- */
const f=$("#ef");if(f){RP.estilo();const CL="ecopunto_etiqueta",DE={ep:"prod",ei:"nima",ea:"dir",et:"tel",em:"mail"},er=$("#er"),eq=$("#eq");let ler="";
 try{const g=JSON.parse(localStorage.getItem(CL)||"{}");Object.keys(DE).forEach(i=>{if(g[DE[i]])$("#"+i).value=g[DE[i]]})}catch(e){}
 const hps=()=>[...f.querySelectorAll("[name=hp]:checked")].map(x=>+x.value),
  datos=()=>{const o={res:$("#en").value.trim(),ler,desc:ler?LERX.M.get(ler).n:"",hp:hps(),f:$("#ed").value};Object.keys(DE).forEach(i=>o[DE[i]]=$("#"+i).value.trim());return o},
  ver=()=>{$("#ev").innerHTML=RP.html(datos())},
  elige=c=>{ler=c;const x=LERX.M.get(c),u=RP.USO[c]||[];eq.value=LERX.cod(c);$("#en").value=LERX.corto(c);er.innerHTML=x.p?"":`<p class="hx">Ese código no es de un residuo peligroso: no necesita esta etiqueta.</p>`;
   f.querySelectorAll("[name=hp]").forEach(i=>i.checked=u.includes(+i.value));$("#ehp").textContent=u.length?"Hemos marcado los habituales. Comprobadlos con el contrato de vuestro gestor: cambian de un caso a otro.":"Están en el contrato de tratamiento con vuestro gestor.";ver()};
 let t=0;eq.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>{const v=eq.value.trim(),c=v.replace(/\D/g,"");if(c.length===6&&/^[\d\s.\-*]+$/.test(v)&&LERX.M.has(c))return elige(c);if(v.length<2){er.innerHTML="";return}resultados(er,v,true)},120)});
 er.addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(b){elige(b.dataset.c);$("#en").focus();$("#en").select()}});
 f.addEventListener("submit",e=>e.preventDefault());
 f.addEventListener("input",e=>{if(e.target===eq)return;ver();if(DE[e.target.id])try{const o=datos(),g={};Object.values(DE).forEach(k=>{if(o[k])g[k]=o[k]});localStorage.setItem(CL,JSON.stringify(g))}catch(x){}});
 $("#eb").onclick=()=>{try{localStorage.removeItem(CL)}catch(e){}Object.keys(DE).forEach(i=>$("#"+i).value="");ver();$("#ep").focus()};
 $("#eo").onclick=()=>{$("#printv").innerHTML=RP.html(datos()).repeat(+$("#ec").value);window.print()};
 const c=(P.get("ler")||"").replace(/\D/g,"");if(LERX.M.has(c))elige(c);else ver()}
})();
