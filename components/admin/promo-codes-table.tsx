"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, Field, AdminInput } from "@/components/admin/crud-modal";
import { Badge } from "@/components/admin/badge";
import { ActionBtn, CancelBtn, SaveBtn } from "@/components/admin/users-table";
import {
  createPromoCodeAction,
  updatePromoCodeAction,
  deletePromoCodeAction
} from "@/app/actions/admin";

type PromoCode = {
  id: string;
  code: string;
  discount: number;
  expiry_date: string;
  active: boolean;
  created_at: string;
};

const emptyForm = {
  code: "",
  discount: 10,
  expiry_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  active: true
};

export function PromoCodesTable({ promoCodes }: { promoCodes: PromoCode[] }) {
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<PromoCode | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isPending, startTransition] = useTransition();

  const set = (key: string, val: unknown) => setForm((f) => ({ ...f, [key]: val }));

  function openCreate() {
    setForm(emptyForm);
    setSelected(null);
    setMode("create");
  }

  function openEdit(p: PromoCode) {
    setForm({
      code: p.code,
      discount: p.discount,
      expiry_date: p.expiry_date,
      active: p.active
    });
    setSelected(p);
    setMode("edit");
  }

  function handleSave() {
    startTransition(async () => {
      try {
        if (mode === "create") {
          await createPromoCodeAction(form);
          toast.success("Promo code created");
        } else if (selected) {
          await updatePromoCodeAction(selected.id, form);
          toast.success("Promo code updated");
        }
        setMode(null);
      } catch (e) {
        toast.error(String(e));
      }
    });
  }

  function handleDelete(p: PromoCode) {
    if (!confirm(`Delete promo code "${p.code}"?`)) return;
    startTransition(async () => {
      try {
        await deletePromoCodeAction(p.id);
        toast.success("Promo code deleted");
      } catch (e) {
        toast.error(String(e));
      }
    });
  }

  return (
    <>
      <div className="flex justify-end">
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-[14px] bg-accent px-4 py-2.5 text-sm font-bold text-[#111116] hover:bg-accent/90"
        >
          <Plus className="size-4" /> Add Promo Code
        </button>
      </div>

      <DataTable
        rows={promoCodes}
        keyExtractor={(p) => p.id}
        searchFields={["code"]}
        emptyMessage="No promo codes yet."
        columns={[
          {
            key: "code",
            label: "Code",
            render: (p) => (
              <span className="font-mono font-bold text-accent">{p.code}</span>
            )
          },
          {
            key: "discount",
            label: "Discount",
            render: (p) => (
              <span className="font-bold">{Number(p.discount).toFixed(0)}%</span>
            )
          },
          {
            key: "expiry_date",
            label: "Expires",
            render: (p) => {
              const expired = new Date(p.expiry_date) < new Date();
              return (
                <span className={expired ? "text-red-400" : "text-muted"}>
                  {new Date(p.expiry_date).toLocaleDateString()}
                  {expired && " (expired)"}
                </span>
              );
            }
          },
          {
            key: "active",
            label: "Status",
            render: (p) => (
              <Badge variant={p.active ? "success" : "neutral"}>
                {p.active ? "Active" : "Inactive"}
              </Badge>
            )
          },
          {
            key: "created_at",
            label: "Created",
            render: (p) => (
              <span className="text-xs text-muted">
                {new Date(p.created_at).toLocaleDateString()}
              </span>
            )
          }
        ]}
        actions={(p) => (
          <div className="flex justify-end gap-2">
            <ActionBtn onClick={() => openEdit(p)}>Edit</ActionBtn>
            <ActionBtn danger onClick={() => handleDelete(p)}>
              Delete
            </ActionBtn>
          </div>
        )}
      />

      <CrudModal
        open={!!mode}
        onClose={() => setMode(null)}
        title={mode === "create" ? "Add Promo Code" : "Edit Promo Code"}
        size="sm"
      >
        <div className="grid gap-4">
          <Field label="Code">
            <AdminInput
              value={form.code}
              onChange={(e) => set("code", e.target.value.toUpperCase())}
              placeholder="SWIFT50"
              className="font-mono uppercase"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Discount (%)">
              <AdminInput
                type="number"
                min={0}
                max={100}
                step={1}
                value={form.discount}
                onChange={(e) => set("discount", parseFloat(e.target.value))}
              />
            </Field>
            <Field label="Expiry Date">
              <AdminInput
                type="date"
                value={form.expiry_date}
                onChange={(e) => set("expiry_date", e.target.value)}
              />
            </Field>
          </div>
          <Field label="Status">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => set("active", e.target.checked)}
                className="size-4 accent-[#afa5ff]"
              />
              <span className="text-sm text-muted">Active</span>
            </label>
          </Field>
        </div>
        <div className="flex justify-end gap-2">
          <CancelBtn onClick={() => setMode(null)} />
          <SaveBtn onClick={handleSave} loading={isPending} />
        </div>
      </CrudModal>
    </>
  );
}
