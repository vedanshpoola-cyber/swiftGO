import { auth } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { NotificationsClient } from "@/components/features/notifications-client";

async function getUserNotifications(userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
}

export default async function NotificationsPage() {
  const session = await auth();
  const notifications = await getUserNotifications(session!.user.id).catch(
    () => []
  );
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-black">Notifications</h1>
        <p className="mt-1 text-sm text-muted">
          {notifications.length} total · {unread} unread
        </p>
      </div>
      <NotificationsClient notifications={notifications} />
    </div>
  );
}
