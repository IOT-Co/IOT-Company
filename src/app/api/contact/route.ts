import { deliverContact } from "@/app/api/contact/deliver";
import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (body === null || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }
  const o = body as Record<string, unknown>;
  const name = typeof o.name === "string" ? o.name.trim() : "";
  const email = typeof o.email === "string" ? o.email.trim().toLowerCase() : "";
  const message = typeof o.message === "string" ? o.message.trim() : "";
  if (!name || !email || !EMAIL_RE.test(email) || !message || message.length < 4) {
    return NextResponse.json(
      { error: "Name, valid email, and message are required." },
      { status: 400 },
    );
  }

  const payload = {
    name,
    email,
    message,
    projectType:
      typeof o.projectType === "string" ? o.projectType.trim() : undefined,
    industry: typeof o.industry === "string" ? o.industry.trim() : undefined,
    monitoringNeeds:
      typeof o.monitoringNeeds === "string"
        ? o.monitoringNeeds.trim()
        : undefined,
    receivedAt: new Date().toISOString(),
  };

  if (process.env.NODE_ENV === "development") {
    console.info("[api/contact] inquiry", payload);
  }

  const sent = await deliverContact(payload);
  if (sent.ok) {
    return NextResponse.json(
      { ok: true, delivered: true, channel: sent.channel },
      { status: 201 },
    );
  }
  if (sent.error === "not_configured") {
    return NextResponse.json(
      { ok: true, delivered: false },
      { status: 201 },
    );
  }
  return NextResponse.json(
    { error: sent.error },
    { status: 502 },
  );
}
