import { auth } from "@/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { AddressesClient } from "@/components/features/addresses-client";

async function getAddresses(userId: string) {
  const { data, error } = await createAdminClient()
    .from("addresses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export default async function AddressesPage() {
  const session = await auth();
  const addresses = await getAddresses(session!.user.id).catch(() => []);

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
          <h1 className="text-[18px] font-black leading-tight">Saved Addresses</h1>
          <p className="text-[10px] text-[#aaa8b7]">Manage your home, work and other locations</p>
        </div>
      </div>

      <AddressesClient addresses={addresses} />
    </div>
  );
}
