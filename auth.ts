import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { createAdminClient } from "@/lib/supabase/admin";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto
    .createHash("sha256")
    .update(password + process.env.AUTH_SECRET)
    .digest("hex");
}

export const authConfig = {
  session: {
    strategy: "jwt"
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET
    }),
    Credentials({
      name: "Email & Password",
      credentials: {
        email:    { label: "Email",    type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const supabase = createAdminClient();
        const { data: user, error } = await supabase
          .from("users")
          .select("id, full_name, email, avatar_url, password_hash")
          .eq("email", credentials.email as string)
          .maybeSingle();

        if (error || !user || !user.password_hash) return null;

        const hash = hashPassword(credentials.password as string);
        if (hash !== user.password_hash) return null;

        return {
          id:    user.id,
          name:  user.full_name,
          email: user.email,
          image: user.avatar_url ?? undefined
        };
      }
    })
  ],
  callbacks: {
    async signIn({ profile, user }) {
      const googleProfile = profile as { sub?: string; email?: string; name?: string; picture?: string };
      const userId = googleProfile.sub ?? user.id;
      if (!googleProfile.email || !userId) return false;

      try {
        const supabase = createAdminClient();
        const fullName = googleProfile.name ?? user.name ?? googleProfile.email;
        const avatarUrl = googleProfile.picture ?? user.image ?? null;

        await supabase.from("users").upsert(
          {
            id: userId,
            full_name: fullName,
            email: googleProfile.email,
            avatar_url: avatarUrl,
            updated_at: new Date().toISOString()
          },
          { onConflict: "id" }
        );

        await supabase
          .from("wallet")
          .upsert({ user_id: userId, balance: 0 }, { onConflict: "user_id" });
      } catch {
        // DB sync failed (likely missing service role key) — sign-in still succeeds via JWT
        console.warn("[SwiftGo] Supabase user sync skipped — add SUPABASE_SERVICE_ROLE_KEY to .env.local");
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    authorized({ auth, request }) {
      const protectedPrefixes = [
        "/dashboard",
        "/profile",
        "/admin",
        "/home",
        "/ride",
        "/food",
        "/wallet",
        "/notifications",
        "/api/rides",
        "/api/orders",
        "/api/wallet",
        "/api/notifications",
        "/api/addresses",
        "/api/emergency-contacts",
        "/api/profile"
      ];
      const isProtected = protectedPrefixes.some((prefix) => request.nextUrl.pathname.startsWith(prefix));
      return isProtected ? Boolean(auth?.user) : true;
    }
  },
  pages: {
    signIn: "/"
  },
  trustHost: true
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
