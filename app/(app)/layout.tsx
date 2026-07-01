import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/shared/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");
  return <AppShell user={session.user}>{children}</AppShell>;
}
