import { listWallets } from "@/lib/data/admin";
import { DataTable } from "@/components/admin/data-table";

export default async function AdminWalletPage() {
  const wallets = await listWallets();
  const total = wallets.reduce((a, w) => a + Number(w.balance), 0);
  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Wallets</h1>
        <p className="mt-1 text-sm text-muted">{wallets.length} wallets · ${total.toFixed(2)} total balance across platform</p>
      </div>
      <DataTable
        rows={wallets}
        keyExtractor={w => w.id}
        searchFields={["user_id"]}
        emptyMessage="No wallets yet."
        columns={[
          { key: "users", label: "User", render: w => <span>{(w.users as { full_name: string } | null)?.full_name ?? "—"}</span> },
          { key: "users_email", label: "Email", render: w => <span className="text-xs text-muted">{(w.users as { email: string } | null)?.email ?? "—"}</span> },
          {
            key: "balance", label: "Balance",
            render: w => (
              <span className={`font-black ${Number(w.balance) > 0 ? "text-accent" : "text-muted"}`}>
                ${Number(w.balance).toFixed(2)}
              </span>
            )
          },
          { key: "updated_at", label: "Last Updated", render: w => <span className="text-xs text-muted">{new Date(w.updated_at as string).toLocaleDateString()}</span> }
        ]}
      />
    </div>
  );
}
