import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { Star, Gift, ChevronDown } from "lucide-react";
import { FoodSubNav } from "@/components/features/food-sub-nav";

async function getRestaurants() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("restaurants")
    .select("*, food_items(*)")
    .order("rating", { ascending: false });
  if (error) throw error;
  return data;
}

const RESTAURANT_TONES: Record<string, string> = {
  "The Urban Grill":
    "bg-[radial-gradient(circle_at_34%_35%,#f8d8a6_0_16%,transparent_17%),radial-gradient(circle_at_60%_42%,#77d68d_0_15%,transparent_16%),linear-gradient(135deg,#3c2e26,#1f2026)]",
  "Sakura Sushi":
    "bg-[radial-gradient(circle_at_38%_42%,#fff4e8_0_16%,transparent_17%),radial-gradient(circle_at_58%_45%,#ff9ca6_0_14%,transparent_15%),linear-gradient(135deg,#292a31,#151519)]",
  "Green Garden":
    "bg-[radial-gradient(circle_at_35%_34%,#7de690_0_17%,transparent_18%),radial-gradient(circle_at_62%_54%,#e9fbd4_0_14%,transparent_15%),linear-gradient(135deg,#233225,#141719)]",
};

export default async function FoodPage() {
  const restaurants = await getRestaurants();
  const categories = [...new Set(restaurants.map((r) => r.category))];

  return (
    <div className="pb-6">
      <FoodSubNav />

      <div className="px-4 space-y-4">
        {/* Delivery address */}
        <button className="w-full flex items-center justify-between rounded-[18px] border border-white/10 bg-white/[0.05] px-4 py-3">
          <div className="text-left">
            <p className="text-[10px] text-[#aaa8b7]">Delivery address</p>
            <p className="text-sm font-bold leading-tight">14 Aurora Lane</p>
          </div>
          <ChevronDown className="size-4 text-[#afa5ff]" />
        </button>

        {/* Search */}
        <label className="flex h-11 items-center gap-2.5 rounded-[18px] border border-white/10 bg-white/[0.05] px-4">
          <svg className="size-4 shrink-0 text-[#afa5ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#6b6980]"
            placeholder="Search restaurants or dishes"
          />
        </label>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat, i) => (
            <button
              key={cat}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-[11px] font-bold ${
                i === 0
                  ? "border-[#afa5ff] bg-[#afa5ff] text-[#111116]"
                  : "border-white/10 bg-white/[0.05] text-[#aaa8b7]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Restaurant list */}
        <section>
          <h3 className="mb-2.5 text-[14px] font-black">Free Delivery</h3>
          <div className="space-y-2">
            {restaurants.map((r) => (
              <Link
                key={r.id}
                href={`/food/${r.id}`}
                className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] p-3 active:scale-[0.98] transition-transform"
              >
                <div className={`size-[72px] shrink-0 rounded-[18px] ${RESTAURANT_TONES[r.name] ?? "bg-[#afa5ff]/15"}`} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[13px] font-bold">{r.name}</p>
                  <p className="text-[10px] text-[#aaa8b7]">{r.category} · {r.delivery_time}</p>
                  <div className="mt-1 flex items-center gap-1 text-amber-400">
                    <Star className="size-2.5 fill-amber-400" />
                    <span className="text-[10px] font-bold">{Number(r.rating).toFixed(1)}</span>
                  </div>
                </div>
                <Gift className="size-4 text-[#afa5ff] shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {/* Explore map */}
        <section>
          <h3 className="mb-2.5 text-[14px] font-black">Explore Near You</h3>
          <div className="map-surface relative h-[140px] rounded-[20px] border border-white/[0.07]">
            <button className="absolute bottom-3 right-3 z-10 rounded-[14px] bg-[#afa5ff] px-4 py-2 text-[11px] font-black text-[#111116] shadow-[0_4px_14px_rgba(175,165,255,0.4)]">
              Explore Map
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
