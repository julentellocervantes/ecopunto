-- EcoPunto v14 · Aviso por correo de cada petición de la web.
-- Requiere v8_empresas.sql (tabla demo_requests) y la función supabase/functions/aviso-peticion desplegada.
-- Se puede ejecutar varias veces.
--
-- Cuando entra una petición, la base de datos llama (sin esperar respuesta) a la función aviso-peticion,
-- que busca las pendientes, manda un correo por cada una y las marca con avisado_at.

create extension if not exists pg_net with schema extensions;

alter table public.demo_requests add column if not exists avisado_at timestamptz;

create or replace function public.ep_demo_aviso() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://dzznmsfskcuzsteofvnj.supabase.co/functions/v1/aviso-peticion',
    body := '{}'::jsonb,
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 10000);
  return null;
exception when others then
  -- Un fallo del aviso nunca impide guardar la petición: queda pendiente y sale con la siguiente.
  return null;
end $$;
revoke all on function public.ep_demo_aviso() from public, anon, authenticated;

drop trigger if exists demo_aviso on public.demo_requests;
create trigger demo_aviso after insert on public.demo_requests
  for each statement execute function public.ep_demo_aviso();
