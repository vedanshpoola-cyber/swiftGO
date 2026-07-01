import { adminCollection } from "@/lib/admin-crud";
import { restaurantSchema } from "@/lib/validation/schemas";

export const { GET, POST, PATCH, DELETE } = adminCollection("restaurants", restaurantSchema);
