export { auth as middleware } from "@/auth";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/admin/:path*",
    "/home/:path*",
    "/ride/:path*",
    "/food/:path*",
    "/wallet/:path*",
    "/notifications/:path*",
    "/api/rides/:path*",
    "/api/orders/:path*",
    "/api/wallet/:path*",
    "/api/notifications/:path*",
    "/api/addresses/:path*",
    "/api/emergency-contacts/:path*",
    "/api/profile/:path*"
  ]
};
