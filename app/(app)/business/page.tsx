import Link from "next/link";
import { BriefcaseBusiness, ChevronLeft, Users, TrendingUp, FileText, Clock, Shield, BarChart3 } from "lucide-react";

const PLANS = [
  {
    label: "Starter",
    price: "$49",
    period: "/mo",
    sub: "Up to 10 employees",
    features: ["Ride booking portal", "Monthly invoicing", "Email support"],
    color: "border-white/[0.07]",
    highlight: false,
  },
  {
    label: "Business",
    price: "$149",
    period: "/mo",
    sub: "Up to 50 employees",
    features: ["All Starter features", "Expense dashboard", "Priority support", "Custom limits"],
    color: "border-[#afa5ff]/30",
    highlight: true,
  },
  {
    label: "Enterprise",
    price: "Custom",
    period: "",
    sub: "Unlimited employees",
    features: ["Dedicated account manager", "API access", "Custom SLA", "White-label option"],
    color: "border-amber-400/20",
    highlight: false,
  },
];

const FEATURES = [
  { icon: FileText,   label: "Centralised Billing",   sub: "One invoice for all employee trips" },
  { icon: BarChart3,  label: "Spend Analytics",        sub: "Real-time dashboards and reports" },
  { icon: Users,      label: "Team Management",        sub: "Add, remove, and set limits per employee" },
  { icon: Shield,     label: "Policy Controls",        sub: "Set ride types, budgets, and time windows" },
];

export default function BusinessPage() {
  return (
    <div className="px-4 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/home"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]">
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-black leading-tight">SwiftBusiness</h1>
          <p className="text-[11px] text-[#aaa8b7]">Mobility solutions for teams</p>
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-[22px] border border-amber-400/20 bg-[linear-gradient(135deg,rgba(255,192,96,0.12),rgba(24,24,32,0.95))] px-5 py-6">
        <BriefcaseBusiness className="absolute right-4 top-4 size-20 text-amber-400/10" />
        <p className="text-[11px] font-bold text-amber-400">For teams of all sizes</p>
        <p className="mt-1 text-[26px] font-black leading-tight">Move your<br />business forward.</p>
        <p className="mt-2 text-[11px] text-[#aaa8b7]">Corporate accounts, expense management, and team mobility — all in one place.</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1.5">
          <span className="size-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-[10px] font-bold text-amber-400">Early Access — Sign Up Now</span>
        </div>
      </div>

      {/* Features grid */}
      <section>
        <p className="mb-3 text-[13px] font-black">Built for Business</p>
        <div className="grid grid-cols-2 gap-2">
          {FEATURES.map(({ icon: Icon, label, sub }) => (
            <div key={label}
              className="rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-3 py-3">
              <div className="grid size-8 place-items-center rounded-[12px] bg-amber-400/15 text-amber-400 mb-2">
                <Icon className="size-4" />
              </div>
              <p className="text-[11px] font-bold">{label}</p>
              <p className="mt-0.5 text-[10px] text-[#aaa8b7]">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section>
        <p className="mb-3 text-[13px] font-black">Pricing Plans</p>
        <div className="space-y-2.5">
          {PLANS.map(({ label, price, period, sub, features, color, highlight }) => (
            <div key={label}
              className={`rounded-[20px] border ${color} ${highlight ? "bg-[#afa5ff]/[0.06]" : "bg-white/[0.04]"} px-4 py-4`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-black">{label}</p>
                    {highlight && (
                      <span className="rounded-full bg-[#afa5ff]/15 px-2 py-0.5 text-[9px] font-black text-[#afa5ff]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#aaa8b7]">{sub}</p>
                </div>
                <div className="text-right">
                  <span className="text-[18px] font-black text-[#afa5ff]">{price}</span>
                  <span className="text-[10px] text-[#aaa8b7]">{period}</span>
                </div>
              </div>
              <ul className="space-y-1">
                {features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-[11px] text-[#aaa8b7]">
                    <span className="size-1 rounded-full bg-[#afa5ff] shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <button className="w-full h-12 rounded-[20px] bg-[#afa5ff] text-[#111116] text-[13px] font-black shadow-[0_4px_14px_rgba(175,165,255,0.35)]">
        Request a Demo
      </button>
    </div>
  );
}
