/**
 * Functional e2e coverage for all dashboard pages that previously had no test
 * beyond the auth-guard redirect check.
 *
 * Requires: E2E_WITH_DJANGO=1, Django on 127.0.0.1:8000, seed_demo run,
 * and NEXT_PUBLIC_DJANGO_API_URL set in .env.local.
 */
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const RUN = process.env.E2E_WITH_DJANGO === "1";

const SKIP_MSG =
  "Set E2E_WITH_DJANGO=1 with Django on 127.0.0.1:8000, run seed_demo, and set NEXT_PUBLIC_DJANGO_API_URL in .env.local";

async function signInDemoOwner(page: Page) {
  await page.goto("/sign-in?demo=1", { waitUntil: "load" });
  await page.locator("#signin-email").fill("owner@testogauge.local");
  await page.locator("#signin-password").fill("demo12345");
  await Promise.all([
    page.waitForURL(/\/dashboard/, { timeout: 60_000 }),
    page.getByRole("button", { name: /sign in/i }).click(),
  ]);
}

// ---------------------------------------------------------------------------
// Threshold rules
// ---------------------------------------------------------------------------
test.describe("Threshold rules", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /threshold rules/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("table or empty state renders after API load", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });
    await expect(page.locator("body")).toBeVisible();
    // Either a table with rows or the empty-state message
    const hasTable = await page.locator("table").count() > 0;
    const hasEmpty = await page.getByText(/no threshold rules yet/i).count() > 0;
    expect(hasTable || hasEmpty).toBeTruthy();
  });

  test('"New rule" button is visible for owner', async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });
    await expect(
      page.getByRole("button", { name: /new rule/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("clicking New rule opens the form dialog", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });
    await page.getByRole("button", { name: /new rule/i }).click();
    await expect(
      page.getByRole("heading", { name: /new threshold rule/i }),
    ).toBeVisible({ timeout: 10_000 });
  });

  test("form dialog has all required fields", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });
    await page.getByRole("button", { name: /new rule/i }).click();

    await expect(page.getByRole("heading", { name: /new threshold rule/i })).toBeVisible();

    // Required inputs
    const inputs = page.locator("form input[required]");
    expect(await inputs.count()).toBeGreaterThanOrEqual(2); // measurement_key + threshold_value

    // Operator select
    await expect(page.locator("form select").first()).toBeVisible();

    // Create + Cancel buttons
    await expect(page.getByRole("button", { name: /create/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /cancel/i })).toBeVisible();
  });

  test("Cancel button closes the dialog", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });
    await page.getByRole("button", { name: /new rule/i }).click();
    await expect(page.getByRole("heading", { name: /new threshold rule/i })).toBeVisible();
    await page.getByRole("button", { name: /cancel/i }).click();
    await expect(page.getByRole("heading", { name: /new threshold rule/i })).not.toBeVisible();
  });

  test("creating a rule adds it to the table", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });
    await page.getByRole("button", { name: /new rule/i }).click();
    await expect(page.getByRole("heading", { name: /new threshold rule/i })).toBeVisible();

    const key = `e2e_test_${Date.now()}`;
    await page.locator("form input[required]").first().fill(key);
    // threshold_value field
    await page.locator("form input[type='number'][required]").fill("999");
    await page.getByRole("button", { name: /^create$/i }).click();

    // Dialog should close
    await expect(page.getByRole("heading", { name: /new threshold rule/i })).not.toBeVisible({ timeout: 10_000 });
    // New key should appear in the table
    await expect(page.getByText(key)).toBeVisible({ timeout: 10_000 });
  });

  test("table rows have a Delete action for owner", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/thresholds", { waitUntil: "load" });

    const table = page.locator("table");
    if ((await table.count()) === 0) {
      // No rows yet — ensure at least one exists
      await page.getByRole("button", { name: /new rule/i }).click();
      await page.locator("form input[required]").first().fill("e2e_delete_test");
      await page.locator("form input[type='number'][required]").fill("1");
      await page.getByRole("button", { name: /^create$/i }).click();
      await expect(page.getByText("e2e_delete_test")).toBeVisible({ timeout: 10_000 });
    }

    await expect(
      page.getByRole("button", { name: /delete/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
  });
});

