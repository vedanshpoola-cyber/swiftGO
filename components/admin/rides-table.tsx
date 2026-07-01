"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, AdminSelect } from "@/components/admin/crud-modal";
import { Badge, statusVariant } from "@/components/admin/badge";
import { ActionBtn, CancelBtn, SaveBtn } from "@/components/admin/users-table";
import { updateRideStatusAction } from "@/app/actions/admin";

type Ride = {
  id: string; pickup_address: string; destination_address: string; ride_type: string;
  fare: number; distance: number; status: string; created_at: string;
  users?: { full_name: string } | null;
  drivers?: { full_name: string; vehicle_number: string } | null;
};

const RIDE_STATUSES = ["pending", "confirmed", "driver_assigned", "in_progress", "completed", "cancelled"] as const;

export function RidesTable({ rides }: { rides: Ride[] }) {
  const [editing, setEditing] = useState<Ride | null>(null);
  const [status, setStatus] = useState<typeof RIDE_STATUSES[number]>("pending");
  const [isPending, startTransition] = useTransition();

  function openEdit(r: Ride) { setEditing(r); setStatus(r.status as typeof RIDE_STATUSES[number]); }

  function handleSave() {
    if (!editing) return;
    startTransition(async () => {
      try { await updateRideStatusAction(editing.id, status); toast.success("Status updated"); setEditing(null); }
      catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <>
      <DataTable
        rows={rides} keyExtractor={r => r.id} searchFields={["pickup_address", "destination_address", "ride_type"]}
        emptyMessage="No rides yet."
        columns={[
          { key: "users", label: "Customer", render: r => <span>{r.users?.full_name ?? "—"}</span> },
          { key: "pickup_address", label: "Pickup", render: r => <span className="max-w-[150px] truncate block text-xs">{r.pickup_address}</span> },
          { key: "destination_address", label: "Destination", render: r => <span className="max-w-[150px] truncate block text-xs">{r.destination_address}</span> },
          { key: "ride_type", label: "Type" },
          { key: "fare", label: "Fare", render: r => <span className="font-bold text-accent">${Number(r.fare).toFixed(2)}</span> },
          { key: "distance", label: "Km", render: r => <span>{Number(r.distance).toFixed(1)}</span> },
          { key: "status", label: "Status", render: r => <Badge variant={statusVariant(r.status)}>{r.status.replace("_", " ")}</Badge> },
          { key: "drivers", label: "Driver", render: r => <span className="text-xs text-muted">{r.drivers?.full_name ?? "Unassigned"}</span> },
          { key: "created_at", label: "Date", render: r => <span className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString()}</span> }
        ]}
        actions={r => <ActionBtn onClick={() => openEdit(r)}>Update Status</ActionBtn>}
      />
      <CrudModal open={!!editing} onClose={() => setEditing(null)} title="Update Ride Status" size="sm">
        <p className="text-sm text-muted">{editing?.pickup_address} → {editing?.destination_address}</p>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Status</span>
          <AdminSelect value={status} onChange={e => setStatus(e.target.value as typeof RIDE_STATUSES[number])}>
            {RIDE_STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </AdminSelect>
        </label>
        <div className="flex justify-end gap-2"><CancelBtn onClick={() => setEditing(null)} /><SaveBtn onClick={handleSave} loading={isPending} /></div>
      </CrudModal>
    </>
  );
}
