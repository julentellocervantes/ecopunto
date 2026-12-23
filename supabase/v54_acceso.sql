-- EcoPunto v54 · Un piloto por empresa y límites que decide el servidor.
-- Aplicar ANTES de publicar la app v54: sin esto no se puede crear ninguna organización desde ella. Se puede ejecutar más de una vez.
--   1. Para crear una organización hacen falta NIF, teléfono, nombre y un correo confirmado, y cada uno vale para un solo piloto.
--   2. El mes gratis lo cuenta el servidor desde lo primero que se guarda. Al acabar no acepta nada nuevo.
--   3. Equipos, sedes, panel e historial: solo en los planes que los traen.
--   4. Códigos de 8 letras (antes 6), freno a los formularios y permisos más cerrados en las organizaciones nuevas.
-- Para dar otro piloto a una empresa: select public.ep_pilot_libera('B12345678');

-- ---------- Tablas ----------
create table if not exists public.pilots (
  id uuid primary key default gen_random_uuid(),
  nif text not null unique,
  email_key text not null,
  tel_key text not null,
  company text not null,
  person text not null,
  email text not null,
  user_id uuid,                                               -- sin referencia: si se borra la cuenta, el piloto ya se ha gastado
  org_id uuid references public.orgs(id) on delete set null,
  accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now());
create index if not exists pilots_email_key on public.pilots (email_key);
create index if not exists pilots_tel_key on public.pilots (tel_key);
create index if not exists pilots_user on public.pilots (user_id);
create index if not exists pilots_org on public.pilots (org_id);
create table if not exists public.frenos (k text not null, at timestamptz not null default now());
create index if not exists frenos_k on public.frenos (k, at);
alter table public.pilots enable row level security;
alter table public.frenos enable row level security;
revoke all on public.pilots, public.frenos, public.incidents, public.public_pages from anon, authenticated;

alter table public.orgs add column if not exists pilot_start timestamptz;
alter table public.orgs add column if not exists plan_asked_at timestamptz;
-- El código va impreso en los QR, a la vista de cualquiera: con él se anota, pero el inventario y el mapa los cambia un responsable
alter table public.orgs alter column perms set default '{"anotar": "todos", "inventario": "responsables", "mapa": "responsables"}'::jsonb;

-- ---------- Comprobar los datos ----------
-- NIF, NIE o CIF con su letra o cifra de control. Devuelve el número limpio, o null si no es válido
create or replace function public.ep_nif(p text) returns text language plpgsql immutable set search_path to '' as $$
declare v text := regexp_replace(upper(coalesce(p, '')), '[^A-Z0-9]', '', 'g'); s int := 0; d int; i int; c text;
begin
  if v ~ '^ES[A-Z0-9]{9}$' then v := substr(v, 3); end if;
  if v ~ '^([0-9]{8}|[XYZ][0-9]{7})[A-Z]$' then
    if substr(v, 1, 8) in ('00000000', 'X0000000') then return null; end if;
    if substr('TRWAGMYFPDXBNJZSQVHLCKE', 1 + translate(substr(v, 1, 8), 'XYZ', '012')::int % 23, 1) = right(v, 1) then return v; end if;
    return null;
  end if;
  if v ~ '^[KLM][0-9]{7}[A-Z]$' and v !~ '0000000' and substr('TRWAGMYFPDXBNJZSQVHLCKE', 1 + substr(v, 2, 7)::int % 23, 1) = right(v, 1) then return v; end if;
  if v !~ '^[ABCDEFGHJKLMNPQRSUVW][0-9]{7}[0-9A-J]$' or substr(v, 2, 7) = '0000000' then return null; end if;
  for i in 2..8 loop
    d := substr(v, i, 1)::int;
    if i % 2 = 0 then d := d * 2; d := d / 10 + d % 10; end if;
    s := s + d;
  end loop;
  d := (10 - s % 10) % 10; c := right(v, 1);
  if (c = d::text and left(v, 1) !~ '[KLMNPQRSW]') or (c = substr('JABCDEFGHI', d + 1, 1) and left(v, 1) !~ '[ABEH]') then return v; end if;
  return null;
end $$;

-- El mismo buzón escrito de otra forma es el mismo: nombre+algo@, y en Gmail también los puntos
create or replace function public.ep_correo_clave(p text) returns text language sql immutable set search_path to '' as $$
  select case when d in ('gmail.com', 'googlemail.com') then replace(u, '.', '') || '@gmail.com' else u || '@' || d end
  from (select split_part(split_part(lower(btrim(p)), '@', 1), '+', 1) u, split_part(lower(btrim(p)), '@', 2) d) x
