import { auth } from "@/auth";
import { getOrderHistory } from "@/lib/data/orders";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { FoodSubNav } from "@/components/features/food-sub-nav";
import { PageHeader } from "@/components/shared/page-header";

const STATUS_COLORS: Record<string, string> = {
  delivered:        "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  confirmed:        "text-[#afa5ff] bg-[#afa5ff]/10 border-[#afa5ff]/20",
  preparing:        "text-amber-400 bg-amber-400/10 border-amber-400/20",
  out_for_delivery: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  cancelled:        "text-red-400 bg-red-400/10 border-red-400/20",
  pending:          "text-[#aaa8b7] bg-white/[0.06] border-white/10",
};

export default async function FoodOrdersPage() {
  const session = await auth();
  const orders = await getOrderHistory(session!.user.id);

  return (
    <div className="pb-6">
      <FoodSubNav />
      <PageHeader
        title="My Orders"
        subtitle={`${orders.length} order${orders.length !== 1 ? "s" : ""}`}
      />

      <div className="px-4 space-y-2">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[20px] border border-white/[0.07] bg-white/[0.04] px-4 py-14 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-white/[0.05]">
              <ShoppingBag className="size-7 text-[#4a4a5a]" />
            </div>
            <div>
              <p className="text-[13px] font-bold">No orders yet</p>
              <p className="text-[11px] text-[#aaa8b7]">Your food orders will appear here</p>
            </div>
            <Link
              href="/food"
              className="mt-1 rounded-[14px] bg-amber-400 px-5 py-2.5 text-[12px] font-black text-[#111116] shadow-[0_4px_14px_rgba(251,191,36,0.35)]"
            >
              Browse Restaurants
            </Link>
          </div>
        ) : (
          orders.map((order) => {
            const restaurant = order.restaurants as { name?: string } | null;
            const items = order.order_items as Array<{
              quantity: number;
              food_items: { name: string } | null;
            }> | null;
            const statusClass = STATUS_COLORS[order.status] ?? STATUS_COLORS.pending;

            return (
              <div
                key={order.id}
                className="rounded-[18px] border border-white/[0.07] bg-white/[0.04] p-4 active:scale-[0.99] transition-transform"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-9 place-items-center rounded-[13px] bg-amber-400/12 text-amber-400 shrink-0">
                      <ShoppingBag className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold">{restaurant?.name ?? "Restaurant"}</p>
                      {items && items.length > 0 && (
                        <p className="mt-0.5 truncate text-[10px] text-[#aaa8b7]">
                          {items
                            .slice(0, 2)
                            .map((i) => `${i.food_items?.name ?? "Item"} ×${i.quantity}`)
                            .join(", ")}
                          {items.length > 2 ? ` +${items.length - 2} more` : ""}
                        </p>
                      )}
                      <p className="mt-1 text-[10px] text-[#4a4a5a]">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <p className="text-[13px] font-black">${Number(order.total).toFixed(2)}</p>
                    <span className={`rounded-full border px-2 py-0.5 text-[9px] font-black capitalize ${statusClass}`}>
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
