import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import {
  getConfiguredRole,
  isGoogleIdentityAllowed,
} from "@/lib/access-control";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ user, profile }) {
      const email = user.email?.toLowerCase() ?? "";
      const googleProfile = profile as
        | { email_verified?: boolean; hd?: string }
        | undefined;
      return isGoogleIdentityAllowed(email, googleProfile);
    },
    async jwt({ token, user }) {
      const email = (user?.email ?? token.email ?? "").toLowerCase();
      token.eifcRole = email ? getConfiguredRole(email) : null;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role =
          typeof token.eifcRole === "string" ? token.eifcRole : null;
      }
      return session;
    },
  },
});
