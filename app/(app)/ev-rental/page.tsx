import Link from "next/link";
import { Zap, ChevronLeft, Battery, Leaf, MapPin, Clock } from "lucide-react";

const VEHICLES = [
  {
    label: "E-Scooter",
    sub: "Perfect for short trips",
    range: "30 km range",
    price: "$0.15/min",
    color: "bg-[linear-gradient(135deg,rgba(175,165,255,0.20),rgba(24,24,32,0.90))]",
    border: "border-[#afa5ff]/25",
    badge: "Most Used",
    badgeColor: "bg-[#afa5ff]/15 text-[#afa5ff]",
  },
  {
    label: "E-Bike",
    sub: "Pedal-assist city cruising",
    range: "60 km range",
    price: "$0.20/min",
    color: "bg-[linear-gradient(135deg,rgba(80,205,188,0.15),rgba(24,24,32,0.90))]",
    border: "border-emerald-500/20",
    badge: "Eco Pick",
    badgeColor: "bg-emerald-500/15 text-emerald-400",
  },
  {
    label: "Electric Car",
    sub: "Comfortable longer journeys",
    range: "300 km range",
    price: "$0.45/min",
    color: "bg-[linear-gradient(135deg,rgba(255,192,96,0.15),rgba(24,24,32,0.90))]",
    border: "border-amber-400/20",
    badge: "Premium",
    badgeColor: "bg-amber-400/15 text-amber-400",
  },
];

const FEATURES = [
  { icon: Battery, label: "Always Charged",   sub: "Vehicles maintained at 80%+ battery" },
  { icon: Leaf,    label: "Zero Emissions",   sub: "100% electric fleet, carbon neutral" },
  { icon: MapPin,  label: "City-Wide Hubs",   sub: "500+ pickup and drop-off points" },
  { icon: Clock,   label: "Unlock in Seconds", sub: "Scan QR code and ride instantly" },
];

export default function EvRentalPage() {
  return (
    <div className="px-4 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/home"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]">
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-black leading-tight">SwiftEV Rental</h1>
          <p className="text-[11px] text-[#aaa8b7]">Electric vehicles for every trip</p>
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-[22px] border border-[#afa5ff]/20 bg-[linear-gradient(135deg,rgba(175,165,255,0.18),rgba(24,24,32,0.95))] px-5 py-6">
        <Zap className="absolute right-4 top-4 size-20 text-[#afa5ff]/10" />
        <p className="text-[11px] font-bold text-[#afa5ff]">100% electric fleet</p>
        <p className="mt-1 text-[26px] font-black leading-tight">Go green,<br />go swift.</p>
        <p className="mt-2 text-[11px] text-[#aaa8b7]">Rent scooters, bikes, and cars — scan, unlock, and ride.</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1.5">
          <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-bold text-emerald-400">Pilot Launching in 3 Cities</span>
        </div>
      </div>

      {/* Vehicle cards */}
      <section>
        <p className="mb-3 text-[13px] font-black">Choose Your Vehicle</p>
        <div className="space-y-2.5">
          {VEHICLES.map(({ label, sub, range, price, color, border, badge, badgeColor }) => (
            <div key={label}
              className={`rounded-[20px] border ${border} ${color} px-4 py-4`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[15px] font-black">{label}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-black ${badgeColor}`}>{badge}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#aaa8b7]">{sub}</p>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-black text-[#afa5ff]">{price}</p>
                  <p className="text-[10px] text-[#aaa8b7]">{range}</p>
                </div>
              </div>
              <button
                className="mt-3 w-full h-9 rounded-[14px] border border-white/15 bg-white/[0.07] text-[11px] font-bold text-[#d5d3e0]">
                Reserve — Coming Soon
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section>
        <p className="mb-3 text-[13px] font-black">Why SwiftEV?</p>
        <div className="grid grid-cols-2 gap-2">
          {FEATURES.map(({ icon: Icon, label, sub }) => (
            <div key={label}
              className="rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-3 py-3">
              <div className="grid size-8 place-items-center rounded-[12px] bg-[#afa5ff]/15 text-[#afa5ff] mb-2">
                <Icon className="size-4" />
              </div>
              <p className="text-[11px] font-bold">{label}</p>
              <p className="mt-0.5 text-[10px] text-[#aaa8b7]">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <button className="w-full h-12 rounded-[20px] border border-[#afa5ff]/30 bg-[#afa5ff]/10 text-[13px] font-black text-[#afa5ff]">
        Join the EV Waitlist
      </button>
    </div>
  );
}
