import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // sesi 8 jam
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const sudahLogin = Boolean(auth?.user);
      const { nextUrl } = request;

      if (nextUrl.pathname.startsWith("/admin")) {
        return sudahLogin; // false => diarahkan ke /login
      }
      if (nextUrl.pathname === "/login" && sudahLogin) {
        return Response.redirect(new URL("/admin", nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user?.id) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (typeof token.id === "string") session.user.id = token.id;
      return session;
    },
  },
} satisfies NextAuthConfig;
