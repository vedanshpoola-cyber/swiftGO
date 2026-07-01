import { fail, getRequiredUserId, ok } from "@/lib/api";
import { createRideBooking, getRideHistory } from "@/lib/data/rides";
import { rideBookingSchema } from "@/lib/validation/schemas";

export async function GET() {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    return ok(await getRideHistory(auth.userId));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const payload = rideBookingSchema.parse(await request.json());
    return ok(await createRideBooking(auth.userId, payload), { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
