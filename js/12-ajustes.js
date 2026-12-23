/* =====================================================================
   v5.6 · Ajustes rediseñados y galería de temas
   ===================================================================== */
SPK.add("ep_th");
/* 8 temas, todos con fondo animado. Datos en THX (js/08-animacion.js). Clarita es el de por defecto.
   Los temas retirados se pasan a uno parecido (THOLD). */
const THEMES=THX.filter(t=>["clarita","noche","contraste"].includes(t[0])),THOLD={auto:"clarita",medianoche:"noche",lima:"noche"};
const SIC={award:'<circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.4 7.2 21l4.8-2.6 4.8 2.6-1.4-7.6"/>',
 pal:'<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1-.1-2.2 1.2-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15" cy="7.8" r="1.2"/>',
 org:'<path d="M4 21V5l8-3 8 3v16"/><path d="M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2"/>',
 qr:'<path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4"/><path d="M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM13 13h3v3h-3z"/>',
 dl:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
 users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><path d="M16 4.6a3 3 0 0 1 0 6M18 14.6c1.6.7 2.6 2.4 3 5.4"/>',
 book:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V4.5M8 7h8M8 11h6"/>',
 lock:'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 srv:'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 txt:'<path d="M4 7V5h11v2M9.5 5v14M7 19h5"/><path d="M14 12v-1.5h7V12M17.5 10.5V19M16 19h3"/>',
 mo:'<path d="M3 12h3l3-7 4 14 3-7h5"/>'};
