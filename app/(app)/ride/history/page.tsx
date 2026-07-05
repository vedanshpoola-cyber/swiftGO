import { auth } from "@/auth";
import { getRideHistory } from "@/lib/data/rides";
import Link from "next/link";
import { Navigation } from "lucide-react";
import { RideSubNav } from "@/components/features/ride-sub-nav";
import { PageHeader } from "@/components/shared/page-header";

const STATUS_COLORS: Record<string, string> = {
  completed:       "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  confirmed:       "text-[#afa5ff] bg-[#afa5ff]/10 border-[#afa5ff]/20",
  driver_assigned: "text-[#afa5ff] bg-[#afa5ff]/10 border-[#afa5ff]/20",
  in_progress:     "text-amber-400 bg-amber-400/10 border-amber-400/20",
  cancelled:       "text-red-400 bg-red-400/10 border-red-400/20",
  pending:         "text-[#aaa8b7] bg-white/[0.06] border-white/10",
};

export default async function RideHistoryPage() {
  const session = await auth();
  const rides = await getRideHistory(session!.user.id);

  return (
    <div className="pb-6">
      <RideSubNav />
      <PageHeader
        title="Ride History"
        subtitle={`${rides.length} total trip${rides.length !== 1 ? "s" : ""}`}
      />

      <div className="px-4 space-y-2">
        {rides.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[20px] border border-white/[0.07] bg-white/[0.04] px-4 py-14 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-white/[0.05]">
              <Navigation className="size-7 text-[#4a4a5a]" />
            </div>
            <div>
              <p className="text-[13px] font-bold">No rides yet</p>
              <p className="text-[11px] text-[#aaa8b7]">Your completed trips will appear here</p>
            </div>
            <Link
              href="/ride"
              className="mt-1 rounded-[14px] bg-[#afa5ff] px-5 py-2.5 text-[12px] font-black text-[#111116] shadow-[0_4px_14px_rgba(175,165,255,0.35)]"
            >
              Book a Ride
            </Link>
          </div>
        ) : (
          rides.map((ride) => {
            const statusClass = STATUS_COLORS[ride.status] ?? STATUS_COLORS.pending;
            return (
              <div
                key={ride.id}
                className="rounded-[18px] border border-white/[0.07] bg-white/[0.04] p-4 active:scale-[0.99] transition-transform"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-9 place-items-center rounded-[13px] bg-[#afa5ff]/12 text-[#afa5ff] shrink-0">
                      <Navigation className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold">{ride.ride_type}</p>
                      <p className="mt-0.5 truncate text-[10px] text-[#aaa8b7]">{ride.pickup_address}</p>
                      <p className="truncate text-[10px] text-[#aaa8b7]">→ {ride.destination_address}</p>
                      <p className="mt-1 text-[10px] text-[#4a4a5a]">
                        {new Date(ride.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <p className="text-[13px] font-black">${Number(ride.fare).toFixed(2)}</p>
                    <span className={`rounded-full border px-2 py-0.5 text-[9px] font-black capitalize ${statusClass}`}>
                      {ride.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
