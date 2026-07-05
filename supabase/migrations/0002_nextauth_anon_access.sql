-- ─────────────────────────────────────────────────────────────────────────────
-- Migration: Allow anon key to upsert users and wallets
-- This is needed when the app server uses the publishable/anon key instead of
-- the service role key (e.g., during development before service role is set).
-- ─────────────────────────────────────────────────────────────────────────────

-- Allow anon to insert/upsert into users (needed for NextAuth sign-in callback)
drop policy if exists "anon upsert users" on public.users;
create policy "anon upsert users" on public.users
  for insert with check (true);

-- Allow anon to insert wallet rows
drop policy if exists "anon upsert wallet" on public.wallet;
create policy "anon upsert wallet" on public.wallet
  for insert with check (true);

-- Allow anon to read all public data needed for the app
drop policy if exists "anon read restaurants" on public.restaurants;
create policy "anon read restaurants" on public.restaurants
  for select using (true);

drop policy if exists "anon read food items" on public.food_items;
create policy "anon read food items" on public.food_items
  for select using (true);

drop policy if exists "anon read services" on public.services;
create policy "anon read services" on public.services
  for select using (active = true);

drop policy if exists "anon read recommendations" on public.recommendations;
create policy "anon read recommendations" on public.recommendations
  for select using (active = true);

drop policy if exists "anon read promos" on public.promo_codes;
create policy "anon read promos" on public.promo_codes
  for select using (active = true and expiry_date >= current_date);

drop policy if exists "anon read drivers" on public.drivers;
create policy "anon read drivers" on public.drivers
  for select using (status = 'available');

-- ─────────────────────────────────────────────────────────────────────────────
-- For full user-scoped write access (ride bookings, orders, wallet tx, etc.)
-- the app MUST use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.
-- Get it from: Supabase Dashboard → Settings → API Keys → service_role
-- ─────────────────────────────────────────────────────────────────────────────
