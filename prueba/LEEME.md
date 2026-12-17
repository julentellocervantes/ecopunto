# Prueba de reestructuración («Planta nocturna»)

Versión de prueba de EcoPunto con otra estructura y otro diseño, publicada en
https://julentellocervantes.github.io/ecopunto/prueba/ para compararla con la app de siempre.

- Usa el **mismo código** (`../css`, `../js`) y los **mismos datos** (localStorage y Supabase): lo que se anota aquí aparece en la app normal y al revés.
- Encima añade `prueba/css/prueba.css` (diseño) y `prueba/js/prueba.js` (estructura).
- `prueba/index.html` se genera con `python3 prueba/construir.py` a partir del `index.html` principal. Vuelve a ejecutarlo cuando cambie la app.
- No toca `sw.js` ni nada de la app principal.

Estructura nueva: muelle con **Hoy · Edificio · Anotar (disco central) · Cifras · Mando**.
Edificio junta mapa, maqueta 3D, contenedores y QR, avisos y equipos. Mando sustituye a «Más», Ajustes y la hoja de la organización.
Letra Unbounded (OFL, `prueba/fonts/`).
