"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, Field, AdminInput, AdminSelect, AdminTextarea } from "@/components/admin/crud-modal";
import { ActionBtn, CancelBtn, SaveBtn } from "@/components/admin/users-table";
import { createFoodItemAction, updateFoodItemAction, deleteFoodItemAction } from "@/app/actions/admin";
import { Plus } from "lucide-react";

type FoodItem = { id: string; name: string; category: string; price: number; restaurant_id: string; description: string | null; created_at: string; restaurants?: { name: string } | null };
type Restaurant = { id: string; name: string };
const emptyForm = { restaurant_id: "", name: "", category: "", price: 0, description: "" };

export function FoodItemsTable({ items, restaurants }: { items: FoodItem[]; restaurants: Restaurant[] }) {
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isPending, startTransition] = useTransition();
  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  function openCreate() { setForm({ ...emptyForm, restaurant_id: restaurants[0]?.id ?? "" }); setSelected(null); setMode("create"); }
  function openEdit(item: FoodItem) {
    setForm({ restaurant_id: item.restaurant_id, name: item.name, category: item.category, price: item.price, description: item.description ?? "" });
    setSelected(item); setMode("edit");
  }

  function handleSave() {
    startTransition(async () => {
      try {
        const payload = { ...form, price: Number(form.price), description: form.description || null };
        if (mode === "create") { await createFoodItemAction(payload as Parameters<typeof createFoodItemAction>[0]); toast.success("Item created"); }
        else if (selected) { await updateFoodItemAction(selected.id, payload); toast.success("Item updated"); }
        setMode(null);
      } catch (e) { toast.error(String(e)); }
    });
  }

  function handleDelete(item: FoodItem) {
    if (!confirm(`Delete "${item.name}"?`)) return;
    startTransition(async () => {
      try { await deleteFoodItemAction(item.id); toast.success("Deleted"); } catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <>
      <div className="flex justify-end">
        <button onClick={openCreate} className="flex items-center gap-2 rounded-[14px] bg-accent px-4 py-2.5 text-sm font-bold text-[#111116] hover:bg-accent/90">
          <Plus className="size-4" /> Add Item
        </button>
      </div>
      <DataTable
        rows={items} keyExtractor={i => i.id} searchFields={["name", "category"]}
        emptyMessage="No food items yet."
        columns={[
          { key: "name", label: "Item" },
          { key: "restaurants", label: "Restaurant", render: i => <span>{i.restaurants?.name ?? "—"}</span> },
          { key: "category", label: "Category" },
          { key: "price", label: "Price", render: i => <span className="font-bold text-accent">${Number(i.price).toFixed(2)}</span> },
          { key: "created_at", label: "Added", render: i => <span className="text-xs text-muted">{new Date(i.created_at).toLocaleDateString()}</span> }
        ]}
        actions={item => (
          <div className="flex justify-end gap-2">
            <ActionBtn onClick={() => openEdit(item)}>Edit</ActionBtn>
            <ActionBtn danger onClick={() => handleDelete(item)}>Delete</ActionBtn>
          </div>
        )}
      />
      <CrudModal open={!!mode} onClose={() => setMode(null)} title={mode === "create" ? "Add Food Item" : "Edit Food Item"}>
        <div className="grid gap-4">
          <Field label="Restaurant">
            <AdminSelect value={form.restaurant_id} onChange={e => set("restaurant_id", e.target.value)}>
              {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </AdminSelect>
          </Field>
          <Field label="Name"><AdminInput value={form.name} onChange={e => set("name", e.target.value)} placeholder="Ribeye Steak" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category"><AdminInput value={form.category} onChange={e => set("category", e.target.value)} placeholder="Mains" /></Field>
            <Field label="Price ($)"><AdminInput type="number" min={0} step={0.01} value={form.price} onChange={e => set("price", e.target.value)} /></Field>
          </div>
          <Field label="Description"><AdminTextarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Optional…" /></Field>
        </div>
        <div className="flex justify-end gap-2"><CancelBtn onClick={() => setMode(null)} /><SaveBtn onClick={handleSave} loading={isPending} /></div>
      </CrudModal>
    </>
  );
}
