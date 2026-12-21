import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/dashboard");
  // Scope rows to the seeded recordings, even when other workers save drafts.
  await page.getByRole("searchbox").fill("Example ");
  await expect(page.getByRole("status")).toHaveText("8 sessions");
});

test("shows totals and routes by the latest test version and run", async ({ page }) => {
  await expect(page).toHaveTitle("Dashboard | Repro");
  await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
  const total = await page.getByLabel("Total sessions", { exact: true }).innerText();
  expect(Number(total)).toBeGreaterThanOrEqual(9);
  await expect(page.getByLabel("Tests generated", { exact: true })).toHaveText("5");
  await expect(page.getByLabel("Bugs reproduced", { exact: true })).toHaveText("1");
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(5);
  for (const [number, status, suffix] of [
    [8, "Bug reproduced", "/results"],
    [7, "Execution error", "/results"],
    [6, "Not reproduced", "/results"],
    [5, "Test generated", "/test"],
  ] as const) {
    const row = page.getByRole("row").filter({ hasText: `Example ${number}` });
    await expect(row).toContainText(status);
    await expect(row.getByRole("link")).toHaveAttribute("href", `/sessions/example-${number}${suffix}`);
  }
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Example 4" })).toContainText("Generation failed");
  await expect(page.getByRole("link", { name: "View Example 4" })).toHaveAttribute("href", "/sessions/example-4");
  await expect(page.getByRole("link", { name: "View Example 1" })).toHaveAttribute("href", "/sessions/example-1");
  await page.getByRole("link", { name: "New recording", exact: true }).click();
  await expect(page).toHaveURL(/\/sessions\/new$/);
  await expect(page.getByRole("heading", { name: "New recording", exact: true })).toBeVisible();
});

test("combines search and status and resets an empty result", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search sessions" });
  const total = await page.getByLabel("Total sessions", { exact: true }).innerText();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await search.fill("  EXAMPLE 8  ");
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(2);
  await expect(page.getByText("Page 1 of 1", { exact: true })).toBeVisible();
  await page.getByLabel("Status", { exact: true }).selectOption("Draft");
  await expect(page.getByText("No sessions found", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Previous", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(5);
  await expect(search).toHaveValue("");
  await expect(page.getByLabel("Status", { exact: true })).toHaveValue("All");
  await search.fill("#0007");
  await expect(page.getByRole("table")).toContainText("Example 7");
  await expect(page.getByLabel("Total sessions", { exact: true })).toHaveText(total);
});

test("paginates within boundaries and fits mobile", async ({ page }) => {
  const previous = page.getByRole("button", { name: "Previous", exact: true });
  const next = page.getByRole("button", { name: "Next", exact: true });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(page.getByText("Page 2 of 2", { exact: true })).toBeVisible();
  await expect(page.getByRole("table")).not.toContainText("Example 8");
  await expect(page.getByRole("table")).toContainText("Example 1");
  await expect(next).toBeDisabled();
  await previous.click();
  await expect(page.getByText("Page 1 of 2", { exact: true })).toBeVisible();
  await page.getByLabel("Status", { exact: true }).selectOption("Draft");
  await expect(page.getByText("Page 1 of 1", { exact: true })).toBeVisible();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(4);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Status", { exact: true }).selectOption("All");
  await expect(page.getByRole("link", { name: "New recording", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath("dashboard-mobile.png"), fullPage: true });
  const tableRegion = page.getByRole("region", { name: "Recent sessions table" });
  await tableRegion.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => tableRegion.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  const viewLink = page.getByRole("link", { name: "View Example 8" });
  await viewLink.scrollIntoViewIfNeeded();
  await expect(viewLink).toBeInViewport();
  await next.click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("searchbox").fill("nothing matches");
  await expect(page.getByRole("button", { name: "Reset filters" })).toBeVisible();
});
