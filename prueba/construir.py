#!/usr/bin/env python3
"""Genera prueba/index.html a partir del index.html de la app principal.

La prueba usa EXACTAMENTE el mismo código (css/ y js/ de la raíz) y los mismos datos
(localStorage y Supabase, porque es el mismo origen). Encima añade:
  - prueba/css/prueba.css  → el diseño nuevo
  - prueba/js/prueba.js    → la estructura nueva (navegación, Edificio, Mando…)
Con <base href="../"> todas las rutas relativas del código apuntan a la raíz.
Uso:  python3 prueba/construir.py   (desde la raíz del repositorio)
"""
import pathlib, re, sys
raiz = pathlib.Path(__file__).resolve().parent.parent
src = (raiz / "index.html").read_text(encoding="utf-8")

shim = """<base href="../">
<script>/* Prueba: con <base href="../"> un enlace o pushState a "#algo" saltaría a la app principal.
   Esto los mantiene en /prueba/. */
(function(){var H=history,fix=function(u){return typeof u==="string"&&u.charAt(0)==="#"?location.pathname+location.search+u:u};
["pushState","replaceState"].forEach(function(k){var o=H[k].bind(H);H[k]=function(s,t,u){return arguments.length>2?o(s,t,fix(u)):o(s,t)}});
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;e.preventDefault();var id=a.getAttribute("href").slice(1),t=id&&document.getElementById(id);if(t){t.focus&&t.focus();t.scrollIntoView&&t.scrollIntoView()}},true);
document.documentElement.classList.add("pr");})();</script>"""

out = src.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + shim, 1)
out = out.replace("<title>EcoPunto</title>", "<title>EcoPunto · prueba de rediseño</title>", 1)
out = out.replace('<meta name="theme-color" content="#EEF2ED">', '<meta name="theme-color" content="#0A0F0D">', 1)
# Diseño nuevo: al final del <head>, después de todas las hojas de la app
out = out.replace("</head>", '<link rel="stylesheet" href="prueba/css/prueba.css">\n</head>', 1)
# Estructura nueva: después del último script de la app
last = out.rfind('<script src="js/')
end = out.index("</script>", last) + len("</script>")
out = out[:end] + '\n<script src="prueba/js/prueba.js"></script>' + out[end:]
if out.count("prueba/js/prueba.js") != 1 or "<base " not in out:
    sys.exit("No he podido generar la prueba")
(raiz / "prueba" / "index.html").write_text(out, encoding="utf-8")
print("prueba/index.html generado")
