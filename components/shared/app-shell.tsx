"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Car, ShoppingBag, Wallet, User, Navigation, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { NavigationProgress } from "@/components/shared/navigation-progress";

/* Which bottom-nav tab is active given the current pathname */
const TAB_MATCHERS = [
  { label: "Home",    href: "/home",    icon: Home,      match: (p: string) => p === "/home" || p === "/services" },
  { label: "Ride",    href: "/ride",    icon: Car,       match: (p: string) => p.startsWith("/ride") || p.startsWith("/ev-rental") },
  { label: "Food",    href: "/food",    icon: ShoppingBag, match: (p: string) =>
      p.startsWith("/food") || p.startsWith("/mart") || p.startsWith("/delivery") },
  { label: "Wallet",  href: "/wallet",  icon: Wallet,    match: (p: string) => p.startsWith("/wallet") },
  { label: "Profile", href: "/profile", icon: User,      match: (p: string) =>
      p.startsWith("/profile") || p.startsWith("/notifications") || p.startsWith("/health") || p.startsWith("/business") },
];

type AppUser = { name?: string | null; email?: string | null; image?: string | null; id?: string };

export function AppShell({ children, user }: { children: React.ReactNode; user: AppUser }) {
  const pathname = usePathname();

  return (
    <div id="app-viewport">
      <div id="app-frame">

        {/* ── Navigation loading bar ── */}
        <NavigationProgress />

        {/* ── Status bar ── */}
        <div className="flex shrink-0 items-center justify-between px-6 pt-3 pb-1">
          <span className="text-[11px] font-semibold text-white/50">9:41</span>
          <div className="flex items-center gap-1.5">
            {/* WiFi dots */}
            <div className="flex items-end gap-[2px]">
              {[3, 5, 7].map((h) => (
                <span key={h} style={{ height: h }} className="w-[3px] rounded-full bg-white/60" />
              ))}
            </div>
            {/* Battery */}
            <span className="h-2.5 w-5 rounded-[3px] border border-white/40 p-[2px]">
              <span className="block h-full w-4/5 rounded-[1px] bg-white/70" />
            </span>
          </div>
        </div>

        {/* ── Top header ── */}
        <header className="flex shrink-0 items-center justify-between px-5 pb-3">
          <Link
            href="/home"
            className="flex items-center gap-2 text-[15px] font-black tracking-tight"
          >
            <span className="grid size-7 place-items-center rounded-[10px] bg-[linear-gradient(135deg,#afa5ff,#fbfaff_48%,#7067d9)] shadow-[0_2px_12px_rgba(175,165,255,0.45)]">
              <Navigation className="size-3.5 text-[#111116]" />
            </span>
            SwiftGo
          </Link>
          <div className="flex items-center gap-2">
            <NotificationBell href="/notifications" pathname={pathname} />
            <Link href="/profile" className="relative">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt=""
                  className="size-8 rounded-full border-2 border-[#afa5ff]/40 object-cover"
                />
              ) : (
                <span className="grid size-8 place-items-center rounded-full border-2 border-[#afa5ff]/40 bg-[linear-gradient(135deg,#3d3d49,#afa5ff)] text-[11px] font-black">
                  {user.name?.charAt(0) ?? "U"}
                </span>
              )}
              {/* Active indicator */}
              {TAB_MATCHERS[4].match(pathname) && (
                <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-[#afa5ff] border border-[#121218]" />
              )}
            </Link>
          </div>
        </header>

        {/* ── Scrollable page content ── */}
        <div id="app-content" key={pathname}>
          {children}
        </div>

        {/* ── Bottom nav ── */}
        <nav className="shrink-0 flex items-center border-t border-white/[0.07] bg-[#16161e]/98 backdrop-blur-xl px-1 pt-1 pb-safe">
          {TAB_MATCHERS.map(({ label, href, icon: Icon, match }, i) => {
            const active = match(pathname);

            /* ── Centre FAB (Food) ── */
            if (i === 2) {
              return (
                <div key={href} className="flex flex-1 flex-col items-center">
                  <Link
                    href={href}
                    className={cn(
                      "-mt-5 grid size-12 place-items-center rounded-[18px] transition-all duration-200",
                      active
                        ? "bg-[#afa5ff] shadow-[0_8px_24px_rgba(175,165,255,0.55)] scale-105"
                        : "bg-[linear-gradient(135deg,#afa5ff,#7067d9)] shadow-[0_8px_20px_rgba(175,165,255,0.30)]"
                    )}
                  >
                    <Icon className="size-5 text-[#111116]" />
                  </Link>
                  <span className={cn(
                    "mt-1 text-[9px] font-black transition-colors",
                    active ? "text-[#afa5ff]" : "text-[#6b6980]"
                  )}>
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
                  "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[9px] font-black transition-colors duration-150",
                  active ? "text-[#afa5ff]" : "text-[#6b6980] hover:text-[#aaa8b7]"
                )}
              >
                <div className={cn(
                  "relative grid size-[34px] place-items-center rounded-[12px] transition-all duration-200",
                  active ? "bg-[#afa5ff]/15 scale-110" : "scale-100"
                )}>
                  <Icon className="size-[18px]" />
                  {/* Active dot */}
                  {active && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 size-1.5 rounded-full bg-[#afa5ff]" />
                  )}
                </div>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function NotificationBell({ href, pathname }: { href: string; pathname: string }) {
  /* Pulse ring to draw attention — always visible */
  return (
    <Link
      href={href}
      aria-label="Notifications"
      className={cn(
        "relative grid size-8 place-items-center rounded-[12px] border bg-white/[0.05] transition-colors",
        pathname.startsWith("/notifications")
          ? "border-[#afa5ff]/40 bg-[#afa5ff]/10"
          : "border-white/10"
      )}
    >
      <Bell className={cn(
        "size-3.5 transition-colors",
        pathname.startsWith("/notifications") ? "text-[#afa5ff]" : "text-[#aaa8b7]"
      )} />
      {/* Unread badge — always shown as eye-catcher */}
      <span className="absolute -top-1 -right-1 flex size-3.5 items-center justify-center rounded-full bg-red-500 text-[7px] font-black text-white shadow-[0_0_6px_rgba(239,68,68,0.8)]">
        •
      </span>
    </Link>
  );
}
