/* =====================================================================
   v56 · Relieve: lo que se mueve en 3D
   Al guardar una recogida, el objeto cae en su contenedor. Es un adorno: no se puede tocar, dura segundo y medio y no sale
   con «reducir movimiento» ni al importar o subir muchas de golpe.
   ===================================================================== */
{let ult=0;
 const cae=k=>{const q=(T[k]||{}).e,n=O3E(q);if(!O3.has("c-"+k)||!n||document.hidden)return;const t=Date.now();if(t-ult<900)return;ult=t;
  $$(".cae3").forEach(x=>x.remove());const d=document.createElement("div");d.className="cae3";d.setAttribute("aria-hidden","true");d.innerHTML=`<i class="o3 o3-c-${k} cu"></i><i class="o3 o3-${n} ob"></i>`;document.body.append(d);setTimeout(()=>d.remove(),1600)};
 /* Se mira si la primera recogida de la lista es otra: justo después de addRec o, en Anotar, un instante después de fx(), que ahí
    se llama antes de guardar. Lo que llega de la nube de otra persona no cuenta. */
 const id=()=>recs[0]&&recs[0].id,mira=a=>{if(recs[0]&&id()!==a)cae(recs[0].tipo)};
 const f0=fx;fx=function(){const a=id();setTimeout(()=>mira(a),0);return f0.apply(this,arguments)};
 const a0=addRec;addRec=function(){const a=id(),r=a0.apply(this,arguments);mira(a);return r}}
