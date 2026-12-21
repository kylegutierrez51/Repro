import { test, expect, type Page } from "@playwright/test";

async function submitReport(page: Page) {
  await expect(page.locator("dialog:modal")).toHaveCount(0);
  await page.getByLabel("Bug title", { exact: true }).fill("Cart clears");
  await page.getByLabel("What went wrong?").fill("The cart is empty.");
  await page.getByLabel("Expected behavior", { exact: true }).fill("Keep the item.");
  await page.getByRole("button", { name: "Generate AI Test", exact: true }).click();
}

test("walks through all five pages and returns to dashboard", async ({ page }) => {
  // This crosses every route and saves the recording and report.
  test.setTimeout(60_000);
  await page.goto("/");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("link", { name: "New recording", exact: true }).click();
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await page.getByRole("button", { name: "Stop & continue", exact: true }).click();
  await page.getByRole("button", { name: "Review recording", exact: true }).click();
  await expect(page).toHaveURL(/\/sessions\/(?!new$)[^/]+$/);
  const reviewUrl = page.url();
  await expect(page.getByRole("heading", { name: "Review recording", exact: true })).toBeVisible();
  await submitReport(page);
  await expect(page).toHaveURL(reviewUrl + "/test");
  await page.getByRole("link", { name: "Run test", exact: true }).click();
  await expect(page).toHaveURL(reviewUrl + "/results");
  await expect(page.getByRole("heading", { name: "Test results", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "View generated test", exact: true }).click();
  await page.getByRole("link", { name: /Session #/ }).click();
  await page.getByRole("link", { name: "Start new recording", exact: true }).click();
  await expect(page.getByRole("button", { name: "Stop recording", exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "Recorded events" }).getByRole("listitem")).toHaveCount(1);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Dashboard", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

for (const route of ["/sessions/new", "/sessions/example-1", "/sessions/0012/test", "/sessions/0012/results"]) {
  test(`returns to Dashboard from ${route}`, async ({ page }) => {
    await page.goto(route);
    const navigation = page.getByRole("navigation", { name: "Main navigation" });
    await navigation.getByRole("link", { name: "Dashboard", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
  });
}

test("preserves an encoded session ID through review, test, and results", async ({ page }) => {
  await page.goto("/sessions/cart%20regression");
  await submitReport(page);
  await expect(page).toHaveURL(/\/sessions\/cart%20regression\/test$/);
  await page.getByRole("link", { name: "Run test", exact: true }).click();
  await page.getByRole("link", { name: "View generated test", exact: true }).click();
  await expect(page).toHaveURL(/\/sessions\/cart%20regression\/test$/);
});

test("continues from the recording dialog on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/sessions/new");
  await page.getByRole("button", { name: "Stop & continue", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Recording ready" });
  expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  await page.getByRole("button", { name: "Review recording", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Review recording", exact: true })).toBeVisible();
  await submitReport(page);
  await expect(page.getByRole("heading", { name: "Generated test", exact: true })).toBeVisible();
});
