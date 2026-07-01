import { auth, signOut } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateProfileAction } from "@/app/actions/profile";
import { getRideHistory } from "@/lib/data/rides";
import { getOrderHistory } from "@/lib/data/orders";
import { getWallet } from "@/lib/data/wallet";
import Link from "next/link";
import { Navigation, Car, ShoppingBag, ChevronRight } from "lucide-react";

export default async function AppProfilePage() {
  const session = await auth();
  const uid = session!.user.id;
  const [profile, rides, orders, wallet] = await Promise.all([
    createAdminClient().from("users").select("*").eq("id", uid).single().then(r => r.data),
    getRideHistory(uid),
    getOrderHistory(uid),
    getWallet(uid).catch(() => null),
  ]);

  return (
    <div className="px-4 pb-6 space-y-4">

      {/* Avatar + name */}
      <div className="flex items-center gap-4 py-2">
        {session.user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={session.user.image} alt="" className="size-16 rounded-full border-2 border-[#afa5ff]/40 object-cover" />
        ) : (
          <span className="grid size-16 place-items-center rounded-full border-2 border-[#afa5ff]/40 bg-[linear-gradient(135deg,#3d3d49,#afa5ff)] text-xl font-black">
            {session.user.name?.charAt(0) ?? "U"}
          </span>
        )}
        <div>
          <p className="text-[17px] font-black">{profile?.full_name ?? session.user.name}</p>
          <p className="text-[11px] text-[#aaa8b7]">{profile?.email}</p>
          <span className="mt-1 inline-block rounded-full bg-[#afa5ff]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#afa5ff]">
            {profile?.role ?? "user"}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Rides",   value: rides.length,  color: "text-[#afa5ff]" },
          { label: "Orders",  value: orders.length, color: "text-[#afa5ff]" },
          { label: "Balance", value: `$${Number(wallet?.balance ?? 0).toFixed(0)}`, color: "text-emerald-400" },
        ].map(s => (
          <div key={s.label} className="rounded-[16px] border border-white/[0.07] bg-white/[0.04] py-3 text-center">
            <p className={`text-[20px] font-black ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-[#aaa8b7]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Edit profile */}
      <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] px-4 py-4 space-y-3">
        <p className="text-[13px] font-black">Edit Profile</p>
        <form action={updateProfileAction} className="space-y-3">
          <div>
            <p className="mb-1 text-[10px] font-bold text-[#aaa8b7]">Full name</p>
            <input name="full_name" defaultValue={profile?.full_name ?? ""}
              className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-[13px] outline-none focus:border-[#afa5ff]/50" />
          </div>
          <div>
            <p className="mb-1 text-[10px] font-bold text-[#aaa8b7]">Phone</p>
            <input name="phone" defaultValue={profile?.phone ?? ""}
              className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-[13px] outline-none focus:border-[#afa5ff]/50" />
          </div>
          <input type="hidden" name="avatar_url" defaultValue={profile?.avatar_url ?? ""} />
          <button type="submit"
            className="w-full h-11 rounded-[18px] bg-[#afa5ff] text-[#111116] text-[13px] font-black shadow-[0_4px_14px_rgba(175,165,255,0.35)]">
            Save Changes
          </button>
        </form>
      </div>

      {/* Recent rides */}
      {rides.length > 0 && (
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05]">
            <p className="text-[12px] font-black">Recent Rides</p>
            <Link href="/ride" className="text-[10px] font-bold text-[#afa5ff]">See all</Link>
          </div>
          {rides.slice(0, 3).map(r => (
            <div key={r.id} className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.04] last:border-0">
              <span className="grid size-8 place-items-center rounded-[12px] bg-[#afa5ff]/12 text-[#afa5ff]">
                <Car className="size-3.5" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="truncate text-[12px] font-bold">{r.ride_type}</p>
                <p className="truncate text-[10px] text-[#aaa8b7]">{r.pickup_address} → {r.destination_address}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[12px] font-bold">${Number(r.fare).toFixed(2)}</p>
                <p className={`text-[10px] font-bold ${r.status === "completed" ? "text-emerald-400" : r.status === "cancelled" ? "text-red-400" : "text-[#afa5ff]"}`}>
                  {r.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent orders */}
      {orders.length > 0 && (
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05]">
            <p className="text-[12px] font-black">Recent Orders</p>
            <Link href="/food" className="text-[10px] font-bold text-[#afa5ff]">See all</Link>
          </div>
          {orders.slice(0, 3).map(o => {
            const rest = o.restaurants as { name?: string } | null;
            return (
              <div key={o.id} className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.04] last:border-0">
                <span className="grid size-8 place-items-center rounded-[12px] bg-[#afa5ff]/12 text-[#afa5ff]">
                  <ShoppingBag className="size-3.5" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[12px] font-bold">{rest?.name ?? "Restaurant"}</p>
                  <p className="text-[10px] text-[#aaa8b7]">{new Date(o.created_at).toLocaleDateString()}</p>
                </div>
                <p className="text-[12px] font-bold shrink-0">${Number(o.total).toFixed(2)}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Settings links */}
      <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
        {profile?.role === "admin" && (
          <Link href="/admin"
            className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.05]">
            <div className="flex items-center gap-3">
              <Navigation className="size-4 text-[#afa5ff]" />
              <span className="text-[13px] font-bold">Admin Dashboard</span>
            </div>
            <ChevronRight className="size-4 text-[#6b6980]" />
          </Link>
        )}
        <form action={async () => { "use server"; const { signOut: so } = await import("@/auth"); await so({ redirectTo: "/" }); }}>
          <button type="submit"
            className="w-full flex items-center justify-between px-4 py-3.5 text-left">
            <span className="text-[13px] font-bold text-red-400">Sign Out</span>
            <ChevronRight className="size-4 text-[#6b6980]" />
          </button>
        </form>
      </div>
    </div>
  );
}
