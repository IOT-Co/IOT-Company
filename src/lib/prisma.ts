import { PrismaClient } from "@prisma/client";

/**
 * Default to repo SQLite when `DATABASE_URL` is unset so `next dev` / `next start`
 * work without copying `.env.local`. Path is relative to `prisma/schema.prisma`
 * (see Prisma SQLite docs). Set `DATABASE_URL` in production (e.g. Postgres).
 *
 * Avoid `node:path` / `process.cwd()` here: keep this module Node-only (imported
 * from `auth.ts` authorize, not from `src/proxy.ts`).
 */
function ensureDatabaseUrl() {
  const trimmed = process.env.DATABASE_URL?.trim();
  if (trimmed) {
    process.env.DATABASE_URL = trimmed;
    return;
  }
  process.env.DATABASE_URL = "file:./dev.db";
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "[prisma] DATABASE_URL is not set; using default SQLite (./dev.db next to schema). Configure DATABASE_URL for real deployments.",
    );
  }
}

ensureDatabaseUrl();

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
