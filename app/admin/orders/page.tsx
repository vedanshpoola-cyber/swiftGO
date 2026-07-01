import { listOrders } from "@/lib/data/admin";
import { OrdersTable } from "@/components/admin/orders-table";

export default async function AdminOrdersPage() {
  const orders = await listOrders();
  const revenue = orders.filter(o => o.status === "delivered").reduce((a, o) => a + Number(o.total), 0);
  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Orders</h1>
        <p className="mt-1 text-sm text-muted">{orders.length} total orders · ${revenue.toFixed(2)} revenue from delivered</p>
      </div>
      <OrdersTable orders={orders} />
    </div>
  );
}
