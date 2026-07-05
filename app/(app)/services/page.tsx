import Link from "next/link";
import {
  Car, ShoppingBag, Package, Store, HeartPulse,
  Wallet, Zap, BriefcaseBusiness, ChevronLeft, Navigation, Clock
} from "lucide-react";

const SECTIONS = [
  {
    title: "Transport",
    services: [
      { label: "Book Ride",    href: "/ride",        icon: Car,               sub: "City, airport, intercity",   color: "bg-[#afa5ff]/15 text-[#afa5ff]" },
      { label: "EV Rental",   href: "/ev-rental",   icon: Zap,               sub: "Electric scooter & bike",    color: "bg-emerald-500/15 text-emerald-400" },
      { label: "Ride History", href: "/ride/history", icon: Clock,            sub: "All your past trips",        color: "bg-white/[0.08] text-[#aaa8b7]" },
    ],
  },
  {
    title: "Food & Groceries",
    services: [
      { label: "Restaurants",  href: "/food",         icon: ShoppingBag,      sub: "Order from top restaurants", color: "bg-amber-400/15 text-amber-400" },
      { label: "Mart",         href: "/mart",         icon: Store,            sub: "Groceries & essentials",     color: "bg-emerald-500/15 text-emerald-400" },
      { label: "Delivery",     href: "/delivery",     icon: Package,          sub: "Send packages & parcels",    color: "bg-blue-400/15 text-blue-400" },
    ],
  },
  {
    title: "Finance",
    services: [
      { label: "Wallet",       href: "/wallet",       icon: Wallet,           sub: "Balance, top up, transfer",  color: "bg-[#afa5ff]/15 text-[#afa5ff]" },
    ],
  },
  {
    title: "Lifestyle",
    services: [
      { label: "SwiftHealth",   href: "/health",      icon: HeartPulse,       sub: "Doctors & medicine delivery", color: "bg-red-400/15 text-red-400" },
      { label: "SwiftBusiness", href: "/business",    icon: BriefcaseBusiness, sub: "Corporate travel & billing", color: "bg-amber-400/15 text-amber-400" },
    ],
  },
];

export default function AllServicesPage() {
  return (
    <div className="px-4 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/home"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]"
        >
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-black leading-tight">All Services</h1>
          <p className="text-[11px] text-[#aaa8b7]">Everything SwiftGo offers</p>
        </div>
      </div>

      {SECTIONS.map(({ title, services }) => (
        <section key={title}>
          <p className="mb-2.5 text-[12px] font-black uppercase tracking-wider text-[#6b6980]">{title}</p>
          <div className="space-y-2">
            {services.map(({ label, href, icon: Icon, sub, color }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-4 py-3.5 active:scale-[0.98] transition-transform"
              >
                <div className={`grid size-9 shrink-0 place-items-center rounded-[13px] ${color}`}>
                  <Icon className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold">{label}</p>
                  <p className="text-[10px] text-[#aaa8b7]">{sub}</p>
                </div>
                <ChevronLeft className="size-4 rotate-180 text-[#6b6980] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
