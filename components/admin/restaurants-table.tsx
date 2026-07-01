"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, Field, AdminInput, AdminTextarea } from "@/components/admin/crud-modal";
import { ActionBtn, CancelBtn, SaveBtn } from "@/components/admin/users-table";
import { createRestaurantAction, updateRestaurantAction, deleteRestaurantAction } from "@/app/actions/admin";
import { Plus } from "lucide-react";

type Restaurant = { id: string; name: string; category: string; delivery_time: string; rating: number; description: string | null; created_at: string };
const emptyForm = { name: "", category: "", delivery_time: "", rating: 4.5, description: "" };

export function RestaurantsTable({ restaurants }: { restaurants: Restaurant[] }) {
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<Restaurant | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isPending, startTransition] = useTransition();
  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  function openCreate() { setForm(emptyForm); setSelected(null); setMode("create"); }
  function openEdit(r: Restaurant) {
    setForm({ name: r.name, category: r.category, delivery_time: r.delivery_time, rating: r.rating, description: r.description ?? "" });
    setSelected(r); setMode("edit");
  }

  function handleSave() {
    startTransition(async () => {
      try {
        const payload = { ...form, description: form.description || null };
        if (mode === "create") { await createRestaurantAction(payload as Parameters<typeof createRestaurantAction>[0]); toast.success("Restaurant created"); }
        else if (selected) { await updateRestaurantAction(selected.id, payload); toast.success("Restaurant updated"); }
        setMode(null);
      } catch (e) { toast.error(String(e)); }
    });
  }

  function handleDelete(r: Restaurant) {
    if (!confirm(`Delete "${r.name}"?`)) return;
    startTransition(async () => {
      try { await deleteRestaurantAction(r.id); toast.success("Deleted"); } catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <>
      <div className="flex justify-end">
        <button onClick={openCreate} className="flex items-center gap-2 rounded-[14px] bg-accent px-4 py-2.5 text-sm font-bold text-[#111116] hover:bg-accent/90">
          <Plus className="size-4" /> Add Restaurant
        </button>
      </div>
      <DataTable
        rows={restaurants} keyExtractor={r => r.id} searchFields={["name", "category"]}
        emptyMessage="No restaurants yet."
        columns={[
          { key: "name", label: "Name" },
          { key: "category", label: "Category" },
          { key: "delivery_time", label: "Delivery Time" },
          { key: "rating", label: "Rating", render: r => <span className="font-bold text-accent">★ {Number(r.rating).toFixed(1)}</span> },
          { key: "created_at", label: "Added", render: r => <span className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString()}</span> }
        ]}
        actions={r => (
          <div className="flex justify-end gap-2">
            <ActionBtn onClick={() => openEdit(r)}>Edit</ActionBtn>
            <ActionBtn danger onClick={() => handleDelete(r)}>Delete</ActionBtn>
          </div>
        )}
      />
      <CrudModal open={!!mode} onClose={() => setMode(null)} title={mode === "create" ? "Add Restaurant" : "Edit Restaurant"}>
        <div className="grid gap-4">
          <Field label="Name"><AdminInput value={form.name} onChange={e => set("name", e.target.value)} placeholder="The Urban Grill" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category"><AdminInput value={form.category} onChange={e => set("category", e.target.value)} placeholder="Free Delivery" /></Field>
            <Field label="Delivery Time"><AdminInput value={form.delivery_time} onChange={e => set("delivery_time", e.target.value)} placeholder="25 min" /></Field>
          </div>
          <Field label="Rating"><AdminInput type="number" min={0} max={5} step={0.1} value={form.rating} onChange={e => set("rating", parseFloat(e.target.value))} /></Field>
          <Field label="Description"><AdminTextarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Optional description…" /></Field>
        </div>
        <div className="flex justify-end gap-2"><CancelBtn onClick={() => setMode(null)} /><SaveBtn onClick={handleSave} loading={isPending} /></div>
      </CrudModal>
    </>
  );
}
