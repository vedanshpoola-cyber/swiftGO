import { createAdminClient } from "@/lib/supabase/admin";
import type { z } from "zod";
import type { walletActionSchema } from "@/lib/validation/schemas";

export async function getWallet(userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("wallet")
    .select("*, transactions(*)")
    .eq("user_id", userId)
    .single();

  if (error) throw error;
  return data;
}

export async function applyWalletTransaction(userId: string, payload: z.infer<typeof walletActionSchema>) {
  const supabase = createAdminClient();
  const { data: wallet, error: walletError } = await supabase.from("wallet").select("*").eq("user_id", userId).single();
  if (walletError) throw walletError;

  const direction = payload.type === "send" || payload.type === "payment" ? -1 : 1;
  const nextBalance = Number(wallet.balance) + Number(payload.amount) * direction;
  if (nextBalance < 0) throw new Error("Insufficient balance");

  const { error: updateError } = await supabase.from("wallet").update({ balance: nextBalance }).eq("id", wallet.id);
  if (updateError) throw updateError;

  const { data: transaction, error: transactionError } = await supabase
    .from("transactions")
    .insert({
      wallet_id: wallet.id,
      type: payload.type,
      amount: payload.amount,
      description: payload.description
    })
    .select("*")
    .single();

  if (transactionError) throw transactionError;
  return { wallet: { ...wallet, balance: nextBalance }, transaction };
}
