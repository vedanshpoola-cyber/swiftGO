import { listFoodItems, listRestaurants } from "@/lib/data/admin";
import { FoodItemsTable } from "@/components/admin/food-items-table";

export default async function AdminFoodItemsPage() {
  const [items, restaurants] = await Promise.all([listFoodItems(), listRestaurants()]);
  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Food Items</h1>
        <p className="mt-1 text-sm text-muted">{items.length} menu items across {restaurants.length} restaurants</p>
      </div>
      <FoodItemsTable items={items} restaurants={restaurants} />
    </div>
  );
}
