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
