import { getAdminStats } from "@/lib/data/admin";
import { StatCard } from "@/components/admin/stat-card";
import { BarChart, DonutChart } from "@/components/admin/mini-chart";
import {
  Users, Car, Store, Navigation, ShoppingBag, Tag,
  DollarSign, Wallet, TrendingUp
} from "lucide-react";

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  const orderStatusData = [
    { label: "Delivered", value: stats.orderStatusCounts["delivered"] ?? 0, color: "#afa5ff" },
    { label: "Preparing", value: stats.orderStatusCounts["preparing"] ?? 0, color: "#7067d9" },
    { label: "Pending", value: stats.orderStatusCounts["pending"] ?? 0, color: "#50cdbc" },
    { label: "Cancelled", value: stats.orderStatusCounts["cancelled"] ?? 0, color: "#ff6478" },
    { label: "Out for Delivery", value: stats.orderStatusCounts["out_for_delivery"] ?? 0, color: "#ffc060" }
  ].filter(d => d.value > 0);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Overview</h1>
        <p className="mt-1 text-sm text-muted">Real-time platform statistics</p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value={stats.userCount} icon={Users} accent />
        <StatCard label="Drivers" value={stats.driverCount} icon={Car} />
        <StatCard label="Restaurants" value={stats.restaurantCount} icon={Store} />
        <StatCard label="Promo Codes" value={stats.promoCount} icon={Tag} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={`$${stats.totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          sub="Completed rides + orders"
          icon={DollarSign}
          accent
        />
        <StatCard
          label="Ride Revenue"
          value={`$${stats.rideRevenue.toFixed(2)}`}
          sub={`${stats.rideCount} total rides`}
          icon={Navigation}
        />
        <StatCard
          label="Order Revenue"
          value={`$${stats.orderRevenue.toFixed(2)}`}
          sub={`${stats.orderCount} total orders`}
          icon={ShoppingBag}
        />
        <StatCard
          label="Wallet Funds"
          value={`$${stats.totalWalletBalance.toFixed(2)}`}
          sub="All user wallets"
          icon={Wallet}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart
          data={stats.revenueByDay}
          label="Revenue — Last 7 Days"
        />
        {orderStatusData.length > 0 ? (
          <DonutChart
            data={orderStatusData}
            label="Orders by Status"
          />
        ) : (
          <div className="flex items-center justify-center rounded-[24px] border border-white/10 bg-[rgba(38,38,44,0.72)] p-5">
            <p className="text-sm text-muted">No order data yet</p>
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[
          { label: "Manage Users", href: "/admin/users", icon: Users, desc: `${stats.userCount} registered users` },
          { label: "Manage Drivers", href: "/admin/drivers", icon: Car, desc: `${stats.driverCount} drivers on platform` },
          { label: "Manage Orders", href: "/admin/orders", icon: ShoppingBag, desc: `${stats.orderCount} total orders` },
          { label: "Manage Rides", href: "/admin/rides", icon: Navigation, desc: `${stats.rideCount} total rides` },
          { label: "Promo Codes", href: "/admin/promo-codes", icon: Tag, desc: `${stats.promoCount} promo codes` },
          { label: "Analytics", href: "/admin", icon: TrendingUp, desc: "Charts & revenue data" }
        ].map(item => (
          <a
            key={item.href}
            href={item.href}
            className="flex items-center gap-4 rounded-[20px] border border-white/10 bg-white/[0.03] px-4 py-4 transition-colors hover:bg-white/[0.07]"
          >
            <span className="grid size-10 place-items-center rounded-[14px] bg-accent/15 text-accent">
              <item.icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">{item.label}</p>
              <p className="text-xs text-muted">{item.desc}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
