"use client";

import { useState, useCallback, useTransition } from "react";
import { toast } from "sonner";
import { Car, Users, Bike, MapPin, ArrowRight, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GooglePlacesInput } from "@/components/features/google-places-input";
import { haversineDistanceKm, estimateFare, estimateDurationMinutes, type LatLng } from "@/lib/maps";
import { cn } from "@/lib/utils";

const RIDE_TYPES = [
  { label: "Economy", key: "Swift Economy", icon: Car, multiplier: 1 },
  { label: "Swift XL", key: "Swift XL", icon: Users, multiplier: 1.45 },
  { label: "Bike", key: "Swift Bike", icon: Bike, multiplier: 0.68 }
];

type PlaceResult = { address: string; location: LatLng };

export function RideBookingWidget({ walletBalance }: { walletBalance: number }) {
  const [pickup, setPickup] = useState<PlaceResult | null>(null);
  const [destination, setDestination] = useState<PlaceResult | null>(null);
  const [rideType, setRideType] = useState("Swift Economy");
  const [isPending, startTransition] = useTransition();
  const [booked, setBooked] = useState(false);

  const handlePickup = useCallback((place: PlaceResult) => setPickup(place), []);
  const handleDest = useCallback((place: PlaceResult) => setDestination(place), []);

  const distance =
    pickup && destination
      ? haversineDistanceKm(pickup.location, destination.location)
      : null;

  const fare = distance != null ? estimateFare(distance, rideType) : null;
  const duration = distance != null ? estimateDurationMinutes(distance) : null;

  function handleBook() {
    if (!pickup || !destination) {
      toast.error("Please set pickup and destination");
      return;
    }
    if (fare == null) return;
    if (walletBalance < fare) {
      toast.error("Insufficient wallet balance. Please top up first.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/rides", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pickup_address: pickup.address,
            destination_address: destination.address,
            pickup_lat: pickup.location.lat,
            pickup_lng: pickup.location.lng,
            destination_lat: destination.location.lat,
            destination_lng: destination.location.lng,
            ride_type: rideType,
            fare,
            distance: Math.round(distance! * 100) / 100,
            duration: duration ?? 10
          })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Booking failed");

        // Deduct wallet via API
        await fetch("/api/wallet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "payment",
            amount: fare,
            description: `${rideType} — ${pickup.address} → ${destination.address}`
          })
        });

        setBooked(true);
        toast.success("Ride booked! Driver is on the way.");
      } catch (e) {
        toast.error(String(e));
      }
    });
  }

  if (booked) {
    return (
      <Card className="space-y-4 p-6 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
          <Check className="size-8" />
        </div>
        <div>
          <h2 className="text-xl font-black">Ride Booked!</h2>
          <p className="mt-1 text-sm text-muted">
            Your driver is on the way. Estimated arrival:{" "}
            <span className="font-bold text-foreground">{duration} min</span>
          </p>
        </div>
        <div className="rounded-[18px] border border-white/10 bg-white/[0.04] p-4 text-sm">
          <div className="flex items-center gap-2 text-muted">
            <MapPin className="size-4 text-accent" />
            {pickup?.address}
          </div>
          <div className="my-2 flex items-center gap-2 pl-1 text-muted">
            <ArrowRight className="size-4 text-muted" />
            <span className="text-foreground font-bold">{destination?.address}</span>
          </div>
          <p className="mt-2 text-xs text-muted">
            {rideType} · ${fare?.toFixed(2)} · ~{distance?.toFixed(1)} km
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setBooked(false);
            setPickup(null);
            setDestination(null);
          }}
        >
          Book Another
        </Button>
      </Card>
    );
  }

  return (
    <Card className="space-y-4 p-5">
      {/* Pickup */}
      <label className="flex h-12 items-center gap-3 rounded-[20px] border border-white/10 bg-white/[0.055] px-4">
        <span className="size-2.5 rounded-full bg-accent" />
        <GooglePlacesInput placeholder="Pickup location" onPlace={handlePickup} />
      </label>

      {/* Destination */}
      <label className="flex h-12 items-center gap-3 rounded-[20px] border border-white/10 bg-white/[0.055] px-4">
        <span className="size-2.5 rounded-full bg-white" />
        <GooglePlacesInput placeholder="Where to?" onPlace={handleDest} />
      </label>

      {/* Ride type selector */}
      <div>
        <p className="mb-2 text-xs font-bold text-muted">Select Ride Type</p>
        <div className="grid grid-cols-3 gap-2">
          {RIDE_TYPES.map(({ label, key, icon: Icon }) => {
            const price =
              distance != null ? estimateFare(distance, key) : null;
            const active = rideType === key;
            return (
              <button
                key={key}
                onClick={() => setRideType(key)}
                className={cn(
                  "grid gap-1 rounded-[20px] border p-3 text-left transition-all",
                  active
                    ? "border-accent/40 bg-accent/15"
                    : "border-white/10 bg-white/[0.055] hover:border-white/20"
                )}
              >
                <Icon
                  className={cn("size-6", active ? "text-accent" : "text-muted")}
                />
                <p className="text-xs font-bold">{label}</p>
                {price != null ? (
                  <p className="text-xs text-muted">${price.toFixed(2)}</p>
                ) : (
                  <p className="text-xs text-muted">—</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      {fare != null && (
        <div className="rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Estimated fare</span>
            <span className="font-bold">${fare.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Distance</span>
            <span className="font-bold">{distance?.toFixed(1)} km</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Duration</span>
            <span className="font-bold">~{duration} min</span>
          </div>
        </div>
      )}

      <div className="rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Payment</span>
          <span className="font-bold">
            Wallet · ${walletBalance.toFixed(2)}
          </span>
        </div>
      </div>

      <Button
        size="lg"
        onClick={handleBook}
        disabled={isPending || !pickup || !destination}
        className="w-full"
      >
        {isPending ? "Booking…" : "Book SwiftGo"}
      </Button>
    </Card>
  );
}
