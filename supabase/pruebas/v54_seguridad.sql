-- v54.2: lo que puede hacer quien solo ha visto el cartel del QR. Usa las funciones de v54.sql.
do $$
declare jefe uuid := t.persona('jefe@hotel55.es'); emp uuid := t.persona('emp@hotel55.es'); c text; e text;
begin
  perform t.ok('Alta', t.como(jefe, t.alta('Q2826000H', '655443322', 'Hotel 55')) is null);
  select code into c from public.orgs where name = 'Hotel 55';
  perform public.ep_billing_set(c, null, null, 'empresa', 'active', null);
  update public.orgs set perms = '{"anotar":"todos","inventario":"todos","mapa":"todos"}' where code = c;
  insert into public.org_members (org_id, user_id) select id, emp from public.orgs where code = c;
  perform t.ok('Inventario sin cuenta, ni verlo', t.como(null, format('select public.ep_inv_list(%L)', c)) like '42501%');
  perform t.ok('Ni cambiarlo', t.como(null, format('select public.ep_inv_put(%L,''i1'',''{"a":1}'')', c)) like '42501%');
  perform t.ok('Con cuenta, sí', t.como(emp, format('select public.ep_inv_put(%L,''i1'',''{"a":1}'')', c)) is null and t.como(emp, format('select public.ep_inv_list(%L)', c)) is null);
  perform t.ok('El mapa sin cuenta, no', t.como(null, format('select public.ep_map_put(%L,''{"pl":[]}'',null)', c)) like '42501%');
  perform t.ok('Con cuenta, sí', t.como(emp, format('select public.ep_map_put(%L,''{"pl":[]}'',null)', c)) is null);
  perform t.ok('Verlo, con el código', t.como(null, format('select public.ep_map_get(%L)', c)) is null);
  perform t.ok('Escribir en el pasado sin cuenta, no', t.como(null, t.anota(c, 'viejo-1', now() - interval '61 days')) like '42501%');
  perform t.ok('Con cuenta, sí', t.como(emp, t.anota(c, 'viejo-2', now() - interval '61 days')) is null);
  perform set_config('request.headers', '{"cf-connecting-ip":"9.9.9.9"}', true);
  for i in 1..150 loop e := t.como(null, t.anota(c, 'lote-' || i)); end loop;
  perform t.ok('150 por hora y conexión', e is null and t.como(null, t.anota(c, 'lote-151')) like '54000%');
  perform t.ok('Quien tiene cuenta sigue anotando', t.como(emp, t.anota(c, 'lote-152')) is null);
  for i in 1..20 loop e := t.como(null, format('select public.ep_inc_add(%L,%L,''lleno'','''','''','''','''')', c, 'av-' || i)); end loop;
  perform t.ok('20 avisos por hora y conexión', e is null and t.como(null, format('select public.ep_inc_add(%L,''av-21'',''lleno'','''','''','''','''')', c)) like '54000%');
end $$;
-- Lo que se cree a partir de ahora nace cerrado
create function public.t_nueva() returns int language sql as 'select 1'; create table public.t_tabla(a int);
select t.ok('Función y tabla nuevas, cerradas', not has_function_privilege('anon', 'public.t_nueva()', 'execute') and not has_function_privilege('authenticated', 'public.t_nueva()', 'execute')
  and not has_table_privilege('anon', 'public.t_tabla', 'select') and not has_table_privilege('authenticated', 'public.t_tabla', 'insert'));
drop function public.t_nueva(); drop table public.t_tabla;
