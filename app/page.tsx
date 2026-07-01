"use client";

import Image from "next/image";
import { signIn } from "next-auth/react";
import { Navigation, Globe2, Apple, Car, ShoppingBag, Wallet } from "lucide-react";

const FEATURES = [
  { icon: Car,          label: "SwiftRide",     sub: "Book a ride in seconds" },
  { icon: ShoppingBag,  label: "SwiftFood",     sub: "Order from top restaurants" },
  { icon: Wallet,       label: "SwiftWallet",   sub: "Pay, top up, transfer" },
];

export default function LandingPage() {
  return (
    <div id="app-viewport">
      <div id="app-frame" style={{ background: "#121218" }}>

        {/* Status bar */}
        <div className="flex shrink-0 items-center justify-between px-6 pt-3 pb-1">
          <span className="text-[11px] font-semibold text-white/40">9:41</span>
          <div className="flex items-center gap-1">
            <span className="h-2 w-4 rounded-sm border border-white/30 p-px">
              <span className="block h-full w-3/4 rounded-[1px] bg-white/60" />
            </span>
          </div>
        </div>

        {/* Scrollable content */}
        <div id="app-content" className="flex flex-col px-5 pb-10">

          {/* Hero */}
          <div className="mt-8 mb-8 text-center">
            <div className="mx-auto mb-5 grid size-16 place-items-center rounded-[22px] bg-[linear-gradient(135deg,#afa5ff,#fbfaff_48%,#7067d9)] shadow-[0_8px_32px_rgba(175,165,255,0.45)]">
              <Navigation className="size-8 text-[#111116]" />
            </div>
            <h1 className="text-[34px] font-black leading-none tracking-tight">SwiftGo</h1>
            <p className="mt-2 text-[13px] text-[#aaa8b7]">Your urban mobility super app</p>
          </div>

          {/* Map preview */}
          <div className="map-surface relative h-[180px] rounded-[24px] border border-white/[0.07] mb-6">
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-[#19191f]/90 px-4 py-1.5 text-[11px] font-bold text-[#afa5ff] backdrop-blur-md whitespace-nowrap">
              🚀 Moving cities forward
            </div>
          </div>

          {/* Feature cards */}
          <div className="space-y-2.5 mb-8">
            {FEATURES.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3.5 rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-4 py-3.5">
                <div className="grid size-9 shrink-0 place-items-center rounded-[13px] bg-[#afa5ff]/15 text-[#afa5ff]">
                  <Icon className="size-4" />
                </div>
                <div>
                  <p className="text-[13px] font-bold">{label}</p>
                  <p className="text-[11px] text-[#aaa8b7]">{sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Auth card */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#1c1c26] px-5 py-5 space-y-3">
            <div className="grid grid-cols-2 gap-1.5 rounded-[18px] border border-white/10 bg-white/[0.04] p-1.5">
              <button className="h-9 rounded-[13px] bg-[#afa5ff] text-[11px] font-black text-[#111116]">Sign In</button>
              <button className="h-9 rounded-[13px] text-[11px] font-black text-[#6b6980]">Join Now</button>
            </div>

            <h2 className="text-[22px] font-black">Welcome Back</h2>

            <div className="space-y-2.5">
              <input type="email" placeholder="you@swiftgo.app"
                className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50" />
              <input type="password" placeholder="Password"
                className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50" />
            </div>

            <button
              onClick={() => signIn("google", { callbackUrl: "/home" })}
              className="w-full h-12 rounded-[20px] bg-[#afa5ff] text-[#111116] text-[14px] font-black shadow-[0_6px_20px_rgba(175,165,255,0.38)] active:scale-[0.98] transition-transform"
            >
              Enter Dashboard
            </button>

            <button className="w-full text-center text-[11px] font-bold text-[#afa5ff]">
              Forgot Password
            </button>

            <div className="flex items-center gap-3 text-[10px] font-black text-[#6b6980]
              before:h-px before:flex-1 before:bg-white/10
              after:h-px after:flex-1 after:bg-white/10">
              OR SECURE CONNECT
            </div>

            <button
              onClick={() => signIn("google", { callbackUrl: "/home" })}
              className="w-full flex items-center justify-center gap-2 h-11 rounded-[18px] border border-white/10 bg-white/[0.05] text-[13px] font-bold active:bg-white/[0.08] transition-colors"
            >
              <Globe2 className="size-4 text-[#afa5ff]" />
              Continue with Google
            </button>

            <button className="w-full flex items-center justify-center gap-2 h-11 rounded-[18px] border border-white/10 bg-white/[0.05] text-[13px] font-bold">
              <Apple className="size-4" />
              Continue with Apple
            </button>

            <p className="text-center text-[10px] leading-relaxed text-[#6b6980]">
              By continuing, you agree to SwiftGo Terms and Privacy Policy.
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] text-[#6b6980]">
            {["About", "Careers", "Privacy", "Terms", "Contact"].map(l => (
              <a key={l} className="cursor-pointer hover:text-[#aaa8b7]">{l}</a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
