import { fail, getRequiredUserId, ok } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) throw new Error("Missing image file");

    const extension = file.name.split(".").pop() ?? "png";
    const path = `${auth.userId}/avatar-${Date.now()}.${extension}`;
    const supabase = createAdminClient();

    const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
      cacheControl: "3600",
      upsert: true
    });
    if (uploadError) throw uploadError;

    const { data: publicUrl } = supabase.storage.from("avatars").getPublicUrl(path);
    const avatar_url = publicUrl.publicUrl;

    const { data, error } = await supabase.from("users").update({ avatar_url }).eq("id", auth.userId).select("*").single();
    if (error) throw error;

    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
