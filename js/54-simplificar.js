/* =====================================================================
   v44 · Menos cosas, más claras
   1. Inicio sin cifras repetidas: «Meta del mes», «Participación» y «Resumen para
      dirección» ya están en los indicadores de arriba (o en Balance). Se ocultan una vez;
      quien los quiera los recupera en «Personalizar».
   2. Un solo menú: las vistas de Balance se eligen en sus pestañas, no también en la barra lateral.
   (Lo demás de v44 está en su sitio: tipo de organización fijo en empresa, sin diplomas,
   logros ni página pública, y tres temas.)
   ===================================================================== */
const SIM_OCULTA=["meta","part","dir"];
(function(){try{const s=wState();if(s.q44)return;s.h=[...new Set(s.h.concat(SIM_OCULTA))];s.q44=1;wSave();wLayout()}catch(e){}})();
(function(){const n=$("#sbsub");if(n)n.remove()})();
