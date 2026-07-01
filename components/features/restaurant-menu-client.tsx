"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, Minus, ShoppingCart, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type FoodItem = { id: string; name: string; description: string | null; price: number; category: string; image: string | null };
type CartItem = FoodItem & { quantity: number };

export function RestaurantMenuClient({
  restaurantId, restaurantName, foodItems, categories, walletBalance
}: {
  restaurantId: string; restaurantName: string;
  foodItems: FoodItem[]; categories: string[]; walletBalance: number;
}) {
  const [cart, setCart]           = useState<Map<string, CartItem>>(new Map());
  const [activeTab, setActiveTab] = useState(categories[0] ?? "");
  const [isPending, startTransition] = useTransition();
  const [ordered, setOrdered]     = useState(false);

  const cartItems  = Array.from(cart.values());
  const cartTotal  = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount  = cartItems.reduce((s, i) => s + i.quantity, 0);

  function add(item: FoodItem) {
    setCart(p => { const n = new Map(p); const e = n.get(item.id);
      n.set(item.id, e ? { ...e, quantity: e.quantity + 1 } : { ...item, quantity: 1 }); return n; });
  }
  function remove(id: string) {
    setCart(p => { const n = new Map(p); const e = n.get(id);
      if (!e) return p; e.quantity <= 1 ? n.delete(id) : n.set(id, { ...e, quantity: e.quantity - 1 }); return n; });
  }

  function handleOrder() {
    if (cartCount === 0) return;
    if (walletBalance < cartTotal) { toast.error("Insufficient wallet balance"); return; }
    startTransition(async () => {
      try {
        const r = await fetch("/api/orders", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            restaurant_id: restaurantId,
            total: Math.round(cartTotal * 100) / 100,
            payment_method: "wallet",
            items: cartItems.map(i => ({ food_item_id: i.id, quantity: i.quantity, subtotal: Math.round(i.price * i.quantity * 100) / 100 })),
          }),
        });
        if (!r.ok) throw new Error((await r.json()).error ?? "Order failed");
        await fetch("/api/wallet", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "payment", amount: Math.round(cartTotal * 100) / 100, description: `Order from ${restaurantName}` }),
        });
        setOrdered(true); setCart(new Map()); toast.success(`Order placed at ${restaurantName}!`);
      } catch (e) { toast.error(String(e)); }
    });
  }

  if (ordered) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-10 text-center">
        <div className="grid size-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
          <Check className="size-7" />
        </div>
        <div>
          <p className="text-[17px] font-black">Order Placed!</p>
          <p className="mt-1 text-[12px] text-[#aaa8b7]">Your food from {restaurantName} is being prepared.</p>
        </div>
        <button onClick={() => setOrdered(false)}
          className="mt-2 h-11 w-full rounded-[18px] border border-white/10 bg-white/[0.05] text-[13px] font-bold">
          Order Again
        </button>
      </div>
    );
  }

  const filtered = foodItems.filter(i => activeTab === "" || i.category === activeTab);

  return (
    <div className="relative">
      {/* Category tabs */}
      {categories.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 pb-3">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveTab(cat)}
              className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-all",
                activeTab === cat
                  ? "border-[#afa5ff] bg-[#afa5ff] text-[#111116]"
                  : "border-white/10 bg-white/[0.05] text-[#aaa8b7]")}>
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Items */}
      <div className="space-y-2 px-4">
        {filtered.map(item => {
          const ci = cart.get(item.id);
          return (
            <div key={item.id} className="flex items-center gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.04] p-3">
              <div className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-white/[0.06] text-[#6b6980]">
                <ShoppingCart className="size-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-[13px] font-bold">{item.name}</p>
                {item.description && <p className="truncate text-[10px] text-[#aaa8b7]">{item.description}</p>}
                <p className="mt-0.5 text-[12px] font-bold text-[#afa5ff]">${Number(item.price).toFixed(2)}</p>
              </div>
              {ci ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => remove(item.id)}
                    className="grid size-7 place-items-center rounded-[9px] border border-white/10 bg-white/[0.06]">
                    <Minus className="size-3" />
                  </button>
                  <span className="w-4 text-center text-[13px] font-black">{ci.quantity}</span>
                  <button onClick={() => add(item)}
                    className="grid size-7 place-items-center rounded-[9px] bg-[#afa5ff] text-[#111116]">
                    <Plus className="size-3" />
                  </button>
                </div>
              ) : (
                <button onClick={() => add(item)}
                  className="grid size-7 place-items-center rounded-[9px] bg-[#afa5ff] text-[#111116] shrink-0">
                  <Plus className="size-3.5" />
                </button>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="py-6 text-center text-[12px] text-[#aaa8b7]">No items in this category.</p>
        )}
      </div>

      {/* Sticky cart bar */}
      {cartCount > 0 && (
        <div className="sticky bottom-0 mx-4 mt-4 mb-2 rounded-[20px] border border-white/10 bg-[#1c1c26]/98 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] text-[#aaa8b7]">{cartCount} item{cartCount !== 1 ? "s" : ""} · Wallet ${walletBalance.toFixed(2)}</p>
              <p className="text-[16px] font-black">${cartTotal.toFixed(2)}</p>
            </div>
            <button onClick={handleOrder} disabled={isPending}
              className="rounded-[16px] bg-[#afa5ff] px-5 py-2.5 text-[12px] font-black text-[#111116] disabled:opacity-50 shadow-[0_4px_14px_rgba(175,165,255,0.35)]">
              {isPending ? "Placing…" : "Place Order"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
