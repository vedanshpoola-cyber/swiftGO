import { adminCollection } from "@/lib/admin-crud";

export const { GET, POST, PATCH, DELETE } = adminCollection("orders");
