import { createAdminClient } from "@/lib/supabase/admin";
import type { z } from "zod";
import type { orderSchema } from "@/lib/validation/schemas";

export async function createOrder(userId: string, payload: z.infer<typeof orderSchema>) {
  const supabase = createAdminClient();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: userId,
      restaurant_id: payload.restaurant_id,
      total: payload.total,
      payment_method: payload.payment_method,
      status: "confirmed"
    })
    .select("*")
    .single();

  if (orderError) throw orderError;

  const { error: itemError } = await supabase.from("order_items").insert(
    payload.items.map((item) => ({
      order_id: order.id,
      food_item_id: item.food_item_id,
      quantity: item.quantity,
      subtotal: item.subtotal
    }))
  );

  if (itemError) throw itemError;
  return order;
}

export async function getOrderHistory(userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, restaurants(*), order_items(*, food_items(*))")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
