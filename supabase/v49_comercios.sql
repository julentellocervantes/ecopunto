-- EcoPunto v49 · Tipos de residuo de comercios: restos de carne y pescado, neumáticos, residuos sanitarios y escombros.
-- Aplicar ANTES de publicar la app v49: sin esto, el servidor rechaza los registros de esos tipos.
-- Solo amplía la lista permitida; no cambia ningún registro. Se puede ejecutar más de una vez.
alter table public.records drop constraint if exists records_tipo_check;
alter table public.records add constraint records_tipo_check check (tipo in ('papel','envases','vidrio','organico','resto','electronica','pilas','toner','bombillas','quimicos','aceite','metal','madera','textil','voluminosos','animal','neumaticos','sanitario','escombros'));
