#!/bin/sh
# Prepara la carpeta dist/ que publica Cloudflare Pages (web + app).
# En Cloudflare: comando de compilación «sh scripts/construir.sh», carpeta de salida «dist».
# Solo copia lo que se publica: ni pruebas, ni documentación, ni SQL.
set -e
rm -rf dist && mkdir dist
cp index.html admin.html impacto.html manifest.webmanifest sw.js _worker.js dist/
cp -R css js fonts icons vendor web legal dist/
echo "dist/ listo: $(find dist -type f | wc -l) archivos"
