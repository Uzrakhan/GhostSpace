import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getToken, type JWT } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const TOKEN_REFRESH_BUFFER_MS = 60_000;

export async function refreshGoogleAccessToken(token: JWT): Promise<JWT> {
  if (!token.refreshToken) {
    return { ...token, error: "RefreshAccessTokenError" };
  }

  try {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      grant_type: "refresh_token",
      refresh_token: token.refreshToken,
    });

    const response = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    const refreshed = await response.json();

    if (!response.ok || !refreshed.access_token) {
      console.error("[auth] Failed to refresh Google access token");
      return { ...token, error: "RefreshAccessTokenError" };
    }

    return {
      ...token,
      accessToken: refreshed.access_token,
      accessTokenExpires: Date.now() + Number(refreshed.expires_in ?? 3600) * 1000,
      refreshToken: refreshed.refresh_token ?? token.refreshToken,
      error: undefined,
    };
  } catch (error) {
    console.error("[auth] Error refreshing Google access token:", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: "/signin",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/gmail.modify https://www.googleapis.com/auth/drive",
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Initial sign-in
      if (account) {
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token ?? token.refreshToken,
          accessTokenExpires: account.expires_at
            ? account.expires_at * 1000
            : Date.now() + 3600 * 1000,
          error: undefined,
        };
      }

      // Return token if still valid
      if (
        token.accessToken &&
        token.accessTokenExpires &&
        Date.now() < token.accessTokenExpires - TOKEN_REFRESH_BUFFER_MS
      ) {
        return token;
      }

      // Otherwise refresh silently server-side
      return refreshGoogleAccessToken(token);
    },

    async session({ session, token }) {
      // Never expose Google OAuth accessToken or refreshToken to client-side JS
      if (token.error) {
        session.error = token.error;
      }
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
};

export interface AuthenticatedGoogleContext {
  accessToken: string;
  userId: string;
  email?: string;
}

export async function requireGoogleAuth(
  req: NextRequest
): Promise<
  | { ok: true; auth: AuthenticatedGoogleContext }
  | { ok: false; response: NextResponse }
> {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token || (!token.sub && !token.email)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized. Please sign in with Google." },
        { status: 401 }
      ),
    };
  }

  let activeToken = token;
  if (
    !activeToken.accessToken ||
    (activeToken.accessTokenExpires &&
      Date.now() >= activeToken.accessTokenExpires - TOKEN_REFRESH_BUFFER_MS)
  ) {
    activeToken = await refreshGoogleAccessToken(activeToken);
  }

  if (!activeToken.accessToken || activeToken.error === "RefreshAccessTokenError") {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Google session expired. Please reconnect your account.",
          code: "TOKEN_EXPIRED",
        },
        { status: 401 }
      ),
    };
  }

  const userId = String(activeToken.sub ?? activeToken.email);
  return {
    ok: true,
    auth: {
      accessToken: activeToken.accessToken,
      userId,
      email: typeof activeToken.email === "string" ? activeToken.email : undefined,
    },
  };
}