// ---------------------------------------------------------------------------
// Activity audit log
// ---------------------------------------------------------------------------
test.describe("Activity audit log", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/activity", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /activity/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("table or empty state renders after API load", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/activity", { waitUntil: "load" });

    // Wait until the loading state clears
    await expect(page.getByText(/loading activity/i)).not.toBeVisible({ timeout: 15_000 });

    const hasTable = await page.locator("table").count() > 0;
    const hasEmpty = await page.getByText(/no audit entries yet/i).count() > 0;
    expect(hasTable || hasEmpty).toBeTruthy();
  });

  test("table has expected columns when rows are present", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/activity", { waitUntil: "load" });
    await expect(page.getByText(/loading activity/i)).not.toBeVisible({ timeout: 15_000 });

    if (await page.locator("table").count() > 0) {
      await expect(page.getByRole("columnheader", { name: /time/i })).toBeVisible();
      await expect(page.getByRole("columnheader", { name: /action/i })).toBeVisible();
      await expect(page.getByRole("columnheader", { name: /user/i })).toBeVisible();
      await expect(page.getByRole("columnheader", { name: /entity/i })).toBeVisible();
    }
  });
});

// ---------------------------------------------------------------------------
// Monitoring notes
// ---------------------------------------------------------------------------
test.describe("Monitoring notes", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /monitoring notes/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test('"Filter by program" select is visible', async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });
    await expect(page.getByText(/filter by program/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("combobox").first()).toBeVisible();
  });

  test("new note form section is visible for owner", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /new note/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: /add note/i })).toBeVisible();
  });

  test("note form requires program selection", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });
    await expect(page.getByRole("button", { name: /add note/i })).toBeVisible({ timeout: 15_000 });

    // Fill note text but leave program unselected
    await page.locator("textarea").fill("test note body");
    await page.getByRole("button", { name: /add note/i }).click();
    await expect(page.getByText(/select a program/i)).toBeVisible({ timeout: 5_000 });
  });

  test("can create a note when a program is available", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: /new note/i })).toBeVisible({ timeout: 15_000 });

    // Select first available program
    const programSelect = page.locator("form select").first();
    const options = await programSelect.locator("option").all();
    const realOptions = options.filter(async (o) => (await o.getAttribute("value")) !== "");
    if (realOptions.length === 0) {
      test.skip(); // No programs seeded
      return;
    }

    const firstValue = await options[1]?.getAttribute("value");
    if (!firstValue) { test.skip(); return; }
    await programSelect.selectOption(firstValue);

    const noteText = `e2e note ${Date.now()}`;
    await page.locator("textarea").fill(noteText);
    await page.getByRole("button", { name: /add note/i }).click();

    // Note should appear in timeline
    await expect(page.getByText(noteText)).toBeVisible({ timeout: 15_000 });
  });

  test("timeline section is present", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /timeline/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("existing notes have Edit and Delete buttons for owner", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });

    // Wait for notes to load
    await expect(page.getByText(/loading notes/i)).not.toBeVisible({ timeout: 15_000 });

    const editBtns = page.getByRole("button", { name: /^edit$/i });
    if ((await editBtns.count()) === 0) return; // No notes seeded

    await expect(editBtns.first()).toBeVisible();
    await expect(page.getByRole("button", { name: /^delete$/i }).first()).toBeVisible();
  });

  test("Edit button activates inline textarea", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/notes", { waitUntil: "load" });
    await expect(page.getByText(/loading notes/i)).not.toBeVisible({ timeout: 15_000 });

    const editBtns = page.getByRole("button", { name: /^edit$/i });
    if ((await editBtns.count()) === 0) return;

    await editBtns.first().click();
    await expect(page.getByRole("button", { name: /^save$/i })).toBeVisible({ timeout: 5_000 });
    await expect(page.getByRole("button", { name: /^cancel$/i })).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Billing
// ---------------------------------------------------------------------------
test.describe("Billing", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/billing", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /billing/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("owner sees KPI stat cards", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/billing", { waitUntil: "load" });
    await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15_000 });

    // At minimum the plan label should be visible somewhere
    await expect(page.getByText(/plan/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test("usage bars section renders for owner", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/billing", { waitUntil: "load" });
    await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15_000 });

    // Usage summary card or demo KPI grid should be visible
    const hasUsage = await page.getByText(/usage summary/i).count() > 0;
    const hasDemo = await page.getByText(/sample figure/i).count() > 0;
    expect(hasUsage || hasDemo).toBeTruthy();
  });

  test("invoice table section renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/billing", { waitUntil: "load" });
    await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15_000 });

    // Either real invoice table or the "no invoices" placeholder
    const hasInvoiceHeading = await page.getByText(/invoice history/i).count() > 0;
    const hasDemoFallback = await page.getByText(/sample figure/i).count() > 0;
    expect(hasInvoiceHeading || hasDemoFallback).toBeTruthy();
  });

  test("plan comparison tiers are always visible", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/billing", { waitUntil: "load" });
    await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("link", { name: /open full pricing/i })).toBeVisible({ timeout: 15_000 });
  });

  test("Stripe CTA section visible to owner with Django JWT", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/billing", { waitUntil: "load" });
    // BillingStripeCta only renders if isOwner && base && token
    await expect(page.getByText(/billing portal/i)).toBeVisible({ timeout: 15_000 });
  });
});

