import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

// Protects /admin/* without pulling Prisma into the edge runtime.
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  matcher: ["/admin/:path*"],
};
