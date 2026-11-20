import { test, expect } from "@playwright/test";

test("shows the reproduced bug and exact assertion evidence", async ({ page }) => {
  await page.goto("/sessions/0012/results");
  await expect(page.getByRole("heading", { name: "Test results", exact: true })).toBeVisible();
  await expect(page.getByText("Cart persists after changing shipping country", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Bug reproduced", exact: true })).toBeVisible();
  const steps = page.getByRole("list", { name: "Test execution" });
  await expect(steps.getByRole("listitem")).toHaveCount(5);
  await expect(steps.getByRole("listitem").last()).toContainText("Failed");
  await expect(steps.getByRole("listitem").last()).toContainText("Verified cart count");
  const details = page.getByRole("region", { name: "Failure details" });
  await expect(details).toContainText("Assertion failed");
  await expect(details).toContainText("Failure at step 5");
  await expect(details.getByRole("group", { name: "Expected cart count" })).toHaveText(/Expected[\s\S]*1/);
  await expect(details.getByRole("group", { name: "Actual cart count" })).toHaveText(/Actual[\s\S]*0/);
  await expect(details).toContainText('Expected text "1" but received "0"');
  const history = page.getByRole("table", { name: "Execution history" });
  await expect(history.getByRole("row")).toHaveCount(3);
  await expect(history.getByRole("row").nth(1)).toContainText(/#1.*Bug reproduced.*2\.4s/);
  await expect(history.getByRole("row").nth(2)).toContainText(/#2.*Not reproduced.*2\.1s/);
  await expect(page.getByText(/Frontend preview/)).toBeVisible();
});

test("preserves session identity in generated-test links", async ({ page }) => {
  await page.goto("/sessions/cart-check/results");
  const links = page.getByRole("link", { name: /generated test/i });
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", "/sessions/cart-check/test");
  }
});

for (const width of [390, 320]) {
  test(`fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/sessions/0012/results");
    await expect(page.getByRole("region", { name: "Failure details" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Rerun test", exact: true })).toBeVisible();
    const summary = await page.getByText("The generated test detected the reported cart-reset behavior.", { exact: true }).boundingBox();
    expect(summary!.width).toBeGreaterThan(170);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("simulates sequential reruns with keyboard access", async ({ page }) => {
  await page.goto("/sessions/0012/results");
  const rerun = page.getByRole("button", { name: "Rerun test", exact: true });
  const history = page.getByRole("table", { name: "Execution history" });
  await rerun.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Running test\u2026", exact: true })).toBeDisabled();
  await expect(history.getByRole("row")).toHaveCount(4);
  await expect(history.getByRole("row").nth(1)).toContainText(/#3.*Bug reproduced.*2\.4s/);
  await expect(page.getByRole("status")).toContainText("Simulated run #3 complete");
  await expect(rerun).toBeFocused();
  await rerun.click();
  await expect(history.getByRole("row")).toHaveCount(5);
  await expect(history.getByRole("row").nth(1)).toContainText("#4");
});

test("loads without runtime or prerender validation errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/sessions/0012/results");
  await expect(page.getByRole("heading", { name: "Test results", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