// ---------------------------------------------------------------------------
// Team management
// ---------------------------------------------------------------------------
test.describe("Team management", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /^team$/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("member list table renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await expect(page.getByText(/loading team/i)).not.toBeVisible({ timeout: 15_000 });

    const hasTable = await page.locator("table").count() > 0;
    const hasEmpty = await page.getByText(/no users in company scope/i).count() > 0;
    expect(hasTable || hasEmpty).toBeTruthy();
  });

  test("table has Name, Email, Role columns when rows exist", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await expect(page.getByText(/loading team/i)).not.toBeVisible({ timeout: 15_000 });

    if (await page.locator("table").count() > 0) {
      await expect(page.getByRole("columnheader", { name: /name/i })).toBeVisible();
      await expect(page.getByRole("columnheader", { name: /email/i })).toBeVisible();
      await expect(page.getByRole("columnheader", { name: /role/i })).toBeVisible();
    }
  });

  test("Invitations section is visible", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /invitations/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test('"Invite member" button is visible for owner', async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await expect(
      page.getByRole("button", { name: /invite member/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("Invite member button toggles the invite form", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await page.getByRole("button", { name: /invite member/i }).click();

    await expect(page.getByRole("button", { name: /send invite/i })).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator("form select")).toBeVisible(); // role select
  });

  test("Cancel collapses the invite form", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await page.getByRole("button", { name: /invite member/i }).click();
    await expect(page.getByRole("button", { name: /send invite/i })).toBeVisible({ timeout: 10_000 });

    await page.getByRole("button", { name: /cancel/i }).click();
    await expect(page.getByRole("button", { name: /send invite/i })).not.toBeVisible();
  });

  test("invite form shows error when API rejects (mocked 400)", async ({ page }) => {
    await page.route("**/api/auth/invite/", (route) =>
      route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({ detail: "User already exists." }),
      }),
    );
    await signInDemoOwner(page);
    await page.goto("/dashboard/team", { waitUntil: "load" });
    await page.getByRole("button", { name: /invite member/i }).click();
    await page.locator('input[type="email"]').fill("already@exists.com");
    await page.getByRole("button", { name: /send invite/i }).click();
    await expect(page.getByText(/user already exists/i)).toBeVisible({ timeout: 10_000 });
  });
});

