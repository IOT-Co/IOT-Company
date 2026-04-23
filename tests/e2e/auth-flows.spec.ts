/**
 * E2E tests for auth flows: forgot-password, reset-password, verify-email, accept-invite.
 *
 * These tests run against the Next.js dev server (no Django required) and use
 * route.fulfill() to mock the Django API responses so they work in Prisma-only mode.
 */
import { expect, test } from "@playwright/test";

// ---------------------------------------------------------------------------
// Forgot Password
// ---------------------------------------------------------------------------
test.describe("Forgot Password page", () => {
  test("renders form correctly", async ({ page }) => {
    await page.goto("/forgot-password");
    await expect(page.getByRole("heading", { name: "Forgot password" })).toBeVisible();
    await expect(page.getByPlaceholder("you@company.com")).toBeVisible();
    await expect(page.getByRole("button", { name: "Send reset link" })).toBeVisible();
  });

  test("shows validation error for invalid email", async ({ page }) => {
    await page.goto("/forgot-password");
    await page.getByPlaceholder("you@company.com").fill("not-an-email");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText("valid email address")).toBeVisible();
  });

  test("shows success state after valid submission (API mocked 200)", async ({ page }) => {
    await page.route("**/api/auth/password-reset/request/", (route) =>
      route.fulfill({ status: 200, body: "{}" }),
    );
    await page.goto("/forgot-password");
    await page.getByPlaceholder("you@company.com").fill("user@example.com");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  });

  test("shows rate-limit error when API returns 429", async ({ page }) => {
    await page.route("**/api/auth/password-reset/request/", (route) =>
      route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({ detail: "Too many requests." }),
      }),
    );
    await page.goto("/forgot-password");
    await page.getByPlaceholder("you@company.com").fill("user@example.com");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/too many requests/i)).toBeVisible();
  });

  test("shows error message when API returns 500", async ({ page }) => {
    await page.route("**/api/auth/password-reset/request/", (route) =>
      route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ detail: "Internal server error." }),
      }),
    );
    await page.goto("/forgot-password");
    await page.getByPlaceholder("you@company.com").fill("user@example.com");
    await page.getByRole("button", { name: "Send reset link" }).click();
    // Must NOT show the success screen
    await expect(page.getByRole("heading", { name: "Check your email" })).not.toBeVisible();
    // Must show an error
    await expect(page.getByText(/something went wrong|error/i)).toBeVisible();
  });

  test("back to sign in link works", async ({ page }) => {
    await page.goto("/forgot-password");
    await page.getByRole("link", { name: "Back to sign in" }).click();
    await expect(page).toHaveURL(/sign-in/);
  });
});

// ---------------------------------------------------------------------------
// Reset Password
// ---------------------------------------------------------------------------
test.describe("Reset Password page", () => {
  test("shows invalid link message when no token in URL", async ({ page }) => {
    await page.goto("/reset-password");
    await expect(page.getByRole("heading", { name: "Invalid reset link" })).toBeVisible();
  });

  test("renders password form when token is present", async ({ page }) => {
    await page.goto("/reset-password?token=test-token-abc");
    await expect(page.getByRole("heading", { name: "Reset password" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Reset password" })).toBeVisible();
  });

  test("shows error when passwords do not match", async ({ page }) => {
    await page.goto("/reset-password?token=test-token-abc");
    await page.getByLabel("New password").fill("password123");
    await page.getByLabel("Confirm password").fill("different456");
    await page.getByRole("button", { name: "Reset password" }).click();
    await expect(page.getByText("Passwords do not match")).toBeVisible();
  });

  test("shows success heading after successful reset (API mocked 200)", async ({ page }) => {
    await page.route("**/api/auth/password-reset/confirm/", (route) =>
      route.fulfill({ status: 200, body: "{}" }),
    );
    await page.goto("/reset-password?token=valid-token-123");
    await page.getByLabel("New password").fill("NewPass123!");
    await page.getByLabel("Confirm password").fill("NewPass123!");
    await page.getByRole("button", { name: "Reset password" }).click();
    await expect(page.getByRole("heading", { name: "Password reset" })).toBeVisible();
  });

  test("shows error when token is invalid (API returns 400)", async ({ page }) => {
    await page.route("**/api/auth/password-reset/confirm/", (route) =>
      route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({ detail: "Invalid or expired token." }),
      }),
    );
    await page.goto("/reset-password?token=bad-token");
    await page.getByLabel("New password").fill("NewPass123!");
    await page.getByLabel("Confirm password").fill("NewPass123!");
    await page.getByRole("button", { name: "Reset password" }).click();
    await expect(page.getByText(/invalid or expired/i)).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Verify Email
// ---------------------------------------------------------------------------
test.describe("Verify Email page", () => {
  test("shows verifying state with token present", async ({ page }) => {
    await page.route("**/api/auth/verify-email/**", (route) =>
      route.fulfill({ status: 200, body: "{}" }),
    );
    await page.goto("/verify-email?token=test-verify-token");
    // Page should show a verification-in-progress or success state
    await expect(page.locator("body")).not.toBeEmpty();
  });

  test("shows error state when API returns 400 (bad token)", async ({ page }) => {
    await page.route("**/api/auth/verify-email/**", (route) =>
      route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({ detail: "Invalid or expired verification link." }),
      }),
    );
    await page.goto("/verify-email?token=bad-token");
    await expect(page.getByText(/invalid|expired/i)).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Accept Invite
// ---------------------------------------------------------------------------
test.describe("Accept Invite page", () => {
  test("shows missing token message when no token in URL", async ({ page }) => {
    await page.goto("/accept-invite");
    await expect(page.getByRole("heading", { name: "Invalid invitation" })).toBeVisible();
    await expect(page.getByText("missing an invitation token")).toBeVisible();
  });

  test("shows invalid invitation when API returns 400", async ({ page }) => {
    await page.route("**/api/auth/accept-invite/**", (route) =>
      route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({ detail: "Invitation not found or expired." }),
      }),
    );
    await page.goto("/accept-invite?token=bad-invite-token");
    await expect(page.getByRole("heading", { name: "Invitation unavailable" })).toBeVisible();
  });

  test("renders invite form when API returns valid invite meta", async ({ page }) => {
    await page.route("**/api/auth/accept-invite/**", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            email: "invited@example.com",
            role: "engineer",
            company_name: "Test Co.",
          }),
        });
      } else {
        await route.fulfill({ status: 200, body: "{}" });
      }
    });
    await page.goto("/accept-invite?token=valid-invite-token");
    await expect(page.getByRole("heading", { name: "Accept invitation" })).toBeVisible();
    await expect(page.getByText("Test Co.")).toBeVisible();
    await expect(page.getByText("engineer")).toBeVisible();
    await expect(page.locator('input[value="invited@example.com"]')).toBeVisible();
  });

  test("shows password mismatch error on form submit", async ({ page }) => {
    await page.route("**/api/auth/accept-invite/**", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            email: "invited@example.com",
            role: "engineer",
            company_name: "Test Co.",
          }),
        });
      } else {
        await route.fulfill({ status: 200, body: "{}" });
      }
    });
    await page.goto("/accept-invite?token=valid-invite-token");
    await expect(page.getByRole("heading", { name: "Accept invitation" })).toBeVisible();
    await page.getByLabel("Password").fill("pass1234");
    await page.getByLabel("Confirm password").fill("different");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("Passwords do not match")).toBeVisible();
  });
});
