"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  updateUserRole, deleteUser,
  createDriver, updateDriver, deleteDriver,
  createRestaurant, updateRestaurant, deleteRestaurant,
  createFoodItem, updateFoodItem, deleteFoodItem,
  updateOrderStatus, updateRideStatus,
  createPromoCode, updatePromoCode, deletePromoCode,
  sendNotification, deleteNotification
} from "@/lib/data/admin";
import { driverSchema, restaurantSchema, foodItemSchema, promoCodeSchema } from "@/lib/validation/schemas";
import { z } from "zod";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthenticated");
  const supabase = createAdminClient();
  const { data } = await supabase.from("users").select("role").eq("id", session.user.id).single();
  if (data?.role !== "admin") throw new Error("Forbidden");
  return session.user.id;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function updateUserRoleAction(userId: string, role: "user" | "admin") {
  await requireAdmin();
  await updateUserRole(userId, role);
  revalidatePath("/admin/users");
}

export async function deleteUserAction(userId: string) {
  await requireAdmin();
  await deleteUser(userId);
  revalidatePath("/admin/users");
}

// ─── Drivers ─────────────────────────────────────────────────────────────────

export async function createDriverAction(formData: z.infer<typeof driverSchema>) {
  await requireAdmin();
  const parsed = driverSchema.safeParse(formData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  await createDriver(parsed.data);
  revalidatePath("/admin/drivers");
}

export async function updateDriverAction(id: string, formData: Partial<z.infer<typeof driverSchema>>) {
  await requireAdmin();
  await updateDriver(id, formData);
  revalidatePath("/admin/drivers");
}

export async function deleteDriverAction(id: string) {
  await requireAdmin();
  await deleteDriver(id);
  revalidatePath("/admin/drivers");
}

// ─── Restaurants ──────────────────────────────────────────────────────────────

export async function createRestaurantAction(formData: z.infer<typeof restaurantSchema>) {
  await requireAdmin();
  const parsed = restaurantSchema.safeParse(formData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  await createRestaurant(parsed.data);
  revalidatePath("/admin/restaurants");
}

export async function updateRestaurantAction(id: string, formData: Partial<z.infer<typeof restaurantSchema>>) {
  await requireAdmin();
  await updateRestaurant(id, formData);
  revalidatePath("/admin/restaurants");
}

export async function deleteRestaurantAction(id: string) {
  await requireAdmin();
  await deleteRestaurant(id);
  revalidatePath("/admin/restaurants");
}

// ─── Food Items ───────────────────────────────────────────────────────────────

export async function createFoodItemAction(formData: z.infer<typeof foodItemSchema>) {
  await requireAdmin();
  const parsed = foodItemSchema.safeParse(formData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  await createFoodItem(parsed.data);
  revalidatePath("/admin/food-items");
}

export async function updateFoodItemAction(id: string, formData: Partial<z.infer<typeof foodItemSchema>>) {
  await requireAdmin();
  await updateFoodItem(id, formData);
  revalidatePath("/admin/food-items");
}

export async function deleteFoodItemAction(id: string) {
  await requireAdmin();
  await deleteFoodItem(id);
  revalidatePath("/admin/food-items");
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function updateOrderStatusAction(
  id: string,
  status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled"
) {
  await requireAdmin();
  await updateOrderStatus(id, status);
  revalidatePath("/admin/orders");
}

// ─── Rides ────────────────────────────────────────────────────────────────────

export async function updateRideStatusAction(
  id: string,
  status: "pending" | "confirmed" | "driver_assigned" | "in_progress" | "completed" | "cancelled"
) {
  await requireAdmin();
  await updateRideStatus(id, status);
  revalidatePath("/admin/rides");
}

// ─── Promo Codes ──────────────────────────────────────────────────────────────

export async function createPromoCodeAction(formData: z.infer<typeof promoCodeSchema>) {
  await requireAdmin();
  const parsed = promoCodeSchema.safeParse(formData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  await createPromoCode(parsed.data);
  revalidatePath("/admin/promo-codes");
}

export async function updatePromoCodeAction(id: string, formData: Partial<z.infer<typeof promoCodeSchema>>) {
  await requireAdmin();
  await updatePromoCode(id, formData);
  revalidatePath("/admin/promo-codes");
}

export async function deletePromoCodeAction(id: string) {
  await requireAdmin();
  await deletePromoCode(id);
  revalidatePath("/admin/promo-codes");
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function sendNotificationAction(userId: string, title: string, message: string) {
  await requireAdmin();
  if (!title.trim() || !message.trim()) throw new Error("Title and message are required");
  await sendNotification({ user_id: userId, title, message });
  revalidatePath("/admin/notifications");
}

export async function deleteNotificationAction(id: string) {
  await requireAdmin();
  await deleteNotification(id);
  revalidatePath("/admin/notifications");
}
