import { createAdminClient } from "@/lib/supabase/admin";

export async function getHomeData() {
  const supabase = createAdminClient();
  const [services, restaurants, promotions, recommendations] = await Promise.all([
    supabase.from("services").select("*").eq("active", true).order("sort_order"),
    supabase.from("restaurants").select("*").order("rating", { ascending: false }).limit(6),
    supabase.from("promo_codes").select("*").eq("active", true).gte("expiry_date", new Date().toISOString().slice(0, 10)),
    supabase.from("recommendations").select("*").eq("active", true)
  ]);

  for (const result of [services, restaurants, promotions, recommendations]) {
    if (result.error) throw result.error;
  }

  return {
    services: services.data ?? [],
    restaurants: restaurants.data ?? [],
    promotions: promotions.data ?? [],
    recommendations: recommendations.data ?? []
  };
}

export async function searchSwiftGo(query: string) {
  const supabase = createAdminClient();
  const term = `%${query}%`;
  const [restaurants, foodItems, services, recommendations] = await Promise.all([
    supabase.from("restaurants").select("*").or(`name.ilike.${term},description.ilike.${term},category.ilike.${term}`).limit(8),
    supabase.from("food_items").select("*").or(`name.ilike.${term},description.ilike.${term},category.ilike.${term}`).limit(8),
    supabase.from("services").select("*").ilike("label", term).limit(6),
    supabase.from("recommendations").select("*").or(`title.ilike.${term},subtitle.ilike.${term},kind.ilike.${term}`).eq("active", true).limit(6)
  ]);

  for (const result of [restaurants, foodItems, services, recommendations]) {
    if (result.error) throw result.error;
  }

  return {
    restaurants: restaurants.data ?? [],
    foodItems: foodItems.data ?? [],
    services: services.data ?? [],
    recommendations: recommendations.data ?? []
  };
}
