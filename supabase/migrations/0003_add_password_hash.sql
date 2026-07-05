-- Add password_hash column to support email/password registration
-- Run this in Supabase Dashboard → SQL Editor
-- URL: https://supabase.com/dashboard/project/duqsiaobbmmojwhtfdzh/sql/new

alter table public.users
  add column if not exists password_hash text;
