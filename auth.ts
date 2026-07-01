import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import { createAdminClient } from "@/lib/supabase/admin";

export const authConfig = {
  session: {
    strategy: "jwt"
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET
    })
  ],
  callbacks: {
    async signIn({ profile, user }) {
      const googleProfile = profile as { sub?: string; email?: string; name?: string; picture?: string };
      const userId = googleProfile.sub ?? user.id;
      if (!googleProfile.email || !userId) return false;

      const supabase = createAdminClient();
      const fullName = googleProfile.name ?? user.name ?? googleProfile.email;
      const avatarUrl = googleProfile.picture ?? user.image ?? null;

      const { error: userError } = await supabase.from("users").upsert(
        {
          id: userId,
          full_name: fullName,
          email: googleProfile.email,
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString()
        },
        { onConflict: "id" }
      );

      if (userError) throw userError;

      const { error: walletError } = await supabase
        .from("wallet")
        .upsert({ user_id: userId, balance: 0 }, { onConflict: "user_id" });

      if (walletError) throw walletError;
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
