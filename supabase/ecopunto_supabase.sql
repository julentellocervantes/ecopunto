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
  tipo       text not null check (tipo in ('papel','envases','vidrio','organico','resto','electronica','pilas','toner','bombillas','quimicos','aceite')),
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
alter table public.records add constraint records_tipo_check check (tipo in ('papel','envases','vidrio','organico','resto','electronica','pilas','toner','bombillas','quimicos','aceite'));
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
