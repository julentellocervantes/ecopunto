-- =====================================================================
-- EcoPunto v47 · Subir los datos de un dispositivo y descargar todo
-- Requiere ecopunto_supabase.sql, v43_empresas.sql y v46_nube.sql. Se puede ejecutar varias veces.
--
-- 1. ep_import: un responsable sube de golpe registros antiguos (los que tenía
--    en su dispositivo o un CSV). Sin el límite de 300 por hora de ep_add, que
--    hacía perder registros al importar mucho. Hasta 2.000 por llamada y 50.000
--    por organización y día. No duplica (mismo id de dispositivo = mismo registro)
--    y se salta (y cuenta) los registros con un grupo, una zona, un tipo o unos kilos
--    que no valen.
-- 2. ep_export: la copia completa de la organización añade las entregas al
--    gestor, las cifras de la empresa, el equipo con su papel, los ajustes de
--    sedes y retos, el mapa y los avisos de contenedores.
-- =====================================================================

create or replace function public.ep_import(p_code text, p_items jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; it jsonb; v_new integer := 0; v_dup integer := 0; v_bad integer := 0; v_day integer; v_id uuid;
  v_kg numeric; v_ts timestamptz;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 2000 then
    raise exception 'Lista no válida (máximo 2.000 registros por envío)' using errcode = '22023'; end if;
  select count(*) into v_day from public.records where org_id = o.id and created_at > now() - interval '1 day';
  if v_day + jsonb_array_length(p_items) > 50000 then
    raise exception 'Demasiados registros en un día' using errcode = '54000'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    begin
      v_kg := (it->>'kg')::numeric; v_ts := (it->>'ts')::timestamptz;
    exception when others then v_bad := v_bad + 1; continue; end;
    if char_length(coalesce(it->>'id', '')) not between 4 and 64
       or v_kg is null or v_kg <= 0 or v_kg > 10000 or v_ts is null or v_ts > now() + interval '1 day'
       or not ((it->>'grp') = any(o.groups)) or not ((it->>'zona') = any(o.zones)) then
      v_bad := v_bad + 1; continue; end if;
    v_id := null;
    begin
      insert into public.records (org_id, client_id, ts, grp, zona, tipo, kg, reuse, est, created_by)
      values (o.id, it->>'id', v_ts, it->>'grp', it->>'zona', it->>'tipo', v_kg,
              coalesce((it->>'reuse')::boolean, false) and it->>'tipo' = 'electronica', coalesce((it->>'est')::boolean, false),
              public.ep_real_user())
      on conflict (org_id, client_id) do nothing
      returning id into v_id;
    exception when check_violation or not_null_violation or invalid_text_representation then
      v_bad := v_bad + 1; continue;
    end;
    if v_id is null then v_dup := v_dup + 1; else v_new := v_new + 1; end if;
  end loop;
  if v_new > 0 then
    perform public.ep_log(o.id, 'registros_importados', jsonb_build_object('nuevos', v_new, 'repetidos', v_dup, 'descartados', v_bad));
  end if;
  return jsonb_build_object('nuevos', v_new, 'repetidos', v_dup, 'descartados', v_bad);
end $$;

create or replace function public.ep_export(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  return jsonb_build_object(
    'generado', now(),
    'organizacion', jsonb_build_object('nombre', o.name, 'tipo', o.kind, 'codigo', o.code, 'creada', o.created_at,
                     'grupos', o.groups, 'zonas', o.zones, 'meta_kg_mes', o.goal, 'permisos', o.perms,
                     'plan', o.plan, 'estado_plan', o.plan_status, 'plan_hasta', o.plan_until),
    'responsables', coalesce((select jsonb_agg(jsonb_build_object('email', u.email, 'desde', a.created_at) order by a.created_at)
                     from public.org_admins a join auth.users u on u.id = a.user_id where a.org_id = o.id), '[]'::jsonb),
    'equipo', coalesce((select jsonb_agg(jsonb_build_object('email', u.email, 'papel', m.role, 'desde', m.joined_at) order by m.joined_at)
                     from public.org_members m join auth.users u on u.id = m.user_id where m.org_id = o.id), '[]'::jsonb),
    'registros', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'fecha', r.ts, 'grupo', r.grp, 'zona', r.zona,
                     'tipo', r.tipo, 'kg', r.kg, 'reutilizado', r.reuse, 'estimado', r.est, 'anotado_por', u.email,
                     'guardado', r.created_at) order by r.ts)
                     from public.records r left join auth.users u on u.id = r.created_by where r.org_id = o.id), '[]'::jsonb),
    'entregas_gestor', coalesce((select jsonb_agg(i.data || jsonb_build_object('actualizado', i.updated_at) order by i.data->>'f')
                     from public.org_items i where i.org_id = o.id and i.kind = 'ges' and not i.deleted), '[]'::jsonb),
    'cifras_empresa', (select i.data from public.org_items i where i.org_id = o.id and i.kind = 'biz' and i.client_id = 'biz' and not i.deleted),
    'equipos', coalesce((select jsonb_agg(d.data || jsonb_build_object('actualizado', d.updated_at) order by d.created_at)
                     from public.devices d where d.org_id = o.id), '[]'::jsonb),
    'sedes_y_retos', (select s.data from public.org_settings s where s.org_id = o.id),
    'mapa', (select m.data from public.maps m where m.org_id = o.id),
    'avisos', coalesce((select jsonb_agg(jsonb_build_object('fecha', x.ts, 'aviso', x.kind, 'tipo', x.tipo, 'contenedor', x.bin,
                     'zona', x.zona) order by x.ts) from public.incidents x where x.org_id = o.id), '[]'::jsonb),
    'auditoria', coalesce((select jsonb_agg(jsonb_build_object('fecha', a.ts, 'quien', a.actor_email, 'accion', a.action, 'detalle', a.detail) order by a.ts)
                     from public.audit a where a.org_id = o.id), '[]'::jsonb));
end $$;

revoke execute on function public.ep_import(text, jsonb), public.ep_export(text) from public, anon;
grant execute on function public.ep_import(text, jsonb), public.ep_export(text) to authenticated;
