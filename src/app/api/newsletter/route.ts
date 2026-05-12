import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const o = body as Record<string, unknown>;
  const email = typeof o.email === "string" ? o.email.trim().toLowerCase() : "";

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[api/newsletter] subscription:", email);
  }

  // Deliver via webhook (same env var as contact form) or Resend, if configured
  const webhook = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "newsletter_subscription", email, receivedAt: new Date().toISOString() }),
      });
    } catch {
      // Non-fatal — subscription is still acknowledged
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_EMAIL_TO?.trim();
  if (resendKey && from && to) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: email,
          subject: "[EnviroWatch] New newsletter subscription",
          text: `New subscriber: ${email}\nReceived: ${new Date().toISOString()}`,
        }),
      });
    } catch {
      // Non-fatal
    }
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
