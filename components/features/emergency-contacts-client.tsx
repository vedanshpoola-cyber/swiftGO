"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Phone, Plus, Trash2, X, Check, Loader2, UserCircle } from "lucide-react";
import { useRouter } from "next/navigation";

type Contact = { id: string; name: string; phone: string; created_at: string };

export function EmergencyContactsClient({ contacts: initial }: { contacts: Contact[] }) {
  const router = useRouter();
  const [contacts, setContacts]   = useState(initial);
  const [showForm, setShowForm]   = useState(false);
  const [name, setName]           = useState("");
  const [phone, setPhone]         = useState("");
  const [isPending, start]        = useTransition();

  function resetForm() { setName(""); setPhone(""); setShowForm(false); }

  function handleAdd() {
    if (name.trim().length < 2)  { toast.error("Name must be at least 2 characters"); return; }
    if (phone.trim().length < 5) { toast.error("Enter a valid phone number"); return; }
    start(async () => {
      try {
        const res = await fetch("/api/emergency-contacts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Failed");
        toast.success("Contact added!");
        setContacts((prev) => [json.data, ...prev]);
        resetForm();
        router.refresh();
      } catch (e) { toast.error(String(e)); }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Remove this emergency contact?")) return;
    start(async () => {
      try {
        const res = await fetch(`/api/emergency-contacts?id=${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");
        toast.success("Contact removed");
        setContacts((prev) => prev.filter((c) => c.id !== id));
        router.refresh();
      } catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <div className="px-4 space-y-3 mt-4">
      {contacts.length === 0 && !showForm && (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border border-white/[0.07] bg-white/[0.04] px-4 py-12 text-center">
          <Phone className="size-10 text-[#4a4a5a]" />
          <p className="text-[13px] font-bold">No emergency contacts</p>
          <p className="text-[11px] text-[#aaa8b7]">Add a trusted person who can be reached in an emergency</p>
        </div>
      )}

      {contacts.map((c) => (
        <div key={c.id} className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-4 py-3.5">
          <div className="grid size-9 place-items-center rounded-[13px] bg-red-400/15 text-red-400 shrink-0">
            <UserCircle className="size-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold">{c.name}</p>
            <p className="text-[11px] text-[#aaa8b7]">{c.phone}</p>
          </div>
          <button
            onClick={() => handleDelete(c.id)}
            disabled={isPending}
            className="grid size-8 place-items-center rounded-[12px] border border-red-400/20 bg-red-400/8 text-red-400 shrink-0 active:scale-95 transition-transform"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}

      {showForm && (
        <div className="rounded-[20px] border border-red-400/20 bg-red-400/[0.05] px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-black">Add Contact</p>
            <button onClick={resetForm} className="grid size-7 place-items-center rounded-[10px] border border-white/10 bg-white/[0.05] text-[#aaa8b7]">
              <X className="size-3.5" />
            </button>
          </div>
          <div>
            <p className="mb-1 text-[10px] font-black uppercase tracking-wider text-[#6b6980]">Full Name</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="w-full h-11 rounded-[14px] border border-white/10 bg-white/[0.06] px-4 text-[13px] outline-none placeholder:text-[#4a4a5a] focus:border-red-400/40"
            />
          </div>
          <div>
            <p className="mb-1 text-[10px] font-black uppercase tracking-wider text-[#6b6980]">Phone Number</p>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full h-11 rounded-[14px] border border-white/10 bg-white/[0.06] px-4 text-[13px] outline-none placeholder:text-[#4a4a5a] focus:border-red-400/40"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={resetForm} className="flex-1 h-11 rounded-[16px] border border-white/10 bg-white/[0.05] text-[12px] font-bold">
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={isPending}
              className="flex-1 h-11 rounded-[16px] bg-red-400 text-white text-[12px] font-black disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              {isPending ? "Saving…" : "Save Contact"}
            </button>
          </div>
        </div>
      )}

      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 h-12 rounded-[18px] border border-dashed border-red-400/30 bg-red-400/[0.05] text-[12px] font-bold text-red-400 active:scale-[0.98] transition-transform"
        >
          <Plus className="size-4" />
          Add Emergency Contact
        </button>
      )}

      <p className="text-center text-[10px] text-[#4a4a5a] pb-2">
        You can add up to 5 emergency contacts
      </p>
    </div>
  );
}
