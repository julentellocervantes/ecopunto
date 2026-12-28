-- Intentar saltarse el alta y los límites del plan. Se ejecuta con probar.sh; si algo pasa cuando no debe, falla.
create schema t;
create function t.ok(p_que text, p_si boolean) returns void language plpgsql as $$ begin if p_si is not true then raise exception 'FALLA: %', p_que; end if; raise warning 'bien: %', p_que; end $$;
-- Ejecuta como una persona (o sin cuenta) y devuelve el error, o null si ha funcionado
create function t.como(p_uid uuid, p_sql text) returns text language plpgsql as $$
declare e text; begin
  perform set_config('request.jwt.claims', case when p_uid is null then '' else jsonb_build_object('sub', p_uid)::text end, true);
  perform set_config('role', case when p_uid is null then 'anon' else 'authenticated' end, true);
  begin execute p_sql; exception when others then e := sqlstate || ' ' || sqlerrm; end;
  perform set_config('role', 'none', true); return e; end $$;
create function t.persona(p_mail text, p_conf boolean default true) returns uuid language sql as $$ insert into auth.users(email, email_confirmed_at) values (p_mail, case when p_conf then now() end) returning id $$;
create function t.alta(p_nif text, p_tel text, p_nombre text default 'Hotel Prueba') returns text language sql as $$
  select format('select public.ep_create_org(%L,''empresa'',''Equipo'',''Equipos'',array[''Cocina''],array[''Planta''],60,'''',%L)', p_nombre, jsonb_build_object('nif', p_nif, 'tel', p_tel, 'nom', 'Ana Pérez', 'ok', true)) $$;
create function t.anota(p_code text, p_id text, p_ts timestamptz default now()) returns text language sql as $$
  select format('select public.ep_add(%L,%L,%L,''Cocina'',''Planta'',''papel'',2,false)', p_code, p_id, p_ts) $$;

-- NIF y teléfono
select t.ok('DNI, NIE y CIF buenos', public.ep_nif('12345678-z') = '12345678Z' and public.ep_nif('X1234567L') = 'X1234567L' and public.ep_nif('A58818501') = 'A58818501' and public.ep_nif('ES B-84818442') = 'B84818442' and public.ep_nif('Q2826000H') = 'Q2826000H');
select t.ok('NIF inventados, no', public.ep_nif('12345678A') is null and public.ep_nif('B12345678') is null and public.ep_nif('00000000T') is null and public.ep_nif('B00000000') is null and public.ep_nif('') is null and public.ep_nif(null) is null);
select t.ok('Teléfonos', public.ep_tel('612 34 56 78') = '+34612345678' and public.ep_tel('0034 612345678') = '+34612345678' and public.ep_tel('+33 6 12 34 56 78') = '+33612345678' and public.ep_tel('600000000') is null and public.ep_tel('123') is null);
select t.ok('El mismo buzón', public.ep_correo_clave('A.n.a+dos@Googlemail.com') = 'ana@gmail.com' and public.ep_correo_clave('ana+2@hotel.es') = 'ana@hotel.es');
select t.ok('Correos de usar y tirar', public.ep_correo_temporal('x@yopmail.com') and public.ep_correo_temporal('x@sub.mailinator.com') and not public.ep_correo_temporal('x@gmail.com') and not public.ep_correo_temporal('x@hotmail.com'));

do $$
declare ana uuid := t.persona('ana@gmail.com'); ana2 uuid := t.persona('a.n.a+x@gmail.com'); luis uuid := t.persona('luis@bar.es'); eva uuid := t.persona('eva@tienda.es');
  tmp uuid := t.persona('x@yopmail.com'); sin uuid := t.persona('sin@bar.es', false); emp uuid := t.persona('empleado@bar.es'); c text; o public.orgs; e text; f timestamptz;
begin
  perform t.ok('Sin cuenta no se crea', t.como(null, t.alta('12345678Z', '612345678')) like '42501%');
  perform t.ok('Sin confirmar el correo, tampoco', t.como(sin, t.alta('12345678Z', '612345678')) like '42501 Confirma%');
  perform t.ok('Sin datos de la empresa, tampoco', t.como(ana, 'select public.ep_create_org(''Hotel'',''empresa'',''E'',''Es'',array[''a''],array[''b''],60,'''')') like '22023%');
  perform t.ok('Ni con un NIF falso', t.como(ana, t.alta('B12345678', '612345678')) like '22023 Ese NIF%');
  perform t.ok('Ni con un correo de usar y tirar', t.como(tmp, t.alta('12345678Z', '612345678')) like '22023 Ese correo%');
  perform t.ok('Con todo, sí', t.como(ana, t.alta('A58818501', '612345678')) is null);
  select * into o from public.orgs; c := o.code;
  perform t.ok('Código de 8 y permisos cerrados', length(c) = 8 and o.perms->>'inventario' = 'responsables' and o.perms->>'mapa' = 'responsables');
  perform t.ok('Avisa por correo', exists (select 1 from public.demo_requests where data->>'msg' like '[Piloto nuevo]%'));
  perform t.ok('Otro piloto con la misma cuenta, no', t.como(ana, t.alta('B84818442', '699111222')) like 'PT409%');
  perform t.ok('Con el mismo buzón escrito distinto, no', t.como(ana2, t.alta('B84818442', '699111222')) like 'PT409%');
  perform t.ok('Con el mismo NIF, no', t.como(luis, t.alta('a-58818501', '699111222')) like 'PT409%');
  perform t.ok('Con el mismo teléfono, no', t.como(luis, t.alta('B84818442', '+34 612 345 678')) like 'PT409%');
  perform t.ok('Otra empresa de verdad, sí', t.como(luis, t.alta('B84818442', '699111222', 'Bar Luis')) is null);
  delete from public.orgs where name = 'Bar Luis'; delete from auth.users where id = luis;
  luis := t.persona('luis@bar.es');
  perform t.ok('Borrar la cuenta y la organización no da otro mes', t.como(luis, t.alta('B84818442', '699111333')) like 'PT409%');
  perform public.ep_pilot_libera('B84818442');
  perform t.ok('Salvo que se libere a mano', t.como(luis, t.alta('B84818442', '699111222', 'Bar Luis')) is null);

  perform t.ok('El mes no corre hasta anotar', (select pilot_start is null from public.orgs where code = c));
  perform t.ok('Anotar con el código, sí', t.como(null, t.anota(c, 'rec-1')) is null);
  perform t.ok('Y entonces empieza', (select pilot_start is not null from public.orgs where code = c));
  perform t.ok('El inventario, con el código, no', t.como(null, format('select public.ep_inv_put(%L,''i1'',''{}'')', c)) like '42501%');
  perform t.ok('Ni como responsable en el piloto', t.como(ana, format('select public.ep_inv_put(%L,''i1'',''{"a":1}'')', c)) like 'PT402%');
  perform t.ok('El mapa, con el código, no', t.como(null, format('select public.ep_map_put(%L,''{"pl":[]}'',null)', c)) like '42501%');
  perform t.ok('Dos sedes en el piloto, no', t.como(ana, format('select public.ep_xs_put(%L,''{"sedes":[1,2]}'',null)', c)) like 'PT402%');
  perform t.ok('Una, sí', t.como(ana, format('select public.ep_xs_put(%L,''{"sedes":[1]}'',null)', c)) is null);
  perform t.ok('Panel e historial, no', t.como(ana, format('select public.ep_audit(%L)', c)) like 'PT402%' and t.como(ana, format('select public.ep_admin_overview(%L)', c)) like 'PT402%');
  perform t.ok('Descargar todo, siempre', t.como(ana, format('select public.ep_export(%L)', c)) is null);

  update public.orgs set pilot_start = now() - interval '31 days' where code = c;
  perform t.ok('Al acabar no se anota', t.como(null, t.anota(c, 'rec-2')) like 'PT402%');
  perform t.ok('Lo de antes de acabar aún llega', t.como(null, t.anota(c, 'rec-3', now() - interval '2 days')) is null);
  perform t.ok('Importar tampoco', t.como(ana, format('select public.ep_import(%L,%L)', c, jsonb_build_array(jsonb_build_object('id', 'imp-1', 'ts', now(), 'kg', 2, 'grp', 'Cocina', 'zona', 'Planta', 'tipo', 'papel')))) like 'PT402%');
  update public.orgs set pilot_start = now() - interval '60 days' where code = c;
  perform t.ok('Con fechas falsas, tampoco', t.como(null, t.anota(c, 'rec-4', now() - interval '45 days')) like 'PT402%');
  perform t.ok('Ni entregas al gestor', t.como(ana, format('select public.ep_items_put(%L,''ges'',''[{"id":"g1","data":{"a":1}}]'')', c)) like 'PT402%');
  perform t.ok('Pedir un plan es cosa de un responsable', t.como(emp, format('select public.ep_plan_pide(%L,''empresa'')', c)) like '42501%');
  perform t.ok('Pedirlo da 15 días', t.como(ana, format('select public.ep_plan_pide(%L,''empresa'')', c)) is null and t.como(null, t.anota(c, 'rec-5')) is null);
  update public.orgs set plan_asked_at = now() - interval '16 days' where code = c;
  perform t.ok('Pero una vez', t.como(ana, format('select public.ep_plan_pide(%L,''empresa'')', c)) is null and t.como(null, t.anota(c, 'rec-6')) like 'PT402%');

  perform public.ep_billing_set(c, null, null, 'esencial', 'active', null);
  perform t.ok('Con Esencial se anota', t.como(null, t.anota(c, 'rec-7')) is null);
  perform t.ok('Pero no hay inventario', t.como(ana, format('select public.ep_inv_put(%L,''i1'',''{"a":1}'')', c)) like 'PT402%');
  perform t.ok('Quien paga puede llevar otra empresa', t.como(ana, t.alta('12345678Z', '612345678', 'Cliente dos')) is null);
  perform public.ep_billing_set(c, null, null, 'empresa', 'active', null);
  perform t.ok('Con Empresa, todo', t.como(ana, format('select public.ep_inv_put(%L,''i1'',''{"a":1}'')', c)) is null and t.como(ana, format('select public.ep_audit(%L)', c)) is null);
  perform public.ep_billing_set(c, null, null, null, 'canceled', now() - interval '20 days');
  perform t.ok('Cancelado, se cierra', t.como(null, t.anota(c, 'rec-8')) like 'PT402%');
  perform t.ok('Y lo que había se corrige', t.como(ana, format('select public.ep_inv_put(%L,''i1'',''{"a":2}'')', c)) is null);

  perform t.ok('Nadie se pone el plan', t.como(ana, format('select public.ep_billing_set(%L,null,null,''empresa'',''active'',null)', c)) like '42501%');
  perform t.ok('Ni libera su NIF', t.como(ana, 'select public.ep_pilot_libera(''A58818501'')') like '42501%');
  perform t.ok('Ni lee la lista de pilotos', t.como(ana, 'select * from public.pilots') like '42501%' and t.como(null, 'select * from public.pilots') like '42501%');
  perform t.ok('Ni toca las tablas', t.como(ana, 'update public.orgs set plan=''empresa''') is not null and t.como(null, 'insert into public.incidents(org_id,kind) values (gen_random_uuid(),''roto'')') like '42501%');
  for i in 1..3 loop e := t.como(null, 'select public.ep_demo_request(''{"email":"a@b.es"}'')'); end loop;
  perform t.ok('Tres peticiones al día por correo', e is null and t.como(null, 'select public.ep_demo_request(''{"email":"A+1@b.es"}'')') like 'PT429%');
  perform set_config('request.headers', '{"cf-connecting-ip":"1.2.3.4"}', true);
  for i in 1..10 loop e := t.como(null, format('select public.ep_demo_request(''{"email":"p%s@b.es"}'')', i)); end loop;
  perform t.ok('Y diez por conexión', e is null and t.como(null, 'select public.ep_demo_request(''{"email":"p11@b.es"}'')') like 'PT429%');
end $$;
-- Ninguna función nueva queda abierta sin querer
select t.ok('Sin cuenta solo se llama a lo de siempre', (select string_agg(p.proname, ',' order by p.proname) from pg_proc p where p.pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute'))
  = 'ep_access,ep_add,ep_correo_baja,ep_demo_request,ep_inc_add,ep_inc_close,ep_inc_list,ep_inv_list,ep_inv_put,ep_map_get,ep_map_put,ep_org,ep_public_stats,ep_records,ep_xs_get');