$$;

create or replace function public.ep_correo_temporal(p text) returns boolean language sql immutable set search_path to '' as $$
  select split_part(lower(btrim(p)), '@', 2) ~ ('(^|\.)(' ||
   'mailinator\.com|guerrillamail\.(com|net|org|biz|de|info)|guerrillamailblock\.com|sharklasers\.com|grr\.la|10minutemail\.(com|net)|10minutemail\.co\.uk|' ||
   'temp-mail\.(org|io)|tempmail\.(com|net|dev|plus)|tempmailo\.com|tempail\.com|tmpmail\.(org|net)|yopmail\.(com|net|fr)|throwawaymail\.com|trashmail\.(com|net|de|me)|' ||
   'getnada\.com|nada\.email|dispostable\.com|maildrop\.cc|mailnesia\.com|mintemail\.com|mohmal\.com|moakt\.(com|cc)|fakeinbox\.com|fakemail\.net|emailondeck\.com|' ||
   'mail-temp\.com|mail\.tm|mailcatch\.com|mytemp\.email|spamgourmet\.com|burnermail\.io|discard\.email|discardmail\.com|einrot\.com|cuvox\.de|dayrep\.com|' ||
   'fleckens\.hu|gustr\.com|jourrapide\.com|rhyta\.com|superrito\.com|teleworm\.us|armyspy\.com|inboxkitten\.com|minuteinbox\.com|luxusmail\.org|correotemporal\.org|' ||
   'cristalin\.net|1secmail\.(com|net|org)|emltmp\.com|vomoto\.com|linshiyouxiang\.net|tempinbox\.com|mailpoof\.com|harakirimail\.com|spam4\.me' || ')$')
$$;

-- Teléfono: solo cifras, con prefijo. Un número español puede venir sin él
create or replace function public.ep_tel(p text) returns text language plpgsql immutable set search_path to '' as $$
declare v text := regexp_replace(coalesce(p, ''), '[^0-9+]', '', 'g');
begin
  v := regexp_replace(v, '^00', '+');
  if v ~ '^[6-9][0-9]{8}$' then v := '+34' || v; end if;
  if v ~ '^34[6-9][0-9]{8}$' then v := '+' || v; end if;
  if v !~ '^\+[1-9][0-9]{7,14}$' or v ~ '([0-9])\1{6}' or (v ~ '^\+34' and v !~ '^\+34[6-9][0-9]{8}$') then return null; end if;
  return v;
end $$;

-- ---------- Freno: como mucho p_max veces en p_cada ----------
create or replace function public.ep_freno(p_k text, p_max int, p_cada interval) returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  if coalesce(p_k, '') = '' then return true; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_k, 54));
  delete from public.frenos where at < now() - interval '2 days';
  if (select count(*) from public.frenos where k = p_k and at > now() - p_cada) >= p_max then return false; end if;
  insert into public.frenos (k) values (p_k);
  return true;
end $$;
-- De dónde viene la petición, sin guardar la IP: un resumen que cambia cada día
create or replace function public.ep_origen() returns text language plpgsql stable security definer set search_path to '' as $$
declare h jsonb; ip text;
begin
  h := nullif(current_setting('request.headers', true), '')::jsonb;
  ip := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', btrim(split_part(h->>'x-forwarded-for', ',', -1)));
  if coalesce(ip, '') = '' then return ''; end if;
  return encode(extensions.digest(ip || current_date::text || (select oid::text from pg_catalog.pg_database where datname = current_database()), 'sha256'), 'hex');
exception when others then return '';
end $$;

-- ---------- Qué plan hay de verdad ----------
create or replace function public.ep_pagado(o public.orgs) returns boolean language sql stable set search_path to '' as $$
  select o.plan <> 'piloto' and o.plan_status in ('trialing', 'active', 'past_due')
     and (o.plan_until is null or o.plan_until > now() - interval '15 days')
$$;
-- Hasta cuándo se puede anotar. Pedir un plan da 15 días más, para que dé tiempo a la factura
create or replace function public.ep_cierre(o public.orgs) returns timestamptz language sql stable set search_path to '' as $$
  select case when public.ep_pagado(o) then 'infinity'::timestamptz
    else greatest(o.plan_asked_at + interval '15 days',
      case when o.plan = 'piloto' then coalesce(o.pilot_start + interval '30 days', 'infinity'::timestamptz)
           else least(now(), coalesce(o.plan_until, '-infinity'::timestamptz)) end) end
