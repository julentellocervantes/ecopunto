-- EcoPunto v6 · inventario de equipos en la nube, permisos, panel de administración y registro de auditoría.
-- Va después de ecopunto_supabase.sql (ya incluido al final de ese archivo). Se puede ejecutar más de una vez.

-- ---------- tablas ----------
alter table public.orgs add column if not exists perms jsonb not null
  default '{"anotar":"todos","inventario":"todos"}'::jsonb;

create table if not exists public.devices (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.orgs(id) on delete cascade,
  client_id  text not null check (char_length(client_id) between 2 and 64),
  data       jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  unique (org_id, client_id)
);
create index if not exists devices_org_idx on public.devices(org_id, updated_at desc);

create table if not exists public.audit (
  id          bigint generated always as identity primary key,
  org_id      uuid not null references public.orgs(id) on delete cascade,
  ts          timestamptz not null default now(),
  actor       uuid references auth.users(id) on delete set null,
  actor_email text,
  action      text not null,
  detail      jsonb not null default '{}'::jsonb
);
create index if not exists audit_org_ts_idx on public.audit(org_id, ts desc);

alter table public.devices enable row level security;
alter table public.audit   enable row level security;
revoke all on public.devices, public.audit from anon, authenticated;

-- ---------- utilidades ----------
create or replace function public.ep_log(p_org uuid, p_action text, p_detail jsonb default '{}'::jsonb) returns void
language sql volatile security definer set search_path = '' as $$
  insert into public.audit (org_id, actor, actor_email, action, detail)
  values (p_org, public.ep_real_user(),
          (select u.email from auth.users u where u.id = public.ep_real_user()),
          p_action, coalesce(p_detail, '{}'::jsonb))
$$;

create or replace function public.ep_org_by_code(p_code text) returns public.orgs
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  select * into o from public.orgs where code = upper(btrim(p_code));
  if not found then raise exception 'Código no válido' using errcode = 'P0002'; end if;
  return o;
end $$;

create or replace function public.ep_org_json(o public.orgs) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', o.id, 'code', o.code, 'name', o.name, 'kind', o.kind,
    'group_label', o.group_label, 'group_plural', o.group_plural,
    'groups', to_jsonb(o.groups), 'zones', to_jsonb(o.zones),
    'goal', o.goal, 'authors', o.authors, 'perms', o.perms,
    'is_admin', public.ep_is_admin(o.id),
    'admin_code', case when public.ep_is_admin(o.id) then o.admin_code end)
$$;

create or replace function public.ep_need_admin(o public.orgs) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.ep_is_admin(o.id) then raise exception 'Solo un responsable puede hacer esto' using errcode = '42501'; end if;
end $$;

-- ---------- registros: permiso para anotar y auditoría al borrar ----------
create or replace function public.ep_add(p_code text, p_client_id text, p_ts timestamptz,
  p_grp text, p_zona text, p_tipo text, p_kg numeric, p_reuse boolean, p_est boolean default false)
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_id uuid; v_recent int;
begin
  o := public.ep_org_by_code(p_code);
  if coalesce(o.perms->>'anotar', 'todos') = 'responsables' and not public.ep_is_admin(o.id) then
    raise exception 'En esta organización solo los responsables pueden anotar' using errcode = '42501'; end if;
  if not (p_grp = any(o.groups)) then raise exception 'Grupo no válido: %', p_grp using errcode = '22023'; end if;
  if not (p_zona = any(o.zones)) then raise exception 'Zona no válida: %', p_zona using errcode = '22023'; end if;
  select count(*) into v_recent from public.records
   where org_id = o.id and created_at > now() - interval '1 hour';
  if v_recent >= 300 then raise exception 'Demasiados registros en la última hora' using errcode = '54000'; end if;
  insert into public.records (org_id, client_id, ts, grp, zona, tipo, kg, reuse, est, created_by)
  values (o.id, p_client_id,
          least(coalesce(p_ts, now()), now() + interval '5 minutes'),
          p_grp, p_zona, p_tipo, p_kg, coalesce(p_reuse, false) and p_tipo = 'electronica', coalesce(p_est, false),
          public.ep_real_user())
  on conflict (org_id, client_id) do nothing
  returning id into v_id;
  if v_id is null then
    select r.id into v_id from public.records r where r.org_id = o.id and r.client_id = p_client_id;
  end if;
  return v_id;
