import { auth } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { NotificationsClient } from "@/components/features/notifications-client";
import { PageHeader } from "@/components/shared/page-header";

async function getUserNotifications(userId: string) {
  const { data, error } = await createAdminClient()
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
  const notifications = await getUserNotifications(session!.user.id).catch(() => []);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="pb-6">
      <PageHeader
        title="Notifications"
        subtitle={`${notifications.length} total · ${unread} unread`}
        backHref="/profile"
      />
      <NotificationsClient notifications={notifications} />
    </div>
  );
}
