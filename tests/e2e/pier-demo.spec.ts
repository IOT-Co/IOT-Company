import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const RUN = process.env.E2E_WITH_DJANGO === "1";

test.describe("Pier health monitoring demo project", () => {
  test.skip(
    !RUN,
    "Set E2E_WITH_DJANGO=1 with Django on 127.0.0.1:8000, run seed_demo + seed_pier_demo, and set NEXT_PUBLIC_DJANGO_API_URL in .env.local",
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

  test("pier project appears in projects list", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/projects", { waitUntil: "load" });
    await expect(page.getByText(/harbour pier/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("pier project detail page loads without redirecting to sign-in", async ({
    page,
  }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/projects", { waitUntil: "load" });

    const pierLink = page
      .locator("a")
      .filter({ hasText: /harbour pier/i })
      .first();
    if ((await pierLink.count()) > 0) {
      await pierLink.click();
      await expect(page).toHaveURL(/\/dashboard\/projects\/\d+/);
      await expect(page).not.toHaveURL(/\/sign-in/);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible(
        { timeout: 15_000 },
      );
    }
  });

  test("device list shows pier accelerometer and weather station", async ({
    page,
  }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/devices", { waitUntil: "load" });
    await expect(page.getByText("TG-ACCEL-001").first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("TG-WEATHER-001").first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("accelerometer device detail page loads", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/devices", { waitUntil: "load" });

    const accelLink = page
      .locator('a[href^="/dashboard/devices/"]')
      .filter({ hasText: /TG-ACCEL-001/i })
      .first();
    if ((await accelLink.count()) > 0) {
      await accelLink.click();
      await expect(page).toHaveURL(/\/dashboard\/devices\/\d+/);
      await expect(page.locator("body")).toBeVisible();
      await expect(page).not.toHaveURL(/\/sign-in/);
    }
  });

  test("alerts page shows seeded tilt warning for Pile Cap North", async ({
    page,
  }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/alerts", { waitUntil: "load" });
    await expect(
      page.getByText(/elevated tilt detected on pile cap north/i).first(),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("all pier-related dashboard routes stay authenticated", async ({
    page,
  }) => {
    await signInDemoOwner(page);

    const paths = [
      "/dashboard/projects",
      "/dashboard/devices",
      "/dashboard/assets",
      "/dashboard/alerts",
    ];
    for (const path of paths) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page, `${path} should not redirect to sign-in`).not.toHaveURL(
        /\/sign-in/,
      );
    }
  });
});
