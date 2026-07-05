import Link from "next/link";
import { HeartPulse, ChevronLeft, Stethoscope, Pill, Activity, Video, Clock, Shield } from "lucide-react";

const SERVICES = [
  {
    icon: Video,
    label: "Video Consultation",
    sub: "Talk to a doctor in under 5 minutes",
    badge: "Most Popular",
    badgeColor: "bg-[#afa5ff]/15 text-[#afa5ff]",
    iconColor: "bg-[#afa5ff]/15 text-[#afa5ff]",
  },
  {
    icon: Stethoscope,
    label: "In-Home Visit",
    sub: "Doctor comes to you within 2 hours",
    badge: "Premium",
    badgeColor: "bg-amber-400/15 text-amber-400",
    iconColor: "bg-amber-400/15 text-amber-400",
  },
  {
    icon: Pill,
    label: "Medicine Delivery",
    sub: "Prescription and OTC meds delivered",
    badge: "Fast",
    badgeColor: "bg-emerald-500/15 text-emerald-400",
    iconColor: "bg-emerald-500/15 text-emerald-400",
  },
  {
    icon: Activity,
    label: "Lab Tests at Home",
    sub: "Sample collection at your doorstep",
    badge: null,
    badgeColor: "",
    iconColor: "bg-red-400/15 text-red-400",
  },
];

const STATS = [
  { value: "500+", label: "Verified Doctors" },
  { value: "24/7", label: "Availability" },
  { value: "15 min", label: "Avg Response" },
];

export default function HealthPage() {
  return (
    <div className="px-4 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/home"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]">
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-black leading-tight">SwiftHealth</h1>
          <p className="text-[11px] text-[#aaa8b7]">Healthcare at your fingertips</p>
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-[22px] border border-red-400/20 bg-[linear-gradient(135deg,rgba(255,100,120,0.12),rgba(24,24,32,0.95))] px-5 py-6">
        <HeartPulse className="absolute right-4 top-4 size-20 text-red-400/10" />
        <p className="text-[11px] font-bold text-red-400">Healthcare on-demand</p>
        <p className="mt-1 text-[26px] font-black leading-tight">Your health,<br />our priority.</p>
        <p className="mt-2 text-[11px] text-[#aaa8b7]">Connect with certified doctors, get medicines delivered, and more.</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-400/15 px-3 py-1.5">
          <span className="size-1.5 rounded-full bg-red-400 animate-pulse" />
          <span className="text-[10px] font-bold text-red-400">Coming Soon — Join Waitlist</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        {STATS.map(({ value, label }) => (
          <div key={label}
            className="rounded-[16px] border border-white/[0.07] bg-white/[0.04] py-3 text-center">
            <p className="text-[18px] font-black text-[#afa5ff]">{value}</p>
            <p className="text-[10px] text-[#aaa8b7]">{label}</p>
          </div>
        ))}
      </div>

      {/* Services */}
      <section>
        <p className="mb-3 text-[13px] font-black">Our Services</p>
        <div className="space-y-2">
          {SERVICES.map(({ icon: Icon, label, sub, badge, badgeColor, iconColor }) => (
            <div key={label}
              className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] p-4">
              <div className={`grid size-10 shrink-0 place-items-center rounded-[14px] ${iconColor}`}>
                <Icon className="size-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-bold">{label}</p>
                <p className="text-[10px] text-[#aaa8b7]">{sub}</p>
              </div>
              {badge && (
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-black ${badgeColor}`}>
                  {badge}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Trust badges */}
      <div className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-4 py-3">
        <Shield className="size-5 shrink-0 text-emerald-400" />
        <div>
          <p className="text-[12px] font-bold">Certified & Insured</p>
          <p className="text-[10px] text-[#aaa8b7]">All doctors are licensed and background-checked</p>
        </div>
      </div>

      {/* CTA */}
      <button className="w-full h-12 rounded-[20px] border border-red-400/30 bg-red-400/10 text-[13px] font-black text-red-400">
        Get Early Access
      </button>
    </div>
  );
}