const sico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SIC[k]}</svg>`;
function thApply(id){const t=thOf(id);root.dataset.th=t[0];if(t[8])delete root.dataset.theme;else root.dataset.theme="light";
 document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute("content",t[3]));
 try{BG.theme();BG.run(!calm)}catch(e){}}
function thRender(){const g=$("#thg");if(!g)return;const cur=thOf(S.get("ep_th",THD)||THD)[0];
 g.innerHTML=THEMES.map(([id,n,d,bg,pa,ink,ac,bg2])=>`<button type="button" class="thc${id===cur?" on":""}" data-th="${id}" role="radio" aria-checked="${id===cur}" style="--tb:${bg};--tp:${pa};--ti:${ink};--ta:${ac};--t2:${bg2}"><span class="thp" aria-hidden="true"><i class="thk"><b></b><b></b><em></em></i><i class="thk s"><b></b><em></em></i></span><span class="thn">${esc(n)}<small>${esc(d)}</small>${id===THD?"<small class=\"thd\">Por defecto</small>":""}</span></button>`).join("")}
function setUp(){const pn=$("#sheet .panel");if(!pn||pn.dataset.v6)return;pn.dataset.v6=1;
 const top=pn.querySelector(".top");top.insertAdjacentHTML("beforeend",`<p class="ssub" id="ssub"></p>`);
 const mk=(id,ic,t,d)=>{const s=document.createElement("section");s.className="scard";s.id=id;s.innerHTML=`<h3><span class="sci">${sico(ic)}</span><span>${t}${d?`<small>${d}</small>`:""}</span></h3>`;return s};
 /* Apariencia */
 const ap=mk("sap","pal","Apariencia","Colores del fondo, tamaño del texto y animaciones");
 ap.insertAdjacentHTML("beforeend",`<p class="slb">Tema</p><div class="thg" id="thg" role="radiogroup" aria-label="Tema de colores"></div>`);
 const fz=$("#stz").closest(".field"),fa=$("#sta").closest(".field"),ft=fa.nextElementSibling;
 fz.classList.add("sfld");fa.classList.add("sfld");fz.querySelector(".lb").innerHTML=sico("txt")+"Tamaño del texto";fa.querySelector(".lb").innerHTML=sico("mo")+"Animaciones";
 ap.append(fz,fa);if(ft&&ft.classList.contains("foot"))ap.append(ft);
 /* Opciones como filas */
 const row=(b,ic,t,d,cls)=>{if(!b)return;b.className="srow"+(cls?" "+cls:"")+(b.classList.contains("org-only")?" org-only":"");b.innerHTML=`<span class="sri">${sico(ic)}</span><span class="srt"><b>${t}</b><small>${d}</small></span><span class="srch" aria-hidden="true">›</span>`};
 const tl=mk("stl","qr","Herramientas","");
 const sqr=$("#sqr"),scfg=$("#scfg"),sins=$("#sins"),spdel=$("#spdel"),sinh=$("#sinh");
 const oo=scfg.classList.contains("org-only"),so=spdel.classList.contains("org-only");
 row(scfg,"org","Organización, contenedores y QR","Nombre, logo, grupos, zonas, contenedores y etiquetas QR");if(oo)scfg.classList.add("org-only");
 row(sqr,"qr","Escanear QR de un contenedor","Anota con la cámara desde la etiqueta del contenedor");sqr.hidden=false;
 const ih=sins.hidden;row(sins,"dl","Instalar la app","Tenla en la pantalla de inicio y úsala sin conexión");sins.hidden=ih;
 tl.append(scfg,sqr,sins);if(sinh)tl.append(sinh);
 /* Organización y avanzados */
 const os=$("#orgsec");os.classList.add("scard");const h=os.querySelector("h3");if(h)h.innerHTML=`<span class="sci">${sico("users")}</span><span>Organización compartida<small>Código, invitaciones y responsables</small></span>`;
 const dIc={sbcfg:"srv",adm:"key",cadm:"book"};Object.entries(dIc).forEach(([id,ic])=>{const d=$("#"+id);if(!d)return;const su=d.querySelector("summary");if(su&&!su.querySelector(".sri"))su.insertAdjacentHTML("afterbegin",`<span class="sri">${sico(ic)}</span>`);d.classList.add("sdet")});
 const pv=pn.querySelector("details.priv");if(pv){pv.classList.add("sdet");pv.querySelector("summary").insertAdjacentHTML("afterbegin",`<span class="sri">${sico("lock")}</span>`)}
 const adv=mk("sadv","book","Datos y privacidad","");$("#cadm").classList.add("sdet");adv.append($("#cadm"));if(pv)adv.append(pv);
 row(spdel,"trash","Quitar este espacio de este dispositivo","Borra sus datos solo aquí; pide el PIN si lo hay","danger");if(so)spdel.classList.add("org-only");adv.append(spdel);
 const sp=pn.querySelector('div[style="height:18px"]');if(sp)sp.remove();
 top.after(ap,tl);tl.after(os);os.after(adv);
 $("#thg").addEventListener("click",e=>{const b=e.target.closest("[data-th]");if(!b)return;const id=b.dataset.th;S.set("ep_th",id);thApply(id);thRender();vib(8);
  b.animate&&!calm&&$(`#thg [data-th="${id}"]`).animate([{transform:"scale(.92)"},{transform:"scale(1.04)"},{transform:"scale(1)"}],{duration:380,easing:"cubic-bezier(.3,1.5,.5,1)"});
  toast("Tema: "+thOf(id)[1])})}
{const os0=openSheet;openSheet=function(){setUp();os0();thRender();const me=SP.cur,ss=$("#ssub");if(ss)ss.textContent="Espacio de "+((cloud()?ORG.name:CFG.nombre)||"tu organización")}}
{let t=S.get("ep_th",THD)||THD;if(!THEMES.some(x=>x[0]===t)){t=THOLD[t]||THD;S.set("ep_th",t)}thApply(t)}
/* ---------- Ajustes ---------- */
const sheet=$("#sheet"),stb=$("#st");
function openSheet(){seg("#stz",[[0,"Normal"],[1,"Grande"],[2,"Muy grande"]],zi,v=>{zi=v;setZ();S.set("ep_z",zi)});seg("#sta",[[true,"Activada"],[false,"Desactivada"]],!calm,v=>setCalm(!v,1));sheet.hidden=false;stb.setAttribute("aria-expanded","true");orgUI();$("#shx").focus({preventScroll:true})}
function closeSheet(){sheet.hidden=true;stb.setAttribute("aria-expanded","false");stb.focus()}
stb.onclick=openSheet;$("#shx").onclick=closeSheet;$("#scrim").onclick=closeSheet;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!sheet.hidden)closeSheet()});
relabel();invForm();home();rsum();{const h=HID.indexOf(location.hash.slice(1));if(h>0)go(h)}
sbInit();{const c=S.get("ep_org",""),oc=c&&S.get("ep_orgc_"+c,null);if(c&&sb&&oc&&Array.isArray(oc.groups)){applyOrg(oc);recs=S.get("ep_cache_"+c,[])}if(c)conecta(c,true)}
/* ---------- Inicio ---------- */
fit();["resize","orientationchange","pageshow","focusin","focusout"].forEach(e=>window.addEventListener(e,()=>{fitSoon();if(e==="orientationchange")setTimeout(fit,250)}));
if(window.visualViewport){visualViewport.addEventListener("resize",fitSoon)}document.addEventListener("visibilitychange",()=>{if(!document.hidden)fitSoon()});
document.addEventListener("focusin",e=>{if(e.target.matches&&e.target.matches("input,select,textarea")&&e.target.type!=="range")setTimeout(()=>{if(document.activeElement!==e.target)return;try{e.target.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}},320)});
setZ();setCalm(S.get("ep_calm",false)===true||matchMedia("(prefers-reduced-motion:reduce)").matches,0);
const wl=$("#wl"),app=$("#app");
/* v54 · Lo que pedía un enlace (abrir un contenedor, el escáner…) espera a que se pueda entrar */
let ALENTRAR=null;const alEntrar=f=>{if(accOk())f();else ALENTRAR=f};
function enter(ya){if(!wl.isConnected||!accOk())return;document.documentElement.classList.remove("cerrada");if(ALENTRAR){const f=ALENTRAR;ALENTRAR=null;setTimeout(f,0)}S.set("ep_seen",1);app.inert=false;document.removeEventListener("keydown",esc2);const fin=()=>{wl.remove();if($("#onb").hidden)$("#h0").focus({preventScroll:true})};
 if(ya===true||document.documentElement.classList.contains("dentro")){fin();return}wl.classList.add("out");setTimeout(fin,calm?0:360)}
