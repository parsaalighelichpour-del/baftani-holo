-- Baftani Holo: card-to-card payment flow
-- Run once in Supabase Dashboard > SQL Editor.
alter table public.orders
  add column if not exists payment_status text not null default 'pending';

do $$
begin
  if not exists (select 1 from pg_constraint where conname='orders_payment_status_check') then
    alter table public.orders add constraint orders_payment_status_check
      check (payment_status in ('pending','submitted','verified','rejected'));
  end if;
end $$;

create table if not exists public.store_payment_settings (
  id boolean primary key default true check (id = true),
  card_number text not null default '',
  card_owner text not null default '',
  updated_at timestamptz not null default now(),
  constraint store_payment_card_number_check check (card_number = '' or card_number ~ '^[0-9]{16}$')
);
alter table public.store_payment_settings enable row level security;
grant select on public.store_payment_settings to anon, authenticated;
grant insert, update on public.store_payment_settings to authenticated;
drop policy if exists "Public can read store payment settings" on public.store_payment_settings;
create policy "Public can read store payment settings"
on public.store_payment_settings for select to anon, authenticated using (true);
drop policy if exists "Admins manage store payment settings" on public.store_payment_settings;
create policy "Admins manage store payment settings"
on public.store_payment_settings for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

insert into public.store_payment_settings(id,card_number,card_owner)
values(true,'','')
on conflict(id) do nothing;

create table if not exists public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  order_code text not null,
  phone text not null,
  reference text not null default '',
  receipt_image text,
  payment_status text not null default 'submitted' check (payment_status in ('pending','submitted','verified','rejected')),
  created_at timestamptz not null default now(),
  constraint payment_receipt_order_code_length check (length(trim(order_code)) between 4 and 80),
  constraint payment_receipt_phone_length check (length(trim(phone)) between 7 and 30),
  constraint payment_receipt_reference_or_image check (
    length(trim(reference)) between 4 and 80 or receipt_image is not null
  ),
  constraint payment_receipt_image_size check (
    receipt_image is null or length(receipt_image) <= 2100000
  )
);
alter table public.payment_receipts enable row level security;
grant insert on public.payment_receipts to anon, authenticated;
grant select, update on public.payment_receipts to authenticated;
drop policy if exists "Customers can submit payment receipts" on public.payment_receipts;
create policy "Customers can submit payment receipts"
on public.payment_receipts for insert to anon, authenticated
with check (
  length(trim(order_code)) between 4 and 80
  and length(trim(phone)) between 7 and 30
  and (length(trim(reference)) between 4 and 80 or receipt_image is not null)
  and (receipt_image is null or length(receipt_image) <= 2100000)
);
drop policy if exists "Admins can review payment receipts" on public.payment_receipts;
create policy "Admins can review payment receipts"
on public.payment_receipts for select to authenticated
using (public.is_store_admin());

drop policy if exists "Admins can update payment receipt status" on public.payment_receipts;
create policy "Admins can update payment receipt status"
on public.payment_receipts for update to authenticated
using (public.is_store_admin())
with check (public.is_store_admin());
