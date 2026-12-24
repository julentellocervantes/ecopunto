-- EcoPunto v54.4 · Entrar en el equipo lo acepta un responsable. Se puede ejecutar varias veces. Antes: v54_seguridad.sql.
-- El código está en un cartel a la vista de cualquiera y crear una cuenta es gratis: las dos cosas juntas no pueden abrir
-- el inventario, las entregas al gestor ni el mapa. Quien entra por primera vez queda «pendiente» y, mientras tanto, puede
-- lo mismo que quien solo tiene el código. Quien ya estaba en el equipo sigue igual.
alter table public.org_members drop constraint if exists org_members_role_check;
alter table public.org_members add constraint org_members_role_check check (role in ('empleado','direccion','pendiente'));

-- Papel de quien llama: null si no tiene cuenta, si no es del equipo o si aún no lo han aceptado
create or replace function public.ep_role(o public.orgs) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when public.ep_real_user() is null then null
    when public.ep_is_admin(o.id) then 'responsable'
    else (select m.role from public.org_members m where m.org_id = o.id and m.user_id = public.ep_real_user() and m.role <> 'pendiente')
  end
$$;

create or replace function public.ep_inv_ok(o public.orgs) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.ep_role(o) is not null and (coalesce(o.perms->>'inventario', 'todos') <> 'responsables' or public.ep_is_admin(o.id))
$$;

create or replace function public.ep_access(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare o public.orgs; v_uid uuid := public.ep_real_user(); v_paga boolean; v_jefe boolean;
begin
  o := public.ep_org_by_code(p_code);
  v_jefe := public.ep_is_admin(o.id);
  if v_uid is not null and not v_jefe then
    update public.org_members set last_seen = now()
     where org_id = o.id and user_id = v_uid and last_seen < now() - interval '1 hour';
    -- con 100 esperando no entran más: nadie puede llenar la lista
    if not exists (select 1 from public.org_members where org_id = o.id and user_id = v_uid)
       and (select count(*) from public.org_members where org_id = o.id and role = 'pendiente') < 100 then
      insert into public.org_members (org_id, user_id, role) values (o.id, v_uid, 'pendiente') on conflict do nothing;
    end if;
  end if;
  v_paga := public.ep_pagado(o);
  return jsonb_build_object(
    'role', public.ep_role(o),
    'account', v_uid is not null,
    'pendiente', v_uid is not null and public.ep_role(o) is null,
    'esperan', case when v_jefe then (select count(*) from public.org_members where org_id = o.id and role = 'pendiente') end,
    'plan', o.plan, 'plan_status', case when o.plan <> 'piloto' and not v_paga then 'canceled' else o.plan_status end,
    'plan_since', o.plan_since, 'plan_until', o.plan_until,
    'abierto', now() < public.ep_cierre(o), 'cierre', nullif(public.ep_cierre(o), 'infinity'),
    'pil_ini', o.pilot_start, 'pedido', o.plan_asked_at,
    'perms', o.perms);
end $$;

-- Las funciones largas se editan en su sitio: solo cambia quién cuenta como «del equipo»
do $$
declare f regprocedure; d text; n text;
begin
  f := 'public.ep_map_put(text,jsonb,text)'; d := pg_get_functiondef(f);
  n := replace(d, 'if public.ep_real_user() is null then raise exception ''Para cambiar el mapa hay que entrar con una cuenta''',
                  'if public.ep_role(o) is null then raise exception ''Para cambiar el mapa hay que entrar con una cuenta del equipo''');
  if n = d and position('cuenta del equipo' in d) = 0 then raise exception 'ep_map_put no es la que se esperaba'; end if; execute n;
  f := 'public.ep_add(text,text,timestamptz,text,text,text,numeric,boolean,boolean)'; d := pg_get_functiondef(f);
  n := replace(replace(d, 'v_perm = ''cuenta'' and public.ep_real_user() is null', 'v_perm = ''cuenta'' and public.ep_role(o) is null'),
                  'if public.ep_real_user() is null then', 'if public.ep_role(o) is null then');
  if n = d and position('ep_role(o) is null' in d) = 0 then raise exception 'ep_add no es la que se esperaba'; end if; execute n;
  f := 'public.ep_inc_add(text,text,text,text,text,text,text)'; d := pg_get_functiondef(f);
  n := replace(d, 'if public.ep_real_user() is null and not public.ep_freno', 'if public.ep_role(o) is null and not public.ep_freno');
  if n = d and position('ep_role(o) is null' in d) = 0 then raise exception 'ep_inc_add no es la que se esperaba'; end if; execute n;
end $$;
