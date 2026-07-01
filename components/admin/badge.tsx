import { cn } from "@/lib/utils";

type Variant = "accent" | "success" | "warning" | "danger" | "neutral";

const STYLES: Record<Variant, string> = {
  accent: "bg-accent/15 text-accent border-accent/20",
  success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  danger: "bg-red-500/15 text-red-400 border-red-500/20",
  neutral: "bg-white/[0.06] text-muted border-white/10"
};

export function Badge({ variant = "neutral", children, className }: {
  variant?: Variant; children: React.ReactNode; className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold", STYLES[variant], className)}>
      {children}
    </span>
  );
}

export function statusVariant(status: string): Variant {
  if (["completed", "delivered", "available", "active"].includes(status)) return "success";
  if (["in_progress", "out_for_delivery", "driver_assigned", "confirmed", "preparing"].includes(status)) return "accent";
  if (["pending", "busy"].includes(status)) return "warning";
  if (["cancelled", "offline", "closed"].includes(status)) return "danger";
  return "neutral";
}
