import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;

// Use service role key if available (bypasses RLS — for admin/server ops)
// Falls back to publishable/anon key (respects RLS — safe for user-scoped ops)
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY &&
  process.env.SUPABASE_SERVICE_ROLE_KEY !== "PASTE_YOUR_SECRET_KEY_HERE"
    ? process.env.SUPABASE_SERVICE_ROLE_KEY
    : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export function createAdminClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}
