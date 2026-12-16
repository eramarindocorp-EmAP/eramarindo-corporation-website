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
        // Re-resolve from the server-side role map so arbitrary token strings
        // can never be treated as an authorised EIFC role.
        session.user.role = session.user.email
          ? getConfiguredRole(session.user.email.toLowerCase())
          : null;
      }
      return session;
    },
  },
});
