-- EcoPunto · datos compartidos (Supabase)
-- Pégalo entero en Supabase > SQL Editor > New query > Run. Se puede ejecutar más de una vez.
--
-- Modelo:
--   * Una "organización" (centro educativo, empresa, oficina...) con su nombre, sus grupos
--     (clases, departamentos...) y sus zonas. Todo configurable.
--   * Código de acceso (p. ej. K7P3QX): cualquiera que lo tenga puede ver los datos y registrar kilos.
--   * Responsables (profesorado, coordinador ambiental...): inician sesión con email y contraseña.
--     Solo ellos pueden borrar registros y cambiar la configuración.
--   * Las tablas no se pueden leer ni escribir directamente desde el navegador (RLS sin políticas):
--     todo pasa por las funciones de abajo, que comprueban código y permisos.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.orgs (
  id           uuid primary key default gen_random_uuid(),
  code         text not null unique,
  admin_code   text not null,
  name         text not null check (char_length(name) between 1 and 120),
  kind         text not null default 'centro' check (kind in ('centro','empresa','oficina','otro')),
  group_label  text not null default 'Clase'  check (char_length(group_label) between 1 and 40),
  group_plural text not null default 'Clases' check (char_length(group_plural) between 1 and 40),
  groups       text[] not null check (cardinality(groups) between 1 and 60),
  zones        text[] not null check (cardinality(zones) between 1 and 60),
  goal         numeric not null default 60 check (goal > 0 and goal < 100000),
  authors      text not null default '' check (char_length(authors) <= 200),
  created_at   timestamptz not null default now()
);

create table if not exists public.org_admins (
  org_id     uuid not null references public.orgs(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index if not exists org_admins_user_idx on public.org_admins(user_id);

create table if not exists public.records (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.orgs(id) on delete cascade,
  client_id  text not null check (char_length(client_id) between 4 and 64),
  ts         timestamptz not null default now(),
  grp        text not null check (char_length(grp) <= 80),
  zona       text not null check (char_length(zona) <= 80),
  tipo       text not null check (tipo in ('papel','envases','vidrio','organico','resto','electronica','pilas','toner','bombillas','quimicos','aceite','metal','madera','textil','voluminosos','animal','neumaticos','sanitario','escombros') or tipo ~ '^ler[0-9]{6}$'),
  kg         numeric not null check (kg > 0 and kg <= 10000),
  reuse      boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (org_id, client_id)
);
create index if not exists records_org_ts_idx on public.records(org_id, ts desc);
-- Actualización desde versiones anteriores: tipo «bombillas» y peso estimado (QR / bolsas).
alter table public.records add column if not exists est boolean not null default false;
alter table public.records drop constraint if exists records_tipo_check;
alter table public.records add constraint records_tipo_check check (tipo in ('papel','envases','vidrio','organico','resto','electronica','pilas','toner','bombillas','quimicos','aceite','metal','madera','textil','voluminosos','animal','neumaticos','sanitario','escombros') or tipo ~ '^ler[0-9]{6}$');
drop function if exists public.ep_records(text, int);
drop function if exists public.ep_add(text, text, timestamptz, text, text, text, numeric, boolean);

alter table public.orgs       enable row level security;
alter table public.org_admins enable row level security;
alter table public.records    enable row level security;
-- Sin políticas a propósito: nadie accede a las tablas directamente.
revoke all on public.orgs, public.org_admins, public.records from anon, authenticated;

-- ---------- utilidades internas ----------
create or replace function public.ep_new_code(n int) returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + (get_byte(b, i) % 32), 1), '')
  from (select extensions.gen_random_bytes(n) as b) x, generate_series(0, n - 1) i
$$;

create or replace function public.ep_is_admin(p_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.org_admins a where a.org_id = p_org and a.user_id = auth.uid())
$$;

create or replace function public.ep_real_user() returns uuid
language sql stable set search_path = '' as $$
  select case when coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then null else auth.uid() end
$$;

create or replace function public.ep_clean_list(p text[]) returns text[]
language sql immutable set search_path = '' as $$
  select coalesce(array_agg(v order by o), '{}')
  from (select distinct on (lower(btrim(x))) btrim(x) v, o
        from unnest(p) with ordinality as t(x, o)
        where btrim(coalesce(x, '')) <> '' and char_length(btrim(x)) <= 80
        order by lower(btrim(x)), o) s
$$;

create or replace function public.ep_org_json(o public.orgs) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', o.id, 'code', o.code, 'name', o.name, 'kind', o.kind,
    'group_label', o.group_label, 'group_plural', o.group_plural,
    'groups', to_jsonb(o.groups), 'zones', to_jsonb(o.zones),
    'goal', o.goal, 'authors', o.authors,
    'is_admin', public.ep_is_admin(o.id),
    'admin_code', case when public.ep_is_admin(o.id) then o.admin_code end)
$$;

-- ---------- funciones públicas (las llama la app) ----------

