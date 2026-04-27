import { refreshDjangoAccessToken } from "@/lib/django-jwt-refresh";
import { decodeJwtAccessExpiresMs } from "@/lib/jwt-access-expiry";
import type { NextAuthConfig } from "next-auth";

/** Refresh Django access JWT this many ms before it expires */
const DJANGO_ACCESS_REFRESH_BUFFER_MS = 120_000;

const authSecret =
  process.env.AUTH_SECRET?.trim() ||
  (process.env.NODE_ENV === "development"
    ? "__dev_only_auth_secret_set_auth_secret_in_env_local__"
    : undefined);

if (
  process.env.NODE_ENV === "development" &&
  !process.env.AUTH_SECRET?.trim()
) {
  console.warn(
    "[auth] AUTH_SECRET is not set. Using a dev-only placeholder. Copy .env.example to .env.local and set AUTH_SECRET (e.g. openssl rand -base64 32).",
  );
}

/**
 * Edge-safe auth options (used by `src/proxy.ts`). No Prisma / Node-only providers.
 * Full `NextAuth` with Credentials + Prisma lives in `auth.ts` for Node routes.
 */
export default {
  trustHost: true,
  ...(authSecret ? { secret: authSecret } : {}),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/sign-in",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.company = (user as { company?: string }).company;
        token.role = (user as { role?: string }).role;
        token.companyIsDemo = (user as { companyIsDemo?: boolean }).companyIsDemo;
        token.isStaff = Boolean((user as { isStaff?: boolean }).isStaff);
        token.isSuperuser = Boolean((user as { isSuperuser?: boolean }).isSuperuser);
        const du = user as {
          djangoAccess?: string;
          djangoRefresh?: string;
        };
        if (du.djangoAccess) {
          token.djangoAccess = du.djangoAccess;
          const expMs = decodeJwtAccessExpiresMs(du.djangoAccess);
          if (expMs != null) token.djangoAccessExpires = expMs;
        }
        if (du.djangoRefresh) token.djangoRefresh = du.djangoRefresh;
        return token;
      }

      if (token.djangoAccess && token.djangoAccessExpires == null) {
        const expMs = decodeJwtAccessExpiresMs(token.djangoAccess as string);
        if (expMs != null) token.djangoAccessExpires = expMs;
      }

      const refresh = token.djangoRefresh as string | undefined;
      const expMs = token.djangoAccessExpires as number | undefined;
      if (
        refresh &&
        typeof expMs === "number" &&
        Date.now() > expMs - DJANGO_ACCESS_REFRESH_BUFFER_MS
      ) {
        const out = await refreshDjangoAccessToken(refresh);
        if (out) {
          token.djangoAccess = out.access;
          if (out.refresh) token.djangoRefresh = out.refresh;
          const nextExp = decodeJwtAccessExpiresMs(out.access);
          if (nextExp != null) token.djangoAccessExpires = nextExp;
        } else {
          console.warn(
            "[auth] Django JWT refresh failed — clearing tokens. User will need to sign in again.",
          );
          delete token.djangoAccess;
          delete token.djangoRefresh;
          delete token.djangoAccessExpires;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        if (token.email) session.user.email = token.email as string;
        session.user.name = (token.name as string | null | undefined) ?? null;
        session.user.company =
          (token.company as string | undefined) ?? undefined;
        session.user.role = (token.role as string | undefined) ?? undefined;
        session.user.companyIsDemo = Boolean(token.companyIsDemo);
        session.user.isStaff = Boolean(token.isStaff);
        session.user.isSuperuser = Boolean(token.isSuperuser);
      }
      session.accessToken = token.djangoAccess as string | undefined;
      session.refreshToken = token.djangoRefresh as string | undefined;
      return session;
    },
  },
} satisfies NextAuthConfig;
