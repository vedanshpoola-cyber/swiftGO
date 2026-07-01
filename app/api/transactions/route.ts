import { fail, getRequiredUserId, ok } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const { data: wallet, error: walletError } = await createAdminClient()
      .from("wallet")
      .select("id")
      .eq("user_id", auth.userId)
      .single();
    if (walletError) throw walletError;

    const { data, error } = await createAdminClient()
      .from("transactions")
      .select("*")
      .eq("wallet_id", wallet.id)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
