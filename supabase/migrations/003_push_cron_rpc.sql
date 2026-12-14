-- Secure server-only RPC for Vercel hourly Web Push study reminder schedule
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.cron_secrets (
  name text primary key,
  secret_value text not null,
  updated_at timestamptz not null default now()
);

revoke all on table private.cron_secrets from public, anon, authenticated;

create or replace function public.get_due_push_reminders(
  p_cron_secret text,
  p_hour text,
  p_today date
)
returns table (
  sub_id uuid,
  endpoint text,
  p256dh text,
  auth text,
  current_day int,
  streak_count int
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected text;
begin
  select s.secret_value into v_expected
  from private.cron_secrets s
  where s.name = 'push_cron_secret';

  if v_expected is null or p_cron_secret is null or p_cron_secret <> v_expected then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  return query
  select
    ps.id as sub_id,
    ps.endpoint,
    ps.p256dh,
    ps.auth,
    coalesce(pr.current_day, 1) as current_day,
    coalesce(pr.streak_count, 0) as streak_count
  from public.push_subscriptions ps
  left join public.profiles pr on pr.id = ps.user_id
  where ps.enabled = true
    and ps.reminder_time like (p_hour || ':%')
    and (pr.last_study_date is null or pr.last_study_date <> p_today);
end;
$$;

create or replace function public.delete_expired_push_subscription(
  p_cron_secret text,
  p_sub_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected text;
begin
  select s.secret_value into v_expected
  from private.cron_secrets s
  where s.name = 'push_cron_secret';

  if v_expected is null or p_cron_secret is null or p_cron_secret <> v_expected then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  delete from public.push_subscriptions where id = p_sub_id;
end;
$$;

grant execute on function public.get_due_push_reminders(text, text, date) to anon, authenticated;
grant execute on function public.delete_expired_push_subscription(text, uuid) to anon, authenticated;