function esc2(e){if(e.key==="Escape")enter()}
/* v51 · El alta se abre ya, debajo de la bienvenida que se va: antes se veía la app vacía un momento entre las dos */
$("#enter2").onclick=()=>{enter();openOnb()};
let startDemo=()=>{};/* v51: cuatro negocios de ejemplo, en js/70 */
$("#demox").onclick=()=>{if(SP.id==="demo"){spNew($("#demox"));SP.del("demo");return}recs=recs.filter(r=>String(r.id)[0]!=="s");saveLocal();refreshViews();if(/\(demo\)$/.test(CFG.nombre)){openOnb()}else toast("Datos de ejemplo quitados")};
/* ---------- Primeros pasos: 3 pasos para dejarlo listo ---------- */
let OB=null;
function openOnb(){const b=CFG.tp;OB={st:0,tp:b,logo:/\(demo\)$/.test(CFG.nombre)?"":CFG.logo,logoR:CFG.logoR,touched:false};
 $("#obn").value=/\(demo\)$/.test(CFG.nombre)?"":CFG.nombre;$("#obg").value=goal;$("#obpe").value=BIZ.pers||"";$("#obns").value=Math.max(1,+BIZ.nsed||1,typeof XS!=="undefined"?XS.sedes.length:0);obFill(b,true);obLogo();obGo(0);$("#onb").hidden=false;$("#onb").scrollTop=0;setTimeout(()=>{if(!$("#onb").contains(document.activeElement))$("#obn").focus()},60)}
function obFill(tp){const p=PRE[tp],same=tp===CFG.tp;$("#obgl").value=same?CFG.gL:p.gL;$("#obgp").value=same?CFG.gP:p.gP;$("#obgr").value=(same?CFG.grupos:p.grupos).join("\n");$("#obz").value=(same?CFG.zonas:p.zonas).join("\n");
 seg("#obtp",Object.keys(PRE).map(k=>[k,PRE[k].n]),tp,v=>{OB.tp=v;obFill(v,false)})}
function obLogo(){$("#oblgp").innerHTML=OB.logo?`<img src="${OB.logo}" alt="Logo">`:"Sin logo"}
$("#oblg").onchange=e=>{loadLogo(e.target.files[0]).then(([u,r])=>{OB.logo=u;OB.logoR=r;obLogo()}).catch(()=>toast("No he podido leer esa imagen"));e.target.value=""};
function obGo(i){OB.st=i;$$("[data-ob]").forEach(b=>b.hidden=+b.dataset.ob!==i);$$(".obst li").forEach((l,k)=>{l.classList.toggle("on",k===i);l.classList.toggle("ok",k<i)});
 $("#obt").textContent=["Tu organización","Grupos y zonas","Compartir con tu equipo"][i];$("#obb").style.visibility=i?"visible":"hidden";
 const last=i===2,hasSb=!!sb;$("#obf").textContent=last?(hasSb?"Terminar sin compartir":"Terminar"):"Siguiente";$("#obf").className=last&&hasSb?"btn ghost":"btn";$("#obl").hidden=true;
 $("#obsb").hidden=!hasSb;$("#obnosb").hidden=hasSb;$("#obesp").hidden=true;$("#obesp").previousElementSibling.hidden=false;$("#onb .obnav").hidden=false;$("#obl").className="lnk";$("#onb").scrollTop=0}
