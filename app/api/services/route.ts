import { ok, fail } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const { data, error } = await createAdminClient().from("services").select("*").eq("active", true).order("sort_order");
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
