/**
 * Optional production delivery for contact inquiries.
 * Configure one of:
 * - CONTACT_WEBHOOK_URL: POST JSON payload to your automation/CRM.
 * - RESEND_API_KEY + RESEND_FROM_EMAIL + CONTACT_EMAIL_TO: send via Resend API (HTTPS fetch, no extra npm dep).
 */

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  projectType?: string;
  industry?: string;
  monitoringNeeds?: string;
  receivedAt: string;
};

function formatPlainText(p: ContactPayload): string {
  const lines: string[] = [
    `Name: ${p.name}`,
    `Email: ${p.email}`,
    `Received: ${p.receivedAt}`,
  ];
  if (p.projectType) lines.push(`Project type: ${p.projectType}`);
  if (p.industry) lines.push(`Industry: ${p.industry}`);
  if (p.monitoringNeeds) lines.push(`Monitoring needs: ${p.monitoringNeeds}`);
  lines.push("", "Message:", p.message);
  return lines.join("\n");
}

export async function deliverContact(
  payload: ContactPayload,
): Promise<{ ok: true; channel: "webhook" | "resend" } | { ok: false; error: string }> {
  const webhook = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return {
          ok: false,
          error: `Webhook returned HTTP ${res.status}.`,
        };
      }
      return { ok: true, channel: "webhook" };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { ok: false, error: `Webhook request failed: ${msg}` };
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_EMAIL_TO?.trim();
  if (resendKey && from && to) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: payload.email,
          subject: `[EnviroWatch Contact] ${payload.name}`,
          text: formatPlainText(payload),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          error:
            typeof data.message === "string"
              ? data.message
              : `Resend returned HTTP ${res.status}.`,
        };
      }
      return { ok: true, channel: "resend" };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { ok: false, error: `Resend request failed: ${msg}` };
    }
  }

  return { ok: false, error: "not_configured" };
}
