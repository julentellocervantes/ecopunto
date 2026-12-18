/* =====================================================================
   v42 · Pulido
   1. La frase de «Para dirección» se arma por partes traducibles: en inglés,
      catalán y euskera ya no se queda en castellano (también en el PDF).
   ===================================================================== */
{const f0=dirFrase;dirFrase=function(d){if(typeof LANG==="undefined"||LANG==="es"||typeof i18nStr!=="function")return f0.apply(this,arguments);
 const t=x=>i18nStr(x),c=d.c,org=v9org(),lb=t(dirPLabel(d.p));
 if(!c.n)return`${org}: ${t("Sin recogidas registradas")} (${lb}).`;
 const dk=d.pr.kg?Math.round((c.kg-d.pr.kg)/d.pr.kg*100):null;
 const P=[`${lb}: ${t(fmt(c.kg)+" kg de residuos gestionados")}`+(dk!==null?` (${dk>=0?"+":""}${dk} % ${t("frente a")} ${t(dirCmpLabel(d.p))})`:""),
  t(`Tasa de separación: ${Math.round(c.sep)} %`),t(`CO2e evitado: ${fmt(c.co2)} kg`),t(`Ahorro estimado: ${dirEur(c.eur)}`)];
 if(BIZ.pers>0)P.push(t(`${fmt(c.kg/BIZ.pers)} kg por persona`));
 return`${org} · ${P.join(". ")}.`}}
