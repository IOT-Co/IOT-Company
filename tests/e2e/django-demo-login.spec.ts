import { DASHBOARD_AUTH_PATHS } from "./dashboard-paths";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const RUN = process.env.E2E_WITH_DJANGO === "1";

test.describe("Django seed demo login", () => {
  test.skip(
    !RUN,
    "Set E2E_WITH_DJANGO=1 with Django on 127.0.0.1:8000, seed_demo, and NEXT_PUBLIC_DJANGO_API_URL in .env.local",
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

  test("owner demo can open monitoring overview", async ({ page }) => {
    await signInDemoOwner(page);
    await expect(
      page.getByRole("heading", { level: 1, name: "Monitoring overview" }),
    ).toBeVisible({ timeout: 20_000 });
  });

  test("all primary dashboard routes stay authenticated", async ({ page }) => {
    await signInDemoOwner(page);

    for (const path of DASHBOARD_AUTH_PATHS) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page, path).not.toHaveURL(/\/sign-in/);
      await expect(page.locator("body")).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 1 }).first(),
      ).toBeVisible({ timeout: 15_000 });
    }
  });

  test("detail pages load when list links exist", async ({ page }) => {
    await signInDemoOwner(page);

    await page.goto("/dashboard/projects", { waitUntil: "load" });
    const projectAnchors = page.locator('a[href^="/dashboard/projects/"]');
    const pn = await projectAnchors.count();
    for (let i = 0; i < pn; i++) {
      const h = await projectAnchors.nth(i).getAttribute("href");
      if (h && /\/dashboard\/projects\/\d+$/.test(h)) {
        await projectAnchors.nth(i).click();
        await expect(page).toHaveURL(/\/dashboard\/projects\/\d+/);
        await expect(page.locator("body")).toBeVisible();
        break;
      }
    }

    await page.goto("/dashboard/devices", { waitUntil: "load" });
    const deviceLink = page.locator('a[href^="/dashboard/devices/"]').first();
    if ((await deviceLink.count()) > 0) {
      await deviceLink.click();
      await expect(page).toHaveURL(/\/dashboard\/devices\/\d+/);
      await expect(page.locator("body")).toBeVisible();
    }

    await page.goto("/dashboard/assets", { waitUntil: "load" });
    const assetLink = page.locator('a[href^="/dashboard/assets/"]').first();
    if ((await assetLink.count()) > 0) {
      await assetLink.click();
      await expect(page).toHaveURL(/\/dashboard\/assets\/\d+/);
      await expect(page.locator("body")).toBeVisible();
    }
  });

  test("admin device connect page loads for staff when device exists", async ({
    page,
  }) => {
    await signInDemoOwner(page);

    await page.goto("/dashboard/admin/devices", { waitUntil: "load" });
    const connectLink = page.locator(
      'a[href^="/dashboard/admin/devices/"][href$="/connect"]',
    );
    if ((await connectLink.count()) > 0) {
      await connectLink.first().click();
      await expect(page).toHaveURL(
        /\/dashboard\/admin\/devices\/\d+\/connect/,
      );
      await expect(page.locator("body")).toBeVisible();
    }
  });
});
