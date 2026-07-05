-- ═══════════════════════════════════════════════════════════════════════════════
-- SwiftGo — Full Database Setup
-- Paste this ENTIRE file into:
-- Supabase Dashboard → SQL Editor → New query → Run
-- URL: https://supabase.com/dashboard/project/duqsiaobbmmojwhtfdzh/sql/new
-- ═══════════════════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";

-- ── Tables ────────────────────────────────────────────────────────────────────

create table if not exists public.users (
  id text primary key,
  full_name text not null,
  email text not null unique,
  avatar_url text,
  phone text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  title text not null,
  address text not null,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.drivers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  avatar text,
  vehicle_type text not null,
  vehicle_number text not null,
  rating numeric(2, 1) not null default 5.0,
  status text not null default 'available' check (status in ('available', 'busy', 'offline')),
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  created_at timestamptz not null default now()
);

create table if not exists public.ride_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  pickup_address text not null,
  destination_address text not null,
  pickup_lat numeric(10, 7),
  pickup_lng numeric(10, 7),
  destination_lat numeric(10, 7),
  destination_lng numeric(10, 7),
  ride_type text not null,
  fare numeric(10, 2) not null,
  distance numeric(10, 2) not null,
  duration integer not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'driver_assigned', 'in_progress', 'completed', 'cancelled')),
  driver_id uuid references public.drivers(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image text,
  description text,
  rating numeric(2, 1) not null default 4.5,
  delivery_time text not null,
  category text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.food_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  image text,
  description text,
  price numeric(10, 2) not null,
  category text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete restrict,
  total numeric(10, 2) not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  payment_method text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  food_item_id uuid not null references public.food_items(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  subtotal numeric(10, 2) not null
);

create table if not exists public.wallet (
  id uuid primary key default gen_random_uuid(),
  user_id text not null unique references public.users(id) on delete cascade,
  balance numeric(10, 2) not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallet(id) on delete cascade,
  type text not null check (type in ('top_up', 'send', 'request', 'payment', 'refund')),
  amount numeric(10, 2) not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  title text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount numeric(5, 2) not null,
  expiry_date date not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  target_type text not null check (target_type in ('driver', 'restaurant', 'food_item', 'ride')),
  target_id text not null,
  rating integer not null check (rating between 1 and 5),
  review text,
  created_at timestamptz not null default now()
);

create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  name text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  subject text not null,
  description text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  icon text not null,
  sort_order integer not null default 0,
  active boolean not null default true
);

create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null,
  image text,
  kind text not null,
  active boolean not null default true
);

-- ── Indexes ───────────────────────────────────────────────────────────────────

create index if not exists addresses_user_id_idx on public.addresses(user_id);
create index if not exists ride_bookings_user_id_created_at_idx on public.ride_bookings(user_id, created_at desc);
create index if not exists restaurants_category_idx on public.restaurants(category);
create index if not exists food_items_restaurant_id_idx on public.food_items(restaurant_id);
create index if not exists orders_user_id_created_at_idx on public.orders(user_id, created_at desc);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists transactions_wallet_id_created_at_idx on public.transactions(wallet_id, created_at desc);
create index if not exists notifications_user_id_read_idx on public.notifications(user_id, read);

-- ── Triggers ──────────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at before update on public.users
for each row execute function public.set_updated_at();

drop trigger if exists wallet_set_updated_at on public.wallet;
create trigger wallet_set_updated_at before update on public.wallet
for each row execute function public.set_updated_at();

-- ── RLS ───────────────────────────────────────────────────────────────────────

alter table public.users enable row level security;
alter table public.addresses enable row level security;
alter table public.ride_bookings enable row level security;
alter table public.drivers enable row level security;
alter table public.restaurants enable row level security;
alter table public.food_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wallet enable row level security;
alter table public.transactions enable row level security;
alter table public.notifications enable row level security;
alter table public.promo_codes enable row level security;
alter table public.reviews enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.support_tickets enable row level security;
alter table public.services enable row level security;
alter table public.recommendations enable row level security;

