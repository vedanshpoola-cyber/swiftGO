import { fail, getRequiredUserId, ok } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { profileSchema } from "@/lib/validation/schemas";

export async function GET() {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const { data, error } = await createAdminClient().from("users").select("*").eq("id", auth.userId).single();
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
    const payload = profileSchema.parse(await request.json());
    const { data, error } = await createAdminClient()
      .from("users")
      .update(payload)
      .eq("id", auth.userId)
      .select("*")
      .single();
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