$$;
create or replace function public.ep_empresa(o public.orgs) returns boolean language sql stable set search_path to '' as $$
  select public.ep_pagado(o) and o.plan in ('empresa', 'corporativo')
$$;

-- Lo que se guarda pasa por aquí, venga de la función que venga
create or replace function public.ep_guardia() returns trigger language plpgsql security definer set search_path to '' as $$
declare o public.orgs; v_fin timestamptz;
begin
  select * into o from public.orgs where id = new.org_id;
  if tg_table_name = 'org_items' then
    -- las cifras de la empresa no son anotar, y corregir una entrega que ya estaba, tampoco
    if new.kind <> 'ges' or exists (select 1 from public.org_items i where i.org_id = new.org_id and i.kind = new.kind and i.client_id = new.client_id and not i.deleted) then return new; end if;
  elsif tg_table_name = 'devices' then
    if exists (select 1 from public.devices d where d.org_id = new.org_id and d.client_id = new.client_id) then return new; end if;
    if not public.ep_empresa(o) then raise exception 'El inventario de equipos se activa con el plan Empresa' using errcode = 'PT402'; end if;
    return new;
  end if;
  v_fin := public.ep_cierre(o);
  if now() >= v_fin then
    -- lo anotado sin cobertura antes de acabar aún se acepta una semana
    if now() < v_fin + interval '7 days' and (tg_table_name <> 'records' or (to_jsonb(new)->>'ts')::timestamptz <= v_fin) then return new; end if;
    raise exception '%', case when o.plan = 'piloto' then 'El mes gratis ha terminado: para seguir anotando, elegid un plan' else 'El plan ha terminado: para seguir anotando, elegid uno' end using errcode = 'PT402';
  end if;
  if o.plan = 'piloto' and o.pilot_start is null then
    update public.orgs set pilot_start = now() where id = o.id and pilot_start is null; end if;
  return new;
end $$;
drop trigger if exists ep_guardia on public.records;
create trigger ep_guardia before insert on public.records for each row execute function public.ep_guardia();
drop trigger if exists ep_guardia on public.org_items;
create trigger ep_guardia before insert on public.org_items for each row execute function public.ep_guardia();
drop trigger if exists ep_guardia on public.devices;
create trigger ep_guardia before insert on public.devices for each row execute function public.ep_guardia();

-- Sedes: una en el piloto y en Esencial, cinco en Empresa. Las que ya había se conservan
create or replace function public.ep_guardia_sedes() returns trigger language plpgsql security definer set search_path to '' as $$
declare o public.orgs; n int; v_antes int := 0; v_max int;
begin
  select * into o from public.orgs where id = new.org_id;
  n := case when jsonb_typeof(new.data->'sedes') = 'array' then jsonb_array_length(new.data->'sedes') else 0 end;
  select case when jsonb_typeof(s.data->'sedes') = 'array' then jsonb_array_length(s.data->'sedes') else 0 end into v_antes
    from public.org_settings s where s.org_id = new.org_id;
  v_max := case when not public.ep_empresa(o) then 1 when o.plan = 'empresa' then 5 else 1000 end;
  if n > v_max and n > coalesce(v_antes, 0) then
    raise exception 'Vuestro plan no incluye más sedes' using errcode = 'PT402'; end if;
  return new;
end $$;
drop trigger if exists ep_guardia_sedes on public.org_settings;
create trigger ep_guardia_sedes before insert or update on public.org_settings for each row execute function public.ep_guardia_sedes();

-- ---------- Crear la organización ----------
-- La versión de antes no pedía nada: se quita para que nadie la llame
drop function if exists public.ep_create_org(text, text, text, text, text[], text[], numeric, text);
create or replace function public.ep_create_org(p_name text, p_kind text, p_group_label text, p_group_plural text, p_groups text[], p_zones text[],
  p_goal numeric default 60, p_authors text default '', p_alta jsonb default null) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare v_uid uuid := public.ep_real_user(); o public.orgs; v_code text; v_mail text; v_ok timestamptz; v_nif text; v_tel text; v_nom text; v_clave text; v_paga boolean;