-- Helper: get current user id from JWT sub claim
create or replace function public.current_app_user_id()
returns text language sql stable as $$
  select nullif(coalesce(auth.jwt() ->> 'sub', current_setting('request.jwt.claim.sub', true)), '');
$$;

-- Helper: check if current user is admin
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.users where id = public.current_app_user_id() and role = 'admin');
$$;

-- Public read policies
create policy "public read services"        on public.services        for select using (active = true);
create policy "public read recommendations" on public.recommendations for select using (active = true);
create policy "public read restaurants"     on public.restaurants     for select using (true);
create policy "public read food items"      on public.food_items      for select using (true);
create policy "public read promo codes"     on public.promo_codes     for select using (active = true and expiry_date >= current_date);
create policy "public read drivers"         on public.drivers         for select using (status = 'available');

-- User-scoped policies
create policy "users read own"   on public.users for select using (id = public.current_app_user_id() or public.is_admin());
create policy "users update own" on public.users for update using (id = public.current_app_user_id()) with check (id = public.current_app_user_id());
create policy "users insert own" on public.users for insert with check (true); -- service role handles inserts

create policy "addresses own all" on public.addresses for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "rides own all" on public.ride_bookings for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "orders own all" on public.orders for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "wallet own all" on public.wallet for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "notifications own all" on public.notifications for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "emergency contacts own all" on public.emergency_contacts for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "support tickets own all" on public.support_tickets for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "reviews own all" on public.reviews for all
  using (user_id = public.current_app_user_id() or public.is_admin())
  with check (user_id = public.current_app_user_id() or public.is_admin());

create policy "transactions own wallet" on public.transactions for all
using (
  public.is_admin() or
  exists (select 1 from public.wallet where wallet.id = transactions.wallet_id and wallet.user_id = public.current_app_user_id())
)
with check (
  public.is_admin() or
  exists (select 1 from public.wallet where wallet.id = transactions.wallet_id and wallet.user_id = public.current_app_user_id())
);

create policy "order items own order" on public.order_items for all
using (
  public.is_admin() or
  exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = public.current_app_user_id())
)
with check (
  public.is_admin() or
  exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = public.current_app_user_id())
);

-- Admin bypass policies
create policy "admin users all"       on public.users        for all using (public.is_admin()) with check (public.is_admin());
create policy "admin drivers all"     on public.drivers      for all using (public.is_admin()) with check (public.is_admin());
create policy "admin restaurants all" on public.restaurants  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin food all"        on public.food_items   for all using (public.is_admin()) with check (public.is_admin());
create policy "admin promos all"      on public.promo_codes  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin services all"    on public.services     for all using (public.is_admin()) with check (public.is_admin());
create policy "admin recs all"        on public.recommendations for all using (public.is_admin()) with check (public.is_admin());

-- ── Storage ───────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do nothing;

create policy "avatar public read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatar own upload"  on storage.objects for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = public.current_app_user_id());
create policy "avatar own update"  on storage.objects for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = public.current_app_user_id());

-- ── Seed Data ─────────────────────────────────────────────────────────────────

insert into public.services (label, icon, sort_order) values
  ('Ride',         'Car',              1),
  ('Food',         'ShoppingBag',      2),
  ('Delivery',     'Package',          3),
  ('Mart',         'Store',            4),
  ('Health',       'HeartPulse',       5),
  ('Wallet',       'Wallet',           6),
  ('EV Rental',    'Zap',              7),
  ('Business',     'BriefcaseBusiness',8)
on conflict do nothing;

insert into public.restaurants (name, description, rating, delivery_time, category) values
  ('The Urban Grill',  'Premium grilled plates and city bowls.',    4.8, '25 min', 'Free Delivery'),
  ('Sakura Sushi',     'Clean sushi sets, bowls, and quick bites.', 4.7, '30 min', 'Instant Food'),
  ('Green Garden',     'Fresh healthy meals for fast delivery.',    4.9, '18 min', 'Free Delivery')
on conflict do nothing;

-- Seed food items for each restaurant
do $$
declare
  grill_id  uuid;
  sushi_id  uuid;
  garden_id uuid;
