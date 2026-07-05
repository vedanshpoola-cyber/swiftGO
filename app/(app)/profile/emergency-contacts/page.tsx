import { auth } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { EmergencyContactsClient } from "@/components/features/emergency-contacts-client";

async function getContacts(userId: string) {
  const { data, error } = await createAdminClient()
    .from("emergency_contacts")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export default async function EmergencyContactsPage() {
  const session = await auth();
  const contacts = await getContacts(session!.user.id).catch(() => []);

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-2">
        <Link
          href="/profile"
          className="grid size-8 place-items-center rounded-[12px] border border-white/10 bg-white/[0.05]"
        >
          <ChevronLeft className="size-4 text-[#aaa8b7]" />
        </Link>
        <div>
          <h1 className="text-[18px] font-black leading-tight">Emergency Contacts</h1>
          <p className="text-[10px] text-[#aaa8b7]">Contacts notified during emergencies</p>
        </div>
      </div>

      {/* Info banner */}
      <div className="mx-4 mt-3 rounded-[16px] border border-red-400/20 bg-red-400/[0.07] px-4 py-3">
        <p className="text-[11px] font-bold text-red-400">🛡 Safety Feature</p>
        <p className="mt-0.5 text-[10px] text-[#aaa8b7]">
          These contacts will be notified if you trigger Emergency SOS during a ride or delivery.
        </p>
      </div>

      <EmergencyContactsClient contacts={contacts} />
    </div>
  );
}
