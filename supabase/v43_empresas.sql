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
