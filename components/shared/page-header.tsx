import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  /** Extra content rendered to the right of title (e.g. a count badge) */
  right?: React.ReactNode;
}

/**
 * Consistent top header for every sub-page.
 * Used on: notifications, ride/history, food/orders, addresses,
 * emergency-contacts, delivery, mart, health, ev-rental, business, services.
 */
export function PageHeader({ title, subtitle, backHref, right }: PageHeaderProps) {
  return (
    <div className="flex items-center gap-3 px-4 pt-2 pb-3">
      {backHref && (
        <Link
          href={backHref}
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05] shrink-0 active:scale-95 transition-transform"
          aria-label="Go back"
        >
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-[18px] font-black leading-tight truncate">{title}</h1>
        {subtitle && (
          <p className="text-[10px] text-[#aaa8b7] mt-0.5">{subtitle}</p>
        )}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}
