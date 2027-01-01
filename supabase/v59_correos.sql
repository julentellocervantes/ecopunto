-- EcoPunto v59 · Avisos y resúmenes por correo. Se puede ejecutar varias veces. Antes: v54_equipo.sql y la función correo-avisos desplegada.
-- Cada cuarto de hora la base de datos mira si hay algo que mandar y, solo entonces, llama a supabase/functions/correo-avisos.
--   · Contenedor lleno, roto o mal separado: en cuanto alguien lo avisa, entre las 7 y las 22 h. Como mucho un correo por hora y organización.
--   · El resto de avisos, una vez al día, desde las 8. Cada aviso se manda una sola vez.
--   · El resumen de la semana, los lunes; el del mes, el día 1.
-- Los reciben quienes son responsables (de serie, sí) y quien tiene papel de dirección (si lo activa), con el correo confirmado.
-- Sin plan o con el piloto acabado no se manda nada.
create extension if not exists pg_cron with schema pg_catalog;

create table if not exists public.correo_prefs (
  org_id uuid not null references public.orgs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  avisos boolean not null default true, semana boolean not null default true, mes boolean not null default true,
  token uuid not null unique default gen_random_uuid(),  -- para darse de baja desde el correo, sin entrar
  prueba_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (org_id, user_id));
-- Lo que ya se ha mandado a cada persona
create table if not exists public.correo_envios (
  org_id uuid not null references public.orgs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  clave text not null check (char_length(clave) between 1 and 200),
  at timestamptz not null default now(),
  primary key (org_id, user_id, clave));
-- El último repaso de cada organización
create table if not exists public.correo_repaso (
  org_id uuid primary key references public.orgs(id) on delete cascade,
  dia date, inc_at timestamptz);
alter table public.correo_prefs enable row level security;
alter table public.correo_envios enable row level security;
alter table public.correo_repaso enable row level security;
revoke all on public.correo_prefs, public.correo_envios, public.correo_repaso from public, anon, authenticated;
grant select, insert, update, delete on public.correo_prefs, public.correo_envios, public.correo_repaso to service_role;

-- ---------- Lo que elige cada persona ----------
create or replace function public.ep_correo_rol(p_org uuid, p_user uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.org_admins where org_id = p_org and user_id = p_user) then 'responsable'
    else (select role from public.org_members where org_id = p_org and user_id = p_user and role = 'direccion') end