end $$;

create or replace function public.ep_delete(p_id uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare r public.records;
begin
  select * into r from public.records where id = p_id;
  if not found then return; end if;
  if not public.ep_is_admin(r.org_id) then raise exception 'Solo un responsable puede borrar registros' using errcode = '42501'; end if;
  delete from public.records where id = p_id;
  perform public.ep_log(r.org_id, 'registro_borrado', jsonb_build_object(
    'fecha', r.ts, 'grupo', r.grp, 'zona', r.zona, 'tipo', r.tipo, 'kg', r.kg, 'estimado', r.est));
end $$;

-- ---------- inventario de equipos ----------
create or replace function public.ep_inv_ok(o public.orgs) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(o.perms->>'inventario', 'todos') <> 'responsables' or public.ep_is_admin(o.id)
$$;

create or replace function public.ep_inv_list(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  if not public.ep_inv_ok(o) then raise exception 'En esta organización solo los responsables ven el inventario' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(d.data order by d.created_at desc) from public.devices d where d.org_id = o.id), '[]'::jsonb);
end $$;

create or replace function public.ep_inv_put(p_code text, p_client_id text, p_data jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_old jsonb; v_act text;
begin
  o := public.ep_org_by_code(p_code);
  if not public.ep_inv_ok(o) then raise exception 'En esta organización solo los responsables gestionan el inventario' using errcode = '42501'; end if;
  if (select count(*) from public.devices where org_id = o.id) >= 5000 then raise exception 'Límite de 5000 equipos' using errcode = '54000'; end if;
  select data into v_old from public.devices where org_id = o.id and client_id = p_client_id;
  if v_old is not distinct from p_data then return; end if;
  insert into public.devices (org_id, client_id, data, updated_by)
  values (o.id, p_client_id, p_data, public.ep_real_user())
  on conflict (org_id, client_id) do update set data = excluded.data, updated_at = now(), updated_by = excluded.updated_by;
  v_act := case when v_old is null then 'equipo_alta'
                when (v_old->'bor') is distinct from (p_data->'bor') and p_data->'bor' is not null and jsonb_typeof(p_data->'bor') = 'object' then 'equipo_borrado_datos'
                when (v_old->'sal') is distinct from (p_data->'sal') and p_data->'sal' is not null and jsonb_typeof(p_data->'sal') = 'object' then 'equipo_salida'
                else 'equipo_cambio' end;
  perform public.ep_log(o.id, v_act, jsonb_build_object('codigo', p_data->>'cod', 'tipo', p_data->>'tipo',
    'serie', p_data->>'ser', 'borrado', p_data->'bor', 'salida', p_data->'sal'));
end $$;

create or replace function public.ep_inv_del(p_code text, p_client_id text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_old jsonb;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  delete from public.devices where org_id = o.id and client_id = p_client_id returning data into v_old;
  if v_old is not null then
    perform public.ep_log(o.id, 'equipo_eliminado', jsonb_build_object('codigo', v_old->>'cod', 'tipo', v_old->>'tipo', 'serie', v_old->>'ser'));
  end if;
end $$;

-- ---------- configuración y responsables (con auditoría) ----------
create or replace function public.ep_update_org(p_code text, p_name text, p_kind text, p_group_label text, p_group_plural text,
  p_groups text[], p_zones text[], p_goal numeric, p_authors text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  update public.orgs set
    name = btrim(p_name), kind = p_kind,
    group_label = btrim(p_group_label), group_plural = btrim(p_group_plural),
    groups = public.ep_clean_list(p_groups), zones = public.ep_clean_list(p_zones),
    goal = p_goal, authors = coalesce(btrim(p_authors), '')
  where id = o.id returning * into o;
  perform public.ep_log(o.id, 'configuracion_cambiada', jsonb_build_object('nombre', o.name, 'grupos', o.groups, 'zonas', o.zones, 'meta', o.goal));
  return public.ep_org_json(o);
end $$;

create or replace function public.ep_join_admin(p_code text, p_admin_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_uid uuid := public.ep_real_user(); o public.orgs; v_n int;
begin
  if v_uid is null then raise exception 'Inicia sesión primero' using errcode = '42501'; end if;
  select * into o from public.orgs where code = upper(btrim(p_code)) and admin_code = upper(btrim(p_admin_code));
  if not found then raise exception 'Códigos no válidos' using errcode = 'P0002'; end if;
  insert into public.org_admins (org_id, user_id) values (o.id, v_uid) on conflict do nothing;
  get diagnostics v_n = row_count;
  if v_n > 0 then perform public.ep_log(o.id, 'responsable_anadido', '{}'::jsonb); end if;
  return public.ep_org_json(o);
end $$;

create or replace function public.ep_create_org(p_name text, p_kind text, p_group_label text, p_group_plural text,
  p_groups text[], p_zones text[], p_goal numeric default 60, p_authors text default '')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_uid uuid := public.ep_real_user(); o public.orgs; v_code text;
begin
  if v_uid is null then raise exception 'Inicia sesión como responsable para crear una organización' using errcode = '42501'; end if;
  if (select count(*) from public.org_admins where user_id = v_uid) >= 10 then
    raise exception 'Límite de 10 organizaciones por cuenta' using errcode = '54000'; end if;
  loop
    v_code := public.ep_new_code(6);
    exit when not exists (select 1 from public.orgs where code = v_code);
  end loop;
  insert into public.orgs (code, admin_code, name, kind, group_label, group_plural, groups, zones, goal, authors)
  values (v_code, public.ep_new_code(10), btrim(p_name), coalesce(p_kind, 'centro'),
          btrim(p_group_label), btrim(p_group_plural),
          public.ep_clean_list(p_groups), public.ep_clean_list(p_zones),
          coalesce(p_goal, 60), coalesce(btrim(p_authors), ''))
  returning * into o;
  insert into public.org_admins (org_id, user_id) values (o.id, v_uid);
  perform public.ep_log(o.id, 'organizacion_creada', jsonb_build_object('nombre', o.name));
  return public.ep_org_json(o);
end $$;

-- ---------- panel de administración ----------
create or replace function public.ep_admin_overview(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  return jsonb_build_object(
    'org', public.ep_org_json(o),
    'admins', coalesce((select jsonb_agg(jsonb_build_object('user_id', a.user_id, 'email', u.email, 'since', a.created_at,
                 'last_sign_in', u.last_sign_in_at, 'me', a.user_id = auth.uid()) order by a.created_at)
               from public.org_admins a join auth.users u on u.id = a.user_id where a.org_id = o.id), '[]'::jsonb),
    'records', (select count(*) from public.records where org_id = o.id),
    'kg', (select coalesce(sum(kg), 0) from public.records where org_id = o.id),
    'last_record', (select max(ts) from public.records where org_id = o.id),
    'devices', (select count(*) from public.devices where org_id = o.id),
    'contributors', (select count(distinct created_by) from public.records where org_id = o.id and created_by is not null),
    'created_at', o.created_at);
end $$;

create or replace function public.ep_admin_remove(p_code text, p_user uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_email text;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if (select count(*) from public.org_admins where org_id = o.id) <= 1 then
    raise exception 'Tiene que quedar al menos un responsable' using errcode = '22023'; end if;
  select u.email into v_email from auth.users u where u.id = p_user;
  delete from public.org_admins where org_id = o.id and user_id = p_user;
  if found then perform public.ep_log(o.id, 'responsable_quitado', jsonb_build_object('email', v_email)); end if;
end $$;

create or replace function public.ep_admin_rotate(p_code text, p_which text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_code text;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if p_which = 'code' then
    loop
      v_code := public.ep_new_code(6);
      exit when not exists (select 1 from public.orgs where code = v_code);
    end loop;
    update public.orgs set code = v_code where id = o.id returning * into o;
    perform public.ep_log(o.id, 'codigo_cambiado', '{}'::jsonb);
  elsif p_which = 'admin' then
    update public.orgs set admin_code = public.ep_new_code(10) where id = o.id returning * into o;
    perform public.ep_log(o.id, 'codigo_responsable_cambiado', '{}'::jsonb);
  else
    raise exception 'Opción no válida' using errcode = '22023';
  end if;
  return public.ep_org_json(o);
end $$;

create or replace function public.ep_admin_perms(p_code text, p_perms jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v jsonb;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  v := jsonb_build_object(
    'anotar', case when p_perms->>'anotar' = 'responsables' then 'responsables' else 'todos' end,
    'inventario', case when p_perms->>'inventario' = 'responsables' then 'responsables' else 'todos' end);
  update public.orgs set perms = v where id = o.id returning * into o;
  perform public.ep_log(o.id, 'permisos_cambiados', v);
  return public.ep_org_json(o);
end $$;

create or replace function public.ep_audit(p_code text, p_limit int default 500)
returns table (ts timestamptz, actor_email text, action text, detail jsonb)
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  return query select a.ts, a.actor_email, a.action, a.detail from public.audit a
    where a.org_id = o.id order by a.ts desc limit least(greatest(coalesce(p_limit, 500), 1), 20000);
end $$;

-- Todo lo necesario para una auditoría: registros con quién los anotó, inventario e historial de cambios.
create or replace function public.ep_export(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  return jsonb_build_object(
    'generado', now(),
    'organizacion', jsonb_build_object('nombre', o.name, 'tipo', o.kind, 'codigo', o.code, 'creada', o.created_at,
                     'grupos', o.groups, 'zonas', o.zones, 'meta_kg_mes', o.goal, 'permisos', o.perms),
    'responsables', coalesce((select jsonb_agg(jsonb_build_object('email', u.email, 'desde', a.created_at) order by a.created_at)
                     from public.org_admins a join auth.users u on u.id = a.user_id where a.org_id = o.id), '[]'::jsonb),
    'registros', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'fecha', r.ts, 'grupo', r.grp, 'zona', r.zona,
                     'tipo', r.tipo, 'kg', r.kg, 'reutilizado', r.reuse, 'estimado', r.est, 'anotado_por', u.email,
                     'guardado', r.created_at) order by r.ts)
                     from public.records r left join auth.users u on u.id = r.created_by where r.org_id = o.id), '[]'::jsonb),
    'equipos', coalesce((select jsonb_agg(d.data || jsonb_build_object('actualizado', d.updated_at) order by d.created_at)
                     from public.devices d where d.org_id = o.id), '[]'::jsonb),
    'auditoria', coalesce((select jsonb_agg(jsonb_build_object('fecha', a.ts, 'quien', a.actor_email, 'accion', a.action, 'detalle', a.detail) order by a.ts)
                     from public.audit a where a.org_id = o.id), '[]'::jsonb));
end $$;

-- ---------- permisos de ejecución ----------
revoke execute on function public.ep_log(uuid, text, jsonb), public.ep_org_by_code(text), public.ep_need_admin(public.orgs),
  public.ep_inv_ok(public.orgs), public.ep_org_json(public.orgs),
  public.ep_inv_list(text), public.ep_inv_put(text, text, jsonb), public.ep_inv_del(text, text),
  public.ep_admin_overview(text), public.ep_admin_remove(text, uuid), public.ep_admin_rotate(text, text),
  public.ep_admin_perms(text, jsonb), public.ep_audit(text, int), public.ep_export(text),
  public.ep_add(text, text, timestamptz, text, text, text, numeric, boolean, boolean),
  public.ep_delete(uuid), public.ep_update_org(text, text, text, text, text, text[], text[], numeric, text),
  public.ep_join_admin(text, text), public.ep_create_org(text, text, text, text, text[], text[], numeric, text)
  from public, anon, authenticated;
grant execute on function public.ep_inv_list(text), public.ep_inv_put(text, text, jsonb),
  public.ep_add(text, text, timestamptz, text, text, text, numeric, boolean, boolean)
  to anon, authenticated;
grant execute on function public.ep_inv_del(text, text), public.ep_delete(uuid),
  public.ep_admin_overview(text), public.ep_admin_remove(text, uuid), public.ep_admin_rotate(text, text),
  public.ep_admin_perms(text, jsonb), public.ep_audit(text, int), public.ep_export(text),
  public.ep_update_org(text, text, text, text, text, text[], text[], numeric, text),
  public.ep_join_admin(text, text), public.ep_create_org(text, text, text, text, text[], text[], numeric, text)
  to authenticated;
