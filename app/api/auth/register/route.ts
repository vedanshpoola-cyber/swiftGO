import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";
import crypto from "crypto";

const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(2, "Name must be at least 2 characters")
});

/** SHA-256 hash — no native bcrypt in Edge/Node without deps, so we use crypto */
function hashPassword(password: string): string {
  return crypto
    .createHash("sha256")
    .update(password + process.env.AUTH_SECRET)
    .digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { email, password, name } = parsed.data;
    const supabase = createAdminClient();

    // Check if email already exists
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const password_hash = hashPassword(password);
    const userId = crypto.randomUUID();

    // Insert user
    const { error: userError } = await supabase.from("users").insert({
      id: userId,
      full_name: name,
      email,
      password_hash,
      updated_at: new Date().toISOString()
    });

    if (userError) {
      return NextResponse.json({ error: userError.message }, { status: 500 });
    }

    // Create wallet with $10 welcome credit
    const { error: walletError } = await supabase
      .from("wallet")
      .insert({ user_id: userId, balance: 10 });

    if (walletError) {
      // Non-fatal — user was created, wallet can be created on next sign-in
      console.warn("[register] wallet creation failed:", walletError.message);
    }

    return NextResponse.json({ ok: true, userId }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
