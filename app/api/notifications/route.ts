import { fail, getRequiredUserId, ok } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const { data, error } = await createAdminClient()
      .from("notifications")
      .select("*")
      .eq("user_id", auth.userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function PATCH(request: Request) {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();

    if (body.all) {
      // Mark all as read
      const { error } = await createAdminClient()
        .from("notifications")
        .update({ read: true })
        .eq("user_id", auth.userId);
      if (error) throw error;
      return ok({ updated: "all" });
    }

    // Mark single notification as read
    const { data, error } = await createAdminClient()
      .from("notifications")
      .update({ read: true })
      .eq("id", body.id)
      .eq("user_id", auth.userId)
      .select("*")
      .single();
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
