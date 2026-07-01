import { listDrivers } from "@/lib/data/admin";
import { DriversTable } from "@/components/admin/drivers-table";

export default async function AdminDriversPage() {
  const drivers = await listDrivers();
  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Drivers</h1>
        <p className="mt-1 text-sm text-muted">{drivers.length} drivers on platform</p>
      </div>
      <DriversTable drivers={drivers} />
    </div>
  );
}
