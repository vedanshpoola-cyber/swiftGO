"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, AdminSelect } from "@/components/admin/crud-modal";
import { Badge, statusVariant } from "@/components/admin/badge";
import { ActionBtn, CancelBtn, SaveBtn } from "@/components/admin/users-table";
import { updateOrderStatusAction } from "@/app/actions/admin";

type Order = {
  id: string; total: number; status: string; payment_method: string; created_at: string;
  users?: { full_name: string; email: string } | null;
  restaurants?: { name: string } | null;
  order_items?: { quantity: number; food_items?: { name: string; price: number } | null }[];
};

const ORDER_STATUSES = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"] as const;

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [editing, setEditing] = useState<Order | null>(null);
  const [status, setStatus] = useState<typeof ORDER_STATUSES[number]>("pending");
  const [isPending, startTransition] = useTransition();

  function openEdit(o: Order) { setEditing(o); setStatus(o.status as typeof ORDER_STATUSES[number]); }

  function handleSave() {
    if (!editing) return;
    startTransition(async () => {
      try { await updateOrderStatusAction(editing.id, status); toast.success("Status updated"); setEditing(null); }
      catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <>
      <DataTable
        rows={orders} keyExtractor={o => o.id} searchFields={["status", "payment_method"]}
        emptyMessage="No orders yet."
        columns={[
          { key: "id", label: "Order ID", render: o => <span className="font-mono text-xs text-muted">{o.id.slice(0, 8)}…</span> },
          { key: "users", label: "Customer", render: o => <span>{o.users?.full_name ?? "—"}</span> },
          { key: "restaurants", label: "Restaurant", render: o => <span>{o.restaurants?.name ?? "—"}</span> },
          { key: "total", label: "Total", render: o => <span className="font-bold text-accent">${Number(o.total).toFixed(2)}</span> },
          { key: "status", label: "Status", render: o => <Badge variant={statusVariant(o.status)}>{o.status.replace("_", " ")}</Badge> },
          { key: "payment_method", label: "Payment" },
          { key: "created_at", label: "Date", render: o => <span className="text-xs text-muted">{new Date(o.created_at).toLocaleDateString()}</span> }
        ]}
        actions={o => <ActionBtn onClick={() => openEdit(o)}>Update Status</ActionBtn>}
      />
      <CrudModal open={!!editing} onClose={() => setEditing(null)} title="Update Order Status" size="sm">
        <p className="text-sm text-muted">Order <span className="font-mono">{editing?.id.slice(0, 8)}</span> · {editing?.restaurants?.name}</p>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Status</span>
          <AdminSelect value={status} onChange={e => setStatus(e.target.value as typeof ORDER_STATUSES[number])}>
            {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
          </AdminSelect>
        </label>
        <div className="flex justify-end gap-2"><CancelBtn onClick={() => setEditing(null)} /><SaveBtn onClick={handleSave} loading={isPending} /></div>
      </CrudModal>
    </>
  );
}