begin
  if v_uid is null then raise exception 'Inicia sesión como responsable para crear una organización' using errcode = '42501'; end if;
  select u.email, u.email_confirmed_at into v_mail, v_ok from auth.users u where u.id = v_uid;
  if v_ok is null or coalesce(v_mail, '') = '' then raise exception 'Confirma antes tu correo con el enlace que te enviamos' using errcode = '42501'; end if;
  if p_alta is null or jsonb_typeof(p_alta) <> 'object' then
    raise exception 'Faltan los datos de la empresa. Recarga la página para tener la última versión' using errcode = '22023'; end if;
  v_nif := public.ep_nif(p_alta->>'nif'); v_tel := public.ep_tel(p_alta->>'tel');
  v_nom := left(btrim(regexp_replace(coalesce(p_alta->>'nom', ''), '\s+', ' ', 'g')), 80);
  if char_length(btrim(coalesce(p_name, ''))) < 2 then raise exception 'Escribe el nombre de la empresa' using errcode = '22023'; end if;
  if v_nif is null then raise exception 'Ese NIF no es válido: revisa las cifras y la letra' using errcode = '22023'; end if;
  if v_tel is null then raise exception 'Ese teléfono no es válido' using errcode = '22023'; end if;
  if v_nom !~ '^\S{2,}.* \S{2,}' then raise exception 'Escribe tu nombre y apellidos' using errcode = '22023'; end if;
  if p_alta->>'ok' is distinct from 'true' then raise exception 'Hay que aceptar las condiciones y la privacidad' using errcode = '22023'; end if;
  if public.ep_correo_temporal(v_mail) then raise exception 'Ese correo es de usar y tirar: crea la cuenta con el de la empresa' using errcode = '22023'; end if;

  -- de una en una: dos altas a la vez con el mismo NIF no pueden pasar las dos
  perform pg_advisory_xact_lock(54, 1);
  delete from public.pilots p where p.created_at < now() - interval '3 years'
    and not exists (select 1 from public.orgs x where x.id = p.org_id and public.ep_pagado(x));
  v_clave := public.ep_correo_clave(v_mail);
  -- quien ya paga un plan (una consultora, un grupo) puede llevar más empresas, cada una con su NIF
  v_paga := exists (select 1 from public.org_admins a join public.orgs x on x.id = a.org_id where a.user_id = v_uid and public.ep_pagado(x));
  if exists (select 1 from public.pilots where nif = v_nif)
     or (not v_paga and exists (select 1 from public.pilots where user_id = v_uid or email_key = v_clave or tel_key = v_tel)) then
    raise exception 'Con estos datos ya se ha pedido un piloto. Entra con la cuenta que lo creó o escríbenos a ecopunto.work@gmail.com' using errcode = 'PT409'; end if;
  if (select count(*) from public.org_admins where user_id = v_uid) >= 10 then
    raise exception 'Límite de 10 organizaciones por cuenta' using errcode = '54000'; end if;

  loop
    v_code := public.ep_new_code(8);
    exit when not exists (select 1 from public.orgs where code = v_code);
  end loop;
  insert into public.orgs (code, admin_code, name, kind, group_label, group_plural, groups, zones, goal, authors)
  values (v_code, public.ep_new_code(12), btrim(p_name), coalesce(p_kind, 'empresa'),
          btrim(p_group_label), btrim(p_group_plural),
          public.ep_clean_list(p_groups), public.ep_clean_list(p_zones),
          coalesce(p_goal, 60), coalesce(btrim(p_authors), ''))
  returning * into o;
  insert into public.org_admins (org_id, user_id) values (o.id, v_uid);
  insert into public.pilots (nif, email_key, tel_key, company, person, email, user_id, org_id)
  values (v_nif, v_clave, v_tel, o.name, v_nom, v_mail, v_uid, o.id);
  perform public.ep_log(o.id, 'organizacion_creada', jsonb_build_object('nombre', o.name));
  -- llega por correo, como las peticiones de la web
  insert into public.demo_requests (data) values (jsonb_build_object('name', v_nom, 'org', o.name, 'email', v_mail, 'size', '', 'sites', '',
    'msg', '[Piloto nuevo] NIF ' || v_nif || '. Teléfono ' || v_tel || '. Código ' || o.code || '.'));
  return public.ep_org_json(o);
end $$;

create or replace function public.ep_pilot_libera(p_nif text) returns int language plpgsql security definer set search_path to '' as $$
declare n int; begin delete from public.pilots where nif = public.ep_nif(p_nif); get diagnostics n = row_count; return n; end $$;

-- Pedir un plan desde la app: 15 días más, una vez cada seis meses
create or replace function public.ep_plan_pide(p_code text, p_plan text) returns timestamptz language plpgsql security definer set search_path to '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code); perform public.ep_need_admin(o);
  if p_plan not in ('esencial', 'empresa', 'corporativo') then raise exception 'Plan no válido' using errcode = '22023'; end if;
  if o.plan_asked_at is null or o.plan_asked_at < now() - interval '180 days' then
    update public.orgs set plan_asked_at = now() where id = o.id returning * into o;
    perform public.ep_log(o.id, 'plan_pedido', jsonb_build_object('plan', p_plan)); end if;
  return nullif(public.ep_cierre(o), 'infinity');
