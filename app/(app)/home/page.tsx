import Link from "next/link";
import Image from "next/image";
import { auth } from "@/auth";
import { getHomeData } from "@/lib/data/public";
import { getWallet } from "@/lib/data/wallet";
import {
  Car, ShoppingBag, Package, Store, HeartPulse,
  Wallet, Zap, BriefcaseBusiness, Star, ChevronDown, Gift
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Car, ShoppingBag, Package, Store, HeartPulse, Wallet, Zap, BriefcaseBusiness
};
const SERVICE_LINKS: Record<string, string> = {
  Ride: "/ride", Food: "/food", Wallet: "/wallet"
};

const RESTAURANT_TONES: Record<string, string> = {
  "The Urban Grill":
    "bg-[radial-gradient(circle_at_34%_35%,#f8d8a6_0_16%,transparent_17%),radial-gradient(circle_at_60%_42%,#77d68d_0_15%,transparent_16%),linear-gradient(135deg,#3c2e26,#1f2026)]",
  "Sakura Sushi":
    "bg-[radial-gradient(circle_at_38%_42%,#fff4e8_0_16%,transparent_17%),radial-gradient(circle_at_58%_45%,#ff9ca6_0_14%,transparent_15%),linear-gradient(135deg,#292a31,#151519)]",
  "Green Garden":
    "bg-[radial-gradient(circle_at_35%_34%,#7de690_0_17%,transparent_18%),radial-gradient(circle_at_62%_54%,#e9fbd4_0_14%,transparent_15%),linear-gradient(135deg,#233225,#141719)]",
};

export default async function HomePage() {
  const session = await auth();
  const [homeData, wallet] = await Promise.all([
    getHomeData(),
    getWallet(session!.user.id).catch(() => null)
  ]);
  const firstName = session?.user?.name?.split(" ")[0] ?? "Rider";

  return (
    <div className="px-4 pb-6 space-y-4">

      {/* Deliver-to selector */}
      <button className="w-full flex items-center justify-between rounded-[18px] border border-white/10 bg-white/[0.05] px-4 py-3">
        <div className="text-left">
          <p className="text-[10px] text-[#aaa8b7]">Deliver to</p>
          <p className="text-sm font-bold leading-tight">Downtown District</p>
        </div>
        <ChevronDown className="size-4 text-[#afa5ff]" />
      </button>

      {/* Search bar */}
      <label className="flex h-11 items-center gap-2.5 rounded-[18px] border border-white/10 bg-white/[0.05] px-4">
        <svg className="size-4 shrink-0 text-[#afa5ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input className="w-full bg-transparent text-sm outline-none placeholder:text-[#6b6980]" placeholder="Search rides, meals, stores" />
      </label>

      {/* Service grid */}
      <div className="grid grid-cols-4 gap-2">
        {homeData.services.map((s) => {
          const Icon = ICON_MAP[s.icon] ?? Car;
          const href = SERVICE_LINKS[s.label] ?? "#";
          return (
            <Link key={s.id} href={href}
              className="flex flex-col items-center gap-1.5 rounded-[18px] border border-white/[0.07] bg-white/[0.04] py-3 px-1 text-center active:scale-95 transition-transform">
              <span className="grid size-8 place-items-center rounded-[12px] bg-[#afa5ff] text-[#111116]">
                <Icon className="size-[15px]" />
              </span>
              <span className="text-[10px] font-semibold leading-tight text-[#d5d3e0]">{s.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Promo banner */}
      {homeData.promotions[0] ? (
        <Link href="/ride"
          className="flex items-center justify-between rounded-[20px] border border-[#afa5ff]/25 bg-[linear-gradient(120deg,rgba(175,165,255,0.18),rgba(30,30,42,0.95))] px-5 py-4 active:scale-[0.98] transition-transform">
          <div>
            <p className="text-[10px] font-bold text-[#afa5ff]">Today only</p>
            <p className="text-3xl font-black leading-none">
              {Number(homeData.promotions[0].discount).toFixed(0)}% OFF
            </p>
            <p className="mt-0.5 text-[11px] text-[#aaa8b7]">On your next city ride.</p>
          </div>
          <button className="rounded-[14px] bg-[#afa5ff] px-4 py-2 text-xs font-black text-[#111116] shadow-[0_4px_14px_rgba(175,165,255,0.4)]">
            Claim
          </button>
        </Link>
      ) : (
        <Link href="/ride"
          className="flex items-center justify-between rounded-[20px] border border-[#afa5ff]/25 bg-[linear-gradient(120deg,rgba(175,165,255,0.18),rgba(30,30,42,0.95))] px-5 py-4">
          <div>
            <p className="text-[10px] font-bold text-[#afa5ff]">Today only</p>
            <p className="text-3xl font-black leading-none">50% OFF</p>
            <p className="mt-0.5 text-[11px] text-[#aaa8b7]">On your next city ride.</p>
          </div>
          <button className="rounded-[14px] bg-[#afa5ff] px-4 py-2 text-xs font-black text-[#111116]">Claim</button>
        </Link>
      )}

      {/* Keep Discovering */}
      {homeData.recommendations.length > 0 && (
        <section>
          <h3 className="mb-2.5 text-[15px] font-black">Keep Discovering</h3>
          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            {homeData.recommendations.map((rec) => (
              <div key={rec.id} className="w-[200px] shrink-0 overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.04]">
                {rec.image && (
                  <div className="relative h-24">
                    <Image src={rec.image} alt={rec.title} fill className="object-cover" sizes="200px" />
                  </div>
                )}
                <div className="p-3">
                  <p className="text-[12px] font-bold leading-tight">{rec.title}</p>
                  <p className="mt-0.5 text-[10px] text-[#aaa8b7]">{rec.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Wallet */}
      {wallet && (
        <Link href="/wallet"
          className="flex items-center justify-between rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3.5 active:scale-[0.98] transition-transform">
          <div>
            <p className="text-[10px] text-[#aaa8b7]">Wallet Balance</p>
            <p className="text-xl font-black">${Number(wallet.balance).toFixed(2)}</p>
          </div>
          <span className="text-[10px] font-bold text-[#afa5ff]">Manage →</span>
        </Link>
      )}

      {/* Top restaurants */}
      {homeData.restaurants.length > 0 && (
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-[15px] font-black">Top Restaurants</h3>
            <Link href="/food" className="text-[10px] font-bold text-[#afa5ff]">See all →</Link>
          </div>
          <div className="space-y-2">
            {homeData.restaurants.slice(0, 3).map((r) => (
              <Link key={r.id} href={`/food/${r.id}`}
                className="flex items-center gap-3 rounded-[16px] border border-white/[0.07] bg-white/[0.04] p-3 active:scale-[0.98] transition-transform">
                <div className={`size-14 shrink-0 rounded-[16px] ${RESTAURANT_TONES[r.name] ?? "bg-accent/15"}`} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[13px] font-bold">{r.name}</p>
                  <p className="text-[10px] text-[#aaa8b7]">{r.category} · {r.delivery_time}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    <Star className="size-2.5 fill-amber-400" />
                    <span className="text-[10px] font-bold">{Number(r.rating).toFixed(1)}</span>
                  </div>
                  <Gift className="size-3.5 text-[#afa5ff]" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
