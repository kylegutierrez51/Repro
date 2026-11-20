import { test, expect } from "@playwright/test";

test("walks through all five preview pages and returns to dashboard", async ({ page }) => {
  // This crosses every route twice; allow time for cold dev-server compilation.
  test.setTimeout(60_000);
  await page.goto("/");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("link", { name: "New recording", exact: true }).click();
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await page.getByRole("button", { name: "Stop & continue", exact: true }).click();
  await page.getByRole("link", { name: "Review recording", exact: true }).click();
  await expect(page).toHaveURL(/\/sessions\/0012$/);
  await expect(page.getByRole("heading", { name: "Review recording", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Generate AI Test", exact: true }).click();
  await expect(page).toHaveURL(/\/sessions\/0012\/test$/);
  await page.getByRole("link", { name: "Run test", exact: true }).click();
  await expect(page).toHaveURL(/\/sessions\/0012\/results$/);
  await expect(page.getByRole("heading", { name: "Test results", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "View generated test", exact: true }).click();
  await page.getByRole("link", { name: "Session #0012", exact: true }).click();
  await page.getByRole("link", { name: "Back to Recording", exact: true }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Dashboard", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

for (const route of ["/sessions/new", "/sessions/0012", "/sessions/0012/test", "/sessions/0012/results"]) {
  test(`returns to Dashboard from ${route}`, async ({ page }) => {
    await page.goto(route);
    const navigation = page.getByRole("navigation", { name: "Main navigation" });
    await navigation.getByRole("link", { name: "Dashboard", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
  });
}

test("preserves an encoded session ID through review, test, and results", async ({ page }) => {
  await page.goto("/sessions/cart%20regression");
  await page.getByRole("button", { name: "Generate AI Test", exact: true }).click();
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
  await page.getByRole("link", { name: "Review recording", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Review recording", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Generate AI Test", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Generated test", exact: true })).toBeVisible();
});
