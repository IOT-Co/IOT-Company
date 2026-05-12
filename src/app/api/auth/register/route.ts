import { djangoApiBase } from "@/lib/api/django";
import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Flatten Django REST Framework validation payloads for the UI. */
function formatDjangoRegisterError(body: unknown, status: number): string {
  if (body == null || typeof body !== "object") {
    return status === 409
      ? "An account with this email already exists."
      : `Registration was rejected (HTTP ${status}).`;
  }
  const o = body as Record<string, unknown>;
  if (typeof o.detail === "string" && o.detail.trim()) return o.detail;
  if (Array.isArray(o.detail)) {
    const parts = o.detail.map((x) => (typeof x === "string" ? x : String(x)));
    if (parts.length) return parts.join(" ");
  }
  const lines: string[] = [];
  for (const [key, val] of Object.entries(o)) {
    if (key === "detail") continue;
    if (Array.isArray(val)) {
      lines.push(`${key}: ${val.map(String).join(", ")}`);
    } else if (typeof val === "string") {
      lines.push(`${key}: ${val}`);
    } else if (val && typeof val === "object") {
      lines.push(`${key}: ${JSON.stringify(val)}`);
    }
  }
  if (lines.length) return lines.join(" ");
  return `Registration was rejected (HTTP ${status}).`;
}

/** Map sign-up UI role ids to Django `SignupSerializer` choices. */
function djangoRoleFromUi(role: string | null): string {
  const map: Record<string, string> = {
    owner: "owner",
    engineer: "engineer",
    viewer: "viewer",
    admin: "project_manager",
    project_manager: "project_manager",
    consultant: "consultant",
  };
  if (role && map[role]) return map[role];
  return "engineer";
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body." },
        { status: 400 },
      );
    }
    if (body === null || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }
    const record = body as Record<string, unknown>;
    const emailRaw = typeof record.email === "string" ? record.email.trim() : "";
    const password =
      typeof record.password === "string" ? record.password : "";
    const name =
      typeof record.name === "string" && record.name.trim()
        ? record.name.trim()
        : null;
    const company =
      typeof record.company === "string" && record.company.trim()
        ? record.company.trim()
        : null;
    const role =
      typeof record.role === "string" && record.role.trim()
        ? record.role.trim()
        : null;

    if (!emailRaw || !EMAIL_RE.test(emailRaw)) {
      return NextResponse.json(
        { error: "Valid email is required." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    const email = emailRaw.toLowerCase();

    const django = djangoApiBase();
    if (django) {
      try {
        const res = await fetch(`${django}/api/auth/signup/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            name: name ?? "",
            company_name: company ?? "My organization",
            role: djangoRoleFromUi(role),
          }),
        });

        const rawText = await res.text();
        let parsed: unknown = {};
        if (rawText) {
          try {
            parsed = JSON.parse(rawText) as unknown;
          } catch {
            parsed = {
              detail: rawText.slice(0, 300),
            };
          }
        }

        if (res.status === 201) {
          return NextResponse.json({ ok: true }, { status: 201 });
        }

        const errMsg = formatDjangoRegisterError(parsed, res.status);
        return NextResponse.json(
          { error: errMsg },
          {
            status:
              res.status >= 400 && res.status < 600 ? res.status : 502,
          },
        );
      } catch {
        return NextResponse.json(
          {
            error: `The registration service is temporarily unavailable. Please try again later or contact support.`,
          },
          { status: 503 },
        );
      }
    }

    const { prisma } = await import("@/lib/prisma");

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await hash(password, 12);
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        company,
        role,
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 },
        );
      }
      if (
        e.code === "P2021" ||
        e.code === "P2010" ||
        e.code === "P1001" ||
        e.code === "P1003"
      ) {
        return NextResponse.json(
          {
            error:
              "The service is temporarily unavailable. Please try again later or contact support.",
          },
          { status: 503 },
        );
      }
      const dev = process.env.NODE_ENV === "development";
      return NextResponse.json(
        {
          error: dev
            ? `Database error (${e.code}): ${e.message}`
            : "Registration failed due to a service error. Please try again later or contact support.",
        },
        { status: 503 },
      );
    }

    if (e instanceof Prisma.PrismaClientValidationError) {
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV === "development"
              ? e.message
              : "Invalid registration data.",
        },
        { status: 400 },
      );
    }

    if (e instanceof Prisma.PrismaClientInitializationError) {
      return NextResponse.json(
        {
          error:
            "A service configuration error occurred. Please contact support.",
        },
        { status: 503 },
      );
    }

    const message = e instanceof Error ? e.message : String(e);
    if (message.includes("Environment variable not found: DATABASE_URL")) {
      return NextResponse.json(
        {
          error:
            "Database is not configured. Add DATABASE_URL to .env.local (see .env.example).",
        },
        { status: 503 },
      );
    }

    if (process.env.NODE_ENV === "development") {
      console.error("[api/auth/register]", e);
    }

    const dev = process.env.NODE_ENV === "development";
    return NextResponse.json(
      {
        error: dev
          ? `Registration failed: ${message}`
          : "Registration failed. Please try again or contact support if the issue persists.",
      },
      { status: 500 },
    );
  }
}
