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
language plpgsql security definer set search_path = public as $$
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
