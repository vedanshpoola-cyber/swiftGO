"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Car, Store, Utensils, ShoppingBag,
  Navigation, Wallet, ArrowRightLeft, Tag, Bell, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Drivers", href: "/admin/drivers", icon: Car },
  { label: "Restaurants", href: "/admin/restaurants", icon: Store },
  { label: "Food Items", href: "/admin/food-items", icon: Utensils },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Rides", href: "/admin/rides", icon: Navigation },
  { label: "Wallets", href: "/admin/wallet", icon: Wallet },
  { label: "Transactions", href: "/admin/transactions", icon: ArrowRightLeft },
  { label: "Promo Codes", href: "/admin/promo-codes", icon: Tag },
  { label: "Notifications", href: "/admin/notifications", icon: Bell }
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[220px] shrink-0 flex-col gap-1 border-r border-white/10 bg-[#15151a] px-3 py-5">
      {/* Brand */}
      <div className="mb-4 flex items-center gap-2.5 px-2 text-base font-black tracking-normal">
        <span className="grid size-8 place-items-center rounded-[10px] bg-[linear-gradient(135deg,#afa5ff,#fbfaff_48%,#7067d9)] shadow-glow">
          <Navigation className="size-4 text-[#111116]" />
        </span>
        SwiftGo Admin
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-accent/15 text-accent"
                  : "text-muted hover:bg-white/[0.05] hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {label}
              {active && <ChevronRight className="ml-auto size-3.5" />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-white/10 pt-4">
        <Link href="/home" className="flex items-center gap-2 rounded-[12px] px-3 py-2 text-xs text-muted hover:text-foreground transition-colors">
          ← Back to App
        </Link>
      </div>
    </aside>
  );
}
