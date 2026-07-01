import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateProfileAction } from "@/app/actions/profile";

export default async function ProfilePage() {
  const session = await auth();
  const { data: profile } = await createAdminClient().from("users").select("*").eq("id", session!.user.id).single();

  return (
    <main className="min-h-screen bg-background px-5 py-8 text-foreground">
      <section className="mx-auto grid max-w-xl gap-5">
        <h1 className="text-3xl font-black">Profile Management</h1>
        <Card className="p-5">
          <form action={updateProfileAction} className="grid gap-4">
            <label className="grid gap-2 text-sm font-bold text-muted">
              Full name
              <input name="full_name" defaultValue={profile?.full_name ?? ""} className="h-12 rounded-[20px] border border-white/10 bg-white/[0.055] px-4 text-foreground outline-none" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-muted">
              Phone
              <input name="phone" defaultValue={profile?.phone ?? ""} className="h-12 rounded-[20px] border border-white/10 bg-white/[0.055] px-4 text-foreground outline-none" />
            </label>
            <input type="hidden" name="avatar_url" defaultValue={profile?.avatar_url ?? ""} />
            <Button type="submit">Save Profile</Button>
          </form>
        </Card>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <Button variant="secondary" type="submit">Logout</Button>
        </form>
      </section>
    </main>
  );
}
