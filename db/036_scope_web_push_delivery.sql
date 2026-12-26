-- SCOPE background Web Push delivery.
-- The private VAPID key is stored in Supabase Vault, never in source control.
create or replace function public.scope_get_web_push_vapid_private_key()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_secret text;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  select decrypted_secret into v_secret
    from vault.decrypted_secrets
   where name = 'scope_web_push_vapid_private_key';
  return v_secret;
end;
$$;

revoke all on function public.scope_get_web_push_vapid_private_key() from public, anon, authenticated;
grant execute on function public.scope_get_web_push_vapid_private_key() to service_role;

create or replace function public.scope_dispatch_web_push()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  webhook_secret text;
begin
  select decrypted_secret
    into webhook_secret
    from vault.decrypted_secrets
   where name = 'scope_push_webhook_secret';

  if webhook_secret is null then
    raise warning 'SCOPE web push webhook secret is not configured in Vault';
    return new;
  end if;

  perform net.http_post(
    url := 'https://ngkuopgaikdbcaooqotq.supabase.co/functions/v1/scope-web-push',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-scope-webhook-secret', webhook_secret
    ),
    body := jsonb_build_object(
      'type', tg_op,
      'table', tg_table_name,
      'schema', tg_table_schema,
      'record', to_jsonb(new),
      'old_record', null
    ),
    timeout_milliseconds := 10000
  );

  return new;
end;
$$;

drop trigger if exists scope_notifications_web_push_dispatch on public.notifications;
create trigger scope_notifications_web_push_dispatch
after insert on public.notifications
for each row execute function public.scope_dispatch_web_push();
