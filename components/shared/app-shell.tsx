"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Car, ShoppingBag, Wallet, User, Navigation, Bell, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Home",    href: "/home",    icon: Home },
  { label: "Ride",    href: "/ride",    icon: Car },
  { label: "Food",    href: "/food",    icon: ShoppingBag },
  { label: "Wallet",  href: "/wallet",  icon: Wallet },
  { label: "Profile", href: "/profile", icon: User },
];

type AppUser = { name?: string | null; email?: string | null; image?: string | null; id?: string };

export function AppShell({ children, user }: { children: React.ReactNode; user: AppUser }) {
  const pathname = usePathname();

  return (
    <div id="app-viewport">
      <div id="app-frame">

        {/* ── Status bar ── */}
        <div className="flex shrink-0 items-center justify-between px-6 pt-3 pb-1">
          <span className="text-[11px] font-semibold text-white/50">9:41</span>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-4 rounded-sm border border-white/40 p-px">
              <span className="block h-full w-3/4 rounded-[1px] bg-white/70" />
            </span>
          </div>
        </div>

        {/* ── Top header ── */}
        <header className="flex shrink-0 items-center justify-between px-5 pb-3">
          <Link href="/home" className="flex items-center gap-2 text-[15px] font-black tracking-tight">
            <span className="grid size-7 place-items-center rounded-[10px] bg-[linear-gradient(135deg,#afa5ff,#fbfaff_48%,#7067d9)]">
              <Navigation className="size-3.5 text-[#111116]" />
            </span>
            SwiftGo
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]"
            >
              <Bell className="size-3.5 text-[#aaa8b7]" />
            </Link>
            <Link href="/profile">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt="" className="size-8 rounded-full border-2 border-[#afa5ff]/40 object-cover" />
              ) : (
                <span className="grid size-8 place-items-center rounded-full border-2 border-[#afa5ff]/40 bg-[linear-gradient(135deg,#3d3d49,#afa5ff)] text-[11px] font-black">
                  {user.name?.charAt(0) ?? "U"}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* ── Scrollable page content ── */}
        <div id="app-content">{children}</div>

        {/* ── Bottom nav ── */}
        <nav className="shrink-0 flex items-center border-t border-white/[0.07] bg-[#16161e] px-1 pb-safe">
          {NAV.map(({ label, href, icon: Icon }, i) => {
            const active = pathname === href || (href !== "/home" && pathname.startsWith(href));
            // Centre FAB slot
            if (i === 2) {
              return (
                <div key={href} className="flex flex-1 flex-col items-center">
                  <Link
                    href={href}
                    className={cn(
                      "-mt-5 grid size-12 place-items-center rounded-[18px] shadow-[0_8px_24px_rgba(175,165,255,0.35)]",
                      active
                        ? "bg-[#afa5ff]"
                        : "bg-[linear-gradient(135deg,#afa5ff,#7067d9)]"
                    )}
                  >
                    <Icon className="size-5 text-[#111116]" />
                  </Link>
                  <span className={cn("mt-1 text-[9px] font-bold", active ? "text-[#afa5ff]" : "text-[#6b6980]")}>
                    {label}
                  </span>
                </div>
              );
            }
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 py-2.5 text-[9px] font-bold transition-colors",
                  active ? "text-[#afa5ff]" : "text-[#6b6980]"
                )}
              >
                <Icon className="size-[18px]" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
