import { auth } from "@/auth";
import { getWallet } from "@/lib/data/wallet";
import { WalletClient } from "@/components/features/wallet-client";
import { PageHeader } from "@/components/shared/page-header";

export default async function WalletPage() {
  const session = await auth();
  const wallet = await getWallet(session!.user.id).catch(() => null);

  return (
    <div className="pb-6">
      <PageHeader title="Digital Wallet" subtitle="Manage your balance and payments" />
      <WalletClient
        walletId={wallet?.id ?? ""}
        balance={Number(wallet?.balance ?? 0)}
        transactions={
          (wallet?.transactions as Array<{
            id: string;
            type: string;
            amount: number;
            description: string;
            created_at: string;
          }>) ?? []
        }
      />
    </div>
  );
}
