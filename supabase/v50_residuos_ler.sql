-- EcoPunto v50 · Residuos por su código LER (aceite de motor, filtros, disolventes… y cualquier otro de la lista europea).
-- Aplicar ANTES de publicar la app v50: sin esto, el servidor rechaza los registros de esos residuos.
-- Solo amplía lo permitido: «ler» y los seis números del código (ler130208). No cambia ningún registro y, a partir de aquí,
-- añadir un residuo de la lista ya no necesita más SQL. Se puede ejecutar más de una vez.
alter table public.records drop constraint if exists records_tipo_check;
alter table public.records add constraint records_tipo_check check (
  tipo in ('papel','envases','vidrio','organico','resto','electronica','pilas','toner','bombillas','quimicos','aceite','metal','madera','textil','voluminosos','animal','neumaticos','sanitario','escombros')
  or tipo ~ '^ler[0-9]{6}$');
