import Link from "next/link";
import { Store, ChevronLeft, ShoppingCart, Apple, Coffee, Pill, Sparkles } from "lucide-react";

const CATEGORIES = [
  { label: "Groceries",     icon: Apple,     color: "bg-emerald-500/15 text-emerald-400",  items: "2,400+ items" },
  { label: "Beverages",     icon: Coffee,    color: "bg-amber-500/15 text-amber-400",       items: "180+ drinks" },
  { label: "Pharmacy",      icon: Pill,       color: "bg-red-400/15 text-red-400",           items: "600+ medicines" },
  { label: "Beauty",        icon: Sparkles,   color: "bg-pink-400/15 text-pink-400",         items: "350+ products" },
  { label: "Household",     icon: ShoppingCart, color: "bg-[#afa5ff]/15 text-[#afa5ff]",   items: "1,200+ items" },
  { label: "Snacks",        icon: Store,     color: "bg-orange-400/15 text-orange-400",     items: "400+ snacks" },
];

const BANNERS = [
  { label: "Free delivery",  sub: "On orders over $20",   color: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" },
  { label: "20 min delivery", sub: "Ultra-fast from local stores", color: "bg-[#afa5ff]/10 border-[#afa5ff]/20 text-[#afa5ff]" },
];

export default function MartPage() {
  return (
    <div className="px-4 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/home"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]">
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-black leading-tight">SwiftMart</h1>
          <p className="text-[11px] text-[#aaa8b7]">Groceries and essentials delivered fast</p>
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-[22px] border border-emerald-500/20 bg-[linear-gradient(135deg,rgba(80,205,188,0.14),rgba(24,24,32,0.95))] px-5 py-6">
        <Store className="absolute right-4 top-4 size-20 text-emerald-400/10" />
        <p className="text-[11px] font-bold text-emerald-400">Your local store, delivered</p>
        <p className="mt-1 text-[26px] font-black leading-tight">Shop smarter,<br />delivered faster.</p>
        <p className="mt-2 text-[11px] text-[#aaa8b7]">Thousands of products from local stores — at your door in minutes.</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1.5">
          <span className="size-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-[10px] font-bold text-amber-400">Launching Soon in Your City</span>
        </div>
      </div>

      {/* Promo banners */}
      <div className="grid grid-cols-2 gap-2">
        {BANNERS.map(b => (
          <div key={b.label} className={`rounded-[16px] border px-3 py-3 ${b.color}`}>
            <p className="text-[12px] font-black">{b.label}</p>
            <p className="mt-0.5 text-[10px] opacity-80">{b.sub}</p>
          </div>
        ))}
      </div>

      {/* Categories */}
      <section>
        <p className="mb-3 text-[13px] font-black">Browse Categories</p>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map(({ label, icon: Icon, color, items }) => (
            <button key={label}
              className="flex flex-col items-center gap-2 rounded-[18px] border border-white/[0.07] bg-white/[0.04] py-4 px-2 text-center active:scale-95 transition-transform">
              <div className={`grid size-10 place-items-center rounded-[14px] ${color}`}>
                <Icon className="size-5" />
              </div>
              <p className="text-[11px] font-bold leading-tight">{label}</p>
              <p className="text-[9px] text-[#6b6980]">{items}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Search */}
      <label className="flex h-11 items-center gap-2.5 rounded-[18px] border border-white/10 bg-white/[0.05] px-4">
        <svg className="size-4 shrink-0 text-[#afa5ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#6b6980]"
          placeholder="Search groceries, snacks, drinks…"
          readOnly
        />
      </label>

      {/* CTA */}
      <button className="w-full h-12 rounded-[20px] border border-emerald-500/30 bg-emerald-500/10 text-[13px] font-black text-emerald-400">
        Join the Waitlist
      </button>
    </div>
  );
}
