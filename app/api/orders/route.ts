import { fail, getRequiredUserId, ok } from "@/lib/api";
import { createOrder, getOrderHistory } from "@/lib/data/orders";
import { orderSchema } from "@/lib/validation/schemas";

export async function GET() {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    return ok(await getOrderHistory(auth.userId));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const payload = orderSchema.parse(await request.json());
    return ok(await createOrder(auth.userId, payload), { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