$$;
create or replace function public.ep_correo_get(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.orgs; v_uid uuid := public.ep_real_user(); v_rol text; p public.correo_prefs;
begin
  o := public.ep_org_by_code(p_code); v_rol := public.ep_correo_rol(o.id, v_uid);
  if v_rol is null then raise exception 'Los correos son para quien es responsable o tiene papel de dirección' using errcode = '42501'; end if;
  select * into p from public.correo_prefs where org_id = o.id and user_id = v_uid;
  return jsonb_build_object('email', (select email from auth.users where id = v_uid),
    'avisos', coalesce(p.avisos, v_rol = 'responsable'), 'semana', coalesce(p.semana, v_rol = 'responsable'), 'mes', coalesce(p.mes, v_rol = 'responsable'));
end $$;
create or replace function public.ep_correo_set(p_code text, p_avisos boolean, p_semana boolean, p_mes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.orgs; v_uid uuid := public.ep_real_user();
begin
  perform public.ep_correo_get(p_code); o := public.ep_org_by_code(p_code);
  insert into public.correo_prefs (org_id, user_id, avisos, semana, mes) values (o.id, v_uid, coalesce(p_avisos, false), coalesce(p_semana, false), coalesce(p_mes, false))
  on conflict (org_id, user_id) do update set avisos = excluded.avisos, semana = excluded.semana, mes = excluded.mes, updated_at = now();
  return public.ep_correo_get(p_code);
end $$;
create or replace function public.ep_correo_llama() returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(url := 'https://dzznmsfskcuzsteofvnj.supabase.co/functions/v1/correo-avisos',
    body := '{}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb, timeout_milliseconds := 10000);
end $$;
-- «Enviarme uno ahora»: el resumen de los últimos siete días, a quien lo pide y a nadie más
create or replace function public.ep_correo_prueba(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.orgs; v_uid uuid := public.ep_real_user(); j jsonb;
begin
  j := public.ep_correo_get(p_code); o := public.ep_org_by_code(p_code);
  if now() >= public.ep_cierre(o) then raise exception 'Los correos vuelven al contratar un plan' using errcode = 'PT402'; end if;
  if not public.ep_freno('cp:' || v_uid::text, 3, interval '1 day') then
    raise exception 'Ya te hemos enviado tres hoy. Prueba mañana' using errcode = '54000'; end if;
  insert into public.correo_prefs (org_id, user_id, avisos, semana, mes, prueba_at)
  values (o.id, v_uid, (j->>'avisos')::boolean, (j->>'semana')::boolean, (j->>'mes')::boolean, now())
  on conflict (org_id, user_id) do update set prueba_at = now();
  perform public.ep_correo_llama();
end $$;
-- Baja desde el propio correo: quien tiene el enlace no puede ver nada, solo dejar de recibirlos
create or replace function public.ep_correo_baja(p_token uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.correo_prefs set avisos = false, semana = false, mes = false, updated_at = now() where token = p_token;
  return found;
end $$;

-- ---------- Qué toca mandar ----------
-- La hora de aquí. Va aparte para poder probar lo que pasa a cada hora
create or replace function public.ep_correo_hora() returns timestamp language sql stable set search_path = '' as $$ select now() at time zone 'Europe/Madrid' $$;
create or replace function public.ep_correo_toca() returns table (tipo text, org_id uuid)
language sql stable security definer set search_path = '' as $$
  with h as (select public.ep_correo_hora() as l),
  activas as (select o.id from public.orgs o where now() < public.ep_cierre(o)),
  pide as (  -- quién recibe algo: los responsables, aunque aún no hayan tocado sus ajustes
    select a.org_id, a.user_id, coalesce(p.avisos, true) as avisos, coalesce(p.semana, true) or coalesce(p.mes, true) as resumen
      from public.org_admins a left join public.correo_prefs p on p.org_id = a.org_id and p.user_id = a.user_id
    union all
    select m.org_id, m.user_id, p.avisos, p.semana or p.mes
      from public.org_members m join public.correo_prefs p on p.org_id = m.org_id and p.user_id = m.user_id where m.role = 'direccion')
  (select 'prueba', p.org_id from public.correo_prefs p where p.prueba_at > now() - interval '1 hour' order by p.prueba_at limit 1)
  union all
  (select 'incidencia', i.org_id from public.incidents i join activas x on x.id = i.org_id cross join h
    left join public.correo_repaso r on r.org_id = i.org_id
    where i.closed_at is null and i.ts > now() - interval '1 day' and extract(hour from h.l) between 7 and 21
      and (r.inc_at is null or r.inc_at < now() - interval '1 hour')
      and exists (select 1 from pide q where q.org_id = i.org_id and q.avisos
        and not exists (select 1 from public.correo_envios e where e.org_id = i.org_id and e.user_id = q.user_id and e.clave = 'i:' || i.client_id))
    order by i.ts limit 1)
  union all
  (select 'dia', x.id from activas x cross join h left join public.correo_repaso r on r.org_id = x.id
    where extract(hour from h.l) between 8 and 21 and r.dia is distinct from h.l::date
      and exists (select 1 from pide q where q.org_id = x.id and (q.avisos or q.resumen))
      and exists (select 1 from public.records c where c.org_id = x.id)
    order by r.dia nulls first limit 1)
$$;
-- Reserva una organización y devuelve lo que hace falta para escribir sus correos. Null si no queda nada
create or replace function public.ep_correo_trabajo() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_tipo text; v_org uuid; o public.orgs; v_pide uuid[];
begin
  perform pg_advisory_xact_lock(5900);
  select t.tipo, t.org_id into v_tipo, v_org from public.ep_correo_toca() t limit 1;
  if v_org is null then return null; end if;
  select * into o from public.orgs where id = v_org;
  if v_tipo = 'prueba' then
    with u as (update public.correo_prefs set prueba_at = null where org_id = v_org and prueba_at is not null returning user_id) select array_agg(user_id) into v_pide from u;
  else
    insert into public.correo_prefs (org_id, user_id) select a.org_id, a.user_id from public.org_admins a where a.org_id = v_org on conflict do nothing;
    insert into public.correo_repaso as r (org_id, dia, inc_at)
    values (v_org, case when v_tipo = 'dia' then public.ep_correo_hora()::date end, case when v_tipo = 'incidencia' then now() end)
    on conflict (org_id) do update set dia = coalesce(excluded.dia, r.dia), inc_at = coalesce(excluded.inc_at, r.inc_at);
    delete from public.correo_envios where org_id = v_org and at < now() - interval '400 days';
  end if;
  return jsonb_build_object('tipo', v_tipo, 'org', o.id, 'nombre', o.name, 'zonas', o.zones,
    'gente', (select coalesce(jsonb_agg(jsonb_build_object('id', p.user_id, 'email', u.email, 'token', p.token, 'avisos', p.avisos, 'semana', p.semana, 'mes', p.mes,
        'nuevo', not exists (select 1 from public.correo_envios e where e.user_id = p.user_id),
        'ya', (select coalesce(jsonb_agg(e.clave), '[]'::jsonb) from public.correo_envios e where e.org_id = v_org and e.user_id = p.user_id and e.clave ~ '^(sem|mes):' and e.at > now() - interval '15 days'))), '[]'::jsonb)
      from public.correo_prefs p join auth.users u on u.id = p.user_id
      where p.org_id = v_org and u.email_confirmed_at is not null and public.ep_correo_rol(v_org, p.user_id) is not null and case when v_pide is null then p.avisos or p.semana or p.mes else p.user_id = any(v_pide) end),
    'xs', coalesce((select s.data - 'cf' || jsonb_build_object('cf', coalesce(s.data->'cf', '{}'::jsonb) - 'logo' - 'logoR') from public.org_settings s where s.org_id = v_org), '{}'::jsonb),
    -- del mapa, solo los contenedores: el dibujo de fondo pesa megas
    'mapa', coalesce((select jsonb_agg(jsonb_build_object('id', p->'id', 'n', p->'n', 'it', p->'it')) from public.maps m, jsonb_array_elements(m.data->'pl') p where m.org_id = v_org), '[]'::jsonb),
    'recs', coalesce((select jsonb_agg(jsonb_build_array(extract(epoch from c.ts), c.grp, c.zona, c.tipo, c.kg)) from (select * from public.records where org_id = v_org and ts > now() - interval '430 days' order by ts desc limit 40000) c), '[]'::jsonb),
    'ges', coalesce((select jsonb_agg(i.data) from public.org_items i where i.org_id = v_org and i.kind = 'ges' and not i.deleted), '[]'::jsonb),
    'biz', coalesce((select i.data from public.org_items i where i.org_id = v_org and i.kind = 'biz' and i.client_id = 'biz' and not i.deleted), '{}'::jsonb),
    'equipos', coalesce((select jsonb_agg(jsonb_build_object('tipo', d.data->'tipo', 'bor', d.data->'bor', 'sal', d.data->'sal')) from public.devices d where d.org_id = v_org), '[]'::jsonb),
    'inc', coalesce((select jsonb_agg(jsonb_build_object('id', i.client_id, 'ts', extract(epoch from i.ts), 'kind', i.kind, 'tipo', i.tipo, 'bin', i.bin, 'zona', i.zona)) from public.incidents i where i.org_id = v_org and i.closed_at is null and i.ts > now() - interval '60 days'), '[]'::jsonb));
end $$;
-- Apunta lo que se va a mandar y devuelve lo que aún no se había mandado. Gmail deja unos 500 correos al día: a los 400 se para
create or replace function public.ep_correo_reserva(p_org uuid, p_user uuid, p_claves text[]) returns text[]
language plpgsql security definer set search_path = '' as $$
declare v text[];
begin
  with n as (insert into public.correo_envios (org_id, user_id, clave) select p_org, p_user, left(c, 200) from unnest(p_claves) c
    on conflict do nothing returning clave) select array_agg(clave) into v from n;
  if v is not null and not public.ep_freno('correo', 400, interval '1 day') then perform public.ep_correo_suelta(p_org, p_user, v); return '{}'; end if;
  return coalesce(v, '{}');
end $$;
-- Si el envío falla, queda pendiente
create or replace function public.ep_correo_suelta(p_org uuid, p_user uuid, p_claves text[]) returns void
language sql security definer set search_path = '' as $$
  delete from public.correo_envios where org_id = p_org and user_id = p_user and clave = any(p_claves)
$$;
create or replace function public.ep_correo_tick() returns void
language plpgsql security definer set search_path = '' as $$
begin if exists (select 1 from public.ep_correo_toca()) then perform public.ep_correo_llama(); end if; end $$;

revoke all on function public.ep_correo_rol(uuid, uuid), public.ep_correo_get(text), public.ep_correo_set(text, boolean, boolean, boolean), public.ep_correo_llama(),
  public.ep_correo_prueba(text), public.ep_correo_baja(uuid), public.ep_correo_hora(), public.ep_correo_toca(), public.ep_correo_trabajo(), public.ep_correo_reserva(uuid, uuid, text[]),
  public.ep_correo_suelta(uuid, uuid, text[]), public.ep_correo_tick() from public, anon, authenticated;
grant execute on function public.ep_correo_get(text), public.ep_correo_set(text, boolean, boolean, boolean), public.ep_correo_prueba(text) to authenticated;
grant execute on function public.ep_correo_baja(uuid) to anon, authenticated;
grant execute on function public.ep_correo_trabajo(), public.ep_correo_reserva(uuid, uuid, text[]), public.ep_correo_suelta(uuid, uuid, text[]), public.ep_correo_baja(uuid) to service_role;

select cron.schedule('ecopunto-correos', '*/15 * * * *', 'select public.ep_correo_tick()');
