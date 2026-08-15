import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 14 },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const publicPaths = ["/", "/login", "/register", "/pricing"];
      const isPublic =
        publicPaths.includes(pathname) ||
        pathname.startsWith("/s/") ||
        pathname.startsWith("/api/auth") ||
        pathname.startsWith("/api/surveys");
      if (isPublic) return true;
      if (!auth?.user) return false;
      if (!auth.user.onboardingCompleted && !pathname.startsWith("/onboarding")) {
        return Response.redirect(new URL("/onboarding", request.nextUrl.origin));
      }
      return true;
    },
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.institutionId = user.institutionId;
        token.onboardingCompleted = user.onboardingCompleted;
      }
      if (trigger === "update" && session) {
        token.onboardingCompleted = Boolean(session.onboardingCompleted ?? token.onboardingCompleted);
        token.name = session.name ?? token.name;
        if (session.role) token.role = session.role;
        if (session.institutionId !== undefined) token.institutionId = session.institutionId;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = String(token.id ?? "");
      session.user.role = token.role as typeof session.user.role;
      session.user.institutionId = (token.institutionId as string | null) ?? null;
      session.user.onboardingCompleted = Boolean(token.onboardingCompleted);
      return session;
    },
  },
} satisfies NextAuthConfig;
