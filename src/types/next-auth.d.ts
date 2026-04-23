import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      company?: string;
      role?: string;
      companyIsDemo?: boolean;
      isStaff?: boolean;
      isSuperuser?: boolean;
    };
    accessToken?: string;
    refreshToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    company?: string;
    role?: string;
    companyIsDemo?: boolean;
    isStaff?: boolean;
    isSuperuser?: boolean;
    djangoAccess?: string;
    djangoRefresh?: string;
    /** Access JWT expiry (ms since epoch), for refresh-before-expiry logic */
    djangoAccessExpires?: number;
  }
}
