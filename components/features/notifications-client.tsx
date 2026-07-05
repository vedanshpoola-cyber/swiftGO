"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type Notification = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
};

const TYPE_STYLES: Record<string, string> = {
  ride:   "bg-[#afa5ff]/15 text-[#afa5ff]",
  food:   "bg-amber-400/15 text-amber-400",
  wallet: "bg-emerald-500/15 text-emerald-400",
  safety: "bg-red-400/15 text-red-400",
  promo:  "bg-[#afa5ff]/15 text-[#afa5ff]",
};

export function NotificationsClient({ notifications: initial }: { notifications: Notification[] }) {
  const router = useRouter();
  const [items, setItems]            = useState(initial);
  const [isPending, startTransition] = useTransition();

  function markRead(id: string) {
    setItems((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
    startTransition(async () => {
      try {
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        router.refresh();
      } catch { /* silent — optimistic update already applied */ }
    });
  }

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    startTransition(async () => {
      try {
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ all: true }),
        });
        toast.success("All caught up!");
        router.refresh();
      } catch {
        toast.error("Failed to mark as read");
      }
    });
  }

  const unread = items.filter((n) => !n.read).length;

  /* ── Empty state ── */
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-16 text-center">
        <div className="grid size-16 place-items-center rounded-full bg-white/[0.06]">
          <BellOff className="size-7 text-[#4a4a5a]" />
        </div>
        <div>
          <p className="text-[14px] font-black">All caught up!</p>
          <p className="mt-1 text-[11px] text-[#aaa8b7]">No notifications yet. They&apos;ll appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 space-y-3">
      {/* Mark all read */}
      {unread > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-[#aaa8b7]">
            <span className="font-black text-[#afa5ff]">{unread}</span> unread
          </p>
          <button
            onClick={markAllRead}
            disabled={isPending}
            className="flex items-center gap-1.5 rounded-full border border-[#afa5ff]/25 bg-[#afa5ff]/10 px-3 py-1.5 text-[10px] font-black text-[#afa5ff] disabled:opacity-50 active:scale-95 transition-transform"
          >
            <CheckCheck className="size-3" />
            Mark all read
          </button>
        </div>
      )}

      {/* Notification cards */}
      <div className="space-y-2">
        {items.map((n) => (
          <button
            key={n.id}
            onClick={() => !n.read && markRead(n.id)}
            className={cn(
              "w-full text-left rounded-[18px] border p-4 transition-all duration-150 active:scale-[0.98]",
              n.read
                ? "border-white/[0.06] bg-white/[0.03]"
                : "border-[#afa5ff]/25 bg-[#afa5ff]/[0.06] shadow-[0_2px_12px_rgba(175,165,255,0.08)]"
            )}
          >
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={cn(
                "mt-0.5 grid size-9 shrink-0 place-items-center rounded-[13px]",
                n.read ? "bg-white/[0.06] text-[#4a4a5a]" : "bg-[#afa5ff]/15 text-[#afa5ff]"
              )}>
                <Bell className="size-4" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn(
                    "text-[13px] font-bold leading-tight",
                    n.read ? "text-[#aaa8b7]" : "text-white"
                  )}>
                    {n.title}
                  </p>
                  {/* Unread indicator */}
                  {!n.read && (
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-[#afa5ff] shadow-[0_0_6px_rgba(175,165,255,0.9)]" />
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-[#6b6980] leading-relaxed">{n.message}</p>
                <p className="mt-1.5 text-[9px] text-[#4a4a5a]">
                  {new Date(n.created_at).toLocaleString(undefined, {
                    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
