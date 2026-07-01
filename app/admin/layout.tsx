import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminNav } from "@/components/admin/admin-nav";
import { Toaster } from "sonner";

export const metadata = {
  title: "SwiftGo Admin",
  description: "SwiftGo administration dashboard"
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const supabase = createAdminClient();
  const { data: user } = await supabase
    .from("users")
    .select("role")
    .eq("id", session.user.id)
    .single();

  if (user?.role !== "admin") redirect("/dashboard");

  return (
    <div className="flex h-screen overflow-hidden bg-[#121212] text-foreground">
      <AdminNav />
      <main className="flex-1 overflow-y-auto px-6 py-6">
        {children}
      </main>
      <Toaster theme="dark" position="top-right" richColors />
    </div>
  );
}
