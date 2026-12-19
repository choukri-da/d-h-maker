-- Run this migration in the Supabase SQL editor to enable subcategory filtering.
alter table public.products
add column if not exists subcategory text;

create index if not exists products_subcategory_idx
on public.products (subcategory);