function obCfg(){const tp=OB.tp,c=fixCfg(JSON.parse(JSON.stringify(tp===CFG.tp?CFG:defCfg(tp))));c.tp=tp;c.nombre=$("#obn").value.trim().slice(0,80);
 c.gL=$("#obgl").value.trim().slice(0,20)||PRE[tp].gL;c.gP=$("#obgp").value.trim().slice(0,24)||PRE[tp].gP;const g=lines($("#obgr").value),z=lines($("#obz").value);if(g.length)c.grupos=g.slice(0,40);if(z.length)c.zonas=z.slice(0,40);
 c.logo=OB.logo||"";c.logoR=OB.logoR||1;if(tp!==CFG.tp)c.lu=PRE[tp].lu;return c}
function obSave(){const c=obCfg(),g=parseFloat($("#obg").value),pe=Math.round(parseFloat($("#obpe").value));if(pe>0&&pe<1e5)BIZ.pers=pe;if(obSedes()>1)BIZ.nsed=obSedes();else delete BIZ.nsed;if(BIZ.pers||BIZ.nsed||S.get("ep_biz",null))S.set("ep_biz",BIZ);S.set("ep_cfg",c);if(g>0&&g<100000)S.set("ep_goal",g);S.set("ep_seen",1);
 const r=S.get("ep_recs",[]);if(Array.isArray(r))S.set("ep_recs",r.filter(x=>String(x.id)[0]!=="s"));S.set("ep_meta",{centro:c.nombre,autores:""});return c}
/* Lo que pide el servidor para crear la organización */
function obOrg(){const c=obCfg();return{p_name:c.nombre,p_kind:{edu:"centro",emp:"empresa",otr:"otro"}[c.tp]||"otro",p_group_label:c.gL,p_group_plural:cap(c.gP),p_groups:lines($("#obgr").value),p_zones:lines($("#obz").value),p_goal:parseFloat($("#obg").value)||60,p_authors:"",p_alta:altaLee()}}
/* Y lo que el servidor no guarda al crearla (a qué se dedica, cuántos sois, quién recoge), por si el correo se abre en otro dispositivo */
function obMas(){const c=obCfg(),pe=Math.round(parseFloat($("#obpe").value)),w=OB.web||{},ns=obSedes();return{sec:c.sec,neg:c.neg,ex:c.ex,off:c.off,pers:pe>0&&pe<1e5?pe:0,q:w.q||"",nsed:ns>1?ns:0}}
/* v50 · Cuántos locales son: decide el plan que os toca y si hay que crear sedes */
function obSedes(){const n=Math.round(+$("#obns").value);return n>1&&n<1000?n:1}
/* Cuenta pedida: solo queda abrir el enlace del correo */
function obEspera(email){const p=$("#obesp");$("#obespe").textContent=email;p.hidden=false;$("#obsb").hidden=true;p.previousElementSibling.hidden=true;$("#onb .obnav").hidden=true;$("#obl").hidden=false;$("#obl").className="btn";$("#obl").textContent="Seguir en este dispositivo";$("#onb").scrollTop=0;$("#obl").focus({preventScroll:true})}
/* Con la sesión abierta, la organización se crea sin más */
async function obCrea(){const r=await sb.rpc("ep_create_org",obOrg());if(r.error){$("#obm").textContent=errMsg(r.error);return}
 obSave();S.set("ep_org",r.data.code);S.set("ep_orgc_"+r.data.code,Object.assign({},r.data,{admin_code:null}));try{sessionStorage.setItem("ep_lista",r.data.code)}catch(e){}obDone("org:"+r.data.code)}
function obDone(msg){try{sessionStorage.setItem("ep_skip",msg||"1")}catch(e){}location.reload()}
$("#obf").onclick=()=>{if(OB.st===0&&!$("#obn").value.trim()){toast("Escribe el nombre de tu organización");$("#obn").focus();return}
 if(OB.st===1&&(!lines($("#obgr").value).length||!lines($("#obz").value).length)){toast("Pon al menos un grupo y una zona");return}
 if(OB.st<2){obGo(OB.st+1);return}obSave();obDone()};
