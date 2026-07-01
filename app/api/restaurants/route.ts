import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get("search");
    const category = request.nextUrl.searchParams.get("category");
    let query = createAdminClient().from("restaurants").select("*, food_items(*)").order("rating", { ascending: false });

    if (search) query = query.ilike("name", `%${search}%`);
    if (category) query = query.eq("category", category);

    const { data, error } = await query;
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
