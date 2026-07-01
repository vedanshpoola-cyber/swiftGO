"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Bell } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { CrudModal, Field, AdminInput, AdminTextarea, AdminSelect } from "@/components/admin/crud-modal";
import { Badge } from "@/components/admin/badge";
import { ActionBtn, CancelBtn, SaveBtn } from "@/components/admin/users-table";
import { sendNotificationAction, deleteNotificationAction } from "@/app/actions/admin";

type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  users?: { full_name?: string; email?: string } | null;
};

type User = { id: string; full_name: string; email: string };

export function NotificationsTable({
  notifications,
  users
}: {
  notifications: Notification[];
  users: User[];
}) {
  const [mode, setMode] = useState<"send" | null>(null);
  const [form, setForm] = useState({ userId: "", title: "", message: "" });
  const [isPending, startTransition] = useTransition();

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  function handleSend() {
    startTransition(async () => {
      try {
        if (!form.userId) throw new Error("Select a recipient");
        await sendNotificationAction(form.userId, form.title, form.message);
        toast.success("Notification sent");
        setMode(null);
        setForm({ userId: "", title: "", message: "" });
      } catch (e) {
        toast.error(String(e));
      }
    });
  }

  function handleDelete(n: Notification) {
    if (!confirm(`Delete this notification?`)) return;
    startTransition(async () => {
      try {
        await deleteNotificationAction(n.id);
        toast.success("Notification deleted");
      } catch (e) {
        toast.error(String(e));
      }
    });
  }

  return (
    <>
      <div className="flex justify-end">
        <button
          onClick={() => setMode("send")}
          className="flex items-center gap-2 rounded-[14px] bg-accent px-4 py-2.5 text-sm font-bold text-[#111116] hover:bg-accent/90"
        >
          <Bell className="size-4" /> Send Notification
        </button>
      </div>

      <DataTable
        rows={notifications}
        keyExtractor={(n) => n.id}
        searchFields={["title", "message"]}
        emptyMessage="No notifications yet."
        columns={[
          {
            key: "created_at",
            label: "Date",
            render: (n) => (
              <span className="text-xs text-muted">
                {new Date(n.created_at).toLocaleString()}
              </span>
            )
          },
          {
            key: "users",
            label: "Recipient",
            render: (n) => (
              <div>
                <p className="text-sm font-bold">
                  {(n.users as { full_name?: string } | null)?.full_name ?? "—"}
                </p>
                <p className="text-xs text-muted">
                  {(n.users as { email?: string } | null)?.email ?? ""}
                </p>
              </div>
            )
          },
          { key: "title", label: "Title" },
          {
            key: "message",
            label: "Message",
            render: (n) => (
              <span className="max-w-[240px] truncate text-sm text-muted">
                {n.message}
              </span>
            )
          },
          {
            key: "read",
            label: "Read",
            render: (n) => (
              <Badge variant={n.read ? "neutral" : "accent"}>
                {n.read ? "Read" : "Unread"}
              </Badge>
            )
          }
        ]}
        actions={(n) => (
          <div className="flex justify-end gap-2">
            <ActionBtn danger onClick={() => handleDelete(n)}>
              Delete
            </ActionBtn>
          </div>
        )}
      />

      <CrudModal open={!!mode} onClose={() => setMode(null)} title="Send Notification">
        <div className="grid gap-4">
          <Field label="Recipient">
            <AdminSelect
              value={form.userId}
              onChange={(e) => set("userId", e.target.value)}
            >
              <option value="">Select a user…</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name} ({u.email})
                </option>
              ))}
            </AdminSelect>
          </Field>
          <Field label="Title">
            <AdminInput
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Notification title"
            />
          </Field>
          <Field label="Message">
            <AdminTextarea
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder="Notification message…"
            />
          </Field>
        </div>
        <div className="flex justify-end gap-2">
          <CancelBtn onClick={() => setMode(null)} />
          <SaveBtn onClick={handleSend} loading={isPending} />
        </div>
      </CrudModal>
    </>
  );
}
