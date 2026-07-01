import { listRides } from "@/lib/data/admin";
import { RidesTable } from "@/components/admin/rides-table";

export default async function AdminRidesPage() {
  const rides = await listRides();
  const completed = rides.filter(r => r.status === "completed");
  const revenue = completed.reduce((a, r) => a + Number(r.fare), 0);
  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Ride Bookings</h1>
        <p className="mt-1 text-sm text-muted">{rides.length} total · {completed.length} completed · ${revenue.toFixed(2)} revenue</p>
      </div>
      <RidesTable rides={rides} />
    </div>
  );
}