begin
  select id into grill_id  from public.restaurants where name = 'The Urban Grill'  limit 1;
  select id into sushi_id  from public.restaurants where name = 'Sakura Sushi'     limit 1;
  select id into garden_id from public.restaurants where name = 'Green Garden'     limit 1;

  -- Urban Grill items
  insert into public.food_items (restaurant_id, name, description, price, category) values
    (grill_id, 'Ribeye Steak',      'Prime cut, grilled to perfection',       28.90, 'Mains'),
    (grill_id, 'Grilled Chicken',   'Herb-marinated chicken breast',          18.50, 'Mains'),
    (grill_id, 'French Fries',      'Crispy golden fries',                     6.50, 'Sides'),
    (grill_id, 'Caesar Salad',      'Romaine, croutons, parmesan dressing',    9.90, 'Sides'),
    (grill_id, 'Lemonade',          'Freshly squeezed',                        4.50, 'Drinks')
  on conflict do nothing;

  -- Sakura Sushi items
  insert into public.food_items (restaurant_id, name, description, price, category) values
    (sushi_id, 'Salmon Nigiri',     '2 pieces, fresh Atlantic salmon',        12.90, 'Sushi'),
    (sushi_id, 'Tuna Roll',         '8 pieces maki roll',                     14.50, 'Sushi'),
    (sushi_id, 'Dragon Roll',       'Shrimp tempura, avocado, cucumber',      16.90, 'Sushi'),
    (sushi_id, 'Miso Soup',         'Traditional dashi broth',                 3.50, 'Soup'),
    (sushi_id, 'Green Tea',         'Ceremonial grade matcha',                 4.00, 'Drinks')
  on conflict do nothing;

  -- Green Garden items
  insert into public.food_items (restaurant_id, name, description, price, category) values
    (garden_id, 'Healthy Salad Bowl', 'Mixed greens, quinoa, avocado, seeds', 13.90, 'Bowls'),
    (garden_id, 'Acai Bowl',          'Acai, granola, banana, honey',         11.50, 'Bowls'),
    (garden_id, 'Veggie Wrap',        'Grilled vegetables in a whole wheat wrap', 10.90, 'Wraps'),
    (garden_id, 'Fresh Juice',        'Cold-pressed orange, ginger, carrot',   6.50, 'Drinks'),
    (garden_id, 'Smoothie',           'Mango, banana, coconut milk',           7.90, 'Drinks')
  on conflict do nothing;
end $$;

insert into public.promo_codes (code, discount, expiry_date, active) values
  ('SWIFT50',    50.00, current_date + interval '90 days', true),
  ('FREEFOOD',   20.00, current_date + interval '30 days', true),
  ('NEWUSER',    15.00, current_date + interval '60 days', true)
on conflict (code) do nothing;

insert into public.recommendations (title, subtitle, image, kind) values
  ('Healthy food recommendation', 'Fresh bowls in 20 min',      '/assets/healthy-food.png', 'food'),
  ('Premium EV fleet',            'Silent rides, clean energy', '/assets/ev-fleet.png',     'mobility')
on conflict do nothing;

-- Seed some drivers
insert into public.drivers (full_name, vehicle_type, vehicle_number, rating, status) values
  ('James Wilson',  'Sedan',  'NYC-2847', 4.9, 'available'),
  ('Maria Santos',  'SUV',    'NYC-5531', 4.8, 'available'),
  ('David Kim',     'Bike',   'NYC-1102', 4.7, 'available'),
  ('Sarah Johnson', 'Sedan',  'NYC-3389', 4.9, 'busy'),
  ('Ahmed Hassan',  'SUV',    'NYC-6672', 4.6, 'offline')
on conflict do nothing;

-- ═══════════════════════════════════════════════════════════════════════════════
-- Done! All tables, RLS policies, and seed data are set up.
-- Next: Go to Settings → API Keys → copy the service_role key
-- and paste it in your .env.local as SUPABASE_SERVICE_ROLE_KEY
-- ═══════════════════════════════════════════════════════════════════════════════
