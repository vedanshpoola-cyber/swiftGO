import { adminCollection } from "@/lib/admin-crud";
import { driverSchema } from "@/lib/validation/schemas";

export const { GET, POST, PATCH, DELETE } = adminCollection("drivers", driverSchema);