// ---------------------------------------------------------------------------
// Settings page
// ---------------------------------------------------------------------------
test.describe("Settings page", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /^settings$/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("profile section displays session email", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(page.getByText(/owner@testogauge\.local/i)).toBeVisible({ timeout: 15_000 });
  });

  test("profile section shows Name, Email, Role fields", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(page.getByText(/^name$/i).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/^email$/i).first()).toBeVisible();
    await expect(page.getByText(/^role$/i).first()).toBeVisible();
  });

  test("Outgoing webhooks section renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /outgoing webhooks/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("webhooks section has Add webhook button for owner", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByRole("button", { name: /add webhook/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("Add webhook button opens dialog form", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await page.getByRole("button", { name: /add webhook/i }).click();
    await expect(
      page.getByRole("heading", { name: /new webhook/i }),
    ).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole("button", { name: /^create$/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /cancel/i })).toBeVisible();
  });

  test("Notification channels section renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /notification channels/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("notification channels Add button opens dialog", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    const addBtn = page.getByRole("button", { name: /add channel/i });
    await expect(addBtn).toBeVisible({ timeout: 15_000 });
    await addBtn.click();
    await expect(
      page.getByRole("heading", { name: /new channel/i }),
    ).toBeVisible({ timeout: 10_000 });
  });

  test("Data retention section visible for owner role", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /data retention/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("password change form present with Django session", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/settings", { waitUntil: "load" });
    await expect(page.getByText(/security/i).first()).toBeVisible({ timeout: 15_000 });
    // ChangePasswordForm should render at minimum a current-password input
    await expect(
      page.locator('input[type="password"]').first(),
    ).toBeVisible({ timeout: 10_000 });
  });
});

// ---------------------------------------------------------------------------
// Reports & analysis
// ---------------------------------------------------------------------------
test.describe("Reports hub", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/reports", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /reports/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("export hub area with project selector is visible", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/reports", { waitUntil: "load" });
    await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 15_000 });

    // Program / project selector should appear once the hub loads
    await expect(page.getByRole("combobox").first()).toBeVisible({ timeout: 15_000 });
  });

  test("standard deliverables catalog section renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/reports", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /standard deliverables/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("catalog contains known report types", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/reports", { waitUntil: "load" });
    await expect(page.getByText(/weekly monitoring summary/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/monthly structural trend report/i)).toBeVisible();
    await expect(page.getByText(/alert history export/i)).toBeVisible();
  });

  test("AI summary section is present in hub", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/reports", { waitUntil: "load" });
    // ReportsHubClient renders an AI summary sub-section
    await expect(page.getByText(/ai/i).first()).toBeVisible({ timeout: 15_000 });
  });
});

// ---------------------------------------------------------------------------
// Data explorer
// ---------------------------------------------------------------------------
test.describe("Data explorer", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/data", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /data explorer/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("project and device selectors are visible", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/data", { waitUntil: "load" });
    await expect(page.getByText(/loading/i)).not.toBeVisible({ timeout: 20_000 });

    // At least one combobox/select should be present for project or device
    await expect(page.locator("select, [role='combobox']").first()).toBeVisible({ timeout: 15_000 });
  });

  test("page does not redirect to sign-in", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/data", { waitUntil: "load" });
    await expect(page).not.toHaveURL(/sign-in/);
  });
});

