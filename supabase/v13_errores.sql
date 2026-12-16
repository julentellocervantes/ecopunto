-- EcoPunto v13 · Aviso de errores sin servicios externos.
-- La app guarda aquí los fallos de JavaScript que ocurren en los dispositivos (sin datos personales:
-- mensaje, archivo, línea, página sin parámetros, navegador y versión). Los responsables de cada
-- organización los ven en el panel de administración (admin.html → Errores).
-- Además, ep_ping() es una consulta muy ligera que usa la tarea programada de GitHub Actions
-- para que el proyecto gratuito de Supabase no se pause por inactividad.
-- Requiere v6_inventario_auditoria.sql. Se puede ejecutar varias veces.

create table if not exists public.client_errors (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  last_at    timestamptz not null default now(),
  org_id     uuid references public.orgs(id) on delete cascade,
  sig        text not null,          -- huella para agrupar el mismo fallo
  msg        text not null,
  src        text not null default '',
  line       int,
  page       text not null default '',
  ua         text not null default '',
  ver        text not null default '',
  n          int not null default 1
);
create index if not exists client_errors_org_idx on public.client_errors (org_id, last_at desc);
create index if not exists client_errors_sig_idx on public.client_errors (sig, last_at desc);
alter table public.client_errors enable row level security;
-- Sin políticas: solo se accede por las funciones de abajo.

-- Cualquier dispositivo puede avisar de un error. Si el código de organización no existe, se guarda sin organización.
create or replace function public.ep_log_error(p_code text, p_data jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_org uuid; v_msg text; v_src text; v_line int; v_sig text; v_id bigint;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then return; end if;
  -- Límite contra abusos: 3000 avisos nuevos al día en total.
  if (select count(*) from public.client_errors where created_at > now() - interval '1 day') > 3000 then return; end if;
  if p_code is not null and btrim(p_code) <> '' then
    select id into v_org from public.orgs where code = upper(btrim(p_code));
  end if;
  v_msg  := left(coalesce(nullif(btrim(p_data->>'msg'), ''), 'Error sin mensaje'), 500);
  v_src  := left(regexp_replace(coalesce(p_data->>'src', ''), '[?#].*$', ''), 200);
  v_line := case when coalesce(p_data->>'line', '') ~ '^\d{1,7}$' then (p_data->>'line')::int end;
  v_sig  := md5(coalesce(v_org::text, '-') || '|' || v_msg || '|' || v_src || '|' || coalesce(v_line, 0));
  -- El mismo fallo en las últimas 24 h solo suma una vez más.
  update public.client_errors set n = n + 1, last_at = now(),
      ua = left(coalesce(p_data->>'ua', ''), 200), ver = left(coalesce(p_data->>'ver', ''), 40)
    where id = (select id from public.client_errors where sig = v_sig and last_at > now() - interval '1 day'
                order by last_at desc limit 1)
    returning id into v_id;
  if v_id is null then
    insert into public.client_errors (org_id, sig, msg, src, line, page, ua, ver)
    values (v_org, v_sig, v_msg, v_src, v_line,
            left(regexp_replace(coalesce(p_data->>'page', ''), '[?#].*$', ''), 200),
            left(coalesce(p_data->>'ua', ''), 200), left(coalesce(p_data->>'ver', ''), 40));
  end if;
  -- Se guardan 90 días.
  delete from public.client_errors where last_at < now() - interval '90 days';
end $$;
revoke all on function public.ep_log_error(text, jsonb) from public;
grant execute on function public.ep_log_error(text, jsonb) to anon, authenticated;

-- Solo los responsables de la organización leen y borran sus errores.
create or replace function public.ep_errors(p_code text, p_limit int default 200)
returns table (first_at timestamptz, last_at timestamptz, msg text, src text, line int, page text, ua text, ver text, n int)
language plpgsql stable security definer set search_path = '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  return query select e.created_at, e.last_at, e.msg, e.src, e.line, e.page, e.ua, e.ver, e.n
    from public.client_errors e where e.org_id = o.id
    order by e.last_at desc limit least(greatest(coalesce(p_limit, 200), 1), 1000);
end $$;
revoke all on function public.ep_errors(text, int) from public;
grant execute on function public.ep_errors(text, int) to authenticated;

create or replace function public.ep_errors_clear(p_code text) returns int
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v int;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  delete from public.client_errors where org_id = o.id;
  get diagnostics v = row_count;
  perform public.ep_log(o.id, 'errores_borrados', jsonb_build_object('n', v));
  return v;
end $$;
revoke all on function public.ep_errors_clear(text) from public;
grant execute on function public.ep_errors_clear(text) to authenticated;

-- Consulta mínima para mantener despierto el proyecto gratuito (la llama .github/workflows/supabase-despierto.yml).
create or replace function public.ep_ping() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ok', true, 'ts', now(), 'orgs', (select count(*) from public.orgs))
$$;
revoke all on function public.ep_ping() from public;
grant execute on function public.ep_ping() to anon, authenticated;
