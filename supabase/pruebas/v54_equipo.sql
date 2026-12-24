-- v54.4: tener el código del cartel y una cuenta cualquiera no basta para ver los datos de la empresa.
do $$
declare jefe uuid := t.persona('jefe@hotel56.es'); emp uuid := t.persona('emp@hotel56.es'); ex uuid := t.persona('extrano@correo.es'); c text; o uuid;
begin
  perform t.ok('Alta', t.como(jefe, t.alta('A08000143', '655443321', 'Hotel 56')) is null);
  select code, id into c, o from public.orgs where name = 'Hotel 56';
  perform public.ep_billing_set(c, null, null, 'empresa', 'active', null);
  update public.orgs set perms = '{"anotar":"todos","inventario":"todos","mapa":"todos"}' where id = o;
  perform t.ok('Entra el extraño', t.como(ex, format('select public.ep_access(%L)', c)) is null);
  perform t.ok('Queda pendiente', (select role from public.org_members where org_id = o and user_id = ex) = 'pendiente');
  perform t.ok('No ve el inventario', t.como(ex, format('select public.ep_inv_list(%L)', c)) like '42501%');
  perform t.ok('Ni las entregas', t.como(ex, format('select public.ep_items_list(%L,''ges'')', c)) like '42501%');
  perform t.ok('Ni toca el mapa', t.como(ex, format('select public.ep_map_put(%L,''{"pl":[]}'',null)', c)) like '42501%');
  perform t.ok('Ni ve la lista del equipo', t.como(ex, format('select public.ep_members(%L)', c)) is not null);
  perform t.ok('Ni se acepta a sí mismo', t.como(ex, format('select public.ep_member_set(%L,%L,''empleado'')', c, ex)) is not null);
  perform t.ok('Anotar, como con el código', t.como(ex, t.anota(c, 'pend-1', now())) is null);
  update public.orgs set perms = perms || '{"anotar":"cuenta"}' where id = o;
  perform t.ok('Con «solo con cuenta», no', t.como(ex, t.anota(c, 'pend-2', now())) like '42501%');
  perform t.ok('Entra el empleado', t.como(emp, format('select public.ep_access(%L)', c)) is null);
  perform t.ok('El responsable lo acepta', t.como(jefe, format('select public.ep_member_set(%L,%L,''empleado'')', c, emp)) is null);
  perform t.ok('Ya ve el inventario', t.como(emp, format('select public.ep_inv_list(%L)', c)) is null);
  perform t.ok('Y anota', t.como(emp, t.anota(c, 'pend-3', now())) is null);
  perform t.como(emp, format('select public.ep_access(%L)', c));
  perform t.ok('Sigue siendo empleado', (select role from public.org_members where org_id = o and user_id = emp) = 'empleado');
end $$;
