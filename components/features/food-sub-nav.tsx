"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Store, Package, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Restaurants", href: "/food",        icon: ShoppingBag,   activeBg: "bg-amber-400" },
  { label: "Mart",        href: "/mart",        icon: Store,         activeBg: "bg-emerald-400" },
  { label: "Delivery",    href: "/delivery",    icon: Package,       activeBg: "bg-blue-400" },
  { label: "My Orders",   href: "/food/orders", icon: ClipboardList, activeBg: "bg-amber-400" },
];

export function FoodSubNav() {
  const pathname = usePathname();
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 pt-2 pb-3">
      {TABS.map(({ label, href, icon: Icon, activeBg }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-black transition-all duration-200",
              active
                ? `${activeBg} border-transparent text-[#111116] shadow-[0_4px_14px_rgba(251,191,36,0.25)] scale-105`
                : "border-white/[0.08] bg-white/[0.05] text-[#6b6980] hover:border-white/20 hover:text-[#aaa8b7]"
            )}
          >
            <Icon className="size-3" />
            {label}
          </Link>
        );
      })}
    </div>
  );
}
