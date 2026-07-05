"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Car, Users, Bike, Navigation, Check, Tag } from "lucide-react";
import { LocationInput, type PlaceResult } from "@/components/features/location-input";
import { haversineDistanceKm, estimateFare, estimateDurationMinutes } from "@/lib/maps";
import { cn } from "@/lib/utils";

const RIDE_TYPES = [
  { label: "Economy",  key: "Swift Economy", icon: Car },
  { label: "Swift XL", key: "Swift XL",      icon: Users },
  { label: "Bike",     key: "Swift Bike",    icon: Bike },
];

const STATUS_COLORS: Record<string, string> = {
  completed:   "text-emerald-400",
  confirmed:   "text-[#afa5ff]",
  in_progress: "text-[#afa5ff]",
  cancelled:   "text-red-400",
};

type RecentRide = { id: string; pickup: string; drop: string; type: string; fare: number; status: string; date: string };

export function RideBookingSheet({ walletBalance, recentRides }: { walletBalance: number; recentRides: RecentRide[] }) {
  const [pickup,      setPickup]      = useState<PlaceResult | null>(null);
  const [destination, setDestination] = useState<PlaceResult | null>(null);
  const [rideType,    setRideType]    = useState("Swift Economy");
  const [promoInput,  setPromoInput]  = useState("");
  const [promoApplied, setPromoApplied] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [booked,      setBooked]      = useState(false);
  const [isPending,   startTransition] = useTransition();

  const distance = pickup && destination
    ? haversineDistanceKm(pickup.location, destination.location)
    : null;
  const baseFare  = distance != null ? estimateFare(distance, rideType) : null;
  const discount  = baseFare != null ? baseFare * (promoDiscount / 100) : 0;
  const fare      = baseFare != null ? Math.max(0, baseFare - discount) : null;
  const duration  = distance != null ? estimateDurationMinutes(distance) : null;

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    try {
      const res = await fetch("/api/promotions");
      const json = await res.json();
      const promos = (json.data ?? []) as Array<{ code: string; discount: number }>;
      const match = promos.find(p => p.code.toUpperCase() === promoInput.trim().toUpperCase());
      if (match) {
        setPromoApplied(match.code);
        setPromoDiscount(Number(match.discount));
        toast.success(`Promo ${match.code} applied — ${match.discount}% off!`);
      } else {
        toast.error("Invalid or expired promo code");
      }
    } catch { toast.error("Could not validate promo code"); }
  }

  function handleBook() {
    if (!pickup || !destination) { toast.error("Set pickup and destination"); return; }
    if (fare == null) return;
    if (walletBalance < fare) { toast.error("Insufficient wallet balance. Top up first."); return; }

    startTransition(async () => {
      try {
        const rideRes = await fetch("/api/rides", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pickup_address:      pickup.address,
            destination_address: destination.address,
            pickup_lat:          pickup.location.lat,
            pickup_lng:          pickup.location.lng,
            destination_lat:     destination.location.lat,
            destination_lng:     destination.location.lng,
            ride_type:  rideType,
            fare:       Math.round(fare * 100) / 100,
            distance:   Math.round((distance ?? 0) * 100) / 100,
            duration:   duration ?? 10,
          }),
        });
        if (!rideRes.ok) throw new Error((await rideRes.json()).error ?? "Booking failed");

        await fetch("/api/wallet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type:        "payment",
            amount:      Math.round(fare * 100) / 100,
            description: `${rideType} — ${pickup.address} → ${destination.address}`,
          }),
        });

        setBooked(true);
        toast.success("Ride booked! Driver is on the way.");
      } catch (e) { toast.error(String(e)); }
    });
  }

  if (booked) {
    return (
      <div className="flex flex-col" style={{ minHeight: "100%" }}>
        <div className="map-surface h-[180px] shrink-0" />
        <div className="flex-1 rounded-t-[28px] -mt-4 border-t border-white/[0.08] bg-[#19191f] px-4 pt-5 pb-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="size-5" />
            </div>
            <div>
              <p className="text-[15px] font-black">Ride Booked!</p>
              <p className="text-[11px] text-[#aaa8b7]">Driver arriving in ~{duration} min</p>
            </div>
          </div>
          <div className="rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3 space-y-2.5">
            <RouteRow tone="pickup" label={pickup?.address ?? ""} />
            <div className="border-t border-white/[0.06]" />
            <RouteRow tone="drop"   label={destination?.address ?? ""} />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Fare" value={`$${fare?.toFixed(2)}`} />
            <Stat label="Distance" value={`${distance?.toFixed(1)} km`} />
            <Stat label="ETA" value={`~${duration} min`} />
          </div>
          <button
            onClick={() => { setBooked(false); setPickup(null); setDestination(null); setPromoApplied(null); setPromoDiscount(0); }}
            className="w-full h-12 rounded-[20px] border border-white/10 bg-white/[0.05] text-[13px] font-bold"
          >
            Book Another Ride
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ minHeight: "100%" }}>
      {/* Map */}
      <div className="map-surface h-[200px] shrink-0 relative">
        <div className="absolute right-3 top-3 flex flex-col gap-2 z-10">
          {[Navigation, Car].map((Icon, i) => (
            <button key={i} className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-[#19191f]/85 text-[#aaa8b7] backdrop-blur-md">
              <Icon className="size-3.5" />
            </button>
          ))}
        </div>
      </div>

      {/* Sheet */}
      <div className="flex-1 rounded-t-[28px] -mt-4 border-t border-white/[0.08] bg-[#19191f] px-4 pt-4 pb-6 space-y-3 overflow-y-auto no-scrollbar">

        {/* Pickup */}
        <label className="flex h-11 items-center gap-3 rounded-[18px] border border-white/10 bg-white/[0.05] px-4">
          <span className="size-2 rounded-full shrink-0 bg-[#afa5ff]" />
          <LocationInput placeholder="Pickup location" onPlace={setPickup} showLocateBtn />
        </label>

        {/* Destination */}
        <label className="flex h-11 items-center gap-3 rounded-[18px] border border-white/10 bg-white/[0.05] px-4">
          <span className="size-2 rounded-full shrink-0 bg-white" />
          <LocationInput placeholder="Where to?" onPlace={setDestination} />
        </label>

        {/* Ride type */}
        <div>
          <p className="mb-2 text-[12px] font-black">Select Ride</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {RIDE_TYPES.map(({ label, key, icon: Icon }) => {
              const price  = distance != null ? estimateFare(distance, key) : null;
              const active = rideType === key;
              return (
                <button key={key} onClick={() => setRideType(key)}
                  className={cn("shrink-0 w-[112px] rounded-[18px] border p-3 text-left transition-all",
                    active ? "border-[#afa5ff]/40 bg-[#afa5ff]/12" : "border-white/10 bg-white/[0.04]")}>
                  <Icon className={cn("size-5 mb-1.5", active ? "text-[#afa5ff]" : "text-[#aaa8b7]")} />
                  <p className="text-[12px] font-bold">{label}</p>
                  <p className="text-[11px] text-[#aaa8b7]">{price != null ? `$${price.toFixed(2)}` : "—"}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Promo code */}
        {!promoApplied ? (
          <div className="flex gap-2">
            <label className="flex flex-1 h-10 items-center gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.05] px-3">
              <Tag className="size-3.5 shrink-0 text-[#6b6980]" />
              <input
                value={promoInput}
                onChange={e => setPromoInput(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === "Enter" && handleApplyPromo()}
                placeholder="Promo code"
                className="flex-1 bg-transparent text-[12px] font-mono outline-none placeholder:text-[#6b6980]"
              />
            </label>
            <button onClick={handleApplyPromo}
              className="h-10 rounded-[14px] bg-[#afa5ff]/15 px-4 text-[11px] font-bold text-[#afa5ff] border border-[#afa5ff]/20">
              Apply
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-[14px] border border-[#afa5ff]/30 bg-[#afa5ff]/10 px-4 py-2.5">
            <span className="text-[11px] font-bold text-[#afa5ff]">✓ {promoApplied} — {promoDiscount}% off</span>
            <button onClick={() => { setPromoApplied(null); setPromoDiscount(0); setPromoInput(""); }}
              className="text-[10px] text-[#aaa8b7] hover:text-red-400">Remove</button>
          </div>
        )}

        {/* Payment */}
        <div className="flex items-center justify-between rounded-[16px] border border-white/10 bg-white/[0.04] px-4 py-3">
          <span className="text-[11px] text-[#aaa8b7]">Payment</span>
          <span className="text-[12px] font-bold">Wallet · ${walletBalance.toFixed(2)}</span>
        </div>

        {/* Fare summary */}
        {fare != null && (
          <div className="rounded-[16px] border border-white/10 bg-white/[0.04] px-4 py-3 space-y-1.5 text-[12px]">
            {promoDiscount > 0 && (
              <div className="flex justify-between">
                <span className="text-[#aaa8b7]">Base fare</span>
                <span className="line-through text-[#6b6980]">${baseFare?.toFixed(2)}</span>
              </div>
            )}
            {promoDiscount > 0 && (
              <div className="flex justify-between">
                <span className="text-[#aaa8b7]">Discount</span>
                <span className="text-emerald-400">-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold">
              <span className="text-[#aaa8b7]">Total fare</span>
              <span className="text-[#afa5ff]">${fare.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#aaa8b7]">Distance</span>
              <span>{distance?.toFixed(1)} km</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#aaa8b7]">Duration</span>
              <span>~{duration} min</span>
            </div>
          </div>
        )}

        {/* Book button */}
        <button
          onClick={handleBook}
          disabled={isPending || !pickup || !destination}
          className="w-full h-12 rounded-[20px] bg-[#afa5ff] text-[#111116] text-[14px] font-black shadow-[0_8px_24px_rgba(175,165,255,0.35)] disabled:opacity-40 active:scale-[0.98] transition-all"
        >
          {isPending ? "Booking…" : !pickup ? "Enter pickup location" : !destination ? "Enter destination" : "Book SwiftGo"}
        </button>

        {/* Recent rides */}
        {recentRides.length > 0 && (
          <section className="pt-1">
            <p className="mb-2 text-[12px] font-black">Recent Rides</p>
            <div className="space-y-2">
              {recentRides.map(ride => (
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
                    <p className={cn("text-[10px] font-bold capitalize", STATUS_COLORS[ride.status] ?? "text-[#aaa8b7]")}>{ride.status}</p>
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

function RouteRow({ tone, label }: { tone: "pickup" | "drop"; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={cn("size-2 rounded-full shrink-0", tone === "pickup" ? "bg-[#afa5ff]" : "bg-white")} />
      <span className="text-[12px] font-bold truncate">{label}</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] border border-white/10 bg-white/[0.04] py-2.5">
      <p className="text-[10px] text-[#aaa8b7]">{label}</p>
      <p className="text-[13px] font-black text-[#afa5ff]">{value}</p>
    </div>
  );
}
