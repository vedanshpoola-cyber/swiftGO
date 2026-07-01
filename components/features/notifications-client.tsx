"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Bell, BellOff, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type Notification = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
};

export function NotificationsClient({
  notifications: initial
}: {
  notifications: Notification[];
}) {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initial);
  const [isPending, startTransition] = useTransition();

  function markRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    startTransition(async () => {
      try {
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id })
        });
        router.refresh();
      } catch {
        // silent
      }
    });
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    startTransition(async () => {
      try {
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ all: true })
        });
        toast.success("All notifications marked as read");
        router.refresh();
      } catch {
        toast.error("Failed to mark as read");
      }
    });
  }

  const unread = notifications.filter((n) => !n.read).length;

  if (notifications.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-4 p-8 text-center">
        <BellOff className="size-10 text-muted" />
        <div>
          <p className="font-bold">No notifications</p>
          <p className="mt-1 text-sm text-muted">
            You&apos;re all caught up!
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {unread > 0 && (
        <div className="flex justify-end">
          <Button
            variant="secondary"
            onClick={markAllRead}
            disabled={isPending}
          >
            <Check className="mr-2 size-4" />
            Mark all as read
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {notifications.map((n) => (
          <Card
            key={n.id}
            className={cn(
              "cursor-pointer p-4 transition-all hover:border-white/20",
              !n.read && "border-accent/30 bg-accent/5"
            )}
            onClick={() => !n.read && markRead(n.id)}
          >
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "mt-0.5 grid size-9 shrink-0 place-items-center rounded-[14px]",
                  n.read ? "bg-white/[0.06] text-muted" : "bg-accent/15 text-accent"
                )}
              >
                <Bell className="size-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-sm font-bold", !n.read && "text-foreground")}>
                    {n.title}
                  </p>
                  {!n.read && (
                    <span className="size-2 shrink-0 rounded-full bg-accent" />
                  )}
                </div>
                <p className="mt-0.5 text-sm text-muted">{n.message}</p>
                <p className="mt-1.5 text-xs text-muted">
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
