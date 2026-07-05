"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Pencil, X, Check, Loader2 } from "lucide-react";
import { updateProfileAction } from "@/app/actions/profile";
import { useRouter } from "next/navigation";

interface Props {
  fullName: string;
  phone: string;
  avatarUrl: string;
}

export function ProfileEditModal({ fullName, phone, avatarUrl }: Props) {
  const router = useRouter();
  const [open, setOpen]               = useState(false);
  const [name, setName]               = useState(fullName);
  const [phoneVal, setPhoneVal]       = useState(phone);
  const [isPending, startTransition]  = useTransition();

  function handleOpen() {
    setName(fullName);
    setPhoneVal(phone);
    setOpen(true);
  }

  function handleSave() {
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters");
      return;
    }
    startTransition(async () => {
      const fd = new FormData();
      fd.set("full_name", name.trim());
      fd.set("phone", phoneVal.trim());
      fd.set("avatar_url", avatarUrl);
      const result = await updateProfileAction(fd);
      if (result?.ok === false) {
        toast.error(result.message ?? "Failed to save");
      } else {
        toast.success("Profile updated!");
        setOpen(false);
        router.refresh();
      }
    });
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={handleOpen}
        aria-label="Edit profile"
        className="shrink-0 grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.06] text-[#aaa8b7] hover:text-foreground transition-colors"
      >
        <Pencil className="size-3.5" />
      </button>

      {/* Modal overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end"
          onClick={() => !isPending && setOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" />

          {/* Sheet */}
          <div
            className="relative w-full rounded-t-[28px] border-t border-white/10 bg-[#1c1c26] px-5 pt-5 pb-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle */}
            <div className="mx-auto h-1 w-10 rounded-full bg-white/20" />

            {/* Title row */}
            <div className="flex items-center justify-between">
              <p className="text-[16px] font-black">Edit Profile</p>
              <button
                onClick={() => !isPending && setOpen(false)}
                className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05] text-[#aaa8b7]"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Full name */}
            <div>
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-[#6b6980]">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
                placeholder="Your full name"
                className="w-full h-12 rounded-[16px] border border-white/10 bg-white/[0.06] px-4 text-[14px] font-medium outline-none placeholder:text-[#4a4a5a] focus:border-[#afa5ff]/60 disabled:opacity-50 transition-colors"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-[#6b6980]">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneVal}
                onChange={(e) => setPhoneVal(e.target.value)}
                disabled={isPending}
                placeholder="+1 (555) 000-0000"
                className="w-full h-12 rounded-[16px] border border-white/10 bg-white/[0.06] px-4 text-[14px] font-medium outline-none placeholder:text-[#4a4a5a] focus:border-[#afa5ff]/60 disabled:opacity-50 transition-colors"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => !isPending && setOpen(false)}
                disabled={isPending}
                className="flex-1 h-12 rounded-[18px] border border-white/10 bg-white/[0.05] text-[13px] font-bold text-[#aaa8b7] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isPending}
                className="flex-1 h-12 rounded-[18px] bg-[#afa5ff] text-[#111116] text-[13px] font-black shadow-[0_4px_18px_rgba(175,165,255,0.38)] disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Check className="size-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
