-- Baftani Holo 5.0: Web Push subscriptions
-- Apply this SQL in the Supabase SQL Editor for project hqeuajaaxdgbelnbebfg.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, endpoint)
);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon;
grant select, insert, update, delete on public.push_subscriptions to authenticated;
drop policy if exists "Customers manage their own push subscriptions" on public.push_subscriptions;
create policy "Customers manage their own push subscriptions"
on public.push_subscriptions for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
comment on table public.push_subscriptions is 'Private Web Push endpoints owned by each authenticated customer.';
