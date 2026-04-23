import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

/** Same gate as django-demo-login: needs Django, seed_demo, JWT sign-in. */
const RUN = process.env.E2E_WITH_DJANGO === "1";

test.describe("AI surfaces smoke", () => {
  test.skip(
    !RUN,
    "Set E2E_WITH_DJANGO=1 with Django on 127.0.0.1:8000, seed_demo, and API URL in .env.local",
  );

  async function signInDemoOwner(page: Page) {
    await page.goto("/sign-in?demo=1", { waitUntil: "load" });
    await page.locator("#signin-email").fill("owner@testogauge.local");
    await page.locator("#signin-password").fill("demo12345");
    await Promise.all([
      page.waitForURL(/\/dashboard/, { timeout: 60_000 }),
      page.getByRole("button", { name: /sign in/i }).click(),
    ]);
  }

  test("AI Advisor page loads when authenticated", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/advisor", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: /AI Advisor/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("body")).toBeVisible();
  });

  test("assistant dock opens and shows example prompts", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard", { waitUntil: "load" });
    await page.getByRole("button", { name: /TESTOGAUGE assistant/i }).click();
    await expect(
      page.getByRole("button", { name: "Which devices need attention?" }),
    ).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText(/AI Advisor/i).first()).toBeVisible();
  });

  test("device detail shows AI reading analysis when devices exist", async ({
    page,
  }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/devices", { waitUntil: "load" });
    const deviceLink = page.locator('a[href^="/dashboard/devices/"]').first();
    if ((await deviceLink.count()) === 0) {
      test.skip();
    }
    await deviceLink.click();
    await expect(page).toHaveURL(/\/dashboard\/devices\/\d+/);
    await expect(
      page.getByRole("heading", { name: /AI reading analysis/i }),
    ).toBeVisible({ timeout: 15_000 });
  });
});
