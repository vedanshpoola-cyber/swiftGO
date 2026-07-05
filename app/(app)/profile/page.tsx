import { auth } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRideHistory } from "@/lib/data/rides";
import { getOrderHistory } from "@/lib/data/orders";
import { getWallet } from "@/lib/data/wallet";
import Link from "next/link";
import {
  MapPin, Phone, BriefcaseBusiness, Bell, Shield,
  HelpCircle, ChevronRight, Navigation, Car,
  ShoppingBag, Wallet, Star, LogOut, Pencil
} from "lucide-react";
import { ProfileEditModal } from "@/components/features/profile-edit-modal";

// ── helpers ──────────────────────────────────────────────────────────────────

function MemberBadge({ role }: { role: string }) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-black text-amber-400">
        <Star className="size-2.5 fill-amber-400" /> Admin
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#afa5ff]/15 px-2.5 py-0.5 text-[10px] font-black text-[#afa5ff]">
      <Star className="size-2.5 fill-[#afa5ff]" /> SwiftMember
    </span>
  );
}

function StatCard({ label, value, sub, href, color }: {
  label: string; value: string | number; sub?: string; href: string; color: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center rounded-[18px] border border-white/[0.07] bg-white/[0.04] py-3.5 px-2 text-center active:scale-95 transition-transform"
    >
      <p className={`text-[22px] font-black leading-none ${color}`}>{value}</p>
      <p className="mt-1 text-[11px] font-bold text-[#d5d3e0]">{label}</p>
      {sub && <p className="text-[9px] text-[#6b6980] mt-0.5">{sub}</p>}
    </Link>
  );
}

