-- SEC-02 / SEC-03: bound user-controlled columns and restrict Web Push endpoints.
-- Keep the endpoint pattern in sync with src/lib/server/push-endpoint.ts.

-- 1. Push endpoints may only target browser push services (prevents SSRF from the hourly cron).
--    Rows pointing anywhere else can never receive a notification, so they are removed first.
delete from public.push_subscriptions
where char_length(endpoint) > 1024
   or endpoint !~* '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9-]+(\.[a-z0-9-]+)*\.push\.services\.mozilla\.com|[a-z0-9-]+(\.[a-z0-9-]+)*\.notify\.windows\.com)/'
   or char_length(p256dh) > 128
   or char_length(auth) > 64;

alter table public.push_subscriptions drop constraint if exists push_subscriptions_endpoint_allowed;
alter table public.push_subscriptions add constraint push_subscriptions_endpoint_allowed check (
  char_length(endpoint) <= 1024
  and endpoint ~* '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9-]+(\.[a-z0-9-]+)*\.push\.services\.mozilla\.com|[a-z0-9-]+(\.[a-z0-9-]+)*\.notify\.windows\.com)/'
);

alter table public.push_subscriptions drop constraint if exists push_subscriptions_field_lengths;
alter table public.push_subscriptions add constraint push_subscriptions_field_lengths check (
  char_length(p256dh) <= 128
  and char_length(auth) <= 64
  and char_length(reminder_time) <= 8
  and char_length(timezone) <= 64
  and (device_label is null or char_length(device_label) <= 100)
) not valid;

-- 2. Size caps for synced state (matches the 5 MB backup limit) and stored writing answers.
--    NOT VALID: existing rows are left untouched, every new insert/update is checked.
alter table public.user_sync_state drop constraint if exists user_sync_state_size;
alter table public.user_sync_state add constraint user_sync_state_size
  check (octet_length(state_json::text) <= 5242880) not valid;

alter table public.writing_submissions drop constraint if exists writing_submissions_user_text_length;
alter table public.writing_submissions add constraint writing_submissions_user_text_length
  check (char_length(user_text) <= 5000) not valid;

-- 3. Cron RPCs: refuse to run while the stored shared secret is shorter than 32 characters.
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

  if v_expected is null or char_length(v_expected) < 32
     or p_cron_secret is null or p_cron_secret <> v_expected then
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

  if v_expected is null or char_length(v_expected) < 32
     or p_cron_secret is null or p_cron_secret <> v_expected then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  delete from public.push_subscriptions where id = p_sub_id;
end;
$$;

-- The cron uses the anon key; signed-in users have no reason to call these.
revoke execute on function public.get_due_push_reminders(text, text, date) from authenticated, public;
revoke execute on function public.delete_expired_push_subscription(text, uuid) from authenticated, public;
grant execute on function public.get_due_push_reminders(text, text, date) to anon;
grant execute on function public.delete_expired_push_subscription(text, uuid) to anon;
