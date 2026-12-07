import NextAuth, { type Session } from "next-auth";
import GitHub from "next-auth/providers/github";
import { track } from "@vercel/analytics/server";
import { NextResponse } from "next/server";

export const { handlers, auth } = NextAuth({
  trustHost: true,
  basePath: "/api/auth",
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "read:user user:email repo",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token;
      }
      if (profile) {
        token.username = profile.login as string;
        const createdAt = (profile as { created_at?: string }).created_at;
        if (createdAt) {
          token.accountCreatedYear = new Date(createdAt).getFullYear();
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.username = token.username as string;
      session.accountCreatedYear =
        (token.accountCreatedYear as number | undefined) ??
        new Date().getFullYear();
      return session;
    },
  },
  events: {
    async signIn({ account }) {
      await track("sign_in_success", {
        provider: account?.provider ?? "unknown",
      });
    },
  },
  pages: {
    signIn: "/auth",
  },
});

export type AuthenticatedSession = Session & {
  accessToken: string;
  username: string;
};

export async function requireGitHubSession(): Promise<
  | { session: AuthenticatedSession; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  const session = await auth();

  if (!session?.accessToken || !session?.username) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  return { session: session as AuthenticatedSession, errorResponse: null };
}
