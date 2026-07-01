import { adminCollection } from "@/lib/admin-crud";
import { promoCodeSchema } from "@/lib/validation/schemas";

export const { GET, POST, PATCH, DELETE } = adminCollection("promo_codes", promoCodeSchema);
