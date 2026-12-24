-- EcoPunto v54.2 · Seguridad. Se puede ejecutar varias veces. Antes: v54_acceso.sql.
-- El código de la organización está en un cartel a la vista de cualquiera: con él solo se anota y se avisa, y con freno.
--   1. Ver y cambiar el inventario (números de serie, personas) y cambiar el mapa piden una cuenta, aunque el permiso sea «todos».
--   2. Sin cuenta: 150 recogidas y 20 avisos por hora y conexión, y nada con fecha de hace más de 60 días.
--   3. Lo que se cree a partir de ahora en la base de datos nace cerrado: hay que abrirlo a propósito.
CREATE OR REPLACE FUNCTION public.ep_add(p_code text, p_client_id text, p_ts timestamp with time zone, p_grp text, p_zona text, p_tipo text, p_kg numeric, p_reuse boolean, p_est boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  -- v54.2 · quien solo tiene el código (cualquiera que vea el QR) no puede ni llenar la hora de los demás ni escribir en el pasado
  if public.ep_real_user() is null then
    if p_ts < now() - interval '60 days' then
      raise exception 'Para anotar algo de hace más de 60 días hay que entrar con una cuenta' using errcode = '42501'; end if;
    if not public.ep_freno('ad:' || o.id::text || nullif(public.ep_origen(), ''), 150, interval '1 hour') then
      raise exception 'Demasiados registros en la última hora' using errcode = '54000'; end if;
  end if;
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
end $function$
;

CREATE OR REPLACE FUNCTION public.ep_inc_add(p_code text, p_client_id text, p_kind text, p_tipo text, p_bin text, p_zona text, p_note text DEFAULT ''::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare o public.orgs; v_id uuid; v_recent int;
begin
  o := public.ep_org_by_code(p_code);
  if p_kind not in ('lleno','roto','mal','otro') then raise exception 'Tipo de aviso no válido' using errcode = '22023'; end if;
  if public.ep_real_user() is null and not public.ep_freno('in:' || o.id::text || nullif(public.ep_origen(), ''), 20, interval '1 hour') then
    raise exception 'Demasiados avisos en la última hora' using errcode = '54000'; end if;
  select count(*) into v_recent from public.incidents where org_id = o.id and ts > now() - interval '1 hour';
  if v_recent >= 60 then raise exception 'Demasiados avisos en la última hora' using errcode = '54000'; end if;
  insert into public.incidents (org_id, client_id, kind, tipo, bin, zona, note, created_by)
  values (o.id, left(coalesce(p_client_id, ''), 40), p_kind, left(coalesce(p_tipo, ''), 30), left(coalesce(p_bin, ''), 80),
          left(coalesce(p_zona, ''), 80), left(coalesce(p_note, ''), 200), public.ep_real_user())
  on conflict (org_id, client_id) do nothing
  returning id into v_id;
  if v_id is null then select i.id into v_id from public.incidents i where i.org_id = o.id and i.client_id = p_client_id; end if;
  return v_id;
end $function$
;

CREATE OR REPLACE FUNCTION public.ep_inv_ok(o orgs)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select public.ep_real_user() is not null and (coalesce(o.perms->>'inventario', 'todos') <> 'responsables' or public.ep_is_admin(o.id))
$function$
;

CREATE OR REPLACE FUNCTION public.ep_map_put(p_code text, p_data jsonb, p_ver text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare o public.orgs; m public.maps; v text; n int;
begin
  o := public.ep_org_by_code(p_code);
  if coalesce(o.perms->>'mapa', 'todos') = 'responsables' and not public.ep_is_admin(o.id) then
    raise exception 'En esta organización solo los responsables cambian el mapa' using errcode = '42501';
  end if;
  if public.ep_real_user() is null then raise exception 'Para cambiar el mapa hay que entrar con una cuenta' using errcode = '42501'; end if;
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
end $function$;

-- Quién llama a cada una, igual que antes
revoke all on function public.ep_inv_ok(public.orgs) from public, anon, authenticated;

alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
create index if not exists frenos_at on public.frenos (at);
