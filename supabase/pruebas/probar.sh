#!/bin/sh
# Prueba el SQL en un Postgres local, sin tocar producción: crea la base «ecopunto_prueba», aplica todo por orden e intenta saltarse los límites.
#   PGUSER=postgres sh supabase/pruebas/probar.sh
set -e
cd "$(dirname "$0")/.."
dropdb --if-exists ecopunto_prueba 2>/dev/null; createdb ecopunto_prueba
P="psql -q -X -v ON_ERROR_STOP=1 -d ecopunto_prueba"
export PGOPTIONS="-c client_min_messages=warning"
$P -f pruebas/supabase_de_mentira.sql
for f in ecopunto_supabase v6_inventario_auditoria v7_mapa v8_empresas v9_mejoras v14_aviso_peticiones v43_empresas v46_nube v47_importar_exportar v48_tipos v49_comercios v50_residuos_ler v54_acceso v54_seguridad v54_seguridad v54_equipo v54_equipo v59_correos v59_correos; do
  # pg_net y pg_cron solo existen en Supabase: sus funciones las pone la base de mentira
  sed '/create extension.*pg_\(net\|cron\)/Id' "$f.sql" | $P -f - >/dev/null
done
$P -f pruebas/v54.sql
$P -f pruebas/v54_seguridad.sql
$P -f pruebas/v54_equipo.sql
$P -f pruebas/v59_correos.sql
