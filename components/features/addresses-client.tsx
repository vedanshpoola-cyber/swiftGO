"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { MapPin, Plus, Trash2, Star, X, Check, Loader2, Home, Briefcase } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type Address = {
  id: string;
  title: string;
  address: string;
  is_default: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

const QUICK_LABELS = ["Home", "Work", "Gym", "Other"];

function titleIcon(title: string) {
  if (title.toLowerCase() === "home") return <Home className="size-4" />;
  if (title.toLowerCase() === "work") return <Briefcase className="size-4" />;
  return <MapPin className="size-4" />;
}

export function AddressesClient({ addresses: initial }: { addresses: Address[] }) {
  const router = useRouter();
  const [addresses, setAddresses] = useState(initial);
  const [showForm, setShowForm]   = useState(false);
  const [title, setTitle]         = useState("");
  const [address, setAddress]     = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [isPending, start]        = useTransition();

  function resetForm() {
    setTitle(""); setAddress(""); setIsDefault(false); setShowForm(false);
  }

  function handleAdd() {
    if (title.trim().length < 2) { toast.error("Label must be at least 2 characters"); return; }
    if (address.trim().length < 5) { toast.error("Enter a valid address"); return; }
    start(async () => {
      try {
        const res = await fetch("/api/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: title.trim(), address: address.trim(), is_default: isDefault }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Failed to add address");
        toast.success("Address saved!");
        resetForm();
        router.refresh();
        setAddresses((prev) => [json.data, ...prev]);
      } catch (e) { toast.error(String(e)); }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Remove this address?")) return;
    start(async () => {
      try {
        const res = await fetch(`/api/addresses?id=${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");
        toast.success("Address removed");
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        router.refresh();
      } catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <div className="px-4 space-y-3 mt-3">
      {/* Address cards */}
      {addresses.length === 0 && !showForm && (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border border-white/[0.07] bg-white/[0.04] px-4 py-12 text-center">
          <MapPin className="size-10 text-[#4a4a5a]" />
          <p className="text-[13px] font-bold">No saved addresses</p>
          <p className="text-[11px] text-[#aaa8b7]">Add your home, work, and frequent locations</p>
        </div>
      )}

      {addresses.map((addr) => (
        <div
          key={addr.id}
          className={cn(
            "flex items-center gap-3 rounded-[18px] border bg-white/[0.04] px-4 py-3.5",
            addr.is_default ? "border-[#afa5ff]/30" : "border-white/[0.07]"
          )}
        >
          <div className={cn(
            "grid size-9 place-items-center rounded-[13px] shrink-0",
            addr.is_default ? "bg-[#afa5ff]/15 text-[#afa5ff]" : "bg-white/[0.07] text-[#aaa8b7]"
          )}>
            {titleIcon(addr.title)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[13px] font-bold">{addr.title}</p>
              {addr.is_default && (
                <span className="rounded-full bg-[#afa5ff]/15 px-2 py-0.5 text-[9px] font-black text-[#afa5ff]">Default</span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[11px] text-[#aaa8b7]">{addr.address}</p>
          </div>
          <button
            onClick={() => handleDelete(addr.id)}
            disabled={isPending}
            className="grid size-8 place-items-center rounded-[12px] border border-red-400/20 bg-red-400/8 text-red-400 shrink-0 active:scale-95 transition-transform"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}

      {/* Add form */}
      {showForm && (
        <div className="rounded-[20px] border border-[#afa5ff]/25 bg-[#afa5ff]/[0.05] px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-black">New Address</p>
            <button onClick={resetForm} className="grid size-7 place-items-center rounded-[10px] border border-white/10 bg-white/[0.05] text-[#aaa8b7]">
              <X className="size-3.5" />
            </button>
          </div>

          {/* Quick label chips */}
          <div className="flex gap-2 flex-wrap">
            {QUICK_LABELS.map((l) => (
              <button
                key={l}
                onClick={() => setTitle(l)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-bold transition-all",
                  title === l
                    ? "border-[#afa5ff] bg-[#afa5ff] text-[#111116]"
                    : "border-white/10 bg-white/[0.05] text-[#aaa8b7]"
                )}
              >
                {l}
              </button>
            ))}
          </div>

          <div>
            <p className="mb-1 text-[10px] font-black uppercase tracking-wider text-[#6b6980]">Label</p>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Home, Work, Gym"
              className="w-full h-11 rounded-[14px] border border-white/10 bg-white/[0.06] px-4 text-[13px] outline-none placeholder:text-[#4a4a5a] focus:border-[#afa5ff]/50"
            />
          </div>
          <div>
            <p className="mb-1 text-[10px] font-black uppercase tracking-wider text-[#6b6980]">Full Address</p>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main Street, City"
              className="w-full h-11 rounded-[14px] border border-white/10 bg-white/[0.06] px-4 text-[13px] outline-none placeholder:text-[#4a4a5a] focus:border-[#afa5ff]/50"
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="size-4 accent-[#afa5ff] rounded"
            />
            <span className="text-[12px] font-bold">Set as default address</span>
          </label>

          <div className="flex gap-2 pt-1">
            <button onClick={resetForm} className="flex-1 h-11 rounded-[16px] border border-white/10 bg-white/[0.05] text-[12px] font-bold">
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={isPending}
              className="flex-1 h-11 rounded-[16px] bg-[#afa5ff] text-[#111116] text-[12px] font-black disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              {isPending ? "Saving…" : "Save Address"}
            </button>
          </div>
        </div>
      )}

      {/* Add button */}
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 h-12 rounded-[18px] border border-dashed border-[#afa5ff]/30 bg-[#afa5ff]/[0.05] text-[12px] font-bold text-[#afa5ff] active:scale-[0.98] transition-transform"
        >
          <Plus className="size-4" />
          Add New Address
        </button>
      )}
    </div>
  );
}
