import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

export async function createRideBooking(
  userId: string,
  booking: Omit<Database["public"]["Tables"]["ride_bookings"]["Insert"], "user_id">
) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("ride_bookings")
    .insert({ ...booking, user_id: userId, status: "confirmed" })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function getRideHistory(userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("ride_bookings")
    .select("*, drivers(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
