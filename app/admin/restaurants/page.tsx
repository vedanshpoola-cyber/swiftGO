import { listRestaurants } from "@/lib/data/admin";
import { RestaurantsTable } from "@/components/admin/restaurants-table";

export default async function AdminRestaurantsPage() {
  const restaurants = await listRestaurants();
  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Restaurants</h1>
        <p className="mt-1 text-sm text-muted">{restaurants.length} restaurants</p>
      </div>
      <RestaurantsTable restaurants={restaurants} />
    </div>
  );
}
