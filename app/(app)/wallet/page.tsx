import { auth } from "@/auth";
import { getWallet } from "@/lib/data/wallet";
import { WalletClient } from "@/components/features/wallet-client";

export default async function WalletPage() {
  const session = await auth();
  const wallet = await getWallet(session!.user.id).catch(() => null);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-black">Digital Wallet</h1>
        <p className="mt-1 text-sm text-muted">Manage your balance and payments</p>
      </div>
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