end $$;

-- ---------- Funciones que ya estaban ----------
create or replace function public.ep_access(p_code text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare o public.orgs; v_uid uuid := public.ep_real_user(); v_paga boolean;
begin
  o := public.ep_org_by_code(p_code);
  if v_uid is not null and not public.ep_is_admin(o.id) then
    insert into public.org_members (org_id, user_id) values (o.id, v_uid)
    on conflict (org_id, user_id) do update set last_seen = now()
      where public.org_members.last_seen < now() - interval '1 hour';
  end if;
  v_paga := public.ep_pagado(o);
  return jsonb_build_object(
    'role', public.ep_role(o),
    'account', v_uid is not null,
    'plan', o.plan, 'plan_status', case when o.plan <> 'piloto' and not v_paga then 'canceled' else o.plan_status end,
    'plan_since', o.plan_since, 'plan_until', o.plan_until,
    'abierto', now() < public.ep_cierre(o), 'cierre', nullif(public.ep_cierre(o), 'infinity'),
    'pil_ini', o.pilot_start, 'pedido', o.plan_asked_at,
    'perms', o.perms);
end $$;

create or replace function public.ep_admin_rotate(p_code text, p_which text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare o public.orgs; v_code text;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if p_which = 'code' then
    loop
      v_code := public.ep_new_code(8);
      exit when not exists (select 1 from public.orgs where code = v_code);
    end loop;
    update public.orgs set code = v_code where id = o.id returning * into o;
    perform public.ep_log(o.id, 'codigo_cambiado', '{}'::jsonb);
  elsif p_which = 'admin' then
    update public.orgs set admin_code = public.ep_new_code(12) where id = o.id returning * into o;
    perform public.ep_log(o.id, 'codigo_responsable_cambiado', '{}'::jsonb);
  else
    raise exception 'Opción no válida' using errcode = '22023';
  end if;
  return public.ep_org_json(o);
end $$;

create or replace function public.ep_admin_overview(p_code text) returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if not public.ep_empresa(o) then raise exception 'El panel de administración se activa con el plan Empresa' using errcode = 'PT402'; end if;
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

create or replace function public.ep_audit(p_code text, p_limit integer default 500)
returns table(ts timestamptz, actor_email text, action text, detail jsonb) language plpgsql stable security definer set search_path to '' as $$
declare o public.orgs;
begin
  o := public.ep_org_by_code(p_code);
  perform public.ep_need_admin(o);
  if not public.ep_empresa(o) then raise exception 'El historial de cambios se activa con el plan Empresa' using errcode = 'PT402'; end if;
  return query select a.ts, a.actor_email, a.action, a.detail from public.audit a
    where a.org_id = o.id order by a.ts desc limit least(greatest(coalesce(p_limit, 500), 1), 20000);
end $$;

-- El formulario de la web: tres al día por correo y diez por conexión, para que nadie llene el buzón ni agote los correos
create or replace function public.ep_demo_request(p_data jsonb) returns void language plpgsql security definer set search_path to '' as $$
declare d jsonb;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'Datos no válidos'; end if;
  if coalesce(p_data->>'email','') !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then raise exception 'Email no válido'; end if;
  if (select count(*) from public.demo_requests where created_at > now() - interval '1 day') > 200
     or not public.ep_freno('dm:' || public.ep_correo_clave(left(p_data->>'email', 120)), 3, interval '1 day')
     or not public.ep_freno('do:' || nullif(public.ep_origen(), ''), 10, interval '1 day') then
    raise exception 'Demasiadas solicitudes, prueba más tarde' using errcode = 'PT429';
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

-- ---------- Quién puede llamar a qué ----------
-- Supabase deja llamar a cualquier función nueva sin cuenta: aquí se cierra una a una
revoke execute on function public.ep_nif(text), public.ep_correo_clave(text), public.ep_correo_temporal(text), public.ep_tel(text),
  public.ep_freno(text, int, interval), public.ep_origen(), public.ep_pagado(public.orgs), public.ep_cierre(public.orgs), public.ep_empresa(public.orgs),
  public.ep_guardia(), public.ep_guardia_sedes(), public.ep_pilot_libera(text), public.ep_plan_pide(text, text),
  public.ep_create_org(text, text, text, text, text[], text[], numeric, text, jsonb) from public, anon, authenticated;
grant execute on function public.ep_plan_pide(text, text), public.ep_create_org(text, text, text, text, text[], text[], numeric, text, jsonb) to authenticated;
