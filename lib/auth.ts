import type { NextAuthOptions } from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";

// Comma-separated allow-list, supports full emails ("alice@acme.com")
// or whole domains ("@acme.com"). Empty = allow any authenticated user
// from the tenant.
const allowList = (process.env.ALLOWED_USERS ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

function isAllowed(email: string | null | undefined): boolean {
  if (allowList.length === 0) return true;
  if (!email) return false;
  const lower = email.toLowerCase();
  return allowList.some((entry) =>
    entry.startsWith("@") ? lower.endsWith(entry) : lower === entry
  );
}

export const authOptions: NextAuthOptions = {
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID!,
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/", // our own page renders the sign-in button
  },
  callbacks: {
    async signIn({ profile }) {
      const email =
        (profile as { email?: string; preferred_username?: string } | undefined)
          ?.email ??
        (profile as { preferred_username?: string } | undefined)
          ?.preferred_username;
      return isAllowed(email);
    },
    async jwt({ token, profile }) {
      if (profile) {
        const p = profile as { email?: string; preferred_username?: string; name?: string };
        token.email = p.email ?? p.preferred_username ?? token.email;
        token.name = p.name ?? token.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = (token.email as string) ?? session.user.email;
        session.user.name = (token.name as string) ?? session.user.name;
      }
      return session;
    },
  },
};