$("#obb").onclick=()=>{if(OB.st>0)obGo(OB.st-1)};$("#obx").onclick=()=>{$("#onb").hidden=true};
$("#obcr").onclick=async()=>{const email=$("#obe").value.trim(),password=$("#obp").value,m=$("#obm");if(!/^\S+@\S+\.\S+$/.test(email)||password.length<8){m.textContent="Escribe un email válido y una contraseña de 8 caracteres o más.";return}
 const b=$("#obcr");b.disabled=true;m.textContent="Creando…";
 try{let {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:defBase()||undefined,data:{alta:Object.assign(obOrg(),{x:obMas()})}}});
  /* Con una cuenta que ya existe no llega ningún correo: el servidor devuelve un usuario sin identidades */
  if((error&&/already|registered|exists/i.test(error.message||""))||(!error&&!data.session&&data.user&&Array.isArray(data.user.identities)&&!data.user.identities.length)){({data,error}=await sb.auth.signInWithPassword({email,password}));
   if(error&&/invalid login/i.test(error.message||"")){m.innerHTML='<span>Ya hay una cuenta con ese correo, y esa no es su contraseña.</span> <button type="button" class="lnk" id="obol">He olvidado la contraseña</button>';$("#obol").onclick=()=>{$("#onb").hidden=true;cuOlvido(email)};return}}
  if(error){m.textContent=errMsg(error);if(typeof obFallo==="function")obFallo(error,email);return}
  if(!data.session){obSave();S.set("ep_alta",{e:email,f:isoD()});obEspera(email);return}
  await obCrea()}
 catch(e){m.textContent="No he podido conectar con el servidor. Prueba otra vez en un momento.";$("#obl").hidden=false}finally{b.disabled=false}};
$("#objb").onclick=async()=>{const code=$("#obj").value.trim().toUpperCase();if(!code)return;const {data,error}=await sb.rpc("ep_org",{p_code:code});if(error){$("#obm").textContent=errMsg(error);return}
 S.set("ep_seen",1);S.set("ep_org",data.code);S.set("ep_orgc_"+data.code,Object.assign({},data,{admin_code:null}));const r=S.get("ep_recs",[]);if(Array.isArray(r))S.set("ep_recs",r.filter(x=>String(x.id)[0]!=="s"));if(!S.get("ep_cfg",null)||/\(demo\)$/.test(CFG.nombre)){const c=defCfg({centro:"edu",empresa:"emp",oficina:"emp"}[data.kind]||"otr");c.nombre=data.name;S.set("ep_cfg",c)}obDone("join:"+data.code)};
$("#obl").onclick=()=>{obSave();obDone()};
$("#dmore").onclick=()=>{const a=$("#dtipo").classList.toggle("all");$("#dmore").textContent=a?"Ver menos":"Ver todos los tipos de equipo"};
/* ---------- PIN de responsable (solo en este dispositivo) ---------- */
function askPin(msg){if(!CFG.pin||cloud())return Promise.resolve(true);return new Promise(res=>{const o=$("#pinov"),i=$("#pinin");$("#pinm").textContent=msg||"";$("#pinerr").textContent="";i.value="";o.hidden=false;setTimeout(()=>i.focus(),40);
 const end=v=>{o.hidden=true;$("#pinok").onclick=$("#pinno").onclick=i.onkeydown=null;res(v)},ok=()=>{if(hsh(i.value.trim())===CFG.pin)end(true);else{$("#pinerr").textContent="PIN incorrecto";i.select()}};
 $("#pinok").onclick=ok;$("#pinno").onclick=()=>end(false);i.onkeydown=e=>{if(e.key==="Enter")ok();if(e.key==="Escape")end(false)}})}
try{const sk=sessionStorage.getItem("ep_skip"),lista=sessionStorage.getItem("ep_lista");if(sk){sessionStorage.removeItem("ep_skip");setTimeout(()=>{enter(true);if(sk==="onb"||sk==="share"){/* con la app entera cargada: los pasos los terminan archivos posteriores */const f=()=>{openOnb();if(sk==="share")obGo(2)};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else f();return}if(sk==="demo")return;if(/^sp:/.test(sk)){if(!calm){const w=document.createElement("div");w.className="spw out";w.style.setProperty("--c",spCol(SP.cur));w.innerHTML="<b>"+esc(sk.slice(3))+"</b>";document.body.appendChild(w);setTimeout(()=>w.remove(),1000)}toast("Ahora estás en «"+sk.slice(3)+"»");return}/* con «Invita a tu equipo» a punto de abrirse, el código ya se ve ahí */if(!lista)toast(/^org:/.test(sk)?"✓ Organización creada. Código para tu equipo: "+sk.slice(4):/^join:/.test(sk)?"✓ Conectado a tu organización":"✓ Listo")},0)}else if(accOk()&&S.get("ep_seen",0)&&!/[?&](t|cfg|scan|org)=/.test(location.search)){app.inert=false;wl.remove()}}catch(e){}
if(wl.isConnected){document.addEventListener("keydown",esc2);const h=$("#wt");h.tabIndex=-1;h.focus({preventScroll:true})}

