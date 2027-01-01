-- v59: a quién se escribe, cuándo, y que nadie de fuera pueda leer ni mandar nada.
create function t.hora(h int) returns void language plpgsql as $$ begin
  execute format('create or replace function public.ep_correo_hora() returns timestamp language sql stable set search_path = '''' as $f$ select (now() at time zone ''Europe/Madrid'')::date + interval ''%s hours'' $f$', h); end $$;
do $$
declare jefe uuid := t.persona('jefe@hotel59.es'); dire uuid := t.persona('dire@hotel59.es'); emp uuid := t.persona('emp@hotel59.es'); ex uuid := t.persona('extrano59@correo.es'); c text; o uuid; j jsonb; k uuid; i int;
begin
  -- lo de las pruebas anteriores no cuenta aquí
  update public.orgs set plan = 'piloto', plan_status = 'piloto', pilot_start = now() - interval '90 days', plan_asked_at = null;
  perform t.hora(6);
  perform t.ok('Alta', t.como(jefe, t.alta('A08001851', '655443329', 'Hotel 59')) is null);
  select code, id into c, o from public.orgs where name = 'Hotel 59';
  perform public.ep_billing_set(c, null, null, 'empresa', 'active', null);
  insert into public.org_members (org_id, user_id, role) values (o, dire, 'direccion'), (o, emp, 'empleado'), (o, ex, 'pendiente');
  perform t.ok('Anota', t.como(jefe, t.anota(c, 'co-1', now())) is null);

  perform t.ok('El empleado no los tiene', t.como(emp, format('select public.ep_correo_get(%L)', c)) like '42501%');
  perform t.ok('El pendiente, tampoco', t.como(ex, format('select public.ep_correo_set(%L,true,true,true)', c)) like '42501%');
  perform t.ok('Ni sin cuenta', t.como(null, format('select public.ep_correo_get(%L)', c)) like '42501%');
  perform t.ok('Ni leer las tablas', t.como(jefe, 'select * from public.correo_prefs') like '42501%' and t.como(null, 'select * from public.correo_envios') like '42501%');
  perform t.ok('Ni pedir el trabajo', t.como(jefe, 'select public.ep_correo_trabajo()') like '42501%' and t.como(null, 'select public.ep_correo_trabajo()') like '42501%');
  perform t.ok('Ni reservar', t.como(jefe, format('select public.ep_correo_reserva(%L,%L,array[''x''])', o, jefe)) like '42501%');
  perform set_config('request.jwt.claims', jsonb_build_object('sub', jefe)::text, true);
  perform t.ok('Al responsable, de serie', (public.ep_correo_get(c)->>'avisos')::boolean and (public.ep_correo_get(c)->>'semana')::boolean and public.ep_correo_get(c)->>'email' = 'jefe@hotel59.es');
  perform set_config('request.jwt.claims', jsonb_build_object('sub', dire)::text, true);
  perform t.ok('A dirección, si lo activa', not (public.ep_correo_get(c)->>'avisos')::boolean);

  perform t.ok('A las 6, nada', public.ep_correo_trabajo() is null);
  perform t.hora(9);
  perform public.ep_correo_tick();
  j := public.ep_correo_trabajo();
  perform t.ok('A las 9, el repaso del día', j->>'tipo' = 'dia' and (j->>'org')::uuid = o and jsonb_array_length(j->'gente') = 1 and j->'gente'->0->>'email' = 'jefe@hotel59.es' and jsonb_array_length(j->'recs') = 1);
  perform t.ok('Aún no le ha llegado ninguno', (j->'gente'->0->>'nuevo')::boolean);
  perform t.ok('Una vez al día', public.ep_correo_trabajo() is null);

  perform t.ok('Reserva lo nuevo', public.ep_correo_reserva(o, jefe, array['a','b']) = array['a','b']);
  perform public.ep_correo_reserva(o, jefe, array['sem:2026-12-21']);
  perform t.ok('Y no lo repite', public.ep_correo_reserva(o, jefe, array['a','b','c']) = array['c'] and public.ep_correo_reserva(o, jefe, array['a']) = '{}');
  perform public.ep_correo_suelta(o, jefe, array['a']);
  perform t.ok('Si falla, vuelve a tocar', public.ep_correo_reserva(o, jefe, array['a']) = array['a']);

  perform t.ok('Avisan de un contenedor lleno', t.como(null, format('select public.ep_inc_add(%L,''inc-1'',''lleno'',''papel'',''Azul'',''Planta'',''mira http://malo.example'')', c)) is null);
  perform t.hora(23); perform t.ok('De noche se espera', public.ep_correo_trabajo() is null);
  perform t.hora(12); j := public.ep_correo_trabajo();
  perform t.ok('De día sale en el momento', j->>'tipo' = 'incidencia' and j->'inc'->0->>'id' = 'inc-1');
  perform t.ok('Ya no es su primer correo', not (j->'gente'->0->>'nuevo')::boolean);
  perform t.ok('Se sabe qué resúmenes ya tiene', j->'gente'->0->'ya' = '["sem:2026-12-21"]'::jsonb);
  perform t.ok('Sin la nota, que la escribe cualquiera', position('malo.example' in j::text) = 0);
  perform t.ok('Uno por hora', public.ep_correo_trabajo() is null);
  update public.correo_repaso set inc_at = now() - interval '2 hours' where org_id = o;
  perform t.ok('Si no salió, se reintenta', public.ep_correo_trabajo()->>'tipo' = 'incidencia');
  update public.correo_repaso set inc_at = now() - interval '2 hours' where org_id = o;
  perform public.ep_correo_reserva(o, jefe, array['i:inc-1']);
  perform t.ok('Y si salió, no', public.ep_correo_trabajo() is null);

  perform t.ok('Dirección pide uno de muestra', t.como(dire, format('select public.ep_correo_prueba(%L)', c)) is null);
  j := public.ep_correo_trabajo();
  perform t.ok('Solo para quien lo pide', j->>'tipo' = 'prueba' and jsonb_array_length(j->'gente') = 1 and j->'gente'->0->>'email' = 'dire@hotel59.es');
  perform t.ok('Y no le activa los demás', not (select avisos or semana or mes from public.correo_prefs where user_id = dire));
  perform t.como(dire, format('select public.ep_correo_prueba(%L)', c)); perform t.como(dire, format('select public.ep_correo_prueba(%L)', c));
  perform t.ok('Tres al día', t.como(dire, format('select public.ep_correo_prueba(%L)', c)) like '54000%');
  perform public.ep_correo_trabajo();

  select token into k from public.correo_prefs where user_id = jefe;
  perform t.ok('Baja desde el correo, sin cuenta', t.como(null, format('select public.ep_correo_baja(%L)', k)) is null);
  perform t.ok('Y ya no recibe ninguno', not (select avisos or semana or mes from public.correo_prefs where user_id = jefe));
  perform t.ok('Un enlace inventado no hace nada', not public.ep_correo_baja(gen_random_uuid()));
  update public.correo_repaso set dia = null where org_id = o;
  perform t.ok('Sin nadie que los quiera, no se trabaja', public.ep_correo_trabajo() is null);
  perform t.ok('Se vuelven a activar', t.como(jefe, format('select public.ep_correo_set(%L,true,false,false)', c)) is null);
  delete from public.org_admins where user_id = jefe;
  perform t.ok('A quien deja de llevarla, ninguno', public.ep_correo_trabajo() is null);
  insert into public.org_admins values (o, jefe);
  update auth.users set email_confirmed_at = null where id = jefe;
  perform t.ok('Sin el correo confirmado, tampoco', jsonb_array_length(public.ep_correo_trabajo()->'gente') = 0);
  update auth.users set email_confirmed_at = now() where id = jefe; update public.correo_repaso set dia = null where org_id = o;
  perform public.ep_billing_set(c, null, null, 'empresa', 'canceled', now() - interval '40 days');
  perform t.ok('Sin plan, nada', public.ep_correo_trabajo() is null and t.como(jefe, format('select public.ep_correo_prueba(%L)', c)) like 'PT402%');

  for i in 1..400 loop perform public.ep_freno('correo', 400, interval '1 day'); end loop;
  perform t.ok('A los 400 del día se para, y lo que falta queda pendiente', public.ep_correo_reserva(o, jefe, array['z']) = '{}' and not exists (select 1 from public.correo_envios where clave = 'z'));
end $$;
select t.ok('Cada cuarto de hora, una sola tarea', (select count(*) from cron.job where jobname = 'ecopunto-correos' and schedule = '*/15 * * * *') = 1);
