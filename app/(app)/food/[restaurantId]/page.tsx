import { notFound } from "next/navigation";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { auth } from "@/auth";
import { getWallet } from "@/lib/data/wallet";
import { RestaurantMenuClient } from "@/components/features/restaurant-menu-client";
import { ChevronLeft, Star, Clock } from "lucide-react";

async function getRestaurant(id: string) {
  const { data } = await createAdminClient()
    .from("restaurants")
    .select("*, food_items(*)")
    .eq("id", id)
    .single();
  return data;
}

export default async function RestaurantPage({ params }: { params: { restaurantId: string } }) {
  const [restaurant, session] = await Promise.all([
    getRestaurant(params.restaurantId),
    auth(),
  ]);
  if (!restaurant) notFound();

  const wallet = await getWallet(session!.user.id).catch(() => null);
  const foodItems = (restaurant.food_items as Array<{
    id: string; name: string; description: string | null;
    price: number; category: string; image: string | null;
  }>) ?? [];
  const categories = [...new Set(foodItems.map(f => f.category))];

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pb-3">
        <Link href="/food"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]">
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="truncate text-[15px] font-black">{restaurant.name}</p>
          <div className="flex items-center gap-3 text-[10px] text-[#aaa8b7]">
            <span className="flex items-center gap-1 text-amber-400">
              <Star className="size-2.5 fill-amber-400" />
              {Number(restaurant.rating).toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-2.5" />
              {restaurant.delivery_time}
            </span>
            <span>{restaurant.category}</span>
          </div>
        </div>
      </div>

      {restaurant.description && (
        <p className="px-4 pb-3 text-[11px] text-[#aaa8b7]">{restaurant.description}</p>
      )}

      <RestaurantMenuClient
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        foodItems={foodItems}
        categories={categories}
        walletBalance={Number(wallet?.balance ?? 0)}
      />
    </div>
  );
}
