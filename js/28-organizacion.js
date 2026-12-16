/* =====================================================================
   v11.4 · En el móvil, tocar tu organización (arriba a la izquierda) abre
   una hoja como la de «Más»: tu organización con sus accesos (invitar,
   ajustes, mapa, modo pantalla, panel) y la lista para cambiar, crear
   una nueva o unirte con un código. Se cierra igual que «Más»: tocando
   fuera, arrastrándola hacia abajo, con Escape o con el botón Atrás.
   En el escritorio sigue el menú desplegable de siempre.
   ===================================================================== */
Object.assign(SIC,{
 orshare:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
 orcfg:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 orpanel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 9v11"/>',
 orplus:'<path d="M12 5v14M5 12h14"/>',
 orhash:'<path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16"/>',
 orok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>'});

function orTiles(){const T=[],c=typeof cloud==="function"&&cloud();
 if(c&&ORG&&ORG.code)T.push(["orshare","Invitar",orInvite]);
 T.push(["orcfg","Configurar",()=>openCfg()]);
 if(typeof mapOpen==="function")T.push(["map","Mapa del edificio",()=>mapOpen()]);
 if(typeof kioOpen==="function")T.push(["mvtv","Modo pantalla",kioOpen]);
 if(c&&ORG&&ORG.is_admin)T.push(["orpanel","Panel de administración",()=>{location.href="admin.html?org="+encodeURIComponent(ORG.code)}]);
 return T}
async function orInvite(){const code=ORG.code,url=new URL("?org="+encodeURIComponent(code),location.href.split(/[?#]/)[0]).href,
 text=`Únete a ${ORG.name} en EcoPunto con el código ${code}`;
 try{if(navigator.share){await navigator.share({title:"EcoPunto",text,url});return}}catch(e){if(e&&e.name==="AbortError")return}
 try{await navigator.clipboard.writeText(text+": "+url);toast("Enlace de invitación copiado")}catch(e){toast("Código de la organización: "+code)}}

function orOpen(){if(MV.o)mvClose(true);try{closeSpm()}catch(e){}
 const me=SP.cur,inf=spInfo(me),nm=(typeof cloud==="function"&&cloud()?ORG.name:CFG.nombre)||inf.n,T=orTiles(),L=SP.list;
 const av=x=>{const i=spInfo(x);return i.logo?`<img src="${i.logo}" alt="">`:x.k==="per"?SPIC.per:esc((i.n.match(/\p{L}|\d/gu)||["?"]).slice(0,2).join("").toUpperCase())};
 const o=document.createElement("div");o.className="mvov orov";o.innerHTML=`<div class="mvsh" role="dialog" aria-modal="true" aria-labelledby="ort">
 <div class="mvgr" aria-hidden="true"><i></i></div>
 <div class="mvhd orhd"><span class="orav" style="--c:${spCol(me)}" aria-hidden="true">${av(me)}</span><div class="ortx"><h2 id="ort">${esc(nm)}</h2><p class="mvorg">${esc(inf.sub)}</p></div><button type="button" class="mvx" aria-label="Cerrar">${xic("mvx")}</button></div>
 <div class="mvbody"><div class="mvtl">${T.map((t,i)=>`<button type="button" class="mvt" data-k="${i}" style="--d:${i}">${xic(t[0])}<span>${esc(t[1])}</span></button>`).join("")}</div>
 <h3 class="mvh3">Tus organizaciones</h3>
 <div class="orls">${L.map((x,i)=>{const s=spInfo(x),on=x.id===me.id;return `<button type="button" class="spr${on?" on":""}" data-sp="${esc(x.id)}" style="--c:${spCol(x)};--d:${i+T.length}"${on?' aria-current="true"':""}><span class="av">${av(x)}</span><span class="tx"><b>${esc(s.n)}</b><small>${esc(on?"Estás aquí":s.sub)}</small></span>${on?`<span class="ck">${xic("orok")}</span>`:xic("mvgo")}</button>`}).join("")}
 <button type="button" class="spa" id="ornew" style="--d:${L.length+T.length}"><span class="pl">${xic("orplus")}</span>Crear una organización</button>
 <button type="button" class="spa" id="orjo" style="--d:${L.length+T.length+1}" aria-expanded="false"><span class="pl">${xic("orhash")}</span>Unirme con un código</button>
 <div class="spj" id="spjf" hidden><input id="spjc" type="text" maxlength="12" autocapitalize="characters" autocomplete="off" placeholder="Ejemplo: K7P3QX" aria-label="Código de la organización"><button type="button" class="btn" id="spjb">Unirme</button></div></div>
 </div></div>`;
 document.body.appendChild(o);MV.o=o;MV.back=document.activeElement;$("#app").inert=true;root.classList.add("mvon");
 $$(".brand").forEach(b=>b.setAttribute("aria-expanded","true"));
 const run=f=>{mvClose(true);setTimeout(()=>{try{f()}catch(e){}},calm?0:200)};
 o.addEventListener("click",e=>{if(e.target===o||e.target.closest(".mvx")){mvClose();return}
  const t=e.target.closest("[data-k]");if(t){vib(8);run(T[+t.dataset.k][2]);return}
  const s=e.target.closest(".spr[data-sp]");if(s){vib(8);const id=s.dataset.sp;if(id===SP.id){mvClose();return}mvClose(true);spGo(id,s);return}
  if(e.target.closest("#ornew")){vib(8);const b=e.target.closest("#ornew");mvClose(true);spNew(b);return}
  if(e.target.closest("#orjo")){const f=$("#spjf"),b=$("#orjo");f.hidden=!f.hidden;b.setAttribute("aria-expanded",String(!f.hidden));if(!f.hidden)$("#spjc").focus();return}
  if(e.target.closest("#spjb"))spJoin()});
 o.querySelector("#spjc").addEventListener("keydown",e=>{if(e.key==="Enter")spJoin()});
 o.addEventListener("keydown",mvKey);mvDrag(o.querySelector(".mvsh"));
 try{history.pushState(Object.assign({},history.state,{mv:1}),"")}catch(e){}
 requestAnimationFrame(()=>{o.classList.add("on");const f=o.querySelector(".mvt")||o.querySelector(".spr");f&&f.focus({preventScroll:true})})}

/* En el móvil, el logo y «Cambiar de organización» de «Más» abren esta hoja */
{const o0=openSpm;openSpm=function(b){if(MV_MQ.matches){if(MV.o&&MV.o.classList.contains("orov")){mvClose();return}orOpen();return}return o0.apply(this,arguments)}}
{const c0=mvClose;mvClose=function(){const was=MV.o&&MV.o.classList.contains("orov");c0.apply(this,arguments);if(was)$$(".brand").forEach(b=>b.setAttribute("aria-expanded","false"))}}
