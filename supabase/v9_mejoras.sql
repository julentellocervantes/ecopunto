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
