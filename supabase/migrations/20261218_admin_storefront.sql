-- D.H-maker: admin access, editable categories and dynamic homepage banners.
alter table public.products add column if not exists subcategory text;
create index if not exists products_subcategory_idx on public.products (subcategory);
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$;

grant select on public.admin_users to anon, authenticated;
grant execute on function public.is_store_admin() to anon, authenticated;

create table if not exists public.store_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.store_subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.store_categories(id) on delete cascade,
  name text not null,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique(category_id, name)
);

create table if not exists public.store_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text not null,
  button_label text not null default 'Découvrir',
  target_type text not null default 'catalogue'
    check (target_type in ('catalogue', 'category', 'product', 'url')),
  target_id text,
  target_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

insert into public.store_categories (name, slug, image_url, sort_order) values
('Home & Household', 'home-household', 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=85', 1),
('Hotels & Restaurants', 'hotels-restaurants', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=85', 2),
('Motorcycles & Bicycles', 'motorcycles-bicycles', 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=85', 3),
('Cars & Automotive', 'cars-automotive', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=85', 4),
('Garden & Decoration', 'garden-decoration', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=85', 5),
('Heating & Plumbing', 'heating-plumbing', 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=85', 6),
('Refrigeration & Air Conditioning', 'refrigeration-air-conditioning', 'https://images.unsplash.com/photo-1631545806609-c2f4b8c3b3d6?auto=format&fit=crop&w=600&q=85', 7),
('Cleaning & Laundry', 'cleaning-laundry', 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=600&q=85', 8)
on conflict (slug) do update set
  name = excluded.name,
  image_url = coalesce(public.store_categories.image_url, excluded.image_url);

with seed(category_slug, name, image_url, sort_order) as (
  values
  ('home-household','Home Organization','https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=400&q=80',1),
  ('home-household','Kitchen Accessories','https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=400&q=80',2),
  ('home-household','Bathroom Accessories','https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80',3),
  ('home-household','Lighting & Electrical','https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80',4),
  ('home-household','Furniture & Storage','https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=400&q=80',5),
  ('hotels-restaurants','Hotel Equipment','https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80',1),
  ('hotels-restaurants','Restaurant Furniture','https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80',2),
  ('hotels-restaurants','Coffee & Espresso Machines','https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80',3),
  ('hotels-restaurants','Commercial Kitchens','https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=400&q=80',4),
  ('motorcycles-bicycles','Cruiser Motorcycles','https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=400&q=80',1),
  ('motorcycles-bicycles','Scooters','https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=400&q=80',2),
  ('motorcycles-bicycles','Electric Bicycles','https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=400&q=80',3),
  ('motorcycles-bicycles','Mountain Bikes','https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=80',4),
  ('cars-automotive','Car Care & Accessories','https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=400&q=80',1),
  ('cars-automotive','Interior Accessories','https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=80',2),
  ('cars-automotive','Exterior Accessories','https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80',3),
  ('cars-automotive','Tools & Maintenance','https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=400&q=80',4),
  ('garden-decoration','Outdoor Furniture','https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=400&q=80',1),
  ('garden-decoration','Planters & Pots','https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80',2),
  ('garden-decoration','Garden Lighting','https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80',3),
  ('garden-decoration','Interior Decor','https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=400&q=80',4),
  ('heating-plumbing','Boilers & Water Heaters','https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=400&q=80',1),
  ('heating-plumbing','Showers & Faucets','https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80',2),
  ('heating-plumbing','Pipes & Fittings','https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80',3),
  ('heating-plumbing','Radiators','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80',4),
  ('refrigeration-air-conditioning','Split AC Units','https://images.unsplash.com/photo-1631545806609-c2f4b8c3b3d6?auto=format&fit=crop&w=400&q=80',1),
  ('refrigeration-air-conditioning','Commercial Fridges','https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=400&q=80',2),
  ('refrigeration-air-conditioning','Cold Rooms','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',3),
  ('refrigeration-air-conditioning','Ventilation Systems','https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=400&q=80',4),
  ('cleaning-laundry','Washing Machines','https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=400&q=80',1),
  ('cleaning-laundry','Dryers','https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=400&q=80',2),
  ('cleaning-laundry','Vacuum Cleaners','https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=400&q=80',3),
  ('cleaning-laundry','Cleaning Equipment','https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=400&q=80',4)
)
insert into public.store_subcategories (category_id, name, image_url, sort_order)
select c.id, s.name, s.image_url, s.sort_order
from seed s
join public.store_categories c on c.slug = s.category_slug
on conflict (category_id, name) do nothing;

alter table public.admin_users enable row level security;
alter table public.store_categories enable row level security;
alter table public.store_subcategories enable row level security;
alter table public.store_banners enable row level security;

create policy "Admins can read own admin record"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

create policy "Public can read active categories"
on public.store_categories for select to anon, authenticated
using (active = true or public.is_store_admin());

create policy "Admins manage categories"
on public.store_categories for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public can read subcategories"
on public.store_subcategories for select to anon, authenticated
using (
  exists (
    select 1 from public.store_categories c
    where c.id = category_id and (c.active = true or public.is_store_admin())
  )
);

create policy "Admins manage subcategories"
on public.store_subcategories for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public can read active banners"
on public.store_banners for select to anon, authenticated
using (
  active = true
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at >= now())
);

create policy "Admins manage banners"
on public.store_banners for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

-- Replace the old broad authenticated write policies: only admins may manage products.
drop policy if exists "Authenticated users can insert products" on public.products;
drop policy if exists "Authenticated users can update products" on public.products;
alter table public.products enable row level security;
alter table public.products drop constraint if exists products_category_check;

create policy "Admins manage products"
on public.products for all to authenticated
using (public.is_store_admin()) with check (public.is_store_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-media', 'store-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true;

create policy "Public can view store media"
on storage.objects for select to anon, authenticated
using (bucket_id = 'store-media');

create policy "Admins can upload store media"
on storage.objects for insert to authenticated
with check (bucket_id = 'store-media' and public.is_store_admin());

create policy "Admins can update store media"
on storage.objects for update to authenticated
using (bucket_id = 'store-media' and public.is_store_admin())
with check (bucket_id = 'store-media' and public.is_store_admin());

create policy "Admins can delete store media"
on storage.objects for delete to authenticated
using (bucket_id = 'store-media' and public.is_store_admin());

-- Create the first admin account in Supabase Authentication, then run:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
