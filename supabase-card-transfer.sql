-- Baftani Holo: card-to-card payment flow
-- Run once in Supabase Dashboard > SQL Editor.
alter table public.orders
  add column if not exists payment_status text not null default 'pending',
  add column if not exists payment_reference text;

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

create or replace function public.submit_store_payment_receipt(
  p_order_code text, p_phone text, p_reference text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare updated_id text;
begin
  if length(trim(coalesce(p_reference,''))) < 4 or length(trim(p_reference)) > 80 then
    raise exception 'شماره پیگیری رسید معتبر نیست.';
  end if;
  update public.orders
     set payment_reference = trim(p_reference),
         payment_status = 'submitted',
         updated_at = now()
   where order_code = trim(p_order_code)
     and regexp_replace(phone, '[^0-9]', '', 'g') = regexp_replace(trim(p_phone), '[^0-9]', '', 'g')
   returning id into updated_id;
  if updated_id is null then
    raise exception 'سفارش با این شماره و کد پیدا نشد.';
  end if;
  return jsonb_build_object('submitted', true);
end;
$$;
revoke all on function public.submit_store_payment_receipt(text,text,text) from public, authenticated;
grant execute on function public.submit_store_payment_receipt(text,text,text) to anon;

-- admin_list_store_orders should return SETOF public.orders (or a row type
-- containing these columns) so the new payment fields appear in the admin UI.

create or replace function public.admin_list_payment_receipts()
returns table (
  id text, order_code text, customer_name text, name text, phone text,
  payment_reference text, payment_status text, total numeric, created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_store_admin() then
    raise exception 'دسترسی مدیر لازم است.';
  end if;
  return query
    select o.id::text, o.order_code::text, o.name::text, o.name::text,
           o.phone::text, o.payment_reference::text, o.payment_status::text,
           o.total::numeric, o.created_at
      from public.orders o
     where o.payment_status <> 'pending'
     order by o.created_at desc
     limit 200;
end;
$$;
revoke all on function public.admin_list_payment_receipts() from public, anon;
grant execute on function public.admin_list_payment_receipts() to authenticated;
