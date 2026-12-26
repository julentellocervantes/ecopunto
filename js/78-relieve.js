/* =====================================================================
   v56 · Relieve: lo que se mueve en 3D
   Al guardar una recogida, el objeto cae en su contenedor. Es un adorno: no se puede tocar, dura tres segundos y no sale
   con «reducir movimiento» ni al importar o subir muchas de golpe.
   ===================================================================== */
{let ult=0;const PESA=/^(brick|carbat|drum|tyre|bolt|battery|oil|desktop|server|wood|chair)$/,VUELA=/^(paper|shirt|rag|filter|cup|sprout|apple)$/;
 const cae=k=>{if(typeof aceCae==="function"&&aceCae(k)||typeof basCae==="function"&&basCae(k))return;/* con la acera o la báscula a la vista, cae allí */const q=(T[k]||{}).e,n=O3E(q);if(!O3.has("c-"+k)||!n||document.hidden)return;const t=Date.now();if(t-ult<900)return;ult=t;
  $$(".cae3").forEach(x=>x.remove());const d=document.createElement("div");d.className="cae3";d.setAttribute("aria-hidden","true");d.innerHTML=`<i class="o3 o3-c-${k} cu"></i><i class="o3 o3-${n} ob"></i>`;
  /* cada residuo cae a su manera: el lado, las vueltas y el arco salen de su nombre, y el golpe, de lo que pesa */
  let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;const p=PESA.test(n)?1.5:VUELA.test(n)?.45:1,l=h%2?1:-1;
  for(const[a,b]of Object.entries({"--dx":l*(46+h%7*9)+"px","--dr":l*(p>1?40+h%5*18:150+h%9*45)+"deg","--dt":(p>1?.44:p<1?1.05:.62)+h%5*.03+"s","--gx":1+.1*p,"--gy":1-.12*p,"--vx":(p<1?-l*34:0)+"px"}))d.style.setProperty(a,b);
  document.body.append(d);const cu=d.firstChild;VIDA3.pide("c-"+k).catch(()=>{});setTimeout(()=>VIDA3.da(cu,1500),(p<1?1200:760));setTimeout(()=>d.remove(),3000)};
 /* Se mira si la primera recogida de la lista es otra: justo después de addRec o, en Anotar, un instante después de fx(), que ahí
    se llama antes de guardar. Lo que llega de la nube de otra persona no cuenta. */
 const id=()=>recs[0]&&recs[0].id,mira=a=>{if(recs[0]&&id()!==a)cae(recs[0].tipo)};
 const f0=fx;fx=function(){const a=id();setTimeout(()=>mira(a),0);return f0.apply(this,arguments)};
 const a0=addRec;addRec=function(){const a=id(),r=a0.apply(this,arguments);mira(a);return r}}
/* Lo elegido hace lo suyo (js/vida3d.js). Quien manda es css/relieve.css: cada vez que empieza o se repite «elige3» en un icono, o
   aparece una escena marcada con «asoma3», aquí se le da movimiento. También al pasar el ratón por encima o tocarlo. */
{const DE="button,label,.rec,.alb,.bar,.ivi,.v3o,li",de=t=>{const b=t.closest&&t.closest(".o3,"+DE);return!b?null:b.matches(".o3")?b:b.matches(".a3")?b.querySelector(".bin"):b.querySelector(".ic.o3,.alb.a3 .bin")};
 ["animationstart","animationiteration"].forEach(t=>document.addEventListener(t,e=>{if(e.animationName==="elige3"||e.animationName==="asoma3")VIDA3.da(e.target)}));
 let enc=null;document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const o=de(e.target);if(o!==enc){enc=o;if(o)VIDA3.da(o)}},{passive:true});
 /* al poner el dedo ya se pide la tira, para que empiece en cuanto se elige */
 document.addEventListener("pointerdown",e=>{const o=de(e.target);if(!o||VIDA3.quieto())return;VIDA3.pide(VIDA3.clave(o instanceof SVGElement?o.parentElement:o)).catch(()=>{});if(!o.closest("button,label"))VIDA3.da(o)},{passive:true})}
