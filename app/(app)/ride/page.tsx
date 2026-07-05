import { auth } from "@/auth";
import { getRideHistory } from "@/lib/data/rides";
import { getWallet } from "@/lib/data/wallet";
import { RideBookingSheet } from "@/components/features/ride-booking-sheet";
import { RideSubNav } from "@/components/features/ride-sub-nav";

export default async function RidePage() {
  const session = await auth();
  const [rides, wallet] = await Promise.all([
    getRideHistory(session!.user.id),
    getWallet(session!.user.id).catch(() => null),
  ]);

  return (
    <>
      <RideSubNav />
      <RideBookingSheet
        walletBalance={Number(wallet?.balance ?? 0)}
        recentRides={rides.slice(0, 5).map((r) => ({
          id: r.id,
          pickup: r.pickup_address,
          drop: r.destination_address,
          type: r.ride_type,
          fare: Number(r.fare),
          status: r.status,
          date: new Date(r.created_at).toLocaleDateString(),
        }))}
      />
    </>
  );
}
