import { expect, test } from "@playwright/test";

test.describe("registration and dashboard entry", () => {
  test.setTimeout(90_000);

  test("register via API then sign in on /sign-in", async ({
    page,
    request,
  }) => {
    const email = `e2e.${Date.now()}@example.com`;
    const password = "e2e-test-pass-9";

    const reg = await request.post("/api/auth/register", {
      headers: { "Content-Type": "application/json" },
      data: JSON.stringify({
        email,
        password,
        name: "E2E User",
        company: "E2E Co",
        role: "engineer",
      }),
    });

    test.skip(
      reg.status() === 503,
      "Registration API unavailable: start Django (127.0.0.1:8000) or run npx prisma db push for Prisma-only mode.",
    );

    expect(
      reg.ok(),
      `register HTTP ${reg.status()}: ${(await reg.text()).slice(0, 400)}`,
    ).toBeTruthy();

    await page.goto("/sign-in", { waitUntil: "load" });
    await page.locator("#signin-email").fill(email);
    await page.locator("#signin-password").fill(password);
    await Promise.all([
      page.waitForURL(/\/dashboard/, { timeout: 60_000 }),
      page.getByRole("button", { name: /^sign in$/i }).click(),
    ]);
    await expect(
      page.getByRole("heading", { level: 1 }).first(),
    ).toBeVisible({ timeout: 15_000 });
  });
});
