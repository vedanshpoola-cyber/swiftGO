import { ok, fail } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { data, error } = await createAdminClient()
      .from("promo_codes")
      .select("*")
      .eq("active", true)
      .gte("expiry_date", new Date().toISOString().slice(0, 10));
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
