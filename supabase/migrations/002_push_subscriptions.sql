-- Push Subscriptions table for PWA Web Push study reminders
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  reminder_time text not null default '20:00',
  timezone text not null default 'Asia/Ho_Chi_Minh',
  enabled boolean not null default true,
  device_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

create index if not exists idx_push_subs_user on public.push_subscriptions(user_id);
create index if not exists idx_push_subs_enabled_time on public.push_subscriptions(enabled, reminder_time);

alter table public.push_subscriptions enable row level security;

create policy "Push subs select own" on public.push_subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Push subs insert own" on public.push_subscriptions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Push subs update own" on public.push_subscriptions
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Push subs delete own" on public.push_subscriptions
  for delete to authenticated using ((select auth.uid()) = user_id);
