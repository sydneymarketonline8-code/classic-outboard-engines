import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe part of the Auth.js config (no Prisma import) so it can run in
 * middleware. The Credentials provider is added in `auth.ts`.
 */
export const authConfig = {
  pages: {
    signIn: "/admin/login",
  },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  trustHost: true,
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isAdminArea = nextUrl.pathname.startsWith("/admin");
      const isLogin = nextUrl.pathname === "/admin/login";
      const loggedIn = !!auth?.user;
      if (isLogin) {
        return loggedIn ? Response.redirect(new URL("/admin", nextUrl)) : true;
      }
      if (isAdminArea) return loggedIn;
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
      }
      return token;
    },
    session({ session, token }) {
      if (token?.id) session.user.id = token.id as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
