import { djangoServerBase } from "@/lib/django-api-url";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import authConfig from "./auth.config";

type DjangoLoginUser = {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  company_name?: string | null;
  role?: string;
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "credentials",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = String(credentials.email).toLowerCase().trim();
        const password = String(credentials.password);

        const base = djangoServerBase();
        if (base) {
          let djangoUnreachable = false;
          try {
            const res = await fetch(`${base}/api/auth/login/`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password }),
            });
            if (res.ok) {
              const data = (await res.json()) as {
                access: string;
                refresh: string;
                user: DjangoLoginUser;
              };
              const u = data.user as {
                id: number;
                email: string;
                first_name?: string;
                last_name?: string;
                company_name?: string | null;
                role?: string;
                company_is_demo?: boolean;
                is_staff?: boolean;
                is_superuser?: boolean;
              };
              const name = [u.first_name, u.last_name]
                .filter(Boolean)
                .join(" ")
                .trim();
              return {
                id: String(u.id),
                email: u.email,
                name: name || null,
                company: u.company_name ?? undefined,
                role: u.role ?? undefined,
                companyIsDemo: Boolean(u.company_is_demo),
                isStaff: Boolean(u.is_staff),
                isSuperuser: Boolean(u.is_superuser),
                djangoAccess: data.access,
                djangoRefresh: data.refresh,
              };
            }
            if (process.env.NODE_ENV === "development") {
              const snippet = await res.text();
              console.warn(
                "[auth] Django login rejected:",
                res.status,
                snippet.slice(0, 200),
              );
            }
            return null;
          } catch (e) {
            djangoUnreachable = true;
            if (process.env.NODE_ENV === "development") {
              console.warn(
                "[auth] Django unreachable at",
                base,
                "— falling back to Prisma. Error:",
                (e as Error).message,
              );
            }
          }
          if (!djangoUnreachable) return null;
        }

        try {
          const [{ prisma }, { compare }] = await Promise.all([
            import("@/lib/prisma"),
            import("bcryptjs"),
          ]);
          const user = await prisma.user.findUnique({ where: { email } });
          if (!user) return null;
          const valid = await compare(password, user.passwordHash);
          if (!valid) return null;
          return {
            id: user.id,
            email: user.email,
            name: user.name ?? undefined,
            company: user.company ?? undefined,
            role: user.role ?? undefined,
          };
        } catch (e) {
          if (process.env.NODE_ENV === "development") {
            console.error(
              "[auth] Prisma sign-in failed — run `npx prisma db push` and ensure DATABASE_URL is valid:",
              e,
            );
          }
          return null;
        }
      },
    }),
  ],
});
