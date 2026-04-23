import {
  FOOTER_INDUSTRY_LINKS,
  FOOTER_RESOURCE_LINKS,
  NAV_LINKS,
  PLATFORM_LINKS,
  PRODUCTS,
} from "../../src/lib/constants";
import { expect, test } from "@playwright/test";
import { DASHBOARD_AUTH_PATHS } from "./dashboard-paths";

const EXTRA_PATHS = [
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/accept-invite",
  "/sign-in",
  "/sign-up",
] as const;

function collectMarketingPaths(): string[] {
  const set = new Set<string>();
  for (const { href } of NAV_LINKS) set.add(href);
  for (const { href } of FOOTER_INDUSTRY_LINKS) set.add(href);
  for (const { href } of FOOTER_RESOURCE_LINKS) set.add(href);
  for (const { href } of PLATFORM_LINKS) set.add(href);
  for (const p of EXTRA_PATHS) set.add(p);
  for (const p of PRODUCTS) set.add(`/products/${p.id}`);
  return [...set];
}

test.describe("marketing and auth shell", () => {
  for (const path of collectMarketingPaths()) {
    test(`GET ${path} renders`, async ({ page }) => {
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(res, `navigation to ${path}`).not.toBeNull();
      expect(res!.status(), `${path} status`).toBeLessThan(400);
      await expect(page.locator("body")).toBeVisible();
    });
  }
});

test.describe("dashboard auth guard", () => {
  for (const path of DASHBOARD_AUTH_PATHS) {
    test(`unauthenticated ${path} redirects to sign-in`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page).toHaveURL(/\/sign-in/);
    });
  }
});
