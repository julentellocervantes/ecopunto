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
