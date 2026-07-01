import { fail, getRequiredUserId, ok } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { emergencyContactSchema } from "@/lib/validation/schemas";

export async function GET() {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const { data, error } = await createAdminClient().from("emergency_contacts").select("*").eq("user_id", auth.userId);
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const payload = emergencyContactSchema.parse(await request.json());
    const { data, error } = await createAdminClient()
      .from("emergency_contacts")
      .insert({ ...payload, user_id: auth.userId })
      .select("*")
      .single();
    if (error) throw error;
    return ok(data, { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
