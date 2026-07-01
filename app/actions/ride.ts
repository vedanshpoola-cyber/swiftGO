"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { createRideBooking } from "@/lib/data/rides";
import { rideBookingSchema } from "@/lib/validation/schemas";

export async function bookRideAction(_: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, message: "Unauthorized" };

  const parsed = rideBookingSchema.safeParse({
    pickup_address: formData.get("pickup_address"),
    destination_address: formData.get("destination_address"),
    pickup_lat: Number(formData.get("pickup_lat") || 0),
    pickup_lng: Number(formData.get("pickup_lng") || 0),
    destination_lat: Number(formData.get("destination_lat") || 0),
    destination_lng: Number(formData.get("destination_lng") || 0),
    ride_type: formData.get("ride_type"),
    fare: Number(formData.get("fare") || 0),
    distance: Number(formData.get("distance") || 0),
    duration: Number(formData.get("duration") || 0)
  });

  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid ride" };

  await createRideBooking(session.user.id, parsed.data);
  revalidatePath("/");
  return { ok: true, message: "Ride booked" };
}