-- Configuración de la organización a partir de su código.
create or replace function public.ep_org(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  select * into o from public.orgs where code = upper(btrim(p_code));
  if not found then raise exception 'Código no válido' using errcode = 'P0002'; end if;
  return public.ep_org_json(o);
end $$;

-- Registros de la organización (los más recientes primero).
create or replace function public.ep_records(p_code text, p_limit int default 3000)
returns table (id uuid, client_id text, ts timestamptz, grp text, zona text, tipo text, kg numeric, reuse boolean, est boolean)
language plpgsql stable security definer set search_path = '' as $$
declare v_org uuid;
begin
  select o.id into v_org from public.orgs o where o.code = upper(btrim(p_code));
  if v_org is null then raise exception 'Código no válido' using errcode = 'P0002'; end if;
  return query
    select r.id, r.client_id, r.ts, r.grp, r.zona, r.tipo, r.kg, r.reuse, r.est
    from public.records r where r.org_id = v_org
    order by r.ts desc limit least(greatest(coalesce(p_limit, 3000), 1), 10000);
end $$;

-- Añadir un registro. client_id evita duplicados si la app reintenta sin conexión.
create or replace function public.ep_add(p_code text, p_client_id text, p_ts timestamptz,
  p_grp text, p_zona text, p_tipo text, p_kg numeric, p_reuse boolean, p_est boolean default false)
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_id uuid; v_recent int;
begin
  select * into o from public.orgs where code = upper(btrim(p_code));
  if not found then raise exception 'Código no válido' using errcode = 'P0002'; end if;
  if not (p_grp = any(o.groups)) then raise exception 'Grupo no válido: %', p_grp using errcode = '22023'; end if;
  if not (p_zona = any(o.zones)) then raise exception 'Zona no válida: %', p_zona using errcode = '22023'; end if;
  -- Freno simple contra abusos: máx. 300 registros por hora y organización.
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

-- Borrar un registro (solo responsables).
create or replace function public.ep_delete(p_id uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_org uuid;
begin
  select org_id into v_org from public.records where id = p_id;
  if v_org is null then return; end if;
  if not public.ep_is_admin(v_org) then raise exception 'Solo un responsable puede borrar registros' using errcode = '42501'; end if;
  delete from public.records where id = p_id;
end $$;

-- Crear una organización. Quien la crea queda como responsable.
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
  return public.ep_org_json(o);
end $$;

-- Cambiar la configuración (solo responsables). Los registros antiguos conservan sus nombres de grupo/zona.
create or replace function public.ep_update_org(p_code text, p_name text, p_kind text, p_group_label text, p_group_plural text,
  p_groups text[], p_zones text[], p_goal numeric, p_authors text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs;
begin
  select * into o from public.orgs where code = upper(btrim(p_code));
  if not found then raise exception 'Código no válido' using errcode = 'P0002'; end if;
  if not public.ep_is_admin(o.id) then raise exception 'Solo un responsable puede cambiar la configuración' using errcode = '42501'; end if;
  update public.orgs set
    name = btrim(p_name), kind = p_kind,
    group_label = btrim(p_group_label), group_plural = btrim(p_group_plural),
    groups = public.ep_clean_list(p_groups), zones = public.ep_clean_list(p_zones),
    goal = p_goal, authors = coalesce(btrim(p_authors), '')
  where id = o.id returning * into o;
  return public.ep_org_json(o);
end $$;

-- Unirse como responsable con el código de responsable (lo ve otro responsable en Ajustes).
create or replace function public.ep_join_admin(p_code text, p_admin_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_uid uuid := public.ep_real_user(); o public.orgs;
begin
  if v_uid is null then raise exception 'Inicia sesión primero' using errcode = '42501'; end if;
  select * into o from public.orgs where code = upper(btrim(p_code)) and admin_code = upper(btrim(p_admin_code));
  if not found then raise exception 'Códigos no válidos' using errcode = 'P0002'; end if;
  insert into public.org_admins (org_id, user_id) values (o.id, v_uid) on conflict do nothing;
  return public.ep_org_json(o);
end $$;

-- Organizaciones de las que soy responsable.
create or replace function public.ep_my_orgs() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', o.code, 'name', o.name) order by o.name), '[]')
  from public.orgs o join public.org_admins a on a.org_id = o.id
  where a.user_id = public.ep_real_user()
$$;

-- ---------- permisos ----------
revoke execute on function public.ep_new_code(int), public.ep_is_admin(uuid), public.ep_real_user(),
  public.ep_clean_list(text[]), public.ep_org_json(public.orgs),
  public.ep_org(text), public.ep_records(text, int),
  public.ep_add(text, text, timestamptz, text, text, text, numeric, boolean, boolean),
  public.ep_delete(uuid), public.ep_create_org(text, text, text, text, text[], text[], numeric, text),
  public.ep_update_org(text, text, text, text, text, text[], text[], numeric, text),
  public.ep_join_admin(text, text), public.ep_my_orgs()
  from public, anon, authenticated;
grant execute on function public.ep_org(text), public.ep_records(text, int),
  public.ep_add(text, text, timestamptz, text, text, text, numeric, boolean, boolean)
  to anon, authenticated;
grant execute on function public.ep_delete(uuid),
  public.ep_create_org(text, text, text, text, text[], text[], numeric, text),
  public.ep_update_org(text, text, text, text, text, text[], text[], numeric, text),
  public.ep_join_admin(text, text), public.ep_my_orgs()
  to authenticated;

-- =====================================================================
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

-- =====================================================================
-- EcoPunto v7 · mapa del edificio compartido por la organización.
-- Va después de v6_inventario_auditoria.sql (ya incluido al final de ecopunto_supabase.sql). Se puede ejecutar más de una vez.
-- El mapa es un único documento por organización (plantas, salas y contenedores colocados).
-- Cada guardado lleva la versión que tenía el dispositivo: si otra persona lo cambió antes, se rechaza (40001)
-- y el dispositivo carga la versión nueva, así nadie pisa el trabajo de otro sin darse cuenta.

create table if not exists public.maps (
  org_id     uuid primary key references public.orgs(id) on delete cascade,
  data       jsonb not null check (jsonb_typeof(data) = 'object'),
  ver        text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.maps enable row level security;
-- Sin políticas: solo se accede por las funciones de abajo.

create or replace function public.ep_map_get(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs; m public.maps;
begin
  o := public.ep_org_by_code(p_code);
  select * into m from public.maps where org_id = o.id;
  if not found then return null; end if;
  return jsonb_build_object('data', m.data, 'ver', m.ver, 'updated_at', m.updated_at);
end $$;

create or replace function public.ep_map_put(p_code text, p_data jsonb, p_ver text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; m public.maps; v text; n int;
begin
  o := public.ep_org_by_code(p_code);
  if coalesce(o.perms->>'mapa', 'todos') = 'responsables' and not public.ep_is_admin(o.id) then
    raise exception 'En esta organización solo los responsables cambian el mapa' using errcode = '42501';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or jsonb_typeof(p_data->'pl') <> 'array' then
    raise exception 'Mapa no válido' using errcode = '22023';
  end if;
  n := jsonb_array_length(p_data->'pl');
  if n > 12 then raise exception 'Máximo 12 plantas' using errcode = '54000'; end if;
  if octet_length(p_data::text) > 4000000 then
    raise exception 'El mapa ocupa demasiado: quita el dibujo de fondo de alguna planta' using errcode = '54000';
  end if;
  select * into m from public.maps where org_id = o.id for update;
  if found and m.ver is distinct from p_ver then
    raise exception 'El mapa ha cambiado en otro dispositivo' using errcode = '40001';
  end if;
  v := md5(random()::text || clock_timestamp()::text);
  insert into public.maps (org_id, data, ver, updated_by) values (o.id, p_data, v, public.ep_real_user())
  on conflict (org_id) do update set data = excluded.data, ver = excluded.ver, updated_at = now(), updated_by = excluded.updated_by;
  -- al registro de auditoría: la primera vez y, después, como mucho una entrada cada 15 minutos por persona
  if m.org_id is null or m.updated_at < now() - interval '15 minutes' or m.updated_by is distinct from public.ep_real_user() then
    perform public.ep_log(o.id, 'mapa_cambiado', jsonb_build_object('plantas', n,
      'salas', (select coalesce(sum(jsonb_array_length(coalesce(p->'rs', '[]'::jsonb))), 0) from jsonb_array_elements(p_data->'pl') p),
      'contenedores', (select coalesce(sum(jsonb_array_length(coalesce(p->'it', '[]'::jsonb))), 0) from jsonb_array_elements(p_data->'pl') p)));
  end if;
  return v;
end $$;

-- Permisos: se añade «mapa» (quién puede cambiarlo) a los de v6.
create or replace function public.ep_admin_perms(p_code text, p_perms jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v jsonb;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  v := jsonb_build_object(
    'anotar', case when p_perms->>'anotar' = 'responsables' then 'responsables' else 'todos' end,
    'inventario', case when p_perms->>'inventario' = 'responsables' then 'responsables' else 'todos' end,
    'mapa', case when p_perms->>'mapa' = 'responsables' then 'responsables' else 'todos' end);
  update public.orgs set perms = v where id = o.id returning * into o;
  perform public.ep_log(o.id, 'permisos_cambiados', v);
  return public.ep_org_json(o);
end $$;

revoke execute on function public.ep_map_get(text), public.ep_map_put(text, jsonb, text) from public, anon, authenticated;
grant execute on function public.ep_map_get(text), public.ep_map_put(text, jsonb, text) to anon, authenticated;
revoke execute on function public.ep_admin_perms(text, jsonb) from public, anon, authenticated;
grant execute on function public.ep_admin_perms(text, jsonb) to authenticated;

-- ==================== v8 (supabase/v8_empresas.sql) ====================
-- EcoPunto v8 · Empresas: solicitudes de demo de la web, ajustes compartidos de la organización
-- (sedes, retos entre departamentos y avisos).
-- Requiere v6_inventario_auditoria.sql y v7_mapa.sql. Se puede ejecutar varias veces.

-- Solicitudes de demo de la web de presentación. Cualquiera puede enviar una; solo se leen desde el panel de Supabase.
create table if not exists public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  data jsonb not null
);
alter table public.demo_requests enable row level security;

create or replace function public.ep_demo_request(p_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare d jsonb;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'Datos no válidos'; end if;
  if coalesce(p_data->>'email','') !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then raise exception 'Email no válido'; end if;
  -- Límite sencillo contra abusos: 200 solicitudes por día en total.
  if (select count(*) from public.demo_requests where created_at > now() - interval '1 day') > 200 then
    raise exception 'Demasiadas solicitudes, prueba más tarde';
  end if;
  d := jsonb_build_object(
    'name',  left(coalesce(p_data->>'name',''), 80),
    'org',   left(coalesce(p_data->>'org',''), 120),
    'email', left(coalesce(p_data->>'email',''), 120),
    'size',  left(coalesce(p_data->>'size',''), 20),
    'sites', left(coalesce(p_data->>'sites',''), 20),
    'msg',   left(coalesce(p_data->>'msg',''), 1000));
  insert into public.demo_requests(data) values (d);
end $$;
revoke all on function public.ep_demo_request(jsonb) from public;
grant execute on function public.ep_demo_request(jsonb) to anon, authenticated;

-- Ajustes compartidos de la organización: sedes (qué zonas tiene cada una y cuántas personas)
-- y retos entre departamentos con su premio. Un documento por organización con control de versión,
-- igual que el mapa. Solo los responsables lo cambian; todos lo leen.
create table if not exists public.org_settings (
  org_id     uuid primary key references public.orgs(id) on delete cascade,
  data       jsonb not null check (jsonb_typeof(data) = 'object'),
  ver        text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.org_settings enable row level security;
-- Sin políticas: solo se accede por las funciones de abajo.

create or replace function public.ep_xs_get(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs; m public.org_settings;
begin
  o := public.ep_org_by_code(p_code);
  select * into m from public.org_settings where org_id = o.id;
  if not found then return null; end if;
  return jsonb_build_object('data', m.data, 'ver', m.ver, 'updated_at', m.updated_at);
end $$;

create or replace function public.ep_xs_put(p_code text, p_data jsonb, p_ver text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; m public.org_settings; v text;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'Ajustes no válidos' using errcode = '22023';
  end if;
  if octet_length(p_data::text) > 200000 then
    raise exception 'Los ajustes ocupan demasiado' using errcode = '54000';
  end if;
  select * into m from public.org_settings where org_id = o.id for update;
  if found and m.ver is distinct from p_ver then
    raise exception 'Los ajustes han cambiado en otro dispositivo' using errcode = '40001';
  end if;
  v := md5(random()::text || clock_timestamp()::text);
  insert into public.org_settings (org_id, data, ver, updated_by) values (o.id, p_data, v, public.ep_real_user())
  on conflict (org_id) do update set data = excluded.data, ver = excluded.ver, updated_at = now(), updated_by = excluded.updated_by;
  perform public.ep_log(o.id, 'ajustes_cambiados', jsonb_build_object(
    'sedes', coalesce(jsonb_array_length(p_data->'sedes'), 0),
    'retos', coalesce(jsonb_array_length(p_data->'retos'), 0)));
  return v;
end $$;

revoke execute on function public.ep_xs_get(text), public.ep_xs_put(text, jsonb, text) from public, anon, authenticated;
grant execute on function public.ep_xs_get(text) to anon, authenticated;
grant execute on function public.ep_xs_put(text, jsonb, text) to authenticated;


-- ===================================================================
-- v9 (supabase/v9_mejoras.sql)
-- ===================================================================
-- EcoPunto v9 · Avisos desde el QR de cada contenedor y página pública de impacto.
-- Ejecutar después de v6, v7_mapa y v8_empresas. Se puede volver a ejecutar sin perder datos.

-- ---------- Avisos de contenedor (lleno, roto, mal separado) ----------
-- Cualquiera con el código de la organización (quien escanea el QR) puede avisar.
create table if not exists public.incidents (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.orgs(id) on delete cascade,
  client_id  text not null,
  ts         timestamptz not null default now(),
  kind       text not null check (kind in ('lleno','roto','mal','otro')),
  tipo       text not null default '',
  bin        text not null default '',
  zona       text not null default '',
  note       text not null default '' check (char_length(note) <= 200),
  closed_at  timestamptz,
  closed_by  uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  unique (org_id, client_id)
);
create index if not exists incidents_org_ts on public.incidents (org_id, ts desc);
alter table public.incidents enable row level security;
-- Sin políticas: solo se accede por las funciones de abajo.

create or replace function public.ep_inc_add(p_code text, p_client_id text, p_kind text,
  p_tipo text, p_bin text, p_zona text, p_note text default '')
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_id uuid; v_recent int;
begin
  o := public.ep_org_by_code(p_code);
  if p_kind not in ('lleno','roto','mal','otro') then raise exception 'Tipo de aviso no válido' using errcode = '22023'; end if;
  select count(*) into v_recent from public.incidents where org_id = o.id and ts > now() - interval '1 hour';
  if v_recent >= 60 then raise exception 'Demasiados avisos en la última hora' using errcode = '54000'; end if;
  insert into public.incidents (org_id, client_id, kind, tipo, bin, zona, note, created_by)
  values (o.id, left(coalesce(p_client_id, ''), 40), p_kind, left(coalesce(p_tipo, ''), 30), left(coalesce(p_bin, ''), 80),
          left(coalesce(p_zona, ''), 80), left(coalesce(p_note, ''), 200), public.ep_real_user())
  on conflict (org_id, client_id) do nothing
  returning id into v_id;
  if v_id is null then select i.id into v_id from public.incidents i where i.org_id = o.id and i.client_id = p_client_id; end if;
  return v_id;
end $$;

create or replace function public.ep_inc_list(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  return coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'cid', i.client_id, 'ts', i.ts, 'kind', i.kind, 'tipo', i.tipo,
      'bin', i.bin, 'zona', i.zona, 'note', i.note, 'closed', i.closed_at) order by i.ts desc)
    from (select * from public.incidents where org_id = o.id
            and (closed_at is null or closed_at > now() - interval '14 days')
          order by ts desc limit 200) i), '[]'::jsonb);
end $$;

create or replace function public.ep_inc_close(p_code text, p_id uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; i public.incidents;
begin
  o := public.ep_org_by_code(p_code);
  if coalesce(o.perms->>'anotar', 'todos') = 'responsables' and not public.ep_is_admin(o.id) then
    raise exception 'En esta organización solo los responsables pueden cerrar avisos' using errcode = '42501'; end if;
  update public.incidents set closed_at = now(), closed_by = public.ep_real_user()
   where id = p_id and org_id = o.id and closed_at is null returning * into i;
  if found then
    perform public.ep_log(o.id, 'aviso_cerrado', jsonb_build_object('aviso', i.kind, 'contenedor', i.bin, 'tipo', i.tipo, 'zona', i.zona));
  end if;
end $$;

-- ---------- Página pública de impacto ----------
-- Un responsable la activa y obtiene un enlace con un identificador propio (no el código de la
-- organización, que permite anotar). La página solo ve totales: nada de personas ni registros sueltos.
create table if not exists public.public_pages (
  org_id     uuid primary key references public.orgs(id) on delete cascade,
  slug       text not null unique,
  fac        jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.public_pages enable row level security;

create or replace function public.ep_pub_set(p_code text, p_on boolean, p_fac jsonb default '{}'::jsonb) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; s text;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if not coalesce(p_on, false) then
    delete from public.public_pages where org_id = o.id;
    perform public.ep_log(o.id, 'pagina_publica', jsonb_build_object('activa', false));
    return null;
  end if;
  if p_fac is null or jsonb_typeof(p_fac) <> 'object' or octet_length(p_fac::text) > 2000 then p_fac := '{}'::jsonb; end if;
  select slug into s from public.public_pages where org_id = o.id;
  if s is null then
    s := substr(md5(random()::text || clock_timestamp()::text || o.id::text), 1, 12);
    insert into public.public_pages (org_id, slug, fac) values (o.id, s, p_fac);
    perform public.ep_log(o.id, 'pagina_publica', jsonb_build_object('activa', true));
  else
    update public.public_pages set fac = p_fac where org_id = o.id;
  end if;
  return s;
end $$;

create or replace function public.ep_pub_status(p_code text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  return (select slug from public.public_pages where org_id = o.id);
end $$;

create or replace function public.ep_public_stats(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare pp public.public_pages; o public.orgs; m0 timestamptz := date_trunc('month', now());
begin
  select * into pp from public.public_pages where slug = p_slug;
  if not found then return null; end if;
  select * into o from public.orgs where id = pp.org_id;
  return jsonb_build_object(
    'name', o.name, 'kind', o.kind, 'fac', pp.fac,
    'since', (select min(ts) from public.records where org_id = o.id),
    'n', (select count(*) from public.records where org_id = o.id),
    'groups', coalesce(array_length(o.groups, 1), 0),
    'tot', coalesce((select jsonb_object_agg(k, kg) from (
        select case when tipo = 'electronica' and reuse then 'reuso' else tipo end k, round(sum(kg)::numeric, 1) kg
        from public.records where org_id = o.id group by 1) t), '{}'::jsonb),
    'mes', coalesce((select jsonb_object_agg(k, kg) from (
        select case when tipo = 'electronica' and reuse then 'reuso' else tipo end k, round(sum(kg)::numeric, 1) kg
        from public.records where org_id = o.id and ts >= m0 group by 1) t), '{}'::jsonb),
    'months', coalesce((select jsonb_agg(jsonb_build_object('m', to_char(m, 'YYYY-MM'), 'kg', kg) order by m) from (
        select date_trunc('month', ts) m, round(sum(kg)::numeric, 1) kg from public.records
        where org_id = o.id and ts >= date_trunc('month', now()) - interval '11 months' group by 1) t), '[]'::jsonb));
end $$;

revoke execute on function public.ep_inc_add(text, text, text, text, text, text, text), public.ep_inc_list(text),
  public.ep_inc_close(text, uuid), public.ep_pub_set(text, boolean, jsonb), public.ep_pub_status(text),
  public.ep_public_stats(text) from public, anon, authenticated;
grant execute on function public.ep_inc_add(text, text, text, text, text, text, text), public.ep_inc_list(text),
  public.ep_inc_close(text, uuid), public.ep_public_stats(text) to anon, authenticated;
grant execute on function public.ep_pub_set(text, boolean, jsonb), public.ep_pub_status(text) to authenticated;

-- ==================== v43 (supabase/v43_empresas.sql) ====================
-- =====================================================================
-- EcoPunto v43 · Equipo y roles, y plan pagado con tarjeta (Stripe)
-- Requiere ecopunto_supabase.sql (v6 a v9). Se puede ejecutar varias veces.
--
-- 1. Equipo: cada persona que entra con su cuenta queda en la lista del
--    equipo con un papel:
--      responsable  · lo de siempre (tabla org_admins)
--      empleado     · anota recogidas
--      direccion    · solo consulta: ve balance e informes, no anota
--    Los responsables cambian el papel o sacan a alguien del equipo.
-- 2. Permiso nuevo para anotar: «cuenta» (hace falta entrar con una cuenta;
--    ya no basta con el código de 6 letras).
-- 3. Plan de la organización guardado en el servidor. Lo escribe solo la
--    función stripe-webhook (con la clave de servicio) cuando se paga.
-- =====================================================================

-- ---------- 1. Equipo ----------
create table if not exists public.org_members (
  org_id    uuid not null references public.orgs(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  role      text not null default 'empleado' check (role in ('empleado','direccion')),
  joined_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index if not exists org_members_user_idx on public.org_members(user_id);
alter table public.org_members enable row level security;
revoke all on public.org_members from anon, authenticated;

-- ---------- 3. Plan ----------
alter table public.orgs add column if not exists plan text not null default 'piloto';
alter table public.orgs drop constraint if exists orgs_plan_check;
alter table public.orgs add constraint orgs_plan_check check (plan in ('piloto','esencial','empresa','corporativo'));
alter table public.orgs add column if not exists plan_status text not null default 'piloto';
alter table public.orgs drop constraint if exists orgs_plan_status_check;
alter table public.orgs add constraint orgs_plan_status_check check (plan_status in ('piloto','trialing','active','past_due','canceled'));
alter table public.orgs add column if not exists plan_since timestamptz;
alter table public.orgs add column if not exists plan_until timestamptz;
alter table public.orgs add column if not exists stripe_customer text;
alter table public.orgs add column if not exists stripe_subscription text;
create index if not exists orgs_stripe_sub_idx on public.orgs(stripe_subscription);

-- Papel de quien llama en una organización (null si no tiene cuenta o no es del equipo)
create or replace function public.ep_role(o public.orgs) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when public.ep_real_user() is null then null
    when public.ep_is_admin(o.id) then 'responsable'
    else (select m.role from public.org_members m where m.org_id = o.id and m.user_id = public.ep_real_user())
  end
$$;

-- Lo llama la app al conectarse: apunta a quien entra con cuenta en el equipo
-- y devuelve su papel y el plan de la organización.
create or replace function public.ep_access(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_uid uuid := public.ep_real_user();
begin
  o := public.ep_org_by_code(p_code);
  if v_uid is not null and not public.ep_is_admin(o.id) then
    insert into public.org_members (org_id, user_id) values (o.id, v_uid)
    on conflict (org_id, user_id) do update set last_seen = now()
      where public.org_members.last_seen < now() - interval '1 hour';
  end if;
  return jsonb_build_object(
    'role', public.ep_role(o),
    'account', v_uid is not null,
    'plan', o.plan, 'plan_status', o.plan_status,
    'plan_since', o.plan_since, 'plan_until', o.plan_until,
    'perms', o.perms);
end $$;

-- Lista del equipo (solo responsables)
create or replace function public.ep_members(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  return coalesce((select jsonb_agg(x order by x->>'role' desc, x->>'email') from (
    select jsonb_build_object('user_id', a.user_id, 'email', u.email, 'role', 'responsable', 'since', a.created_at,
             'last_seen', u.last_sign_in_at, 'me', a.user_id = auth.uid(),
             'records', (select count(*) from public.records r where r.org_id = o.id and r.created_by = a.user_id)) x
      from public.org_admins a join auth.users u on u.id = a.user_id where a.org_id = o.id
    union all
    select jsonb_build_object('user_id', m.user_id, 'email', u.email, 'role', m.role, 'since', m.joined_at,
             'last_seen', m.last_seen, 'me', m.user_id = auth.uid(),
             'records', (select count(*) from public.records r where r.org_id = o.id and r.created_by = m.user_id)) x
      from public.org_members m join auth.users u on u.id = m.user_id where m.org_id = o.id
        and not exists (select 1 from public.org_admins a where a.org_id = o.id and a.user_id = m.user_id)
  ) t), '[]'::jsonb);
end $$;

-- Cambiar el papel de alguien: empleado, direccion, responsable o fuera (lo saca del equipo)
create or replace function public.ep_member_set(p_code text, p_user uuid, p_role text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_email text; v_admin boolean;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if p_role not in ('empleado','direccion','responsable','fuera') then
    raise exception 'Papel no válido' using errcode = '22023'; end if;
  select u.email into v_email from auth.users u where u.id = p_user;
  if v_email is null then raise exception 'Esa persona no existe' using errcode = 'P0002'; end if;
  v_admin := exists (select 1 from public.org_admins where org_id = o.id and user_id = p_user);
  if v_admin and p_role <> 'responsable'
     and (select count(*) from public.org_admins where org_id = o.id) <= 1 then
    raise exception 'Tiene que quedar al menos un responsable' using errcode = '22023'; end if;
  if p_role = 'responsable' then
    insert into public.org_admins (org_id, user_id) values (o.id, p_user) on conflict do nothing;
    delete from public.org_members where org_id = o.id and user_id = p_user;
  else
    delete from public.org_admins where org_id = o.id and user_id = p_user;
    if p_role = 'fuera' then
      delete from public.org_members where org_id = o.id and user_id = p_user;
    else
      insert into public.org_members (org_id, user_id, role) values (o.id, p_user, p_role)
      on conflict (org_id, user_id) do update set role = excluded.role;
    end if;
  end if;
  perform public.ep_log(o.id, 'papel_cambiado', jsonb_build_object('email', v_email, 'papel', p_role));
  return public.ep_members(p_code);
end $$;

-- ---------- 2. Permisos: «anotar» admite «cuenta» ----------
create or replace function public.ep_admin_perms(p_code text, p_perms jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v jsonb;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  v := jsonb_build_object(
    'anotar', case when p_perms->>'anotar' in ('responsables','cuenta') then p_perms->>'anotar' else 'todos' end,
    'inventario', case when p_perms->>'inventario' = 'responsables' then 'responsables' else 'todos' end,
    'mapa', case when p_perms->>'mapa' = 'responsables' then 'responsables' else 'todos' end);
  update public.orgs set perms = v where id = o.id returning * into o;
  perform public.ep_log(o.id, 'permisos_cambiados', v);
  return public.ep_org_json(o);
end $$;

-- Anotar: igual que en v6, más el permiso «cuenta» y el papel de dirección (solo consulta)
create or replace function public.ep_add(p_code text, p_client_id text, p_ts timestamptz,
  p_grp text, p_zona text, p_tipo text, p_kg numeric, p_reuse boolean, p_est boolean default false)
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_id uuid; v_recent int; v_perm text;
begin
  o := public.ep_org_by_code(p_code);
  v_perm := coalesce(o.perms->>'anotar', 'todos');
  if v_perm = 'responsables' and not public.ep_is_admin(o.id) then
    raise exception 'En esta organización solo los responsables pueden anotar' using errcode = '42501'; end if;
  if v_perm = 'cuenta' and public.ep_real_user() is null then
    raise exception 'En esta organización hay que entrar con una cuenta para anotar' using errcode = '42501'; end if;
  if public.ep_role(o) = 'direccion' then
    raise exception 'Tu acceso es de consulta: no puedes anotar' using errcode = '42501'; end if;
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

-- ---------- 3. Plan: solo lo escribe stripe-webhook (rol de servicio) ----------
create or replace function public.ep_billing_set(p_code text, p_sub text, p_customer text,
  p_plan text, p_status text, p_until timestamptz) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs;
begin
  if p_code is not null and btrim(p_code) <> '' then
    select * into o from public.orgs where code = upper(btrim(p_code));
  end if;
  if o.id is null and p_sub is not null then
    select * into o from public.orgs where stripe_subscription = p_sub;
  end if;
  if o.id is null then raise exception 'Organización no encontrada' using errcode = 'P0002'; end if;
  update public.orgs set
    plan = case when p_plan in ('esencial','empresa','corporativo') then p_plan else plan end,
    plan_status = case when p_status in ('trialing','active','past_due','canceled') then p_status else plan_status end,
    plan_since = case when plan_since is null or (p_plan is not null and p_plan <> plan) then now() else plan_since end,
    plan_until = coalesce(p_until, plan_until),
    stripe_subscription = coalesce(p_sub, stripe_subscription),
    stripe_customer = coalesce(p_customer, stripe_customer)
  where id = o.id returning * into o;
  insert into public.audit (org_id, actor, actor_email, action, detail)
  values (o.id, null, 'Stripe', 'plan_cambiado', jsonb_build_object('plan', o.plan, 'estado', o.plan_status, 'hasta', o.plan_until));
  return jsonb_build_object('code', o.code, 'plan', o.plan, 'plan_status', o.plan_status);
end $$;

-- ---------- permisos de ejecución ----------
revoke execute on function public.ep_role(public.orgs), public.ep_access(text), public.ep_members(text),
  public.ep_member_set(text, uuid, text), public.ep_admin_perms(text, jsonb),
  public.ep_add(text, text, timestamptz, text, text, text, numeric, boolean, boolean),
  public.ep_billing_set(text, text, text, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.ep_access(text),
  public.ep_add(text, text, timestamptz, text, text, text, numeric, boolean, boolean)
  to anon, authenticated;
grant execute on function public.ep_members(text), public.ep_member_set(text, uuid, text),
  public.ep_admin_perms(text, jsonb) to authenticated;
grant execute on function public.ep_billing_set(text, text, text, text, text, timestamptz) to service_role;

-- ==================== v46 (supabase/v46_nube.sql) ====================
-- =====================================================================
-- EcoPunto v46 · Datos de la organización en la nube
-- Requiere ecopunto_supabase.sql y v43_empresas.sql. Se puede ejecutar varias veces.
--
-- Hasta ahora, las entregas al gestor (el archivo que pide una inspección) y las
-- cifras de la empresa (plantilla, factura del gestor, cuota) vivían solo en el
-- navegador de quien las anotaba. Ahora se guardan en la organización:
--   ges  · entregas al gestor (una fila por entrega, con su id del dispositivo)
--   biz  · cifras de la empresa (una sola fila, id «biz»)
-- Solo las ve quien entra con su cuenta y está en el equipo (responsable, dirección
-- o empleado). Escriben responsables y empleados; las cifras de la empresa, solo
-- responsables. El código de 6 letras por sí solo no da acceso a estos datos.
-- Borrar es marcar «deleted»: así los demás dispositivos se enteran del borrado.
-- =====================================================================

create table if not exists public.org_items (
  org_id     uuid not null references public.orgs(id) on delete cascade,
  kind       text not null check (kind in ('ges','biz')),
  client_id  text not null check (char_length(client_id) between 1 and 60),
  data       jsonb not null check (jsonb_typeof(data) = 'object'),
  deleted    boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (org_id, kind, client_id)
);
alter table public.org_items enable row level security;
revoke all on public.org_items from anon, authenticated;

-- Lista de una clase de datos (también los borrados, para sincronizar)
create or replace function public.ep_items_list(p_code text, p_kind text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  if public.ep_role(o) is null then
    raise exception 'Entra con tu cuenta del equipo para ver estos datos' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', i.client_id, 'data', i.data, 'deleted', i.deleted,
      'updated_at', i.updated_at) order by i.updated_at)
    from public.org_items i where i.org_id = o.id and i.kind = p_kind), '[]'::jsonb);
end $$;

-- Guardar o borrar varias filas de una vez: p_items = [{"id": "...", "data": {...}, "deleted": false}, ...]
create or replace function public.ep_items_put(p_code text, p_kind text, p_items jsonb) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_role text; it jsonb; n integer := 0; v_del integer := 0;
begin
  o := public.ep_org_by_code(p_code);
  v_role := public.ep_role(o);
  if p_kind not in ('ges','biz') then raise exception 'Tipo de datos no válido' using errcode = '22023'; end if;
  if v_role is null or v_role = 'direccion' then
    raise exception 'Tu acceso no permite cambiar estos datos' using errcode = '42501'; end if;
  if p_kind = 'biz' and v_role <> 'responsable' then
    raise exception 'Solo los responsables cambian las cifras de la empresa' using errcode = '42501'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 500 then
    raise exception 'Lista no válida' using errcode = '22023'; end if;
  if octet_length(p_items::text) > 2000000 then
    raise exception 'Demasiados datos de una vez' using errcode = '54000'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    if coalesce(it->>'id', '') = '' or char_length(it->>'id') > 60 then continue; end if;
    if coalesce((it->>'deleted')::boolean, false) then
      update public.org_items set deleted = true, data = '{}'::jsonb, updated_at = now(), updated_by = public.ep_real_user()
       where org_id = o.id and kind = p_kind and client_id = it->>'id' and not deleted;
      if found then v_del := v_del + 1; end if;
    else
      if jsonb_typeof(it->'data') <> 'object' or octet_length((it->'data')::text) > 50000 then continue; end if;
      insert into public.org_items (org_id, kind, client_id, data, updated_by)
      values (o.id, p_kind, it->>'id', it->'data', public.ep_real_user())
      on conflict (org_id, kind, client_id) do update
        set data = excluded.data, deleted = false, updated_at = now(), updated_by = excluded.updated_by
        where public.org_items.data is distinct from excluded.data or public.org_items.deleted;
    end if;
    n := n + 1;
  end loop;
  if (select count(*) from public.org_items where org_id = o.id and kind = p_kind) > 20000 then
    raise exception 'Se ha llegado al máximo de filas' using errcode = '54000'; end if;
  if v_del > 0 then
    perform public.ep_log(o.id, case p_kind when 'ges' then 'entregas_borradas' else 'cifras_borradas' end,
      jsonb_build_object('filas', v_del)); end if;
  return n;
end $$;

revoke execute on function public.ep_items_list(text, text), public.ep_items_put(text, text, jsonb)
  from public, anon;
grant execute on function public.ep_items_list(text, text), public.ep_items_put(text, text, jsonb)
  to authenticated;

-- ==================== v47 (supabase/v47_importar_exportar.sql) ====================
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
