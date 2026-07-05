"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Navigation, Globe2, Eye, EyeOff, Car, ShoppingBag, Wallet } from "lucide-react";
import { toast } from "sonner";

const FEATURES = [
  { icon: Car,         label: "SwiftRide",   sub: "Book a ride in seconds" },
  { icon: ShoppingBag, label: "SwiftFood",   sub: "Order from top restaurants" },
  { icon: Wallet,      label: "SwiftWallet", sub: "Pay, top up, transfer" },
];

export default function LandingPage() {
  const [tab, setTab] = useState<"signin" | "join">("signin");
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleGoogle() {
    signIn("google", { callbackUrl: "/home" });
  }

  function handleEmailAuth() {
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    if (tab === "join") {
      if (!name.trim()) { toast.error("Enter your name"); return; }
      if (password !== confirm) { toast.error("Passwords don't match"); return; }
      if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    }
    startTransition(async () => {
      if (tab === "signin") {
        const res = await signIn("credentials", {
          email, password, redirect: false, callbackUrl: "/home",
        });
        if (res?.error) toast.error("Invalid email or password");
        else if (res?.url) window.location.href = res.url;
      } else {
        // Register: call our register API then sign in
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, name }),
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error ?? "Registration failed");
          // Auto sign in after register
          const si = await signIn("credentials", {
            email, password, redirect: false, callbackUrl: "/home",
          });
          if (si?.url) window.location.href = si.url;
          else toast.error("Registered! Please sign in.");
        } catch (e) { toast.error(String(e)); }
      }
    });
  }

  function handleForgotPassword() {
    if (!email.trim()) { toast.error("Enter your email address first"); return; }
    toast.success(`Password reset link sent to ${email}`);
  }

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

        <div id="app-content" className="flex flex-col px-5 pb-10">

          {/* Hero */}
          <div className="mt-8 mb-6 text-center">
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-[22px] bg-[linear-gradient(135deg,#afa5ff,#fbfaff_48%,#7067d9)] shadow-[0_8px_32px_rgba(175,165,255,0.45)]">
              <Navigation className="size-8 text-[#111116]" />
            </div>
            <h1 className="text-[34px] font-black leading-none tracking-tight">SwiftGo</h1>
            <p className="mt-2 text-[13px] text-[#aaa8b7]">Your urban mobility super app</p>
          </div>

          {/* Map preview */}
          <div className="map-surface relative h-[140px] rounded-[22px] border border-white/[0.07] mb-5">
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-[#19191f]/90 px-4 py-1.5 text-[11px] font-bold text-[#afa5ff] backdrop-blur-md whitespace-nowrap">
              🚀 Moving cities forward
            </div>
          </div>

          {/* Features */}
          <div className="space-y-2 mb-5">
            {FEATURES.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3 rounded-[16px] border border-white/[0.07] bg-white/[0.04] px-4 py-3">
                <div className="grid size-8 shrink-0 place-items-center rounded-[12px] bg-[#afa5ff]/15 text-[#afa5ff]">
                  <Icon className="size-4" />
                </div>
                <div>
                  <p className="text-[12px] font-bold">{label}</p>
                  <p className="text-[10px] text-[#aaa8b7]">{sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Auth card */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#1c1c26] px-5 py-5 space-y-3">

            {/* Tab switcher */}
            <div className="grid grid-cols-2 gap-1.5 rounded-[16px] border border-white/10 bg-white/[0.04] p-1.5">
              <button
                onClick={() => setTab("signin")}
                className={`h-9 rounded-[12px] text-[11px] font-black transition-all ${
                  tab === "signin" ? "bg-[#afa5ff] text-[#111116]" : "text-[#6b6980]"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setTab("join")}
                className={`h-9 rounded-[12px] text-[11px] font-black transition-all ${
                  tab === "join" ? "bg-[#afa5ff] text-[#111116]" : "text-[#6b6980]"
                }`}
              >
                Join Now
              </button>
            </div>

            <h2 className="text-[20px] font-black">
              {tab === "signin" ? "Welcome Back" : "Create Account"}
            </h2>

            <div className="space-y-2.5">
              {tab === "join" && (
                <input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50"
                />
              )}
              <input
                type="email"
                placeholder="you@swiftgo.app"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50"
              />
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleEmailAuth()}
                  className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 pr-11 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6980]"
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {tab === "join" && (
                <div className="relative">
                  <input
                    type={showPw2 ? "text" : "password"}
                    placeholder="Confirm password"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleEmailAuth()}
                    className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 pr-11 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw2(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6980]"
                  >
                    {showPw2 ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleEmailAuth}
              disabled={isPending}
              className="w-full h-12 rounded-[20px] bg-[#afa5ff] text-[#111116] text-[14px] font-black shadow-[0_6px_20px_rgba(175,165,255,0.38)] active:scale-[0.98] transition-transform disabled:opacity-60"
            >
              {isPending
                ? (tab === "signin" ? "Signing in…" : "Creating account…")
                : (tab === "signin" ? "Sign In" : "Create Account")}
            </button>

            {tab === "signin" && (
              <button
                onClick={handleForgotPassword}
                className="w-full text-center text-[11px] font-bold text-[#afa5ff]"
              >
                Forgot Password?
              </button>
            )}

            <div className="flex items-center gap-3 text-[10px] font-black text-[#6b6980] before:h-px before:flex-1 before:bg-white/10 after:h-px after:flex-1 after:bg-white/10">
              OR
            </div>

            <button
              onClick={handleGoogle}
              className="w-full flex items-center justify-center gap-2 h-11 rounded-[18px] border border-white/10 bg-white/[0.05] text-[13px] font-bold active:bg-white/[0.08] transition-colors"
            >
              <Globe2 className="size-4 text-[#afa5ff]" />
              Continue with Google
            </button>

            <p className="text-center text-[10px] leading-relaxed text-[#6b6980]">
              By continuing you agree to SwiftGo&apos;s{" "}
              <span className="text-[#afa5ff] cursor-pointer">Terms</span> and{" "}
              <span className="text-[#afa5ff] cursor-pointer">Privacy Policy</span>.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] text-[#6b6980]">
            {["About", "Careers", "Privacy", "Terms", "Contact"].map(l => (
              <span key={l} className="cursor-pointer hover:text-[#aaa8b7]">{l}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
