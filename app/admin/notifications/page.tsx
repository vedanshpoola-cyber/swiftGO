import { listNotifications, listUsers } from "@/lib/data/admin";
import { NotificationsTable } from "@/components/admin/notifications-table";

export default async function AdminNotificationsPage() {
  const [notifications, users] = await Promise.all([listNotifications(), listUsers()]);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Notifications</h1>
        <p className="mt-1 text-sm text-muted">
          {notifications.length} total · {unread} unread
        </p>
      </div>
      <NotificationsTable notifications={notifications} users={users} />
    </div>
  );
}
