import { Prisma } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Hoisted: intercepted for both static and dynamic imports of @/lib/prisma
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

// Import after vi.mock so the mock is in place
import { prisma } from "@/lib/prisma";
import { POST } from "./route";

function makeRequest(body: unknown, headers?: Record<string, string>) {
  return new Request("http://localhost/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

function makeRequestRaw(body: string) {
  return new Request("http://localhost/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

const findUnique = vi.mocked(prisma.user.findUnique);
const create = vi.mocked(prisma.user.create);

beforeEach(() => {
  // Default: Prisma path (no Django configured), NODE_ENV=test → djangoApiBase returns null
  delete process.env.DJANGO_API_URL;
  delete process.env.NEXT_PUBLIC_DJANGO_API_URL;
  findUnique.mockResolvedValue(null);
  create.mockResolvedValue({ id: "1", email: "test@example.com" } as never);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  delete process.env.DJANGO_API_URL;
  delete process.env.NEXT_PUBLIC_DJANGO_API_URL;
});

// ─────────────────────────────────────────────────────────────────────────────
// Input validation
// ─────────────────────────────────────────────────────────────────────────────

describe("input validation", () => {
  it("returns 400 for missing email", async () => {
    const res = await POST(makeRequest({ password: "validpass" }));
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("Valid email is required.");
  });

  it("returns 400 for invalid email format", async () => {
    const res = await POST(makeRequest({ email: "not-an-email", password: "validpass" }));
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("Valid email is required.");
  });

  it("returns 400 for password shorter than 8 characters", async () => {
    const res = await POST(makeRequest({ email: "a@b.com", password: "short" }));
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("Password must be at least 8 characters.");
  });

  it("returns 400 for invalid JSON body", async () => {
    const res = await POST(makeRequestRaw("not-json{{{"));
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("Invalid JSON body.");
  });

  it("returns 400 for non-object JSON (array) — treated as missing email", async () => {
    // Arrays pass `typeof body !== "object"` check; route proceeds and fails on email
    const res = await POST(makeRequestRaw(JSON.stringify([])));
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("Valid email is required.");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Prisma path
// ─────────────────────────────────────────────────────────────────────────────

describe("Prisma path (no Django configured)", () => {
  it("returns 201 with { ok: true } on success", async () => {
    const res = await POST(makeRequest({ email: "user@example.com", password: "password123" }));
    expect(res.status).toBe(201);
    const body = await res.json() as { ok: boolean };
    expect(body.ok).toBe(true);
  });

  it("lowercases the email before findUnique and create", async () => {
    await POST(makeRequest({ email: "User@EXAMPLE.COM", password: "password123" }));
    expect(findUnique).toHaveBeenCalledWith({ where: { email: "user@example.com" } });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ email: "user@example.com" }) }),
    );
  });

  it("returns 409 when findUnique returns an existing user", async () => {
    findUnique.mockResolvedValueOnce({ id: "1", email: "user@example.com" } as never);
    const res = await POST(makeRequest({ email: "user@example.com", password: "password123" }));
    expect(res.status).toBe(409);
    const body = await res.json() as { error: string };
    expect(body.error).toContain("already exists");
  });

  it("returns 409 when Prisma throws P2002 (unique constraint)", async () => {
    create.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "6.0.0",
      }),
    );
    const res = await POST(makeRequest({ email: "user@example.com", password: "password123" }));
    expect(res.status).toBe(409);
    const body = await res.json() as { error: string };
    expect(body.error).toContain("already exists");
  });

  it("returns 503 with prisma db push hint when Prisma throws P2021 (table not found)", async () => {
    create.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError("Table not found", {
        code: "P2021",
        clientVersion: "6.0.0",
      }),
    );
    const res = await POST(makeRequest({ email: "user@example.com", password: "password123" }));
    expect(res.status).toBe(503);
    const body = await res.json() as { error: string };
    expect(body.error).toContain("temporarily unavailable");
  });

  it("returns 503 when error message contains 'Environment variable not found: DATABASE_URL'", async () => {
    create.mockRejectedValueOnce(new Error("Environment variable not found: DATABASE_URL"));
    const res = await POST(makeRequest({ email: "user@example.com", password: "password123" }));
    expect(res.status).toBe(503);
    const body = await res.json() as { error: string };
    expect(body.error).toContain("DATABASE_URL");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Django path
// ─────────────────────────────────────────────────────────────────────────────

describe("Django path (DJANGO_API_URL configured)", () => {
  beforeEach(() => {
    process.env.DJANGO_API_URL = "http://127.0.0.1:8000";
  });

  it("returns 201 { ok: true } when Django returns 201", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ status: 201, text: () => Promise.resolve("") }),
    );
    const res = await POST(makeRequest({ email: "a@b.com", password: "password123" }));
    expect(res.status).toBe(201);
    const body = await res.json() as { ok: boolean };
    expect(body.ok).toBe(true);
  });

  it("returns 409 with 'already exists' when Django returns 409 with null body", async () => {
    // formatDjangoRegisterError returns "already exists" when body is null/non-object
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ status: 409, text: () => Promise.resolve("null") }),
    );
    const res = await POST(makeRequest({ email: "a@b.com", password: "password123" }));
    expect(res.status).toBe(409);
    const body = await res.json() as { error: string };
    expect(body.error).toContain("already exists");
  });

  it("sends lowercased email to Django", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      status: 201,
      text: () => Promise.resolve(""),
    });
    vi.stubGlobal("fetch", mockFetch);
    await POST(makeRequest({ email: "User@EXAMPLE.COM", password: "password123" }));
    const callBody = JSON.parse(mockFetch.mock.calls[0][1].body as string) as Record<string, unknown>;
    expect(callBody.email).toBe("user@example.com");
  });

  it("sends POST to /api/auth/signup/ on Django", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      status: 201,
      text: () => Promise.resolve(""),
    });
    vi.stubGlobal("fetch", mockFetch);
    await POST(makeRequest({ email: "a@b.com", password: "password123" }));
    const calledUrl = mockFetch.mock.calls[0][0] as string;
    expect(calledUrl).toMatch(/\/api\/auth\/signup\//);
  });

  it("maps UI role 'admin' to Django role 'project_manager'", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      status: 201,
      text: () => Promise.resolve(""),
    });
    vi.stubGlobal("fetch", mockFetch);
    await POST(makeRequest({ email: "a@b.com", password: "password123", role: "admin" }));
    const callBody = JSON.parse(mockFetch.mock.calls[0][1].body as string) as Record<string, unknown>;
    expect(callBody.role).toBe("project_manager");
  });

  it("defaults missing role to 'engineer'", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      status: 201,
      text: () => Promise.resolve(""),
    });
    vi.stubGlobal("fetch", mockFetch);
    await POST(makeRequest({ email: "a@b.com", password: "password123" }));
    const callBody = JSON.parse(mockFetch.mock.calls[0][1].body as string) as Record<string, unknown>;
    expect(callBody.role).toBe("engineer");
  });

  it("returns 503 with 'Cannot reach the API' hint when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));
    const res = await POST(makeRequest({ email: "a@b.com", password: "password123" }));
    expect(res.status).toBe(503);
    const body = await res.json() as { error: string };
    expect(body.error).toContain("temporarily unavailable");
  });

  it("flattens Django 400 field errors into a readable string", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 400,
        text: () => Promise.resolve(JSON.stringify({ email: ["Enter a valid email address."] })),
      }),
    );
    const res = await POST(makeRequest({ email: "a@b.com", password: "password123" }));
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toContain("email");
    expect(body.error).toContain("Enter a valid email address.");
  });

  it("passes Django 400 detail string through directly", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        status: 400,
        text: () => Promise.resolve(JSON.stringify({ detail: "Password too common." })),
      }),
    );
    const res = await POST(makeRequest({ email: "a@b.com", password: "password123" }));
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("Password too common.");
  });
});