function MenuRow({ href, icon: Icon, label, sub, iconBg, accent = false }: {
  href: string; icon: React.ElementType; label: string; sub?: string;
  iconBg: string; accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3.5 border-t border-white/[0.04] first:border-t-0 active:bg-white/[0.03] transition-colors"
    >
      <div className={`grid size-9 place-items-center rounded-[14px] shrink-0 ${iconBg}`}>
        <Icon className="size-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-[13px] font-bold ${accent ? "text-[#afa5ff]" : ""}`}>{label}</p>
        {sub && <p className="text-[10px] text-[#aaa8b7] mt-0.5">{sub}</p>}
      </div>
      <ChevronRight className="size-4 text-[#4a4a5a] shrink-0" />
    </Link>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="px-4 pt-4 pb-1.5 text-[10px] font-black uppercase tracking-widest text-[#4a4a5a]">
      {children}
    </p>
  );
}

// ── page ─────────────────────────────────────────────────────────────────────

export default async function ProfilePage() {
  const session = await auth();
  const uid = session!.user.id;

  const [profile, rides, orders, wallet] = await Promise.all([
    createAdminClient()
      .from("users")
      .select("id, full_name, email, avatar_url, phone, role")
      .eq("id", uid)
      .single()
      .then((r) => r.data),
    getRideHistory(uid).catch(() => [] as Awaited<ReturnType<typeof getRideHistory>>),
    getOrderHistory(uid).catch(() => [] as Awaited<ReturnType<typeof getOrderHistory>>),
    getWallet(uid).catch(() => null),
  ]);

  const balance = Number(wallet?.balance ?? 0);
  const completedRides = rides.filter((r) => r.status === "completed").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const totalSpend = rides
    .filter((r) => r.status === "completed")
    .reduce((s, r) => s + Number(r.fare), 0)
    + orders
      .filter((o) => o.status === "delivered")
      .reduce((s, o) => s + Number(o.total), 0);

  const displayName = profile?.full_name ?? session.user.name ?? "Rider";
  const displayEmail = profile?.email ?? session.user.email ?? "";
  const displayPhone = profile?.phone ?? null;
  const avatarUrl = profile?.avatar_url ?? session.user.image ?? null;
  const role = profile?.role ?? "user";

  return (
    <div className="pb-24">

      {/* ══════════════════════════════════════════════════
          HERO HEADER — avatar + name + membership
      ══════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden px-4 pt-2 pb-6">
        {/* background glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[radial-gradient(ellipse_at_top,rgba(175,165,255,0.14),transparent_70%)]" />

        <div className="relative flex items-start gap-4">
          {/* Avatar */}
          <div className="relative shrink-0">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={displayName}
                className="size-20 rounded-[22px] border-2 border-[#afa5ff]/35 object-cover"
              />
            ) : (
              <div className="size-20 rounded-[22px] border-2 border-[#afa5ff]/35 bg-[linear-gradient(135deg,#3d3d49,#6b65a8)] grid place-items-center text-[28px] font-black text-white">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            {/* Online indicator */}
            <span className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full bg-emerald-400 border-2 border-[#121218]" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-1">
            <h1 className="text-[20px] font-black leading-tight truncate">{displayName}</h1>
            <p className="text-[11px] text-[#aaa8b7] mt-0.5 truncate">{displayEmail}</p>
            {displayPhone && (
              <p className="text-[11px] text-[#aaa8b7] truncate">{displayPhone}</p>
            )}
            <div className="mt-2">
              <MemberBadge role={role} />
            </div>
          </div>

          {/* Edit button */}
          <ProfileEditModal
            fullName={displayName}
            phone={displayPhone ?? ""}
            avatarUrl={avatarUrl ?? ""}
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          WALLET BALANCE CARD
      ══════════════════════════════════════════════════ */}
      <div className="px-4 mb-4">
        <Link
          href="/wallet"
          className="flex items-center justify-between rounded-[20px] border border-[#afa5ff]/20 bg-[linear-gradient(135deg,rgba(175,165,255,0.16),rgba(20,20,30,0.95))] px-5 py-4 active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-[14px] bg-[#afa5ff]/20 text-[#afa5ff]">
              <Wallet className="size-5" />
            </div>
            <div>
              <p className="text-[10px] text-[#aaa8b7]">Wallet Balance</p>
              <p className="text-[22px] font-black leading-tight">${balance.toFixed(2)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#afa5ff]/15 px-3 py-1.5 text-[11px] font-bold text-[#afa5ff]">
              Top Up
            </span>
            <ChevronRight className="size-4 text-[#4a4a5a]" />
          </div>
        </Link>
      </div>

      {/* ══════════════════════════════════════════════════
          STATS ROW
      ══════════════════════════════════════════════════ */}
      <div className="px-4 mb-4 grid grid-cols-3 gap-2">
        <StatCard
          label="Rides"
          value={completedRides}
          sub="completed"
          href="/ride/history"
          color="text-[#afa5ff]"
        />
        <StatCard
          label="Orders"
          value={deliveredOrders}
          sub="delivered"
          href="/food/orders"
          color="text-amber-400"
        />
        <StatCard
          label="Spent"
          value={`$${totalSpend < 1000 ? totalSpend.toFixed(0) : (totalSpend / 1000).toFixed(1) + "k"}`}
          sub="lifetime"
          href="/wallet"
          color="text-emerald-400"
        />
      </div>

      {/* ══════════════════════════════════════════════════
          QUICK ACTIONS
      ══════════════════════════════════════════════════ */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "Book Ride", href: "/ride",         icon: Car,         bg: "bg-[#afa5ff]/15 text-[#afa5ff]" },
            { label: "Order Food", href: "/food",        icon: ShoppingBag, bg: "bg-amber-400/15 text-amber-400" },
            { label: "Wallet",    href: "/wallet",       icon: Wallet,      bg: "bg-emerald-500/15 text-emerald-400" },
            { label: "Activity",  href: "/ride/history", icon: Navigation,  bg: "bg-blue-400/15 text-blue-400" },
          ].map(({ label, href, icon: Icon, bg }) => (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-2 rounded-[18px] border border-white/[0.07] bg-white/[0.04] py-3.5 text-center active:scale-95 transition-transform"
            >
              <div className={`grid size-9 place-items-center rounded-[13px] ${bg}`}>
                <Icon className="size-4" />
              </div>
              <span className="text-[10px] font-bold text-[#d5d3e0] leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          RECENT RIDES
      ══════════════════════════════════════════════════ */}
      {rides.length > 0 && (
        <div className="px-4 mb-4">
          <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05]">
              <p className="text-[12px] font-black">Recent Rides</p>
              <Link href="/ride/history" className="text-[10px] font-bold text-[#afa5ff]">See all →</Link>
            </div>
            {rides.slice(0, 2).map((r) => (
              <div key={r.id} className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.04] last:border-0">
                <span className="grid size-8 place-items-center rounded-[12px] bg-[#afa5ff]/12 text-[#afa5ff] shrink-0">
                  <Car className="size-3.5" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[12px] font-bold">{r.ride_type}</p>
                  <p className="truncate text-[10px] text-[#aaa8b7]">
                    {r.pickup_address} → {r.destination_address}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[12px] font-black">${Number(r.fare).toFixed(2)}</p>
                  <p className={`text-[9px] font-bold capitalize ${
                    r.status === "completed" ? "text-emerald-400"
                    : r.status === "cancelled" ? "text-red-400"
                    : "text-[#afa5ff]"
                  }`}>{r.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          RECENT ORDERS
      ══════════════════════════════════════════════════ */}
      {orders.length > 0 && (
        <div className="px-4 mb-4">
          <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05]">
              <p className="text-[12px] font-black">Recent Orders</p>
              <Link href="/food/orders" className="text-[10px] font-bold text-[#afa5ff]">See all →</Link>
            </div>
            {orders.slice(0, 2).map((o) => {
              const rest = o.restaurants as { name?: string } | null;
              return (
                <div key={o.id} className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.04] last:border-0">
                  <span className="grid size-8 place-items-center rounded-[12px] bg-amber-400/12 text-amber-400 shrink-0">
                    <ShoppingBag className="size-3.5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-[12px] font-bold">{rest?.name ?? "Restaurant"}</p>
                    <p className="text-[10px] text-[#aaa8b7]">
                      {new Date(o.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-[12px] font-black shrink-0">${Number(o.total).toFixed(2)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          ACCOUNT SECTION
      ══════════════════════════════════════════════════ */}
      <div className="px-4 mb-4">
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
          <SectionLabel>Account</SectionLabel>
          <MenuRow
            href="/profile/addresses"
            icon={MapPin}
            label="Saved Addresses"
            sub="Home, work and other locations"
            iconBg="bg-blue-400/15 text-blue-400"
          />
          <MenuRow
            href="/profile/emergency-contacts"
            icon={Phone}
            label="Emergency Contacts"
            sub="Contacts notified during trips"
            iconBg="bg-red-400/15 text-red-400"
          />
          <MenuRow
            href="/business"
            icon={BriefcaseBusiness}
            label="Business Profile"
            sub="Corporate travel & billing"
            iconBg="bg-amber-400/15 text-amber-400"
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          PREFERENCES SECTION
      ══════════════════════════════════════════════════ */}
      <div className="px-4 mb-4">
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
          <SectionLabel>Preferences</SectionLabel>
          <MenuRow
            href="/notifications"
            icon={Bell}
            label="Notifications"
            sub="Push alerts and reminders"
            iconBg="bg-[#afa5ff]/15 text-[#afa5ff]"
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          SECURITY SECTION
      ══════════════════════════════════════════════════ */}
      <div className="px-4 mb-4">
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
          <SectionLabel>Safety &amp; Security</SectionLabel>
          <MenuRow
            href="/health"
            icon={Shield}
            label="Safety Center"
            sub="Emergency SOS & trusted contacts"
            iconBg="bg-emerald-500/15 text-emerald-400"
          />
          <MenuRow
            href="/profile/emergency-contacts"
            icon={Phone}
            label="Emergency SOS Contacts"
            sub="Who gets alerted in an emergency"
            iconBg="bg-red-400/15 text-red-400"
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          SUPPORT SECTION
      ══════════════════════════════════════════════════ */}
      <div className="px-4 mb-4">
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
          <SectionLabel>Support</SectionLabel>
          <MenuRow
            href="/home"
            icon={HelpCircle}
            label="Help &amp; Support"
            sub="FAQs, contact us, report an issue"
            iconBg="bg-white/[0.08] text-[#aaa8b7]"
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          ADMIN LINK (role-gated)
      ══════════════════════════════════════════════════ */}
      {role === "admin" && (
        <div className="px-4 mb-4">
          <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
            <SectionLabel>Admin</SectionLabel>
            <MenuRow
              href="/admin"
              icon={Navigation}
              label="Admin Dashboard"
              sub="Manage the entire platform"
              iconBg="bg-[#afa5ff]/15 text-[#afa5ff]"
              accent
            />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          SIGN OUT — fixed bottom feel
      ══════════════════════════════════════════════════ */}
      <div className="px-4">
        <form
          action={async () => {
            "use server";
            const { signOut: so } = await import("@/auth");
            await so({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2.5 h-12 rounded-[18px] border border-red-400/20 bg-red-400/8 text-[13px] font-black text-red-400 active:scale-[0.98] transition-transform"
          >
            <LogOut className="size-4" />
            Sign Out
          </button>
        </form>
        <p className="mt-3 text-center text-[10px] text-[#4a4a5a]">SwiftGo v1.0 · All rights reserved</p>
      </div>
    </div>
  );
}
