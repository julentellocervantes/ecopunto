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
