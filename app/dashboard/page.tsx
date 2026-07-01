import Link from "next/link";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getHomeData } from "@/lib/data/public";
import { getRideHistory } from "@/lib/data/rides";
import { getOrderHistory } from "@/lib/data/orders";
import { getWallet } from "@/lib/data/wallet";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;
  const [home, rides, orders, wallet] = await Promise.all([
    getHomeData(),
    getRideHistory(userId),
    getOrderHistory(userId),
    getWallet(userId).catch(() => null)
  ]);

  return (
    <main className="min-h-screen bg-background px-5 py-8 text-foreground">
      <section className="mx-auto grid max-w-5xl gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted">SwiftGo Dashboard</p>
            <h1 className="text-3xl font-black">Welcome, {session?.user?.name ?? "Rider"}</h1>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="secondary"><Link href="/home">Open App</Link></Button>
            <Button asChild><Link href="/profile">Profile</Link></Button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <Metric title="Services" value={home.services.length} />
          <Metric title="Restaurants" value={home.restaurants.length} />
          <Metric title="Ride History" value={rides.length} />
          <Metric title="Orders" value={orders.length} />
        </div>
        <Card className="p-5">
          <h2 className="text-xl font-black">Wallet</h2>
          <p className="mt-2 text-muted">Current balance: ${Number(wallet?.balance ?? 0).toFixed(2)}</p>
        </Card>
      </section>
    </main>
  );
}

function Metric({ title, value }: { title: string; value: number }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-muted">{title}</p>
      <strong className="mt-2 block text-3xl font-black text-accent">{value}</strong>
    </Card>
  );
}
