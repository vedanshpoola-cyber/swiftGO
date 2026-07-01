import { createAdminClient } from "@/lib/supabase/admin";

// ─── Stats ───────────────────────────────────────────────────────────────────

export async function getAdminStats() {
  const supabase = createAdminClient();
  const [users, drivers, restaurants, rides, orders, promos, wallets, transactions] = await Promise.all([
    supabase.from("users").select("id", { count: "exact", head: true }),
    supabase.from("drivers").select("id", { count: "exact", head: true }),
    supabase.from("restaurants").select("id", { count: "exact", head: true }),
    supabase.from("ride_bookings").select("id,fare,created_at,status"),
    supabase.from("orders").select("id,total,created_at,status"),
    supabase.from("promo_codes").select("id", { count: "exact", head: true }),
    supabase.from("wallet").select("balance"),
    supabase.from("transactions").select("amount,type,created_at")
  ]);

  const rideRevenue = (rides.data ?? []).filter(r => r.status === "completed").reduce((a, r) => a + Number(r.fare), 0);
  const orderRevenue = (orders.data ?? []).filter(o => o.status === "delivered").reduce((a, o) => a + Number(o.total), 0);
  const totalRevenue = rideRevenue + orderRevenue;
  const totalWalletBalance = (wallets.data ?? []).reduce((a, w) => a + Number(w.balance), 0);

  // Revenue last 7 days
  const now = new Date();
  const revenueByDay: { date: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayRides = (rides.data ?? []).filter(r => new Date(r.created_at).toDateString() === d.toDateString() && r.status === "completed");
    const dayOrders = (orders.data ?? []).filter(o => new Date(o.created_at).toDateString() === d.toDateString() && o.status === "delivered");
    const amount = dayRides.reduce((a, r) => a + Number(r.fare), 0) + dayOrders.reduce((a, o) => a + Number(o.total), 0);
    revenueByDay.push({ date: label, amount });
  }

  // Order status distribution
  const orderStatusCounts = (orders.data ?? []).reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  return {
    userCount: users.count ?? 0,
    driverCount: drivers.count ?? 0,
    restaurantCount: restaurants.count ?? 0,
    rideCount: rides.data?.length ?? 0,
    orderCount: orders.data?.length ?? 0,
    promoCount: promos.count ?? 0,
    totalRevenue,
    totalWalletBalance,
    rideRevenue,
    orderRevenue,
    revenueByDay,
    orderStatusCounts,
    activeDrivers: 0
  };
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function listUsers() {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("users").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function updateUserRole(userId: string, role: "user" | "admin") {
  const supabase = createAdminClient();
  const { error } = await supabase.from("users").update({ role }).eq("id", userId);
  if (error) throw error;
}

export async function deleteUser(userId: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("users").delete().eq("id", userId);
  if (error) throw error;
}

// ─── Drivers ─────────────────────────────────────────────────────────────────

export async function listDrivers() {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("drivers").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createDriver(payload: {
  full_name: string; vehicle_type: string; vehicle_number: string;
  rating?: number; status?: "available" | "busy" | "offline"; avatar?: string | null;
}) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("drivers").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function updateDriver(id: string, payload: Partial<{
  full_name: string; vehicle_type: string; vehicle_number: string;
  rating: number; status: "available" | "busy" | "offline"; avatar: string | null;
}>) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("drivers").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteDriver(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("drivers").delete().eq("id", id);
  if (error) throw error;
}

// ─── Restaurants ──────────────────────────────────────────────────────────────

export async function listRestaurants() {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("restaurants").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createRestaurant(payload: {
  name: string; category: string; delivery_time: string;
  rating?: number; description?: string | null; image?: string | null;
}) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("restaurants").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function updateRestaurant(id: string, payload: Partial<{
  name: string; category: string; delivery_time: string;
  rating: number; description: string | null; image: string | null;
}>) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("restaurants").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteRestaurant(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("restaurants").delete().eq("id", id);
  if (error) throw error;
}

// ─── Food Items ───────────────────────────────────────────────────────────────

export async function listFoodItems() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("food_items")
    .select("*, restaurants(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createFoodItem(payload: {
  restaurant_id: string; name: string; price: number; category: string;
  description?: string | null; image?: string | null;
}) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("food_items").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function updateFoodItem(id: string, payload: Partial<{
  name: string; price: number; category: string; description: string | null; image: string | null;
}>) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("food_items").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteFoodItem(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("food_items").delete().eq("id", id);
  if (error) throw error;
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function listOrders() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, users(full_name, email), restaurants(name), order_items(quantity, food_items(name, price))")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function updateOrderStatus(
  id: string,
  status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled"
) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw error;
}

// ─── Rides ────────────────────────────────────────────────────────────────────

export async function listRides() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("ride_bookings")
    .select("*, users(full_name, email), drivers(full_name, vehicle_number)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function updateRideStatus(
  id: string,
  status: "pending" | "confirmed" | "driver_assigned" | "in_progress" | "completed" | "cancelled"
) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("ride_bookings").update({ status }).eq("id", id);
  if (error) throw error;
}

// ─── Wallets ──────────────────────────────────────────────────────────────────

export async function listWallets() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("wallet")
    .select("*, users(full_name, email)")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data;
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export async function listTransactions() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("*, wallet(user_id, users(full_name, email))")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data;
}

// ─── Promo Codes ──────────────────────────────────────────────────────────────

export async function listPromoCodes() {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("promo_codes").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createPromoCode(payload: {
  code: string; discount: number; expiry_date: string; active?: boolean;
}) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("promo_codes").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function updatePromoCode(id: string, payload: Partial<{
  code: string; discount: number; expiry_date: string; active: boolean;
}>) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("promo_codes").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deletePromoCode(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("promo_codes").delete().eq("id", id);
  if (error) throw error;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function listNotifications() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*, users(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data;
}

export async function sendNotification(payload: {
  user_id: string; title: string; message: string;
}) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("notifications").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function deleteNotification(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("notifications").delete().eq("id", id);
  if (error) throw error;
}
