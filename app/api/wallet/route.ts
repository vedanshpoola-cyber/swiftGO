import { fail, getRequiredUserId, ok } from "@/lib/api";
import { applyWalletTransaction, getWallet } from "@/lib/data/wallet";
import { walletActionSchema } from "@/lib/validation/schemas";

export async function GET() {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    return ok(await getWallet(auth.userId));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  const auth = await getRequiredUserId();
  if ("error" in auth) return auth.error;

  try {
    const payload = walletActionSchema.parse(await request.json());
    return ok(await applyWalletTransaction(auth.userId, payload), { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
