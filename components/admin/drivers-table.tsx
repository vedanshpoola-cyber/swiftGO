"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, Field, AdminInput, AdminSelect } from "@/components/admin/crud-modal";
import { Badge, statusVariant } from "@/components/admin/badge";
import { ActionBtn, CancelBtn, SaveBtn } from "@/components/admin/users-table";
import { createDriverAction, updateDriverAction, deleteDriverAction } from "@/app/actions/admin";
import { Plus } from "lucide-react";

type Driver = { id: string; full_name: string; vehicle_type: string; vehicle_number: string; rating: number; status: string; created_at: string };

const emptyForm = { full_name: "", vehicle_type: "", vehicle_number: "", rating: 5, status: "available" as const };

export function DriversTable({ drivers }: { drivers: Driver[] }) {
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<Driver | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isPending, startTransition] = useTransition();

  const set = (key: string, val: unknown) => setForm(f => ({ ...f, [key]: val }));

  function openCreate() { setForm(emptyForm); setSelected(null); setMode("create"); }
  function openEdit(d: Driver) {
    setForm({ full_name: d.full_name, vehicle_type: d.vehicle_type, vehicle_number: d.vehicle_number, rating: d.rating, status: d.status as typeof emptyForm.status });
    setSelected(d); setMode("edit");
  }

  function handleSave() {
    startTransition(async () => {
      try {
        if (mode === "create") { await createDriverAction(form); toast.success("Driver created"); }
        else if (selected) { await updateDriverAction(selected.id, form); toast.success("Driver updated"); }
        setMode(null);
      } catch (e) { toast.error(String(e)); }
    });
  }

  function handleDelete(d: Driver) {
    if (!confirm(`Delete driver "${d.full_name}"?`)) return;
    startTransition(async () => {
      try { await deleteDriverAction(d.id); toast.success("Driver deleted"); }
      catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <>
      <div className="flex justify-end">
        <button onClick={openCreate} className="flex items-center gap-2 rounded-[14px] bg-accent px-4 py-2.5 text-sm font-bold text-[#111116] hover:bg-accent/90">
          <Plus className="size-4" /> Add Driver
        </button>
      </div>
      <DataTable
        rows={drivers} keyExtractor={d => d.id} searchFields={["full_name", "vehicle_number", "vehicle_type"]}
        emptyMessage="No drivers yet."
        columns={[
          { key: "full_name", label: "Name" },
          { key: "vehicle_type", label: "Vehicle" },
          { key: "vehicle_number", label: "Plate" },
          { key: "rating", label: "Rating", render: d => <span className="font-bold text-accent">★ {Number(d.rating).toFixed(1)}</span> },
          { key: "status", label: "Status", render: d => <Badge variant={statusVariant(d.status)}>{d.status}</Badge> },
          { key: "created_at", label: "Added", render: d => <span className="text-xs text-muted">{new Date(d.created_at).toLocaleDateString()}</span> }
        ]}
        actions={d => (
          <div className="flex justify-end gap-2">
            <ActionBtn onClick={() => openEdit(d)}>Edit</ActionBtn>
            <ActionBtn danger onClick={() => handleDelete(d)}>Delete</ActionBtn>
          </div>
        )}
      />
      <CrudModal open={!!mode} onClose={() => setMode(null)} title={mode === "create" ? "Add Driver" : "Edit Driver"}>
        <div className="grid gap-4">
          <Field label="Full Name"><AdminInput value={form.full_name} onChange={e => set("full_name", e.target.value)} placeholder="John Doe" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Vehicle Type"><AdminInput value={form.vehicle_type} onChange={e => set("vehicle_type", e.target.value)} placeholder="Sedan" /></Field>
            <Field label="Plate Number"><AdminInput value={form.vehicle_number} onChange={e => set("vehicle_number", e.target.value)} placeholder="ABC-1234" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Rating"><AdminInput type="number" min={0} max={5} step={0.1} value={form.rating} onChange={e => set("rating", parseFloat(e.target.value))} /></Field>
            <Field label="Status">
              <AdminSelect value={form.status} onChange={e => set("status", e.target.value)}>
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </AdminSelect>
            </Field>
          </div>
        </div>
        <div className="flex justify-end gap-2"><CancelBtn onClick={() => setMode(null)} /><SaveBtn onClick={handleSave} loading={isPending} /></div>
      </CrudModal>
    </>
  );
}
