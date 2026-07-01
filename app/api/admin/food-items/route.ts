import { adminCollection } from "@/lib/admin-crud";
import { foodItemSchema } from "@/lib/validation/schemas";

export const { GET, POST, PATCH, DELETE } = adminCollection("food_items", foodItemSchema);
