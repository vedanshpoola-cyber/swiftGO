import { listTransactions } from "@/lib/data/admin";
import { Badge, statusVariant } from "@/components/admin/badge";
import { DataTable } from "@/components/admin/data-table";

type Tx = Awaited<ReturnType<typeof listTransactions>>[number];

function TransactionsTable({ transactions }: { transactions: Tx[] }) {
  return (
    <DataTable
      rows={transactions}
      keyExtractor={(t) => t.id}
      searchFields={["description", "type"]}
      emptyMessage="No transactions yet."
      columns={[
        {
          key: "created_at",
          label: "Date",
          render: (t) => (
            <span className="text-xs text-muted">
              {new Date(t.created_at).toLocaleString()}
            </span>
          )
        },
        {
          key: "wallet",
          label: "User",
          render: (t) => {
            const wallet = t.wallet as { users?: { full_name?: string; email?: string } } | null;
            return (
              <div>
                <p className="text-sm font-bold">{wallet?.users?.full_name ?? "—"}</p>
                <p className="text-xs text-muted">{wallet?.users?.email ?? ""}</p>
              </div>
            );
          }
        },
        {
          key: "type",
          label: "Type",
          render: (t) => (
            <Badge
              variant={
                t.type === "top_up" || t.type === "refund"
                  ? "success"
                  : t.type === "payment" || t.type === "send"
                  ? "warning"
                  : "neutral"
              }
            >
              {t.type.replace("_", " ")}
            </Badge>
          )
        },
        { key: "description", label: "Description" },
        {
          key: "amount",
          label: "Amount",
          render: (t) => (
            <span
              className={`font-bold ${
                t.type === "top_up" || t.type === "refund"
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              {t.type === "top_up" || t.type === "refund" ? "+" : "-"}$
              {Number(t.amount).toFixed(2)}
            </span>
          )
        }
      ]}
    />
  );
}

export default async function AdminTransactionsPage() {
  const transactions = await listTransactions();

  const totalIn = transactions
    .filter((t) => t.type === "top_up" || t.type === "refund")
    .reduce((a, t) => a + Number(t.amount), 0);
  const totalOut = transactions
    .filter((t) => t.type === "payment" || t.type === "send")
    .reduce((a, t) => a + Number(t.amount), 0);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Transactions</h1>
        <p className="mt-1 text-sm text-muted">{transactions.length} transactions recorded</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-[20px] border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs text-muted">Total Transactions</p>
          <p className="mt-1 text-2xl font-black">{transactions.length}</p>
        </div>
        <div className="rounded-[20px] border border-emerald-500/20 bg-emerald-500/5 p-4">
          <p className="text-xs text-emerald-400">Total Inflow</p>
          <p className="mt-1 text-2xl font-black text-emerald-400">+${totalIn.toFixed(2)}</p>
        </div>
        <div className="rounded-[20px] border border-red-500/20 bg-red-500/5 p-4">
          <p className="text-xs text-red-400">Total Outflow</p>
          <p className="mt-1 text-2xl font-black text-red-400">-${totalOut.toFixed(2)}</p>
        </div>
      </div>

      <TransactionsTable transactions={transactions} />
    </div>
  );
}
