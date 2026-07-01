"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, Send, CreditCard, CircleDollarSign, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type Transaction = { id: string; type: string; amount: number; description: string; created_at: string };

const ACTIONS = [
  { label: "Top Up",  icon: Plus,           type: "top_up"  },
  { label: "Send",    icon: Send,           type: "send"    },
  { label: "Request", icon: CircleDollarSign, type: "request" },
  { label: "Pay",     icon: CreditCard,     type: "payment" },
] as const;

const QUICK_AMOUNTS = [20, 50, 100, 200];

export function WalletClient({
  balance,
  transactions,
}: {
  walletId: string;
  balance: number;
  transactions: Transaction[];
}) {
  const router = useRouter();
  const [modal, setModal]           = useState<string | null>(null);
  const [amount, setAmount]         = useState("");
  const [description, setDescription] = useState("");
  const [isPending, startTransition] = useTransition();

  function openModal(type: string) {
    setModal(type);
    setAmount("");
    setDescription(
      type === "top_up" ? "Wallet top up"
      : type === "send" ? "Transfer to friend"
      : type === "request" ? "Request funds"
      : "Payment"
    );
  }

  function handleConfirm() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { toast.error("Enter a valid amount"); return; }
    if ((modal === "send" || modal === "payment") && amt > balance) { toast.error("Insufficient balance"); return; }

    startTransition(async () => {
      try {
        const res = await fetch("/api/wallet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: modal, amount: amt, description }),
        });
        if (!res.ok) throw new Error((await res.json()).error ?? "Failed");
        toast.success("Transaction completed!");
        setModal(null);
        router.refresh();
      } catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <div className="px-4 pb-6 space-y-4">

      {/* Balance card */}
      <div className="rounded-[24px] border border-[#afa5ff]/20 bg-[linear-gradient(135deg,rgba(175,165,255,0.20),rgba(24,24,32,0.95))] px-5 py-5">
        <p className="text-[11px] text-[#aaa8b7]">Total Balance</p>
        <p className="mt-1 text-[38px] font-black leading-none">${balance.toFixed(2)}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-[14px] border border-white/10 bg-white/[0.06] px-3 py-2.5">
            <p className="text-[10px] text-[#aaa8b7]">Swift Points</p>
            <p className="mt-0.5 text-[13px] font-bold">—</p>
          </div>
          <div className="rounded-[14px] border border-white/10 bg-white/[0.06] px-3 py-2.5">
            <p className="text-[10px] text-[#aaa8b7]">Monthly Limit</p>
            <p className="mt-0.5 text-[13px] font-bold">$5,000</p>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-4 gap-2">
        {ACTIONS.map(({ label, icon: Icon, type }) => (
          <button key={type} onClick={() => openModal(type)}
            className="flex flex-col items-center gap-1.5 rounded-[18px] border border-white/[0.07] bg-white/[0.04] py-3 px-1 active:scale-95 transition-transform">
            <Icon className="size-5 text-[#afa5ff]" />
            <span className="text-[10px] font-bold text-[#d5d3e0]">{label}</span>
          </button>
        ))}
      </div>

      {/* Spending analysis */}
      <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] px-4 py-4">
        <p className="text-[12px] font-black mb-3">Spending Analysis</p>
        <div className="flex h-16 items-end gap-1.5">
          {[42, 72, 54, 86, 62, 48, 70].map((h, i) => (
            <div key={i} style={{ height: `${h}%` }}
              className="flex-1 rounded-t-[6px] bg-[linear-gradient(180deg,#afa5ff,rgba(175,165,255,0.15))]" />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[9px] text-[#6b6980]">
          {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => <span key={d}>{d}</span>)}
        </div>
      </div>

      {/* Transactions */}
      {transactions.length > 0 ? (
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.04] overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.06]">
            <p className="text-[12px] font-black">Recent Transactions</p>
          </div>
          {transactions.slice(0, 15).map((tx) => {
            const inflow = tx.type === "top_up" || tx.type === "refund" || tx.type === "request";
            return (
              <div key={tx.id} className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.04] last:border-0">
                <div className={cn("grid size-8 shrink-0 place-items-center rounded-[12px]",
                  inflow ? "bg-emerald-500/12 text-emerald-400" : "bg-red-500/12 text-red-400")}>
                  {inflow ? <ArrowDownLeft className="size-3.5" /> : <ArrowUpRight className="size-3.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[12px] font-bold">{tx.description}</p>
                  <p className="text-[10px] text-[#aaa8b7]">{tx.type.replace("_", " ")} · {new Date(tx.created_at).toLocaleDateString()}</p>
                </div>
                <span className={cn("shrink-0 text-[12px] font-bold", inflow ? "text-emerald-400" : "text-red-400")}>
                  {inflow ? "+" : "-"}${Number(tx.amount).toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-4 py-8 text-center">
          <p className="text-[12px] text-[#aaa8b7]">No transactions yet. Top up to get started!</p>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-end" onClick={() => setModal(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-full rounded-t-[28px] border-t border-white/10 bg-[#1c1c26] px-5 py-5 space-y-4"
            onClick={e => e.stopPropagation()}>
            <div className="mx-auto h-1 w-10 rounded-full bg-white/20" />
            <p className="text-[15px] font-black">
              {modal === "top_up" ? "Top Up Wallet"
               : modal === "send" ? "Send Money"
               : modal === "request" ? "Request Money"
               : "Make Payment"}
            </p>

            {modal === "top_up" && (
              <div className="grid grid-cols-4 gap-2">
                {QUICK_AMOUNTS.map(a => (
                  <button key={a} onClick={() => setAmount(String(a))}
                    className={cn("rounded-[12px] border py-2 text-[12px] font-bold transition-all",
                      amount === String(a)
                        ? "border-[#afa5ff] bg-[#afa5ff]/15 text-[#afa5ff]"
                        : "border-white/10 bg-white/[0.05] text-[#aaa8b7]")}>
                    ${a}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <p className="mb-1.5 text-[10px] font-bold text-[#aaa8b7]">Amount ($)</p>
                <input type="number" min={0.01} step={0.01} value={amount} onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50" />
              </div>
              <div>
                <p className="mb-1.5 text-[10px] font-bold text-[#aaa8b7]">Description</p>
                <input value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="What's this for?"
                  className="w-full h-11 rounded-[16px] border border-white/10 bg-white/[0.05] px-4 text-sm outline-none placeholder:text-[#6b6980] focus:border-[#afa5ff]/50" />
              </div>
            </div>

            <div className="flex gap-3 pb-2">
              <button onClick={() => setModal(null)}
                className="flex-1 h-11 rounded-[18px] border border-white/10 bg-white/[0.05] text-sm font-bold">
                Cancel
              </button>
              <button onClick={handleConfirm} disabled={isPending}
                className="flex-1 h-11 rounded-[18px] bg-[#afa5ff] text-[#111116] text-sm font-black disabled:opacity-50 shadow-[0_4px_14px_rgba(175,165,255,0.35)]">
                {isPending ? "Processing…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