// ---------------------------------------------------------------------------
// CSV Analysis
// ---------------------------------------------------------------------------
test.describe("CSV Analysis", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/data/csv-analysis", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /csv analysis/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("page does not redirect to sign-in", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/data/csv-analysis", { waitUntil: "load" });
    await expect(page).not.toHaveURL(/sign-in/);
  });

  test("file upload control is present", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/data/csv-analysis", { waitUntil: "load" });
    // CsvAnalysisClient should render an input[type=file] or equivalent
    const fileInput = page.locator('input[type="file"]');
    const dropzone = page.getByText(/drag.*drop|upload|choose.*file/i).first();
    const present = (await fileInput.count()) > 0 || (await dropzone.count()) > 0;
    expect(present).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Welcome / Onboarding
// ---------------------------------------------------------------------------
test.describe("Welcome onboarding", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/welcome", { waitUntil: "load" });
    await expect(
      page.getByText(/your workspace is ready|get productive with testogauge/i),
    ).toBeVisible({ timeout: 20_000 });
  });

  test("onboarding step links are present", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/welcome", { waitUntil: "load" });

    await expect(
      page.getByRole("link", { name: /create project/i }),
    ).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByRole("link", { name: /add asset/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /register device/i }),
    ).toBeVisible();
  });

  test("step links navigate to the correct pages", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/welcome", { waitUntil: "load" });
    const link = page.getByRole("link", { name: /create project/i });
    await expect(link).toBeVisible({ timeout: 20_000 });
    await link.click();
    await expect(page).toHaveURL(/\/dashboard\/projects/);
  });
});

// ---------------------------------------------------------------------------
// Device types (static config)
// ---------------------------------------------------------------------------
test.describe("Device types", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/device-types", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /device types/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("static config sections visible for known sensor families", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/device-types", { waitUntil: "load" });

    // At least a couple of the built-in device type names should appear
    const deviceNames = ["piezometer", "inclinometer", "accelerometer", "tiltmeter"];
    let found = 0;
    for (const name of deviceNames) {
      if ((await page.getByText(new RegExp(name, "i")).count()) > 0) found++;
    }
    expect(found).toBeGreaterThanOrEqual(2);
  });

  test("page does not redirect to sign-in", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/device-types", { waitUntil: "load" });
    await expect(page).not.toHaveURL(/sign-in/);
  });
});

// ---------------------------------------------------------------------------
// Admin device types
// ---------------------------------------------------------------------------
test.describe("Admin device types", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page loads for staff/owner user", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/admin/device-types", { waitUntil: "domcontentloaded" });
    await expect(page).not.toHaveURL(/sign-in/);
    await expect(page.locator("body")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /device types/i }),
    ).toBeVisible({ timeout: 15_000 });
  });
});

// ---------------------------------------------------------------------------
// Support page
// ---------------------------------------------------------------------------
test.describe("Support page", () => {
  test.skip(!RUN, SKIP_MSG);

  test("page heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/support", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /^support$/i }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("Contact section is visible with form link and email link", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/support", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /contact/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByRole("link", { name: /open contact form/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /email/i }),
    ).toBeVisible();
  });

  test("Documentation section is visible with docs link", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/support", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /documentation/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByRole("link", { name: /read documentation/i }),
    ).toBeVisible();
  });

  test("contact form link points to /contact", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard/support", { waitUntil: "load" });
    const href = await page
      .getByRole("link", { name: /open contact form/i })
      .getAttribute("href");
    expect(href).toContain("/contact");
  });
});

// ---------------------------------------------------------------------------
// Dashboard overview (functional, beyond auth-guard)
// ---------------------------------------------------------------------------
test.describe("Dashboard overview functional", () => {
  test.skip(!RUN, SKIP_MSG);

  test("monitoring overview heading renders", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /monitoring overview/i }),
    ).toBeVisible({ timeout: 20_000 });
  });

  test("KPI grid renders at least one stat card", async ({ page }) => {
    await signInDemoOwner(page);
    await page.goto("/dashboard", { waitUntil: "load" });
    // KpiGrid renders StatCard components; find at least one numeric stat
    await expect(page.locator(".tg-card, [class*='stat'], [data-testid]").first()).toBeVisible({ timeout: 20_000 });
  });
});
