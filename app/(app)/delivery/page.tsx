import Link from "next/link";
import { Package, ChevronLeft, Clock, Shield, Truck, MapPin } from "lucide-react";

const DELIVERY_TYPES = [
  { label: "Standard",  sub: "Delivered in 2–4 hours",  price: "$3.99",  icon: Package,  color: "bg-[#afa5ff]/15 text-[#afa5ff]" },
  { label: "Express",   sub: "Delivered in 45–90 min",  price: "$6.99",  icon: Truck,    color: "bg-amber-500/15 text-amber-400" },
  { label: "Scheduled", sub: "Pick your time window",   price: "$2.99",  icon: Clock,    color: "bg-emerald-500/15 text-emerald-400" },
];

const FEATURES = [
  { icon: Shield,  title: "Insured Packages",    sub: "Every delivery is covered up to $500" },
  { icon: MapPin,  title: "Real-Time Tracking",  sub: "Live GPS tracking from pickup to drop" },
  { icon: Clock,   title: "Flexible Scheduling", sub: "Book same-day or plan days in advance" },
];

export default function DeliveryPage() {
  return (
    <div className="px-4 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/home"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]">
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-black leading-tight">SwiftDeliver</h1>
          <p className="text-[11px] text-[#aaa8b7]">Send anything, anywhere in the city</p>
        </div>
      </div>

      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-[22px] border border-[#afa5ff]/20 bg-[linear-gradient(135deg,rgba(175,165,255,0.18),rgba(24,24,32,0.95))] px-5 py-6">
        <Package className="absolute right-4 top-4 size-20 text-[#afa5ff]/10" />
        <p className="text-[11px] font-bold text-[#afa5ff]">Reliable delivery</p>
        <p className="mt-1 text-[26px] font-black leading-tight">Your package,<br />on time.</p>
        <p className="mt-2 text-[11px] text-[#aaa8b7]">Documents, parcels, groceries — we deliver it all.</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#afa5ff]/20 px-3 py-1.5">
          <span className="size-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-[10px] font-bold text-amber-400">Coming Soon — Register Interest</span>
        </div>
      </div>

      {/* Delivery types */}
      <section>
        <p className="mb-3 text-[13px] font-black">Delivery Options</p>
        <div className="space-y-2">
          {DELIVERY_TYPES.map(({ label, sub, price, icon: Icon, color }) => (
            <div key={label}
              className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] p-4">
              <div className={`grid size-10 shrink-0 place-items-center rounded-[14px] ${color}`}>
                <Icon className="size-5" />
              </div>
              <div className="flex-1">
                <p className="text-[13px] font-bold">{label}</p>
                <p className="text-[10px] text-[#aaa8b7]">{sub}</p>
              </div>
              <span className="text-[13px] font-black text-[#afa5ff]">{price}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section>
        <p className="mb-3 text-[13px] font-black">Why SwiftDeliver?</p>
        <div className="space-y-2">
          {FEATURES.map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-4 py-3">
              <div className="grid size-8 place-items-center rounded-[12px] bg-[#afa5ff]/15 text-[#afa5ff]">
                <Icon className="size-4" />
              </div>
              <div>
                <p className="text-[12px] font-bold">{title}</p>
                <p className="text-[10px] text-[#aaa8b7]">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <button
        className="w-full h-12 rounded-[20px] border border-[#afa5ff]/30 bg-[#afa5ff]/10 text-[13px] font-black text-[#afa5ff]"
      >
        Notify Me When Available
      </button>
    </div>
  );
}
