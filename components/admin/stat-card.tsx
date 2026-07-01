import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: LucideIcon;
  accent?: boolean;
}

export function StatCard({ label, value, sub, icon: Icon, accent }: StatCardProps) {
  return (
    <div className={cn(
      "rounded-[24px] border border-white/10 p-5 transition-all",
      accent
        ? "bg-[linear-gradient(135deg,rgba(175,165,255,0.22),rgba(38,38,44,0.9))]"
        : "bg-[rgba(38,38,44,0.72)]"
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted">{label}</p>
          <p className="mt-1 text-[28px] font-black leading-none tracking-tight text-foreground">{value}</p>
          {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
        </div>
        <span className={cn(
          "grid size-10 shrink-0 place-items-center rounded-[14px]",
          accent ? "bg-accent text-[#111116]" : "bg-white/[0.08] text-accent"
        )}>
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}
