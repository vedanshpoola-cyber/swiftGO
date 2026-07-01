"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, AdminSelect } from "@/components/admin/crud-modal";
import { Badge } from "@/components/admin/badge";
import { updateUserRoleAction, deleteUserAction } from "@/app/actions/admin";

type User = { id: string; full_name: string; email: string; phone: string | null; role: string; created_at: string };

export function UsersTable({ users }: { users: User[] }) {
  const [editing, setEditing] = useState<User | null>(null);
  const [role, setRole] = useState<"user" | "admin">("user");
  const [isPending, startTransition] = useTransition();

  function openEdit(u: User) { setEditing(u); setRole(u.role as "user" | "admin"); }

  function handleSave() {
    if (!editing) return;
    startTransition(async () => {
      try {
        await updateUserRoleAction(editing.id, role);
        toast.success(`${editing.full_name}'s role updated to ${role}`);
        setEditing(null);
      } catch (e) { toast.error(String(e)); }
    });
  }

  function handleDelete(u: User) {
    if (!confirm(`Delete user "${u.full_name}"? This is irreversible.`)) return;
    startTransition(async () => {
      try {
        await deleteUserAction(u.id);
        toast.success("User deleted");
      } catch (e) { toast.error(String(e)); }
    });
  }

  return (
    <>
      <DataTable
        rows={users}
        keyExtractor={u => u.id}
        searchFields={["full_name", "email"]}
        emptyMessage="No users registered yet."
        columns={[
          { key: "full_name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Phone", render: u => <span className="text-muted">{u.phone ?? "—"}</span> },
          {
            key: "role", label: "Role", render: u => (
              <Badge variant={u.role === "admin" ? "accent" : "neutral"}>{u.role}</Badge>
            )
          },
          {
            key: "created_at", label: "Joined",
            render: u => <span className="text-xs text-muted">{new Date(u.created_at).toLocaleDateString()}</span>
          }
        ]}
        actions={u => (
          <div className="flex justify-end gap-2">
            <ActionBtn onClick={() => openEdit(u)}>Edit Role</ActionBtn>
            <ActionBtn danger onClick={() => handleDelete(u)}>Delete</ActionBtn>
          </div>
        )}
      />

      <CrudModal open={!!editing} onClose={() => setEditing(null)} title="Change User Role" size="sm">
        <p className="text-sm text-muted">{editing?.full_name} · {editing?.email}</p>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Role</span>
          <AdminSelect value={role} onChange={e => setRole(e.target.value as "user" | "admin")}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </AdminSelect>
        </label>
        <div className="flex justify-end gap-2">
          <CancelBtn onClick={() => setEditing(null)} />
          <SaveBtn onClick={handleSave} loading={isPending} />
        </div>
      </CrudModal>
    </>
  );
}

// Shared mini buttons
export function ActionBtn({ onClick, danger, children }: { onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded-[10px] border px-3 py-1.5 text-xs font-bold transition-colors ${danger ? "border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20" : "border-white/10 bg-white/[0.05] text-muted hover:bg-white/[0.10] hover:text-foreground"}`}>
      {children}
    </button>
  );
}
export function CancelBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="rounded-[14px] border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-bold text-muted hover:bg-white/[0.10]">Cancel</button>;
}
export function SaveBtn({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return <button onClick={onClick} disabled={loading} className="rounded-[14px] bg-accent px-4 py-2 text-sm font-bold text-[#111116] hover:bg-accent/90 disabled:opacity-60">{loading ? "Saving…" : "Save"}</button>;
}
