"use client";

import { useState, useCallback, useTransition } from "react";
import { toast } from "sonner";
import { Car, Users, Bike, LocateFixed, Plus, Navigation, Check, ChevronLeft } from "lucide-react";
import { GooglePlacesInput } from "@/components/features/google-places-input";
import { haversineDistanceKm, estimateFare, estimateDurationMinutes, type LatLng } from "@/lib/maps";
import { cn } from "@/lib/utils";

type PlaceResult = { address: string; location: LatLng };

const RIDE_TYPES = [
  { label: "Economy", key: "Swift Economy", icon: Car },
  { label: "Swift XL", key: "Swift XL",    icon: Users },
  { label: "Bike",    key: "Swift Bike",   icon: Bike },
];

type RecentRide = {
  id: string; pickup: string; drop: string;
  type: string; fare: number; status: string; date: string;
};

const STATUS_COLORS: Record<string, string> = {
  completed: "text-emerald-400",
  confirmed: "text-[#afa5ff]",
  in_progress: "text-[#afa5ff]",
  cancelled: "text-red-400",
};

export function RideBookingSheet({
  walletBalance,
  recentRides,
}: {
  walletBalance: number;
  recentRides: RecentRide[];
}) {
  const [pickup, setPickup]           = useState<PlaceResult | null>(null);
  const [destination, setDestination] = useState<PlaceResult | null>(null);
  const [rideType, setRideType]       = useState("Swift Economy");
  const [isPending, startTransition]  = useTransition();
  const [booked, setBooked]           = useState(false);

  const handlePickup = useCallback((p: PlaceResult) => setPickup(p), []);
  const handleDest   = useCallback((p: PlaceResult) => setDestination(p), []);

  const distance = pickup && destination
    ? haversineDistanceKm(pickup.location, destination.location)
    : null;
  const fare     = distance != null ? estimateFare(distance, rideType) : null;
  const duration = distance != null ? estimateDurationMinutes(distance) : null;

  function handleBook() {
    if (!pickup || !destination) { toast.error("Set pickup and destination"); return; }
    if (fare == null) return;
    if (walletBalance < fare) { toast.error("Insufficient wallet balance"); return; }

    startTransition(async () => {
      try {
        const rideRes = await fetch("/api/rides", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pickup_address: pickup.address,
            destination_address: destination.address,
            pickup_lat: pickup.location.lat, pickup_lng: pickup.location.lng,
            destination_lat: destination.location.lat, destination_lng: destination.location.lng,
            ride_type: rideType, fare,
            distance: Math.round(distance! * 100) / 100,
            duration: duration ?? 10,
          }),
        });
        if (!rideRes.ok) throw new Error((await rideRes.json()).error ?? "Booking failed");
        await fetch("/api/wallet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "payment", amount: fare,
            description: `${rideType} — ${pickup.address} → ${destination.address}`,
          }),
        });
        setBooked(true);
        toast.success("Ride booked! Driver is on the way.");
      } catch (e) { toast.error(String(e)); }
    });
  }

  /* ── Booked confirmation ── */
  if (booked) {
    return (
      <div className="flex flex-col h-full">
        {/* map */}
        <div className="map-surface flex-1" />
        {/* sheet */}
        <div className="rounded-t-[28px] border-t border-white/10 bg-[#19191f]/98 px-5 pt-5 pb-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="size-5" />
            </div>
            <div>
              <p className="font-black text-[15px]">Ride Booked!</p>
              <p className="text-[11px] text-[#aaa8b7]">Driver arriving in ~{duration} min</p>
            </div>
          </div>
          <div className="rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3 space-y-2">
            <RouteRow tone="pickup" label={pickup?.address ?? ""} />
            <RouteRow tone="drop"   label={destination?.address ?? ""} />
          </div>
          <div className="flex items-center justify-between rounded-[16px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm">
            <span className="text-[#aaa8b7]">Fare charged</span>
            <span className="font-black text-[#afa5ff]">${fare?.toFixed(2)}</span>
          </div>
          <button
            onClick={() => { setBooked(false); setPickup(null); setDestination(null); }}
            className="w-full h-12 rounded-[20px] border border-white/10 bg-white/[0.06] text-sm font-bold"
          >
            Book Another Ride
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ minHeight: "calc(100% - 0px)" }}>
      {/* ── Map area ── */}
      <div className="map-surface relative h-[220px] shrink-0">
        <div className="absolute right-3 top-3 flex flex-col gap-2 z-10">
          <MapBtn icon={LocateFixed} />
          <MapBtn icon={Plus} />
          <MapBtn icon={Navigation} />
        </div>
      </div>

      {/* ── Bottom sheet ── */}
      <div className="flex-1 rounded-t-[28px] -mt-5 border-t border-white/[0.08] bg-[#19191f] px-4 pt-4 pb-3 space-y-3 overflow-y-auto no-scrollbar">

        {/* Route inputs */}
        <InputRow tone="pickup">
          <GooglePlacesInput placeholder="Current location" onPlace={handlePickup} />
        </InputRow>
        <InputRow tone="drop">
          <GooglePlacesInput placeholder="Where to?" onPlace={handleDest} />
        </InputRow>

        {/* Ride type */}
        <div>
          <p className="mb-2 text-[12px] font-black">Select Ride</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {RIDE_TYPES.map(({ label, key, icon: Icon }) => {
              const price  = distance != null ? estimateFare(distance, key) : null;
              const active = rideType === key;
              return (
                <button
                  key={key}
                  onClick={() => setRideType(key)}
                  className={cn(
                    "shrink-0 w-[118px] rounded-[18px] border p-3 text-left transition-all",
                    active ? "border-[#afa5ff]/40 bg-[#afa5ff]/12" : "border-white/10 bg-white/[0.04]"
                  )}
                >
                  <Icon className={cn("size-5 mb-1.5", active ? "text-[#afa5ff]" : "text-[#aaa8b7]")} />
                  <p className="text-[12px] font-bold">{label}</p>
                  <p className="text-[11px] text-[#aaa8b7]">{price != null ? `$${price.toFixed(2)}` : "—"}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Payment row */}
        <div className="flex items-center justify-between rounded-[16px] border border-white/10 bg-white/[0.04] px-4 py-3">
          <span className="text-[11px] text-[#aaa8b7]">Payment method</span>
          <span className="text-[12px] font-bold">Wallet · ${walletBalance.toFixed(2)}</span>
        </div>

        {/* Promo tag */}
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#afa5ff]/30 bg-[#afa5ff]/10 px-3 py-1.5 text-[11px] font-bold text-[#afa5ff]">
            Promo applied: SWIFT50
          </span>
        </div>

        {/* Fare summary */}
        {fare != null && (
          <div className="rounded-[16px] border border-white/10 bg-white/[0.04] px-4 py-3 text-[12px] space-y-1">
            <div className="flex justify-between"><span className="text-[#aaa8b7]">Estimated fare</span><span className="font-bold">${fare.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-[#aaa8b7]">Distance</span><span className="font-bold">{distance?.toFixed(1)} km</span></div>
            <div className="flex justify-between"><span className="text-[#aaa8b7]">Duration</span><span className="font-bold">~{duration} min</span></div>
          </div>
        )}

        {/* Book button */}
        <button
          onClick={handleBook}
          disabled={isPending || !pickup || !destination}
          className="w-full h-12 rounded-[20px] bg-[#afa5ff] text-[#111116] text-[14px] font-black shadow-[0_8px_24px_rgba(175,165,255,0.35)] disabled:opacity-40 transition-all active:scale-[0.98]"
        >
          {isPending ? "Booking…" : "Book SwiftGo"}
        </button>

        {/* Recent rides */}
        {recentRides.length > 0 && (
          <section className="pt-1">
            <p className="mb-2 text-[12px] font-black">Recent Rides</p>
            <div className="space-y-2">
              {recentRides.map((ride) => (
                <div key={ride.id} className="flex items-center gap-3 rounded-[14px] border border-white/[0.07] bg-white/[0.03] p-3">
                  <span className="grid size-8 place-items-center rounded-[12px] bg-[#afa5ff]/12 text-[#afa5ff]">
                    <Navigation className="size-3.5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-[12px] font-bold">{ride.type}</p>
                    <p className="truncate text-[10px] text-[#aaa8b7]">{ride.pickup} → {ride.drop}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[12px] font-bold">${ride.fare.toFixed(2)}</p>
                    <p className={cn("text-[10px] font-bold", STATUS_COLORS[ride.status] ?? "text-[#aaa8b7]")}>{ride.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function MapBtn({ icon: Icon }: { icon: React.ElementType }) {
  return (
    <button className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-[#19191f]/85 text-[#aaa8b7] backdrop-blur-md">
      <Icon className="size-3.5" />
    </button>
  );
}

function InputRow({ tone, children }: { tone: "pickup" | "drop"; children: React.ReactNode }) {
  return (
    <label className="flex h-11 items-center gap-3 rounded-[18px] border border-white/10 bg-white/[0.05] px-4">
      <span className={cn("size-2 rounded-full shrink-0", tone === "pickup" ? "bg-[#afa5ff]" : "bg-white")} />
      {children}
    </label>
  );
}

function RouteRow({ tone, label }: { tone: "pickup" | "drop"; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={cn("size-2 rounded-full shrink-0", tone === "pickup" ? "bg-[#afa5ff]" : "bg-white")} />
      <span className="text-[12px] font-bold truncate">{label}</span>
    </div>
  );
}
