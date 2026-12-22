-- EcoPunto v48 · Tipos de residuo opcionales: metal, madera, textil y voluminosos («aceite» ya se admitía).
-- Aplicar ANTES de publicar la app v48: sin esto, el servidor rechaza los registros de esos tipos.
-- Solo amplía la lista permitida; no cambia ningún registro. Se puede ejecutar más de una vez.
alter table public.records drop constraint if exists records_tipo_check;
alter table public.records add constraint records_tipo_check check (tipo in ('papel','envases','vidrio','organico','resto','electronica','pilas','toner','bombillas','quimicos','aceite','metal','madera','textil','voluminosos'));
